# Krok 8: skanery

Skanery znajdują znane wzorce szybciej i pewniej niż czytanie: klucz w starym commicie, dziurawą bibliotekę, typowe niebezpieczne wywołanie. Nie znajdują błędów logiki dostępu. Dlatego je uzupełniasz, a nie zastępujesz nimi kroków 3-5.

## Zasady

- **Narzędzie dobierasz do apki i do brakującego dowodu.** Sprawdzasz `command -v <narzędzie>`. Brakujące instalujesz tylko po zgodzie z kroku 2, niczego nie aktualizujesz.
- **Wyniki zapisujesz poza repo**, w katalogu tymczasowym z kroku 0 (`mktemp -d`). W repo apki nie zostaje żaden plik skanera. Katalog usuwasz na końcu audytu.
- **Wynik to trop.** Każde trafienie potwierdzasz w kodzie, zanim stanie się znaleziskiem. Typowe fałszywe trafienia: klucze przykładowe, dane testowe, atrapy w testach, wartości w dokumentacji.
- **Sekretów nie wypisujesz i nie zapisujesz.** Używasz opcji ukrywania wartości albo filtrujesz wyjście przed zapisem. W raporcie podajesz plik, linię i rodzaj.
- **Duży wynik streszczasz poza rozmową.** Plik JSON na kilkaset kilobajtów wczytany w całości zabiera uwagę potrzebną na logikę dostępu. Najpierw policz i pogrupuj (`jq`, a gdy go nie ma, krótki skrypt w Pythonie albo Node), potem czytaj tylko pozycje, które potwierdzasz.
- **Zapisujesz, czym skanowałeś:** nazwa i wersja narzędzia trafiają do raportu.
- **Brakujące narzędzie** zgłaszasz przed audytem (sekcja niżej). Gdy audyt idzie bez niego, wpisujesz je do „Czego audyt nie objął”: co by znalazło i dlaczego go nie było.
- Komendy poniżej sprawdzono lokalnie: gitleaks 8.30 (12.11.2026), Semgrep 1.185, Trivy 0.76, OSV-Scanner 2.7 i TruffleHog 3.99 (15.11.2026). Przy błędzie składni zajrzyj do `--help` zainstalowanej wersji, zamiast zgadywać.

## Bezpieczne uruchamianie w cudzym repo

Repo, które twórca pobrał jako archiwum albo dostał od kogoś, może mieć konfigurację uruchamiającą programy przy zwykłym poleceniu. Repo sklonowane z serwera tego nie ma, ale nie wiesz, skąd pochodzi to, które audytujesz.

1. **Przeczytaj `.git/config` jako zwykły plik**, zanim uruchomisz jakiekolwiek polecenie gita. Wpisy `fsmonitor`, `textconv`, `pager`, `sshCommand`, `hooksPath`, `gpg.program`, sekcja `[alias]` albo pomocnik poświadczeń zaczynający się od `!` wskazują program, który git uruchomi sam. Zwykłe repo ich nie ma. Gdy są i nie wyglądają na świadomą konfigurację twórcy, zapisujesz to jako znalezisko i pomijasz skan historii narzędziem.
2. **Własne polecenia gita** uruchamiasz tak, żeby konfiguracja repo niczego nie odpaliła:

   ```bash
   git --no-pager -c core.fsmonitor=false -c log.showSignature=false -C <repo> log --no-ext-diff --no-textconv ...
   ```

3. **Nie uruchamiasz niczego z repo:** żadnych skryptów z `package.json`, haków, plików wykonywalnych, konfiguracji narzędzi, która jest kodem. Semgrep, gitleaks i Trivy czytają pliki jako dane.
4. **Menedżer pakietów** czyta konfigurację z repo (`.npmrc`, `.yarnrc.yml`, `.pnpmfile.cjs`, `bunfig.toml`): zasady w `zaleznosci.md`.

## Przed audytem: co jest, czego brakuje

Robisz to w kroku 2, po rozpoznaniu budowy, bo od budowy zależy, które narzędzia mają sens. Sprawdzasz `command -v` dla narzędzi pasujących do tej apki.

| Narzędzie | Kiedy pasuje | Co dodaje do wyniku | Instalacja |
|---|---|---|---|
| gitleaks | repo ma historię gita | klucze i hasła w plikach i w starych commitach | https://github.com/gitleaks/gitleaks |
| Semgrep | zawsze | typowe niebezpieczne wzorce w kodzie | https://docs.semgrep.dev/getting-started/cli |
| OSV-Scanner | są pliki blokady innych języków niż JavaScript albo konfiguracja menedżera pakietów jest podejrzana | znane dziury w bibliotekach, czytane wprost z pliku blokady | https://google.github.io/osv-scanner/installation/ |
| Trivy | jest `Dockerfile` albo plik compose | błędy w konfiguracji obrazu i kontenerów | https://trivy.dev/docs/latest/getting-started/installation/ |
| zizmor | są pliki w `.github/workflows/` | błędy w automatyzacji GitHuba | https://docs.zizmor.sh/installation/ |
| CLI dostawcy bazy (np. Supabase) | apka używa tej bazy | ostrzeżenia bezpieczeństwa prosto z bazy | dokumentacja dostawcy |

