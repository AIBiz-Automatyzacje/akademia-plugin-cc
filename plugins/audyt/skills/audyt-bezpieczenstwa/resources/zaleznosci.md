# Krok 7: biblioteki ze znanymi dziurami

Własny kod dostaje typ błędu (CWE). Cudze biblioteki dostają numer konkretnej dziury (CVE albo identyfikator GHSA) z oceną powagi i wersją, w której ją naprawiono. Tu niczego nie oceniasz na oko: odpalasz audyt i streszczasz wynik.

## Jak odpalić

Menedżera rozpoznajesz po pliku blokady. Każda komenda tylko czyta. Nigdy nie dodajesz `fix`. Zależności projektu nie instalujesz.

**Audyt uruchamiasz na kopii, poza repo.** Menedżer pakietów czyta konfigurację z katalogu, w którym działa: `.npmrc` potrafi wskazać cudzy rejestr, a `.pnpmfile.cjs`, wtyczki i `yarnPath` w `.yarnrc.yml` to kod, który menedżer wykona. Dlatego kopiujesz sam manifest i plik blokady do pustego katalogu i tam odpalasz audyt z jawnie podanym oficjalnym rejestrem:

```bash
mkdir <tmp>/deps && cp <repo>/package.json <repo>/pnpm-lock.yaml <tmp>/deps/
cp <repo>/pnpm-workspace.yaml <tmp>/deps/ 2>/dev/null   # tylko gdy jest
(cd <tmp>/deps && pnpm audit --prod --json --registry=https://registry.npmjs.org/ > ../audit-prod.json)
```

Sprawdzone 6.12.2026 na monorepo z `pnpm`: wynik na kopii jest taki sam jak w repo. Plików konfiguracyjnych menedżera nie kopiujesz. Paczki z prywatnego rejestru nie będą wtedy sprawdzone: wypisz je w „Czego audyt nie objął”.

| Plik blokady | Komenda (w katalogu z kopią) |
|---|---|
| `package-lock.json` | `npm audit --omit=dev --json --registry=https://registry.npmjs.org/`, potem to samo bez `--omit=dev` |
| `pnpm-lock.yaml` | `pnpm audit --prod --json --registry=https://registry.npmjs.org/`, potem bez `--prod` |
| `bun.lock`, `bun.lockb` | `bun audit --json` |
| `yarn.lock` | `yarn npm audit --json` (Yarn 2+) albo `yarn audit --json` (Yarn 1): sprawdź wersję |
| Inne języki (`poetry.lock`, `uv.lock`, `requirements.txt`, `composer.lock`, `Gemfile.lock`, `go.sum`, `Cargo.lock`, `pubspec.lock`) | OSV-Scanner, jeśli jest zainstalowany: `osv-scanner scan source -r --format json <katalog>` |

Gdy audyt na kopii się nie uda (menedżer wymaga plików, których nie skopiowałeś), a OSV-Scanner jest zainstalowany, użyj jego: czyta plik blokady jako dane i nie uruchamia menedżera. OSV-Scanner obsługuje też pliki blokady JavaScriptu, więc jedno uruchomienie pokrywa całe repo, także monorepo z kilkoma językami. Kod wyjścia 1 oznacza u niego „są znaleziska”, nie błąd. W samym repo menedżera uruchamiasz dopiero w ostateczności i tylko po przeczytaniu jego plików konfiguracyjnych: gdy wskazują inny rejestr albo zawierają kod, nie uruchamiasz i wpisujesz to do „Czego audyt nie objął”.

Najpierw biblioteki produkcyjne, potem całość: lista produkcyjna jest krótka i to ona decyduje o wadze, a w pełnej liście giną ważne pozycje. Menedżer bez takiej flagi: rozdziel listy ręcznie po ścieżce zależności.

Wynik zapisujesz do pliku w katalogu tymczasowym i najpierw go liczysz (ile pozycji, jakiej wagi, w których paczkach), zamiast wczytywać cały do rozmowy. Plik zostaje do weryfikacji w kroku 11.

