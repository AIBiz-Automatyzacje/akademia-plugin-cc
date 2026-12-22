# Krok 1: rozpoznanie budowy

Cel: wiedzieć, kto w tej apce pilnuje dostępu do danych i gdzie działa kod z sekretami. Od tego zależy, które sprawdzenia mają sens. Apka, w której przeglądarka pyta bazę bezpośrednio, i apka z własnym serwerem mają te same kategorie błędów w zupełnie innych miejscach.

## Trzy pytania, które zawsze dają odpowiedź

Działają także przy technologii, której nie ma w tabeli:

1. **Kto rozmawia z bazą?** Klient (przeglądarka, telefon) bezpośrednio, czy tylko kod na serwerze?
2. **Gdzie działa kod, który zna sekrety?** Własny serwer, funkcje u dostawcy, czy (błędnie) klient?
3. **Co jest osiągalne z internetu?** Adresy, porty, pliki, panele.

## Sygnały w repo

| Sygnał | Co oznacza | Wzorzec |
|---|---|---|
| Biblioteka klienta bazy używana w kodzie przeglądarki albo apki mobilnej (`@supabase/supabase-js`, `firebase`, `pocketbase`, `appwrite`, `convex`), pliki reguł (`supabase/migrations/` z politykami, `firestore.rules`, `storage.rules`) | Klient pyta bazę bezpośrednio, dostępu pilnują reguły w bazie | A |
| Trasy API i kod serwera (`app/api/**/route.*`, `pages/api/`, `server/`, `src/routes/`), frameworki serwerowe (Next, Nuxt, SvelteKit, Remix, Hono, Express, Fastify, Nest, FastAPI, Django, Flask, Laravel, Rails), ORM (Prisma, Drizzle, TypeORM, SQLAlchemy) | Własny backend, dostępu pilnuje kod | B |
| Katalogi funkcji (`supabase/functions/`, `netlify/functions/`, `functions/`, `api/` w projekcie na Vercelu), `wrangler.toml`, zadania cykliczne w `vercel.json` albo `netlify.toml` | Funkcje serverless, każda z własnym adresem | C |
| `Dockerfile`, `docker-compose*.yml`, `Caddyfile`, `nginx.conf`, `fly.toml`, `render.yaml`, `Procfile`, skrypty wdrożeniowe, wzmianki o VPS, Coolify, Dokploy, Portainerze | Własny serwer i kontenery | D |
| `app.json` albo `app.config.*` z Expo, katalogi `ios/` i `android/`, React Native, Flutter (`pubspec.yaml`), Capacitor | Apka mobilna | E |

Do tego zanotuj, bo zmieniają zakres sprawdzeń:

- **Logowanie:** dostawca (Supabase Auth, Firebase Auth, Clerk, Auth.js, Better Auth) czy własne (tabela sesji, tokeny JWT, hasła w bazie).
- **Płatności:** Stripe, RevenueCat, Przelewy24, PayU i ich webhooki.
- **AI:** biblioteki dostawców modeli, gdzie jest klucz, kto może wywołać funkcję, która kosztuje, czy model ma narzędzia, pamięć albo wyszukiwanie w dokumentach.
- **Organizacje i zespoły:** tabele członkostwa, role w ramach grupy, udostępnianie, eksport, kosz.
- **Automatyzacja wydań:** `.github/workflows/`, inne pliki CI, Terraform.
- **Pliki od użytkowników:** przesyłanie, zasobniki, publiczne adresy.
- **Poczta i powiadomienia:** dostawca, szablony z danymi użytkownika, formularze, po których apka wysyła mail na adres wpisany przez kogoś z zewnątrz.
- **Dowody i dokumenty:** zapis akceptacji regulaminu, zgód i oświadczeń, wersje dokumentów.
- **Wyniki i oceny:** quizy, egzaminy, certyfikaty, rankingi, limity czasu.
- **Zadania w tle:** kolejki, cron, skrypty migracyjne i seedy.
- **Hosting statyczny i nagłówki:** `vercel.json`, `netlify.toml`, `_headers`, `firebase.json`, konfiguracja serwera pośredniczącego. Tam ustawia się nagłówki bezpieczeństwa.
- **Podział na klienta i serwer:** które katalogi trafiają do paczki klienta. To rozstrzyga, czy zmienna albo klucz są publiczne.
- **Monorepo:** każdy pakiet i każda aplikacja osobno, wspólne biblioteki raz.
- **Profil stacku ze startera:** jeśli jest `.claude/stack/profil.json`, przeczytaj go, zamiast zgadywać.

## Mapa aplikacji (wynik kroku)

Krótka, do wklejenia do raportu:

```markdown
- Klient: [przeglądarka / apka mobilna / oba], [framework]
- Dane: [baza, gdzie stoi], [kto z nią rozmawia]
- Kod z sekretami: [gdzie działa]
- Logowanie: [dostawca albo własne]
- Z zewnątrz osiągalne: [adresy, funkcje, webhooki, porty]
- Płatne usługi wywoływane przez apkę: [lista]
- Wzorce: [A, B, C, D, E]
- Moduły funkcji: [renderowanie na serwerze / płatności i limity / funkcje AI / organizacje i kopie danych / logowanie i konta / automatyzacja wydań / publiczna treść użytkowników / formularze i maile / dowody zgód i umów / wyniki, oceny i certyfikaty]
- Najcenniejsze w tej apce: [dane, pieniądze, klucz płatnej usługi, reputacja domeny: jedno zdanie]
```

Ostatnia linia ustawia priorytet kroku 3: od tego zaczynasz reguły produktu i temu poświęcasz najwięcej czytania.

Czego nie da się ustalić z repo (gdzie stoi produkcja, co jest ustawione w panelu), odczytujesz u dostawcy w kroku 9, a gdy się nie da, wpisujesz do „Do sprawdzenia ręcznie”. O nic nie pytasz.

## Gdy repo jest niepełne

Sam frontend bez backendu, sam eksport z narzędzia do budowania apek, brak migracji bazy: audytujesz to, co jest, a w raporcie w „Czego audyt nie objął” piszesz wprost, której części nie widziałeś. Reguły bazy trzymane tylko w panelu dostawcy to częsty przypadek: nie zgadujesz ich treści, tylko wpisujesz do „Do sprawdzenia ręcznie” z instrukcją, gdzie je znaleźć.