Audyt bibliotek z menedżera pakietów (`npm`, `pnpm`, `bun`, `yarn`) nie wymaga instalacji: przychodzi z menedżerem, którego projekt już używa. TruffleHog nie jest na liście do instalacji: używasz go tylko, gdy już jest (sekcja niżej).

**Pytanie o zgodę** (jedyne w audycie, wzór do wiadomości z kroku 2, prostym językiem, tylko narzędzia pasujące do tej apki):

```
1. Narzędzia. Są już: gitleaks (klucze i hasła w repo), pnpm (dziurawe biblioteki).
   Brakuje: Semgrep (typowe niebezpieczne wzorce w kodzie), Trivy (konfiguracja kontenera).
   Doinstalować je? Zostaną na Twoim komputerze. Bez nich zrobię audyt, ale tych dwóch rzeczy
   nie sprawdzę narzędziem. Odpisz „tak” albo „nie”.
```

**Instalacja po zgodzie:**

- Instalujesz menedżerem pakietów systemu, drogą z oficjalnej dokumentacji narzędzia (na macOS zwykle Homebrew: `brew install semgrep trivy osv-scanner gitleaks`; na Windows i Linuksie według strony z kolumny „Instalacja”). Nie pobierasz skryptów instalacyjnych z innych adresów niż oficjalne.
- Po instalacji sprawdzasz `command -v` i wersję każdego narzędzia. Wersje trafiają do raportu.
- Gdy instalacja się nie uda (brak menedżera, brak uprawnień), nie kombinujesz: robisz audyt bez tego narzędzia i wpisujesz je do „Czego audyt nie objął” z powodem.
- Narzędzia zostają na komputerze twórcy. Piszesz o tym w raporcie.
- Bez zgody (odmowa, „bez instalowania”, „tylko kod”, użytkownik niedostępny) używasz tego, co jest.

## Sekrety: gitleaks

Sprawdzone lokalnie na wersji 8.30. Opcja `--redact` ukrywa wartości w wyniku.

```bash
# historia gita (to, co kiedykolwiek trafiło do commitów)
gitleaks git --redact --no-banner --exit-code 0 \
  --report-format json --report-path <tmp>/gitleaks-git.json <repo>

# pliki na dysku (także nieśledzone)
gitleaks dir --redact --no-banner --exit-code 0 \
  --report-format json --report-path <tmp>/gitleaks-dir.json <repo>
```

Jak czytać:
- Trafienie w historii gita to znalezisko także wtedy, gdy pliku już nie ma. Podaj plik i skrót commita.
- Trafienie tylko w skanie plików, w pliku ignorowanym przez git (`.env`), to stan poprawny, nie znalezisko. Sprawdź `git check-ignore <plik>`.
- Trafienie w pliku przykładowym (`.env.example`) albo w teście sprawdź ręcznie: wartość zastępcza i atrapa (`haslo`, `test`, `example`, host `localhost`) czy prawdziwy klucz. Atrapa nie jest znaleziskiem.
- Wiele trafień w tym samym pliku z logami albo zrzutami zgrupuj w jedno znalezisko.

**Co zalecasz przy prawdziwym kluczu w historii:** wymianę klucza u dostawcy zawsze, niezależnie od tego, czy dziś działa, oraz sprawdzenie w panelu dostawcy historii użycia. Klucz, który był w repo, mógł zostać skopiowany, a to, że dziś nie działa, nie mówi, kto go używał wcześniej. Sam nie sprawdzasz, czy klucz działa: to byłoby użycie znalezionego sekretu.

## Sekrety: TruffleHog (tylko gdy już jest zainstalowany)

Przydaje się w dwóch przypadkach: nie ma gitleaks albo użytkownik wprost prosi o sprawdzenie, czy znalezione klucze są aktywne.

Domyślnie bez kontaktu z dostawcami i bez zapisu wartości na dysk. Wynik idzie przez filtr, który zostawia tylko rodzaj klucza, plik i commit:

```bash
trufflehog git file://<pełna-ścieżka-repo> --json --no-update --no-verification 2> <tmp>/trufflehog.log \
  | jq -c '{rodzaj: .DetectorName, plik: .SourceMetadata.Data.Git.file, commit: .SourceMetadata.Data.Git.commit[0:8]}' \
  > <tmp>/trufflehog.jsonl
```

Bez `jq` ten sam filtr piszesz w jednej linii Pythona albo Node. Surowego wyjścia TruffleHoga nie zapisujesz do pliku i nie czytasz: zawiera pełne wartości kluczy (pole `Raw`).

Sprawdzanie, czy klucz jest aktywny (bez `--no-verification`), wysyła każdy znaleziony klucz do jego dostawcy. Robisz to tylko wtedy, gdy użytkownik poprosił o to w poleceniu, i piszesz w raporcie, że narzędzie kontaktowało się z dostawcami.

