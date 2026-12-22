# Noty o narzędziach

Krótkie noty do najczęstszych narzędzi: gdzie patrzeć w repo, czego w repo nie widać i gdzie jest dokumentacja bezpieczeństwa dostawcy. To uzupełnienie wzorców, nie osobna lista kontrolna. Stan na 12.2026; dostawcy zmieniają panele i domyślne ustawienia, więc przy wątpliwości czytasz dokumentację, nie notę.

## Narzędzie, którego tu nie ma

1. Ustal, do którego wzorca należy (trzy pytania z `rozpoznanie.md`).
2. Znajdź w dokumentacji dostawcy stronę o bezpieczeństwie albo listę kontrolną przed produkcją i przeczytaj ją.
3. Sprawdź trzy rzeczy, które powtarzają się wszędzie: co dostawca uważa za publiczne (klucze, adresy), gdzie ustawia się reguły dostępu i gdzie trzyma się sekrety.
4. W raporcie, w „Czego audyt nie objął”, napisz, którą stronę przeczytałeś i czego nie dało się sprawdzić z repo.

## Supabase (wzorce A i C)

- W repo: `supabase/migrations/` (polityki, funkcje, widoki, zasobniki), `supabase/functions/` (funkcje), `supabase/config.toml` (ustawienia funkcji, w tym weryfikacja tokenu).
- Publiczne z założenia: adres projektu i klucz publiczny. Klucz administracyjny (`service_role` albo klucz tajny) omija wszystkie polityki.
- Dane profilu, które użytkownik może sam edytować (`user_metadata`), nie nadają się na źródło roli.
- Poza repo: ustawienia logowania, adresy przekierowań, lista wystawionych schematów, polityki dodane ręcznie w panelu.
- **Pułapki składni, które asystenci AI generują najczęściej** (każdą sprawdzasz w migracjach wyszukiwaniem, potem czytasz trafienia):
  - Tabela utworzona migracją bez `enable row level security`: w schemacie wystawionym przez API jest otwarta dla każdego z kluczem publicznym.
  - Polityka `using (true)` albo `to authenticated using (true)`: reguły są „włączone”, a przepuszczają wszystkich albo każdego zalogowanego. To samo z `auth.role() = 'authenticated'` jako jedynym warunkiem.
  - Widok (`create view`) nad chronioną tabelą bez `with (security_invoker = true)`: działa z uprawnieniami właściciela widoku i omija polityki tabeli.
  - Funkcja `security definer` bez `set search_path = ''` oraz każda funkcja w schemacie `public`: PostgreSQL domyślnie pozwala ją wywołać wszystkim, więc jest dostępna przez `/rest/v1/rpc/<nazwa>` dla klucza publicznego, dopóki migracja nie odbierze prawa (`revoke execute ... from public, anon, authenticated`). Funkcja z podwyższonymi uprawnieniami sama sprawdza, kto pyta.
  - Polityka dodawania (`for insert`) bez `with check`: użytkownik wstawi wiersz przypisany komuś innemu. Polityka zmiany z samym `using` jest w porządku: baza stosuje ten warunek także do nowej wartości.
  - Uprawnienia do kolumn: polityka chroni wiersze, nie kolumny. Sprawdź `grant update` i `grant insert`: prawo do całej tabeli pozwala właścicielowi wiersza zmienić także `role`, `plan`, `owner_id`.
  - Zasobnik z `public: true`: plik otworzy każdy, kto zna adres, niezależnie od polityk. Polityka na `storage.objects` sprawdzająca tylko `bucket_id` i zalogowanie daje każdemu zalogowanemu dostęp do cudzych plików: szukaj warunku na właściciela albo na folder użytkownika w ścieżce.
  - `verify_jwt = false` przy funkcji w `supabase/config.toml`: funkcja jest publiczna i sama musi sprawdzić podpis albo token (poprawne tylko dla webhooków z własnym podpisem).
  - Kanały czasu rzeczywistego typu „broadcast” i „presence” nie przechodzą przez polityki tabel: prywatność kanału ustawia się osobno.
- Klucze: nowy format to `sb_publishable_…` (publiczny) i `sb_secret_…` (tajny), stary to tokeny JWT z rolą `anon` i `service_role`. Tajny albo `service_role` w kodzie klienta to znalezisko krytyczne.
- Doradca bezpieczeństwa wykrywa m.in. tabele bez polityk: panel (Advisors), serwer MCP (`get_advisors`), CLI `supabase db advisors --db-url "$ADRES" --type security` z adresem bazy wczytanym do zmiennej bez wypisywania. **Opcji `--linked` nie używasz**, ani tu, ani przy `migration list`: gdy CLI nie zna hasła bazy, zakłada na zdalnej bazie tymczasową rolę logowania (komunikat „Initialising login role…”, sprawdzone w CLI 2.106.0, 12.2026), a to zapis u dostawcy. Pusty wynik na lokalnej bazie nie dowodzi czystego schematu.
- Dokumentacja: https://supabase.com/docs/guides/database/postgres/row-level-security · https://supabase.com/docs/guides/storage/security/access-control · https://supabase.com/docs/guides/api/api-keys · https://supabase.com/docs/guides/database/database-advisors · https://supabase.com/docs/guides/deployment/going-into-prod

