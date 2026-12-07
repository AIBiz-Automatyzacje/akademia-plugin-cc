# Krok 6: OWASP Top 10:2025 i numery CWE

Dwie rzeczy naraz: przejście kontrolne po dziesięciu kategoriach i słownik numerów CWE do oznaczania znalezisk.

- **OWASP Top 10** to lista dziesięciu najczęstszych klas błędów w aplikacjach webowych. Wydanie 2025: https://top10.owasp.org/2025/
- **CWE** (MITRE) to katalog typów błędów. Numer CWE mówi, jakiego rodzaju błąd popełniono we własnym kodzie. Nazwy i przypisania poniżej sprawdzone 12.11.2026 na cwe.mitre.org i na stronach kategorii OWASP.
- **CVE** to numer konkretnej, znanej dziury w konkretnej wersji cudzego oprogramowania. Własny kod dostaje CWE, biblioteka dostaje CVE (`zaleznosci.md`).

## Przejście kontrolne

Dla każdej kategorii jedna z odpowiedzi: **czysto** (sprawdzone, bez znalezisk), **znaleziska** (numery z raportu), **nie dotyczy**, **nie ustalono** (z powodem: czego nie dało się przeczytać albo odczytać). Tabela trafia do raportu.

Tabelę wypełniasz z tego, co już wiesz po krokach 3-5 i modułach funkcji. Jeden wiersz to jedno zdanie, nie akapit. Krok ma złapać kategorię, której nikt nie dotknął, a nie wytworzyć dziesięć uzasadnień. Kategoria, której nie dotknąłeś, dostaje „nie ustalono”, nie „czysto”.

| Kategoria | Pytanie prostym językiem | Gdzie to sprawdzasz |
|---|---|---|
| A01:2025 Broken Access Control | Czy ktoś może zobaczyć albo zmienić coś, co nie jest jego? | Krok 3, wzorce A, B, C |
| A02:2025 Security Misconfiguration | Czy coś jest ustawione zbyt szeroko albo zostawione domyślnie? | Część wspólna (konfiguracja), wzorzec D, bierne sprawdzenie |
| A03:2025 Software Supply Chain Failures | Czy apka używa cudzych elementów ze znanymi dziurami albo z niepewnego źródła? | `zaleznosci.md`, skanery |
| A04:2025 Cryptographic Failures | Czy dane i hasła są szyfrowane i losowane jak należy? | Wzorce B i D (hasła, tokeny, HTTPS) |
| A05:2025 Injection | Czy tekst od użytkownika może zostać wykonany jako polecenie? | Część wspólna (wejście) |
| A06:2025 Insecure Design | Czy sama konstrukcja funkcji umożliwia nadużycie, nawet gdy kod jest poprawny? | Krok 3, blok „Nadużycie funkcji przez zwykłego użytkownika” z części wspólnej wzorców, pieniądze, limity, przesyłanie plików. „Czysto” dopiero po przejściu tego bloku dla każdej funkcji, która coś liczy, ogranicza albo zatwierdza |
| A07:2025 Authentication Failures | Czy da się podszyć pod kogoś albo zgadnąć dostęp? | Wzorce B, C, E (logowanie, sesje) |
| A08:2025 Software or Data Integrity Failures | Czy apka ufa danym albo kodowi, których pochodzenia nie sprawdziła? | Webhooki, masowe przypisanie pól, importy bez wersji |
| A09:2025 Security Logging and Alerting Failures | Czy po włamaniu da się ustalić, co się stało, i czy logi same nie są wyciekiem? | Logi, monitoring błędów |
| A10:2025 Mishandling of Exceptional Conditions | Co robi apka, gdy coś pójdzie nie tak: odmawia czy przepuszcza? | Obsługa błędów przy uprawnieniach, komunikaty błędów |

## Słownik CWE

Kategoria w nawiasie pochodzi ze stron OWASP Top 10:2025. Używaj najbardziej szczegółowego numeru, który pasuje; ogólne (CWE-284, CWE-287, CWE-20) tylko gdy nic precyzyjniejszego nie pasuje.

