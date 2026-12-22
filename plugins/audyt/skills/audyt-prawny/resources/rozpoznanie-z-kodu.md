# Etap 1: rozpoznanie z kodu

Cel: zebrać fakty, których twórca nie poda w rozmowie, bo ich nie pamięta albo nie uważa za ważne. Kancelaria prosi o repozytorium z tego samego powodu [Nagranie ok. 44:00]. Technologia determinuje obowiązki, nie odwrotnie [Slajd 6].

Przy każdym ustaleniu zapisz plik i linię, z której je masz. Czego nie da się ustalić z kodu, przenieś do wywiadu.

Brak funkcji (usuwanie konta, checkboxy, zgoda na analitykę, czyszczenie starych danych) zgłaszasz dopiero po przeszukaniu całego repo po nazwach polskich i angielskich, razem z backendem i migracjami. Gdy piszesz, że coś jest czyszczone albo zapisywane automatycznie, wskaż kod, który to robi: sama tabela w schemacie tego nie dowodzi. Kasowania szukasz też w funkcjach, które zerują pole przy innej okazji (`update … set pole = null` przy logowaniu, przenoszeniu danych, zamknięciu konta), nie tylko w zadaniach cyklicznych.

Zbiór danych osobowych leżący w repo albo na dysku projektu (pobrane posty, zrzut, eksport) liczysz w całym katalogu: wszystkie przebiegi pobierania, kopie i pliki pochodne (wybór do danych testowych, zrzuty ekranu), osobno rekordy różne i powtórzone. Liczbę z jednego pliku podpisujesz jako liczbę z jednego pliku.

Stan docelowy czytasz także z repo: backlog, plan wdrożenia, lista zadań. Planowana funkcja (kody rabatowe, opinie, płatności, AI) otwiera ten sam blok wywiadu co funkcja w kodzie.

## Co ustalić

