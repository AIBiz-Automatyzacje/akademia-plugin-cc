# Etap 6a: podmioty przetwarzające i umowy powierzenia

Każda integracja to kolejny podmiot przetwarzający [Slajd 24]. Twórca apki nie jest jedynym, kto ma dostęp do danych: trzeba zidentyfikować każdy podmiot i zdecydować, czy to powierzenie, udostępnienie czy odrębny administrator [Nagranie 23:00].

## Pytania do każdej pozycji z listy z etapu 1

[Slajd 24, Audyty DPA kancelarii]

1. **Jakie dokładnie dane tam trafiają?** Z kodu, nie z deklaracji. Przy monitoringu błędów i analityce sprawdź konfigurację SDK.
2. **Czy mogą tam trafić dane wrażliwe?** (np. z komunikatów błędów, nagrywania sesji, wolnych pól tekstowych)
3. **Jaka jest rola dostawcy?** Podmiot przetwarzający (procesor) czy odrębny administrator. U tego samego dostawcy rola może być różna dla różnych produktów: np. Google Ads i Google Analytics wymagają odrębnej kwalifikacji, a usługa AI musi być na liście usług objętych umową [Audyt DPA Google, pkt 4].
4. **Czy umowa powierzenia (DPA) jest zawarta i jest na to dowód?** Część dostawców wymaga osobnego przystąpienia, samo korzystanie z usługi nie wystarcza (np. Sentry) [Audyt DPA Sentry, pkt 7]. Akceptacja kliknięciem jest w porządku, jeśli zachowasz datę i treść, najlepiej w PDF [Nagranie 48:06].
5. **Gdzie są dane?** Konkretne państwo UE, nie ogólny „region Europe”. Region UE nie wyklucza dostępu z USA ani dalszych transferów, więc transfery poza EOG trzeba udokumentować [Audyt DPA Supabase, pkt 4-5; Audyt DPA Sentry, pkt 7].
6. **Czy dostawca korzysta z dalszych podwykonawców i czy zapisałeś się na powiadomienia o zmianach ich listy?** Termin na sprzeciw bywa krótki (np. 5 dni) [Audyt DPA Supabase, pkt 6].
7. **Czy da się go skonfigurować tak, żeby danych nie dostawał albo dostawał mniej?** [Slajd 24]
8. **Czy usuwa dane po zakończeniu współpracy i w jakim terminie** (także z kopii i logów)? [Slajd 24, Audyty DPA]
9. **Czy dostawca może używać danych do własnych celów** (dane zagregowane, „dodatkowe wykorzystanie”)? To trzeba odnotować [Audyt DPA Sentry pkt 3.14, Supabase pkt 6].

Ograniczenia odpowiedzialności w regulaminie dostawcy mają znaczenie biznesowe, ale same w sobie nie są niezgodnością z art. 28 RODO [Audyty DPA Google, Sentry, Supabase].

## Ustawienia techniczne z audytów kancelarii

Konkretne zalecenia z audytów dla Nawykometru (stan na 08.2026). Sprawdź w kodzie i w konfiguracji, jeśli apka używa danego narzędzia. Warunki dostawców się zmieniają: przy zaleceniu podaj datę źródła.

**Supabase** [Audyt DPA Supabase, pkt 8]
- Region w konkretnym państwie UE, MFA na koncie, Row Level Security, jak najmniej danych osobowych w logach i zgłoszeniach do supportu.
- Kopia DPA i Terms z dnia rozpoczęcia korzystania, zapis na powiadomienia o podwykonawcach, udokumentowane transfery poza EOG, zasady usuwania danych i backupów.

**Sentry** [Audyt DPA Sentry, pkt 5-6, 9]
- Dowód przystąpienia do DPA, region UE, `sendDefaultPii` wyłączone, Data Scrubber i `beforeSend` z filtrowaniem, test danych faktycznie wysyłanych przez SDK, najkrótsza sensowna retencja.
- Źródła danych osobowych w Sentry: komunikaty błędów, URL i parametry, nagłówki, dane formularzy, breadcrumbs, logi, załączniki, nagrywanie sesji.
- Nagrywanie sesji (Session Replay): zostawić maskowanie, wykluczyć ekrany logowania, płatności, profilu i formularze z danymi osobowymi.

**PostHog i inna analityka produktowa** [Audyt DPA PostHog, pkt 9-16]
- SDK uruchamiane dopiero po zgodzie, do tego czasu całkiem nieaktywne. Odmowa nie ogranicza podstawowych funkcji.
- Po wycofaniu zgody: zatrzymać wysyłanie, wyłączyć SDK, usunąć lokalny identyfikator i stan, nie łączyć dalszej aktywności z wcześniejszym profilem.
- Odrzucanie adresu IP („Discard client IP data”), ograniczenie automatycznych właściwości urządzenia do używanych.
- Nazwy zdarzeń i kategorie nie mogą zdradzać danych o zdrowiu (art. 9 RODO).
- Kontrasygnowana DPA, dokumentacja chmury UE. Polityka prywatności opisuje zakres analityki, zgodę jako podstawę i sposób wycofania.

**Google** [Audyt DPA Google, pkt 7]
- Ustalić konkretną usługę i plan, potwierdzić, że jest na liście „Processor Services”, zachować dowód obowiązywania DPA, wskazać właściwą spółkę Google.
- Nową usługę Google (zwłaszcza AI, reklamy, analitykę) oceniać od nowa.

**Apple** [Audyt DPA Apple, pkt 6]
- Kopia zaakceptowanej umowy Apple Developer Program. Udokumentować iCloud i CloudKit, jeśli są używane, z zasadami usuwania.
- Ocena do powtórzenia, gdy apka zacznie przetwarzać dane dzieci, zdrowotne, dokładną lokalizację albo dane na dużą skalę.

**Dostawcy modeli AI** [Nagranie 55:09, 56:04]
- Umowa powierzenia i ocena dostawcy (bezpieczeństwo, kraj serwerów).
- Przekazywanie dokumentów z danymi osobowymi do API modelu wymaga celu, który to uzasadnia. Tam, gdzie się da, szyfrowanie albo maskowanie danych przed wysłaniem.
- Ogólnodostępne czaty konsumenckie (bez DPA) nie nadają się do przetwarzania danych klientów.

## Wynik etapu

Tabela: dostawca → rola → dane → region → DPA (jest z dowodem / jest bez dowodu / brak / nie wiadomo) → konfiguracja (OK / do poprawy z plikiem i linią) → w polityce prywatności (tak / nie / opis niezgodny).
