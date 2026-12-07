# NIS2 (ustawa o krajowym systemie cyberbezpieczeństwa)

Cały plik to `[Dodatek AI]`: nie pochodzi z materiału kancelarii. Źródłem jest tekst ustawy z 23 stycznia 2026 r. o zmianie ustawy o krajowym systemie cyberbezpieczeństwa (Dz.U. 2026 poz. 252, w życie 3.04.2026), która wdraża dyrektywę NIS2, oraz komunikaty Ministerstwa Cyfryzacji. Stan na 11.2026. Numery artykułów dotyczą ustawy o KSC po zmianie.

Skill nie rozstrzyga, czy firma podlega ustawie. Ustala fakty, wskazuje, od czego to zależy, i przenosi pytanie do briefu.

## Kiedy to sprawdzasz

Zawsze krótko, w etapie 3, na podstawie bloku P z wywiadu. Dla apki tylko dla konsumentów, która nie jest platformą, blok P jest zamknięty i kończysz na jednym zdaniu „raczej nie dotyczy, bo…”. Głębiej wchodzisz w dwóch sytuacjach:

1. firma twórcy może sama być podmiotem kluczowym albo ważnym (krok 1),
2. apkę kupują albo mają kupować firmy objęte ustawą (krok 2). To częstszy przypadek.

## Krok 1: czy firma twórcy może podlegać sama

Trzeba spełnić dwa warunki naraz: rodzaj działalności z załącznika do ustawy i wielkość firmy. Kilka rodzajów działalności podlega bez względu na wielkość [art. 5].

### Rodzaj działalności

Rodzaje bliskie twórcom aplikacji (pełna lista sektorów jest w załącznikach nr 1 i 2 do ustawy):

| Rodzaj podmiotu | Załącznik | Kiedy to może być twórca apki |
|---|---|---|
| Dostawca chmury obliczeniowej | 1 | Usługa daje dostęp do skalowalnych, współdzielonych zasobów obliczeniowych [art. 2 pkt 4e]. Czy aplikacja SaaS mieści się w tej definicji, ocenia prawnik: do briefu jako `[PYTANIE DO PRAWNIKA]` |
| Dostawca usług zarządzanych | 1 | Firma instaluje, utrzymuje albo administruje systemami IT klientów, u nich albo zdalnie [art. 2 pkt 4i]. Dotyczy np. agencji, która wdraża i utrzymuje automatyzacje albo aplikacje u klientów |
| Dostawca usług zarządzanych w zakresie cyberbezpieczeństwa | 1 | Firma świadczy klientom usługi bezpieczeństwa (monitoring, obsługa incydentów). Podlega już od małego przedsiębiorcy [art. 5 ust. 1 pkt 3] |
| Dostawca usług centrum przetwarzania danych, sieci dostarczania treści | 1 | Własna infrastruktura hostingowa oferowana innym |
| Dostawca internetowej platformy handlowej, wyszukiwarki internetowej, platformy sieci usług społecznościowych | 2 | Apka łączy sprzedających z kupującymi, jest wyszukiwarką albo serwisem społecznościowym |
| Dostawca usług DNS, rejestr domen, rejestracja nazw domen, kwalifikowane usługi zaufania | 1 | **Bez względu na wielkość** [art. 5 ust. 1 pkt 4] |
| Sektory tradycyjne: energia, transport, bankowość, ochrona zdrowia, woda, produkcja, żywność, poczta i inne | 1 i 2 | Gdy apka jest tylko narzędziem firmy, która sama działa w takim sektorze |

### Wielkość

- **Średni przedsiębiorca i większy:** co najmniej 50 osób albo ponad 10 mln euro rocznego obrotu lub sumy bilansowej (załącznik I do rozporządzenia 651/2014/UE, do którego odsyła art. 5). Rodzaj z załącznika nr 1 powyżej progów średniego przedsiębiorstwa to podmiot kluczowy, a na poziomie średniego to podmiot ważny. Rodzaj z załącznika nr 2 od średniego w górę to podmiot ważny.
- **Mikro i mali** zwykle nie podlegają, poza wyjątkami z tabeli.
- Wielkość bada się według stanu na dzień sporządzenia sprawozdania finansowego [art. 5 ust. 5]. Przy firmach powiązanych i partnerskich zasady liczenia są odrębne [art. 5 ust. 3 i 6]: do briefu jako pytanie.

### Wynik kroku 1