## Firebase (wzorce A i C)

- W repo: `firestore.rules`, `storage.rules`, `database.rules.json`, `firebase.json`, `functions/`.
- Publiczne z założenia: konfiguracja klienta z `apiKey`. Pakiet administracyjny (Admin SDK) omija reguły.
- Typowy błąd: reguły z trybu testowego (dostęp dla wszystkich albo do określonej daty) i reguła „każdy zalogowany” (`request.auth != null`), która przy włączonym logowaniu anonimowym oznacza „każdy”.
- **Pułapki składni:**
  - `allow read` to jednocześnie `get` (jeden dokument) i `list` (cała kolekcja). Reguła, która miała pozwolić otworzyć dokument po identyfikatorze, pozwala też pobrać wszystkie. Reguły nie filtrują wyników: zapytanie o całą kolekcję albo przechodzi w całości, albo wcale.
  - `allow write` to `create`, `update` i `delete` naraz.
  - `allow update` bez ograniczenia pól: właściciel dokumentu zmieni w nim także rolę, plan i właściciela. Szukaj `request.resource.data.diff(resource.data).affectedKeys().hasOnly([...])` albo równoważnego sprawdzenia.
  - Reguła kolekcji nie obejmuje podkolekcji, a `match /{document=**}` obejmuje wszystko: sprawdź, czy szeroka reguła nie otwiera tego, co węższa zamyka.
  - Funkcje HTTP są publiczne, a funkcje wywoływane z klienta same sprawdzają `request.auth`.
- Klucz `apiKey` z konfiguracji klienta jest publiczny, ale to nadal klucz Google: gdy w tym samym projekcie włączone są płatne usługi (modele AI, mapy), a klucz nie ma ograniczeń, każdy użyje ich na koszt twórcy. Ograniczenia klucza są w konsoli Google Cloud, poza repo.
- Poza repo: reguły wdrożone inne niż w repo, ustawienia logowania, ograniczenia klucza API.
- Dokumentacja: https://firebase.google.com/docs/rules/rules-behavior · https://firebase.google.com/docs/projects/api-keys · https://firebase.google.com/support/guides/security-checklist

## Vercel (wzorce B i C)

- W repo: `vercel.json` (nagłówki, przekierowania, zadania cykliczne), trasy API i akcje serwera frameworka.
- Zmienne z prefiksem `NEXT_PUBLIC_` trafiają do paczki klienta.
- Zadanie cykliczne to zwykły publiczny adres: sprawdź, czy trasa weryfikuje sekret z nagłówka.
- Next.js: ochrona tylko w `middleware`, całe rekordy przekazywane do komponentów klienta, pamięć podręczna wspólna dla użytkowników: moduł „Renderowanie na serwerze” w `moduly-funkcji.md`.
- Poza repo: które zmienne są oznaczone jako wrażliwe, czy wdrożenia podglądowe są chronione i z jakich zmiennych korzystają.
- Dokumentacja: https://vercel.com/docs/environment-variables/sensitive-environment-variables · https://vercel.com/docs/deployment-protection · https://vercel.com/docs/cron-jobs/manage-cron-jobs · https://nextjs.org/docs/app/guides/data-security

## Netlify (wzorce B i C)

- W repo: `netlify.toml`, `_headers`, `_redirects`, `netlify/functions/`.
- Funkcje są dostępne pod publicznym adresem.
- Platforma skanuje sekrety przy budowaniu (zmienne oznaczone jako tajne i wykrywanie automatyczne). Wyłączenie skanowania w konfiguracji albo zmienną zanotuj w raporcie.
- Poza repo: zmienne środowiskowe i ich zakres, ochrona wdrożeń podglądowych.
- Dokumentacja: https://docs.netlify.com/manage/security/secret-scanning/ · https://docs.netlify.com/build/environment-variables/secrets-controller/

## Cloudflare Workers i Pages (wzorzec C)

- W repo: `wrangler.toml` albo `wrangler.jsonc` (trasy, powiązania z bazą D1, zasobnikami R2 i magazynem KV, zmienne), `.dev.vars` (lokalne sekrety, powinien być ignorowany przez git).
- Zmienne w sekcji `vars` pliku konfiguracyjnego to jawny tekst w repo. Sekrety ustawia się osobno, poza plikiem.
- Worker może mieć drugi adres w domenie `workers.dev` oraz adresy podglądowe wersji. Ochrona założona na własnej domenie (logowanie przed stroną, reguły zapory) tych adresów nie obejmuje. Sprawdź `workers_dev` w konfiguracji: wyłączenie adresu w samym panelu wraca przy następnym wdrożeniu, jeśli plik nie ma `workers_dev = false`.
- Zasobnik R2 z włączonym publicznym adresem oddaje każdy plik każdemu, kto zna ścieżkę.
- Poza repo: sekrety, reguły zapory i dostępu, publiczny dostęp do zasobników.
- Dokumentacja: https://developers.cloudflare.com/workers/configuration/secrets/ · https://developers.cloudflare.com/workers/configuration/routing/workers-dev/