**Kontrola dostępu (A01)**
- CWE-862 Missing Authorization: brak sprawdzenia uprawnień.
- CWE-863 Incorrect Authorization: sprawdzenie jest, ale błędne.
- CWE-639 Authorization Bypass Through User-Controlled Key: cudzy rekord po zmianie identyfikatora.
- CWE-285 Improper Authorization · CWE-284 Improper Access Control: ogólne.
- CWE-200 Exposure of Sensitive Information to an Unauthorized Actor · CWE-359 Exposure of Private Personal Information · CWE-201 Insertion of Sensitive Information Into Sent Data.
- CWE-22 Path Traversal: wyjście poza katalog przez ścieżkę z wejścia.
- CWE-352 Cross-Site Request Forgery.
- CWE-601 URL Redirection to Untrusted Site.
- CWE-918 Server-Side Request Forgery.
- CWE-424 Improper Protection of Alternate Path: ta sama operacja dostępna drugą drogą, która omija kontrolę.
- CWE-668 Exposure of Resource to Wrong Sphere: usługa wystawiona tam, gdzie nie powinna.
- CWE-552 Files or Directories Accessible to External Parties · CWE-538 · CWE-540 Inclusion of Sensitive Information in Source Code · CWE-497 Exposure of Sensitive System Information.
- CWE-732 Incorrect Permission Assignment for Critical Resource.
- CWE-1275 Sensitive Cookie with Improper SameSite Attribute.
- CWE-1220 Insufficient Granularity of Access Control: reguła chroni wiersz, a nie pole albo kopię danych.
- CWE-488 Exposure of Data Element to Wrong Session · CWE-524 Use of Cache Containing Sensitive Information: dane jednego użytkownika oddane drugiemu z pamięci podręcznej.
- CWE-212 Improper Removal of Sensitive Information Before Storage or Transfer: eksport albo urządzenie z danymi, które miały zniknąć.
- CWE-204 Observable Response Discrepancy: odpowiedź zdradza, czy konto albo zasób istnieje.
- CWE-441 Unintended Proxy or Intermediary: apka albo narzędzie modelu wykonuje cudzą prośbę na własnych uprawnieniach.
- CWE-926 Improper Export of Android Application Components.

**Konfiguracja (A02)**
- CWE-942 Permissive Cross-domain Security Policy with Untrusted Domains (CORS).
- CWE-614 Sensitive Cookie in HTTPS Session Without 'Secure' Attribute · CWE-1004 Sensitive Cookie Without 'HttpOnly' Flag · CWE-315 Cleartext Storage of Sensitive Information in a Cookie.
- CWE-16 Configuration: ogólne.
- CWE-489 Active Debug Code: trasy i tryby pomocnicze zostawione na produkcji.

**Łańcuch dostaw (A03)**
- CWE-1395 Dependency on Vulnerable Third-Party Component.
- CWE-1104 Use of Unmaintained Third Party Components.

**Kryptografia (A04)**
- CWE-319 Cleartext Transmission of Sensitive Information.
- CWE-321 Use of Hard-coded Cryptographic Key.
- CWE-327 Use of a Broken or Risky Cryptographic Algorithm · CWE-326 Inadequate Encryption Strength · CWE-328 Use of Weak Hash.
- CWE-916 Use of Password Hash With Insufficient Computational Effort.
- CWE-330 Use of Insufficiently Random Values.
- CWE-347 Improper Verification of Cryptographic Signature.

**Wstrzyknięcia (A05)**
- CWE-89 SQL Injection · CWE-78 OS Command Injection · CWE-94 Code Injection · CWE-79 Cross-site Scripting.
- CWE-20 Improper Input Validation · CWE-116 Improper Encoding or Escaping of Output.

**Projekt (A06)**
- CWE-799 Improper Control of Interaction Frequency: limit, który da się obejść albo zresetować.
- CWE-837 Improper Enforcement of a Single, Unique Action: działanie „raz na osobę” da się powtórzyć.
- CWE-841 Improper Enforcement of Behavioral Workflow: kroki da się wykonać w innej kolejności albo pominąć.
- CWE-434 Unrestricted Upload of File with Dangerous Type.
- CWE-602 Client-Side Enforcement of Server-Side Security.
- CWE-183 Permissive List of Allowed Inputs: lista dozwolonych wartości przepuszcza za dużo.
- CWE-472 External Control of Assumed-Immutable Web Parameter: cena albo plan z klienta.
- CWE-269 Improper Privilege Management.
- CWE-522 Insufficiently Protected Credentials · CWE-256 Plaintext Storage of a Password · CWE-312 Cleartext Storage of Sensitive Information · CWE-311 Missing Encryption of Sensitive Data.
- CWE-1021 Improper Restriction of Rendered UI Layers or Frames.
- CWE-362 Concurrent Execution using Shared Resource with Improper Synchronization · CWE-367 Time-of-check Time-of-use (TOCTOU) Race Condition: dwa żądania naraz zużywają ten sam zasób.
- CWE-1284 Improper Validation of Specified Quantity in Input: ujemna albo zerowa ilość, kwota, liczba sztuk.