| Obszar | Gdzie szukać | Co zapisać |
|---|---|---|
| **Platforma** | `app.json`/`eas.json` (Expo), `package.json`, konfiguracja hostingu, manifesty | Mobilna (iOS, Android), webowa, desktopowa, rozszerzenie przeglądarki. Identyfikator pakietu, wydawca |
| **Konta i logowanie** | Kod auth, migracje tabel użytkowników, dostawcy logowania | Czy konto jest obowiązkowe, e-mail i hasło czy logowanie przez Apple/Google, MFA, sesje |
| **Zbierane dane** | Migracje bazy, schematy, formularze, typy | Każda kolumna z danymi osoby. Pola tekstowe wolnego wpisu (ryzyko danych o zdrowiu i danych osób trzecich) |
| **Treści użytkowników** | Upload plików, storage, komentarze, profile publiczne | Czy użytkownik wgrywa pliki, publikuje treści, widzi innych użytkowników |
| **Płatności** | SDK (RevenueCat, Stripe, PayU, Przelewy24), webhooki, ekran zakupu | Model (subskrypcja, jednorazowo, prowizja), kto pobiera pieniądze, **czy apka trzyma albo przekazuje pieniądze między stronami** |
| **Integracje zewnętrzne** | `package.json`, zmienne środowiskowe, wywołania HTTP | Każdy dostawca: e-mail, SMS, storage, płatności, księgowość, kalendarz, podpis, monitoring błędów, analityka, modele AI [Slajd 24] |
| **AI** | SDK i wywołania OpenAI, Anthropic, Google, OpenRouter, Replicate | Jaki model, przez kogo (bezpośrednio czy agregator), jakie dane idą do modelu, czy wynik wpływa na decyzje o człowieku, czy funkcja ma naszą markę |
| **Analityka i reklama** | PostHog, Google Analytics, Pixel Meta, Firebase, AppsFlyer | Kiedy SDK startuje (przed zgodą czy po), autocapture, nagrywanie sesji, adres IP, identyfikacja użytkownika |
| **Treści osadzone i zasoby z cudzych serwerów** | Znaczniki `iframe`, `img`, `script`, `link` i `video` z adresem zewnętrznym, odtwarzacze wideo, mapy, czcionki, miniatury, awatary pobierane od dostawcy logowania, lista dozwolonych źródeł w nagłówku CSP | Każdy zewnętrzny serwer, z którym przeglądarka użytkownika łączy się przy samym wejściu na stronę: dostaje jego adres IP, zanim użytkownik na cokolwiek się zgodzi. Każdy trafia na listę dostawców, także gdy apka nie wysyła mu żadnych danych z bazy. Domeny z nagłówka CSP (`connect-src`, `img-src`, `style-src`, `font-src`, `frame-src`, `script-src`) to lista kandydatów: każdą przypisujesz do dostawcy w tabeli albo piszesz, dlaczego odpada (częsty przeoczony przypadek: czcionki z serwerów Google) [Instrukcja cookies, rozdz. 7] |
| **Cookies własne i pamięć przeglądarki** | `Set-Cookie`, `document.cookie`, `localStorage`, `sessionStorage`, `indexedDB`, biblioteki stanu z zapisem na dysk | Dla każdego klucza: nazwa, co zawiera, kiedy powstaje (wejście na stronę czy użycie funkcji), jak długo żyje, co go usuwa, czy jest w polityce. Szukaj na każdej trasie, która go zapisuje: czas życia bywa zmieniony tylko w jednym miejscu |
| **Wysyłka z serwera do reklam i analityki** | Conversions API, Measurement Protocol, webhooki do n8n i Make, integracje koszyka, pola `fbclid`, `fbp`, `utm_*` w formularzach | Skąd serwer zna zgodę użytkownika i czy brak informacji blokuje wysyłkę. Skan przeglądarki tego nie pokaże |
| **Logi i monitoring błędów** | Sentry, LogRocket, `console.log`, logi serwera | `sendDefaultPii`, `beforeSend`, nagrywanie sesji, co trafia do komunikatów błędów |
| **Historia działań** | Tabele audit log, triggery, wersjonowanie rekordów | Czy da się ustalić, kto i kiedy otworzył lub zmienił dane (potrzebne przy wycieku) [Slajd 22] |
| **Region i hosting** | Konfiguracja Supabase/Firebase/chmury, `docker-compose`, Coolify | Kraj serwerów. „Region Europe” to za mało, liczy się konkretne państwo UE [Audyt DPA Supabase, pkt 4] |
| **Usuwanie konta** | Ekran ustawień, funkcje backendu | Czy istnieje, co dokładnie usuwa, co zostaje (komentarze, dowody, kolejka maili), czy pliki da się wydać przed usunięciem |
| **Kasowanie po terminie** | Zadania cykliczne, funkcje SQL, ustawienia dostawców | Dla każdego zbioru danych: co go kasuje i po jakim czasie (`przechowywanie-i-usuwanie.md`) |
| **Maile po rejestracji i zakupie** | Szablony wiadomości, wywołania dostawcy poczty | Czy wychodzi potwierdzenie umowy z załączonym regulaminem, czy tylko link aktywacyjny |
| **Moderacja** | Formularz zgłoszenia, panel administratora, statusy treści i kont | Czy jest zgłoszenie bez konta, uzasadnienie, przywrócenie, zawieszenie konta (`tresci-uzytkownikow.md`) |
| **Powiadomienia** | Push, e-mail transakcyjny, newsletter | Funkcjonalne czy marketingowe. Marketingowe wymagają zgody, funkcjonalne nie |
| **Uprawnienia urządzenia** | Manifest Androida, `Info.plist`, `app.json` | Lokalizacja, kamera, kontakty, zdrowie, mikrofon [Dodatek AI] |
| **Dokumenty w apce** | Ekran rejestracji, zakupu, ustawień, stopka strony | Gdzie są linki do regulaminu i polityki, jakie checkboxy, jaka treść przycisku zakupu |
| **Sekrety i dane w repo** | `.env*`, historia git, seedy, fixtury testowe | Prawdziwe dane osobowe w danych testowych to najczęstsze i najłatwiej naprawialne naruszenie [Slajd 23] |

## Wynik etapu

### Mapa danych

Tabela: kategoria danych → skąd (formularz, logowanie, automatycznie) → cel → gdzie trafia (baza, dostawca) → kto ma dostęp → jak długo.

### Lista podmiotów przetwarzających

Każdy dostawca, który dostaje dane osobowe: nazwa, usługa, jakie dane, region. Ta lista idzie do etapu 6 i jest porównywana z polityką prywatności w etapie 4.

### Minimalizacja

Zaznacz dane, dla których nie widać celu w kodzie. Kancelaria rekomenduje nie zbierać danych bez dobrego uzasadnienia, bo każde trzeba potem uzasadnić [Nagranie 14:36, Slajd 5]. Najskuteczniejsze zabezpieczenie to dane, których nie zbierasz.
