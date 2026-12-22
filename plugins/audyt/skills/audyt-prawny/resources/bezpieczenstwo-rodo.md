# Etap 6b: bezpieczeństwo danych jako obowiązek RODO

RODO wymaga nie tylko zbierania jak najmniej danych, ale też przechowywania ich w bezpieczny sposób. Kopie zapasowe i szyfrowanie są częścią tego obowiązku i projektuje się je razem z apką [Nagranie 39:32].

To nie jest audyt bezpieczeństwa kodu (podatności, OWASP). Robi go osobny skill `audyt-bezpieczenstwa`: jeśli jego raport jest już w repo, weź z niego ustalenia do punktów C, D, F i G i odeślij do niego (fakty o kontach administratorów i dostępach muszą się zgadzać z jego załącznikiem: jedno wspólne konto admina to nie „osobne konta”), a jeśli go nie ma, napisz w „Czego audyt nie sprawdził”, że kod nie był badany pod kątem podatności. Tu sprawdzasz, czy apka i zespół spełniają to, o co pyta kancelaria przed napisaniem dokumentów i co trzeba będzie wykazać przy incydencie.

## Lista pytań kancelarii A-J [Slajd 27]

Przy każdym punkcie: co widać w kodzie, co trzeba dopytać, co jest luką.

| | Obszar | Pytania |
|---|---|---|
| **A** | Architektura i przechowywanie | Chmura czy własny serwer, kraj serwerów, oddzielenie danych różnych klientów |
| **B** | Dane zapisywane w systemie | Zakres, dane wrażliwe, logi, zgłoszenia do supportu |
| **C** | Logowanie i hasła | Wymagania dla haseł, MFA, blokada po nieudanych próbach, wylogowanie po bezczynności |
| **D** | Dostęp Twojego zespołu | Kto wchodzi do produkcji, na jakich zasadach, za czyją zgodą |
| **E** | Historia działań | Rejestr działań (audit log), wersje wpisów, wykrywanie nietypowych działań |
| **F** | Szyfrowanie i ochrona | Transmisja, baza, pliki, kopie, dostęp do kluczy |
| **G** | Środowiska i prace deweloperskie | Dane produkcyjne w testach, dostęp osób z zewnątrz, repozytorium |
| **H** | Kopie zapasowe i awarie | Częstotliwość, testy odtworzenia, plan na wypadek ransomware, ponowne wykonanie żądań usunięcia po odtworzeniu |
| **I** | Usuwanie i zwrot danych | Co znaczy „usunięcie”, format eksportu, potwierdzenie |
| **J** | Zewnętrzni dostawcy i integracje | Kto dostaje jakie dane i czy zostają w UE (szczegóły w `podmioty-przetwarzajace.md`) |

## Dostęp do danych [Slajd 22]

- Czy programiści widzą dane klientów końcowych?
- Czy support może otworzyć kartę klienta i kiedy jest to naprawdę potrzebne?
- Czy dostęp wymaga zgody klienta i czy da się go dać tylko na czas jednego zgłoszenia?
- Czy z dostępem da się pobrać dane, zrobić zrzut ekranu, zmienić lub usunąć dane?
- Kto przegląda nadane dostępy i jak często?

## Historia działań [Slajd 22, Nagranie 56:59]

- Kto otworzył rekord, kiedy, co dodał, zmienił, usunął. Czy widać, jaka wartość się zmieniła.
- Czy zapisujesz pobranie pliku i eksport.
- Czy użytkownik może wyczyścić swoją historię (zdarzało się, że mógł wyczyścić logi apki).
- **Po co to jest:** przy wycieku trzeba ustalić, ilu osób dotyczył i kto widział dane. „Bez audytu logów nie udowodnisz, że wyciek nie nastąpił u Ciebie.” To decyduje o zgłoszeniu do UODO.

## Szyfrowanie, kopie, środowiska [Slajd 23]

- Szyfrowanie połączenia, bazy, plików i załączników, kopii, urządzeń administratorów.
- Kopie: częstotliwość, miejsce, oddzielenie od głównego systemu, okres przechowywania, test odtworzenia, czas powrotu po awarii. Czy kopia obejmuje też wgrane pliki. Gdy apka stoi na własnym serwerze, a część „Bezpieczeństwo” jest już gotowa, stan kopii bierzesz z niej.
- Oddzielne środowiska produkcyjne, testowe i deweloperskie. Czy do testów kopiujesz produkcję, czy dane są maskowane, kto ma dostęp do testów.
- Czy w repozytorium mogą znaleźć się dane albo klucze dostępowe.
- **„Prawdziwe dane w środowisku testowym to najczęstsze i najłatwiejsze do naprawienia naruszenie, jakie widzimy.”**

## Incydenty [Nagranie 56:59]

Skill nie rozstrzyga, czy dany incydent wymaga zgłoszenia do UODO w 72 godziny. Sprawdzasz, czy apka i zespół są na to przygotowani:
- jest rejestr naruszeń (każde naruszenie się odnotowuje, nawet niezgłaszane),
- logi pozwalają ocenić skalę,
- wiadomo, kto podejmuje decyzję o zgłoszeniu.

Do briefu możesz przenieść uwagę Dominiki: w jej praktyce zgłoszenia wymagała większość wycieków, a UODO karze surowiej za brak zgłoszenia niż za zgłoszenie niekonieczne.

## Gwarancje dla klientów B2B [Nagranie 60:39]

Dla zwykłych firm zwykle wystarcza zapewnienie zgodności z RODO i przejrzystość przetwarzania, z gotowością do opisania środków bezpieczeństwa na prośbę klienta. Przy klientach z tajemnicą zawodową (kancelarie, medycyna) poziom musi być wyższy, a w briefie warto zapytać o certyfikację (ISO, SOC).