**Uwierzytelnianie (A07)**
- CWE-306 Missing Authentication for Critical Functionality.
- CWE-287 Improper Authentication: ogólne.
- CWE-307 Improper Restriction of Excessive Authentication Attempts.
- CWE-798 Use of Hard-coded Credentials · CWE-259 Use of Hard-coded Password · CWE-1392 Use of Default Credentials.
- CWE-521 Weak Password Requirements · CWE-640 Weak Password Recovery Mechanism · CWE-620 Unverified Password Change.
- CWE-384 Session Fixation · CWE-613 Insufficient Session Expiration.
- CWE-346 Origin Validation Error · CWE-295 Improper Certificate Validation.
- CWE-294 Authentication Bypass by Capture-replay: to samo podpisane zdarzenie przyjęte drugi raz.
- CWE-807 Reliance on Untrusted Inputs in a Security Decision: decyzja oparta na nagłówku albo polu, które ustawia klient.

**Integralność (A08)**
- CWE-345 Insufficient Verification of Data Authenticity: webhook bez podpisu.
- CWE-915 Improperly Controlled Modification of Dynamically-Determined Object Attributes: masowe przypisanie pól.
- CWE-502 Deserialization of Untrusted Data.
- CWE-829 Inclusion of Functionality from Untrusted Control Sphere · CWE-494 Download of Code Without Integrity Check.
- CWE-1427 Improper Neutralization of Input Used for LLM Prompting: tekst z zewnątrz steruje modelem.
- CWE-1426 Improper Validation of Generative AI Output: odpowiedź modelu użyta bez sprawdzenia.

**Logi (A09)**
- CWE-532 Insertion of Sensitive Information into Log File.
- CWE-778 Insufficient Logging · CWE-223 Omission of Security-relevant Information · CWE-117 Improper Output Neutralization for Logs.

**Sytuacje wyjątkowe (A10)**
- CWE-636 Not Failing Securely: przy błędzie przepuszcza.
- CWE-209 Generation of Error Message Containing Sensitive Information.
- CWE-754 Improper Check for Unusual or Exceptional Conditions · CWE-755 Improper Handling of Exceptional Conditions · CWE-703.

**Poza przypisaniem OWASP 2025** (w raporcie pokaż pod A06)
- CWE-770 Allocation of Resources Without Limits or Throttling: brak limitu, także kosztów płatnych usług.
- CWE-250 Execution with Unnecessary Privileges.
- CWE-939 Improper Authorization in Handler for Custom URL Scheme: odnośniki do apki mobilnej.
- CWE-184 Incomplete List of Disallowed Inputs: lista zabronionych wartości czegoś nie przewidziała.

Gdy potrzebujesz numeru spoza słownika, sprawdź nazwę na https://cwe.mitre.org/ i nie wpisuj numeru z pamięci.

## Inne listy OWASP

Top 10 to ranking najczęstszych klas błędów, nie lista kontrolna. Gdy apka ma API, funkcje AI albo wersję mobilną, sprawdzenia z tego skilla pokrywają też najczęstsze punkty trzech list branżowych. W raporcie podajesz je tylko jako dalszą lekturę, bez deklarowania zgodności:

- OWASP API Security Top 10 (2023), https://owasp.org/API-Security/ : uprawnienia do pól odpowiedzi i zapisu, limity zasobów, stare wersje tras, zaufanie do danych z cudzych API (wzorzec B, moduły 1, 2 i 4).
- OWASP Top 10 for LLM Applications (2025), https://genai.owasp.org/llm-top-10/ : wstrzyknięcie poleceń, nadmierne uprawnienia narzędzi, wyciek polecenia systemowego, słabości wyszukiwania w dokumentach, nieograniczone zużycie (moduł 3).
- OWASP MASVS, https://mas.owasp.org/MASVS/ : przechowywanie, komunikacja, logowanie, interakcja z platformą (wzorzec E).
- OWASP ASVS 5.0, https://asvs.owasp.org/ : pełna lista wymagań do weryfikacji aplikacji webowej, gdy twórca potrzebuje audytu pod wymagania klienta albo certyfikację.