Jedno z trzech, zawsze z uzasadnieniem z wywiadu:

- **raczej nie dotyczy:** rodzaj działalności spoza załączników albo firma poniżej progów i bez wyjątku,
- **może dotyczyć:** rodzaj działalności pasuje albo jest wątpliwy (SaaS jako chmura, usługi zarządzane) i firma jest przy progu lub powyżej. Do briefu jako `[PYTANIE DO PRAWNIKA]`,
- **dotyczy wprost:** twórca sam to wie (np. jest już w wykazie).

## Krok 2: klient twórcy podlega ustawie

Podmiot kluczowy albo ważny musi zapewnić bezpieczeństwo i ciągłość łańcucha dostaw produktów i usług ICT, od których zależy jego usługa [art. 8 ust. 1 pkt 2 lit. e]. Dostawca aplikacji jest częścią tego łańcucha, więc obowiązki klienta wracają do twórcy jako wymagania w umowie, nawet gdy sam jest mikrofirmą.

Klient zgłasza incydent poważny w krótkich terminach: wczesne ostrzeżenie w 24 godziny od wykrycia, zgłoszenie w 72 godziny, sprawozdanie końcowe w ciągu miesiąca [art. 11 ust. 1 pkt 4, 4a i 4c]. Żeby zdążyć, potrzebuje informacji od dostawcy szybciej.

Sprawdź i zapisz:

| Punkt | Co jest luką |
|---|---|
| Umowa albo regulamin B2B | Brak zasad powiadamiania klienta o incydencie (kto, jak szybko, jakim kanałem) |
| Opis zabezpieczeń | Twórca nie ma czego pokazać w ankiecie bezpieczeństwa klienta. Punktem wyjścia jest lista A-J z `bezpieczenstwo-rodo.md` i raport skilla technicznego, jeśli jest |
| Historia działań | Logi nie pozwalają ustalić, co się stało i kogo dotyczyło (ten sam brak co przy wycieku danych) |
| Podwykonawcy | Twórca nie umie wymienić dostawców, od których zależy działanie apki (lista z etapu 6 to gotowa odpowiedź) |
| Ciągłość działania | Brak kopii zapasowych z testem odtworzenia, brak informacji o dostępności |

Do briefu: którzy klienci (albo typy klientów) są z sektorów objętych ustawą i czego już zażądali w umowach.

## Krok 3: co odnotować, gdy firma może podlegać wprost

Nie oceniasz wykonania obowiązków. Do briefu wpisujesz fakty i terminy, żeby prawnik widział skalę:

- wpis do wykazu podmiotów kluczowych i ważnych: dla firm, które spełniały kryteria w dniu wejścia ustawy w życie, termin minął 3.10.2026,
- wdrożenie obowiązków, w tym systemu zarządzania bezpieczeństwem informacji [art. 8]: do 3.04.2027,
- zgłaszanie incydentów poważnych do CSIRT sektorowego: 24 godziny, 72 godziny, miesiąc [art. 11],
- odpowiedzialność kierownika podmiotu, także gdy obowiązki powierzył innej osobie [art. 8c],
- audyt bezpieczeństwa dla podmiotów kluczowych: pierwszy do 3.04.2028, potem co najmniej raz na trzy lata,
- kary pieniężne możliwe od 3.04.2028; dla podmiotu kluczowego do 10 mln euro albo 2% przychodów, nie mniej niż 20 000 zł [art. 73 ust. 3], dla podmiotu ważnego do 7 mln euro [art. 73 ust. 4]; termin z przepisu przejściowego art. 35 ustawy zmieniającej.

## Dokumenty

NIS2 nie zmienia regulaminu ani polityki prywatności dla konsumentów. Wchodzi do umów z firmami: klauzule o incydentach, audycie, podwykonawcach i poziomie zabezpieczeń. Ich brzmienie ustala prawnik.

## Gdzie to trafia w wyniku

- **Raport luk:** jedna luka, tylko gdy wynik to „może dotyczyć”, „dotyczy wprost” albo gdy klienci są z sektorów objętych ustawą, a umowa nie ma zasad dotyczących incydentów.
- **Brief:** sekcja „Profil firmy i cyberbezpieczeństwo” z odpowiedziami z bloku P, wynikiem kroku 1 i ustaleniami z kroku 2.
- Gdy wynik to „raczej nie dotyczy”: jedno zdanie w briefie z powodem, bez luki w raporcie.