Flagi komend sprawdzono 12.11.2026 (`npm`, `pnpm`, `bun` lokalnie, OSV-Scanner w dokumentacji). Przy błędzie składni zajrzyj do `--help` zainstalowanej wersji.

## Gdy się nie da

- **Brak pliku blokady:** to samo w sobie znalezisko (wersje nie są ustalone, każda instalacja może pobrać co innego; CWE-1104, waga średnia). Audytu nie da się wtedy wykonać wiarygodnie: napisz to w „Czego audyt nie objął”.
- **Brak sieci albo błąd rejestru:** nie zgadujesz. Wpisz do „Czego audyt nie objął” i podaj komendę do uruchomienia samodzielnie.
- **Zależności poza menedżerem:** importy z adresu URL w funkcjach, skrypty z CDN w HTML, pliki bibliotek skopiowane do repo. Audyt ich nie widzi. Sprawdź ręcznie, czy mają przypiętą wersję, i zapisz, że nie były sprawdzane pod kątem CVE.

## Jak streścić

Dla każdej podatnej paczki ustal:

1. **Nazwa i zainstalowana wersja.**
2. **Identyfikator:** CVE, a gdy go nie ma, GHSA.
3. **Ocena CVSS** (liczba 0-10) i poziom. Bierzesz z wyniku narzędzia. Menedżery pakietów wpisują 0 tam, gdzie oceny nie ma, więc 0 albo puste pole w ich wyniku oznacza „brak oceny”, nie „niegroźne”. Gdy narzędzie podaje tylko poziom słowny, wpisujesz poziom i „brak liczby”. Do bazy NVD (`https://nvd.nist.gov/vuln/detail/<CVE>`) sięgasz tylko dla pozycji, które idą do raportu jako wysokie albo krytyczne. Liczby nie wymyślasz.
4. **Wersja z poprawką.** Gdy poprawki nie ma, napisz to wprost.
5. **Bezpośrednia czy pośrednia:** jeśli pośrednia, która z bibliotek z `package.json` ją wciąga. Twórca może zaktualizować tylko tę bezpośrednią.
6. **Produkcja czy tylko narzędzia deweloperskie.**
7. **Czy podatna funkcja jest w ogóle używana**, jeśli da się to ustalić jednym wyszukiwaniem. Wyszukaj importy z podatnego pakietu i sprawdź, czy wśród nich jest funkcja, której dotyczy opis dziury. W raporcie podajesz tę jedną odpowiedź z miejscem w kodzie, nie listę wszystkich importów. Jeśli nie da się ustalić, napisz „nie ustalono”. Skutku z opisu dziury nie przypisujesz apce, dopóki nie sprawdzisz, że używa podatnej funkcji.

Dla każdej biblioteki produkcyjnej przejrzyj wszystkie jej pozycje w wyniku, nie tylko pierwszą, oraz pozycje paczek z tej samej rodziny (adapter obok frameworka, wtyczka obok biblioteki). Odpowiedź na pytanie „czy to nas dotyczy” często jest w tym samym pliku wyniku.

**Dla pozycji wysokich i krytycznych w bibliotekach produkcyjnych czytasz pełny opis dziury, nie sam tytuł i numer wersji.** Opis jest w pliku wyniku narzędzia (pole z treścią komunikatu) albo pod adresem komunikatu. Szukasz w nim trzech rzeczy i z nich piszesz punkt raportu:

- **Warunki:** których sposobów użycia dziura dotyczy, a które komunikat wprost wyłącza. Potem sprawdzasz w kodzie, którego sposobu używa apka.
- **Naprawa:** czy wystarczy podnieść wersję, czy po aktualizacji trzeba jeszcze coś ustawić (limit, opcja, flaga). Komunikat, który mówi „sama aktualizacja niczego nie zmienia”, oznacza, że naprawa „podnieś do wersji X” zostawia dziurę otwartą.
- **Obejście:** co zrobić, gdy aktualizacji nie da się wykonać od razu.