Gdy nie ma żadnego skanera sekretów: przeszukaj repo i historię (polecenie gita z sekcji „Bezpieczne uruchamianie”, `log -p`) pod typowe przedrostki kluczy, wypisując tylko nazwy plików i numery linii (`grep -l`, `grep -n` z ucięciem linii), i zapisz w raporcie, że historia nie była skanowana narzędziem.

## Biblioteki: OSV-Scanner

Opis w `zaleznosci.md`. Sprawdzona komenda:

```bash
osv-scanner scan source -r --format json --output-file <tmp>/osv.json <repo>
```

Kod wyjścia 1 oznacza „są znaleziska”, nie błąd. OSV-Scanner czyta pliki blokady jako dane i nie uruchamia menedżera pakietów, więc jest bezpiecznym wyborem, gdy konfiguracja menedżera w repo budzi wątpliwości.

## Kod: Semgrep

Analiza statyczna kodu z gotowymi regułami. Lokalny skan bez konta:

```bash
semgrep scan --config p/default --metrics=off --json \
  --output <tmp>/semgrep.json --quiet <repo>
```

Pobranie reguł z rejestru wymaga sieci. Kod nie opuszcza komputera, a `--metrics=off` wyłącza wysyłanie statystyk. Trafień bywa dużo. Najpierw policz je według reguły i wagi:

```bash
jq -r '.results[] | "\(.extra.severity)\t\(.check_id)\t\(.path):\(.start.line)"' <tmp>/semgrep.json | sort | uniq -c | sort -rn | head -40
```

Potwierdzasz w kodzie te, które dotyczą wejścia od użytkownika, dostępu i sekretów, resztę sumujesz jedną linią.

## Obrazy i konfiguracja: Trivy

Gdy repo ma `Dockerfile` albo pliki compose.

W marcu 2026 atakujący podmienili wydanie 0.69.4 (pliki wykonywalne i obrazy) oraz obrazy 0.69.5 i 0.69.6 na Docker Hub (komunikat producenta: https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23). Wersję ustalasz **bez uruchamiania Trivy**: z menedżera pakietów (`brew list --versions trivy`, `dpkg -s trivy`, `rpm -q trivy`). Gdy to jedna z tych trzech wersji albo nie da się ustalić, skąd pochodzi plik, nie uruchamiasz go, piszesz o tym w raporcie jako pierwszą rzecz i zalecasz reinstalację z oficjalnego źródła oraz wymianę kluczy, do których ten komputer miał dostęp. Menedżer proponuje jedną z tych wersji: nie instalujesz.

```bash
trivy config --quiet --format json --output <tmp>/trivy-config.json <repo>
```

## Automatyzacja GitHuba: zizmor

Gdy repo ma pliki w `.github/workflows/` i narzędzie jest zainstalowane. Czyta pliki, niczego nie uruchamia:

```bash
zizmor --format json <repo>/.github/workflows > <tmp>/zizmor.json
```

Składnię potwierdź w `zizmor --help` zainstalowanej wersji (komenda z dokumentacji, niesprawdzona lokalnie). Bez narzędzia czytasz pliki sam według modułu „Automatyzacja wydań” w `moduly-funkcji.md`: to kilka plików, a wzorce są proste.

## Baza: doradca Supabase

Gdy projekt używa Supabase i masz adres bazy (plik środowiska w repo) albo serwer MCP Supabase (`get_advisors`):

```bash
supabase db advisors --db-url "$ADRES" --type security
```

Adres wczytujesz do zmiennej z pliku środowiska bez wypisywania. **Opcji `--linked` nie używasz:** bez hasła bazy CLI zakłada wtedy na zdalnej bazie tymczasową rolę logowania, czyli zapisuje u dostawcy (`sciagi-narzedzi.md`). Liczy się produkcja, nie baza deweloperska: sprawdzasz ją według zasad z `dzialajaca-apka.md` (sekcja o dostawcach). Bez adresu bazy i bez serwera MCP albo gdy użytkownik wykluczył produkcję: pozycja w „Do sprawdzenia ręcznie” (panel, zakładka Advisors).

Pusty wynik doradcy nie odpowiada na pytanie, czy właściciel wiersza może zmienić konkretną kolumnę. To ustalasz czytaniem reguł w kroku 3.

## Czego tu nie ma celowo

- **Skanery aktywne** (pełny skan ZAP, Nuclei, narzędzia do zgadywania haseł i ścieżek): wysyłają próby ataku. Nie uruchamiasz ich. W raporcie możesz je polecić jako następny krok na własnym środowisku testowym.
- **`/security-review`** wbudowane w Claude Code: przegląda zmiany na bieżącej gałęzi, więc służy do pilnowania nowych zmian po audycie, nie do audytu całości. Poleć je w raporcie jako nawyk przed każdym wdrożeniem.
- **Zewnętrzne usługi oceniające stronę po adresie:** wysyłają adres apki do cudzego serwera, a to samo odczytasz z nagłówków.