## Dostawcy logowania: Clerk, Auth.js, Better Auth (wzorce B i C)

- Dostawca potwierdza, kim jest użytkownik. O tym, co mu wolno, decyduje kod apki: każda trasa i akcja serwera sama sprawdza sesję i właściciela zasobu. Warstwa pośrednia dostawcy często niczego nie chroni, dopóki kod nie wskaże, które trasy wymagają logowania.
- Rola z pól, które użytkownik może zmienić z przeglądarki, nie jest rolą. W Clerk pole `unsafeMetadata` zapisuje klient, `publicMetadata` tylko serwer.
- Webhook dostawcy, który tworzy i usuwa użytkowników w tabeli apki, wymaga sprawdzenia podpisu tak samo jak webhook płatności.
- Poza repo: dozwolone adresy powrotu, wymagania haseł, potwierdzanie adresu e-mail, drugi składnik.
- Dokumentacja: https://clerk.com/docs/guides/development/webhooks/overview · https://nextjs.org/docs/app/guides/data-security

## Stripe i inni dostawcy płatności

- Podpis webhooka sprawdza się na surowej treści żądania, zanim framework ją przetworzy.
- Dostawca ponawia zdarzenia i nie gwarantuje kolejności: obsługa zapisuje identyfikator zdarzenia i pomija powtórki (moduł „Płatności, kredyty i limity”).
- Klucz publiczny (`pk_`) w kliencie jest w porządku, klucz tajny (`sk_`, `rk_`) tylko na serwerze.
- Poza repo: które zdarzenia są wysyłane na webhook, zakres kluczy ograniczonych.
- Dokumentacja: https://docs.stripe.com/webhooks

## Własny serwer, Docker, Coolify (wzorzec D)

- Docker publikuje porty kontenerów z pominięciem reguł zapory ufw. Dokumentacja Dockera: pakiety są kierowane, zanim zadziałają reguły zapory. Usługę wewnętrzną chroni brak publikacji portu, publikacja na `127.0.0.1` albo zapora u dostawcy serwera.
- Coolify: serwer potrzebuje otwartych portów 22, 80 i 443. Porty panelu (8000, 6001, 6002) można zamknąć, gdy panel działa pod domeną. Publiczne mapowanie portu bazy ma być ograniczone do znanych adresów. Dokumentacja Coolify odradza poleganie na samym ufw.
- W repo: pliki compose, `Dockerfile`, konfiguracja serwera pośredniczącego. Poza repo: zapora, logowanie do serwera, zmienne ustawione w panelu, kopie zapasowe. Odczyt przez SSH: `wlasny-serwer.md`.
- Klucz API Coolify ma zakresy (`read`, `write`, `deploy`, `read:sensitive`): do publikowania z GitHuba wystarcza `deploy`. Klucz API omija drugi składnik logowania.
- Coolify trzyma hasła zaszyfrowane kluczem `APP_KEY`, a n8n własnym kluczem szyfrowania. Kopia bazy bez tego klucza odtwarza się z nieczytelnymi hasłami.
- Limit liczby kopii w Coolify działa na każdy magazyn osobno. Po usunięciu domeny aplikacji etykiety Traefika mogą zostać: wejście sprawdza się próbą.
- Dokumentacja: https://docs.docker.com/engine/network/packet-filtering-firewalls/ · https://coolify.io/docs/knowledge-base/server/firewall

## Expo i React Native (wzorzec E)

- W repo: `app.json` albo `app.config.*` (schemat odnośników, uprawnienia, wyjątki sieciowe, konfiguracja aktualizacji), `eas.json` (kanały wydań), kod logowania.
- Aktualizacje zdalne (EAS Update) podmieniają kod apki bez sklepu: sprawdź, czy kanał produkcyjny jest osobny i czy włączone jest podpisywanie aktualizacji.
- Zmienne z prefiksem `EXPO_PUBLIC_` są w paczce jawnym tekstem.
- Sekrety na urządzeniu: `expo-secure-store`. `AsyncStorage` to zwykły tekst.
- Biblioteki do oczyszczania HTML pisane pod przeglądarkę nie działają w środowisku natywnym: HTML oczyszcza serwer albo apka go nie renderuje.
- Dokumentacja: https://docs.expo.dev/guides/environment-variables/ · https://docs.expo.dev/versions/latest/sdk/securestore/ · https://docs.expo.dev/eas-update/code-signing/ · https://mas.owasp.org/MASVS/ · https://owasp.org/www-project-mobile-top-10/