Naprawa i sprawdzenie po naprawie w raporcie pochodzą z tego opisu. „Czysty wynik audytu bibliotek” nie jest sprawdzeniem po naprawie, gdy komunikat wymaga zmiany konfiguracji.

## Waga w raporcie

Poziom z narzędzia to nie waga znaleziska. Liczy się, czy dziura jest osiągalna w tej apce:

- biblioteka produkcyjna, dziura osiągalna z internetu, ocena wysoka albo krytyczna: **Wysoka**, a przy zdalnym wykonaniu kodu albo obejściu logowania **Krytyczna**;
- biblioteka produkcyjna, ale podatna funkcja nieużywana, wymaga nietypowej konfiguracji albo kod apki sam zamyka opisany scenariusz: **Średnia**, z jednym zdaniem o tym, co ją łagodzi (aktualizacja i tak jest naprawą). Dotyczy też zależności pośredniej, która trafia do obrazu produkcji, choć kod apki jej nie wywołuje. Ta sama sytuacja dostaje tę samą wagę: dwie takie biblioteki w jednym obrazie nie mogą mieć jedna średniej, druga niskiej;
- narzędzie deweloperskie albo testowe: najwyżej **Niska**, chyba że uruchamia się w procesie budowania z dostępem do sekretów.

Nie przepisuj do raportu osiemdziesięciu pozycji. Pokaż wszystkie krytyczne i wysokie w bibliotekach produkcyjnych, resztę zsumuj jedną linią („oraz 23 pozycje o niskiej wadze w narzędziach deweloperskich”) z komendą, która pokaże pełną listę.

## Higiena łańcucha dostaw

Krótko, przy okazji:

- plik blokady jest w repo;
- wersje w manifeście nie są ustawione na `latest` ani `*`;
- repo ma włączone automatyczne powiadomienia o dziurach (np. Dependabot): niewidoczne w kodzie poza plikiem konfiguracyjnym, więc w razie braku pliku sprawdzasz u dostawcy (`dzialajaca-apka.md`) albo wpisujesz do „Do sprawdzenia ręcznie”.

**Paczki, których baza dziur jeszcze nie zna.** Asystent AI potrafi podpowiedzieć nazwę paczki, która nie istnieje, a ktoś zdążył ją zarejestrować ze złośliwym kodem. Audyt bibliotek jej nie wskaże, bo nikt jej jeszcze nie zgłosił. Dwa szybkie sprawdzenia na samym pliku blokady i manifeście, bez instalowania czegokolwiek:

- **Skrypty przy instalacji.** W `package-lock.json` paczki z własnym skryptem instalacyjnym mają `"hasInstallScript": true`. Wypisz je. Przy `pnpm` zależy to od wersji: starsze pliki blokady oznaczają takie paczki `requiresBuild: true`, a `pnpm` od wersji 10 domyślnie nie uruchamia skryptów zależności i ma listę wyjątków w `package.json` (`pnpm.onlyBuiltDependencies`) albo w `pnpm-workspace.yaml`: wtedy czytasz tę listę. Znane narzędzia z kodem natywnym (np. `esbuild`, `sharp`, `prisma`, `bcrypt`, `puppeteer`) są w porządku. Mało znana paczka ze skryptem instalacyjnym to pozycja do sprawdzenia: skrypt uruchamia się na komputerze twórcy i w procesie budowania, z dostępem do sekretów.
- **Nazwy.** Przejrzyj zależności bezpośrednie z manifestu: nazwa o jedną literę od znanej biblioteki, nazwa brzmiąca jak oficjalna paczka dostawcy bez jego zakresu (`@dostawca/...`), paczka, której nie importuje żaden plik w repo. Przy wątpliwości sprawdź stronę paczki w rejestrze (wiek, liczba pobrań, repozytorium) i zapisz, co zobaczyłeś. Sama wątpliwość to pozycja „do sprawdzenia ręcznie”, nie znalezisko.
