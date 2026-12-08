---
name: koniec-sesji
description: Domyka sesję pracy nad projektem. Zapisuje wiedzę z rozmowy w pliku `_KONTEKST.md` projektu (priorytety następnej sesji na górze, aktualny stan, decyzje) i wrzuca do schowka prompt wznowieniowy. Używaj, gdy user kończy pracę („koniec sesji”, „zapisz kontekst”, „podsumuj sesję”, „daj prompt do nowej sesji”) albo okno kontekstowe jest już mocno zapełnione i chce zacząć nową sesję bez utraty kontekstu.
argument-hint: "[projekt] | [na czym skupi się następna sesja]"
allowed-tools: ["Read", "Write", "Edit", "Bash", "Glob", "Grep"]
---

# Koniec sesji

Utrwalasz wiedzę z bieżącej rozmowy w **jednym pliku projektu: `_KONTEKST.md`**, żeby następna sesja weszła w temat z pełnym kontekstem, zamiast odtwarzać go od zera. Na koniec dajesz userowi prompt wznowieniowy w schowku.

## Zasady zapisu

- Pisz od razu, bez draftu w czacie. Pokaż podsumowanie zmian po zapisie.
- Jeden plik na projekt: `_KONTEKST.md`. Nie zakładasz plików obok (handoffów, notatek sesji). Rozsypane notatki projektu scalasz do `_KONTEKST.md`, a resztę kasujesz dopiero za zgodą usera.
- Plik jest chudy: aktualny stan i otwarte rzeczy. Historię wycofanych decyzji i informacje spoza zakresu projektu kasujesz.
- Język usera, prosto, bez żargonu w treści (nazwy własne i akronimy zostają).
- Bez sekretów (tokeny, hasła, klucze API, dane osobowe): piszesz „token w `.env`”, nie sam token.

## Workflow

### 1. Ustal datę i projekt

```bash
date +%F
```

Ustal, gdzie leży projekt, nad którym szła sesja:

| Sytuacja | Gdzie leży `_KONTEKST.md` |
|----------|---------------------------|
| Folder roboczy to jeden projekt (np. repozytorium z kodem) | W głównym katalogu projektu. |
| Folder roboczy mieści kilka projektów, każdy w swoim folderze | W folderze tego projektu, nad którym szła sesja. |
| Sesja dotyczyła kilku projektów | Każdy projekt ma własny plik, z tym, co dotyczy jego. |
| Projekt nie ma jeszcze folderu | Utwórz folder tam, gdzie leżą pozostałe projekty, z nazwą małymi literami i myślnikami (np. `oferta-dla-klienta`). |

Przy kilku projektach wykryj właściwy w tej kolejności: argument skilla, pliki dotknięte w tej sesji, temat rozmowy dopasowany do istniejącego folderu. Jeśli dalej nie wiesz, zadaj jedno pytanie z listą kandydatów.

### 2. Znajdź plik kontekstu

| Stan | Akcja |
|------|-------|
| Jest `_KONTEKST.md` | Aktualizuj go. |
| Jest stary plik (`kontekst.md`, `STATUS.md`, notatki z poprzednich sesji) bez `_KONTEKST.md` | Utwórz `_KONTEKST.md`, przenieś do niego to, co dalej aktualne, i zaproponuj userowi skasowanie starych plików. |
| Brak pliku kontekstu | Utwórz `_KONTEKST.md` z szablonu. |

`README.md`, który opisuje setup projektu, zostaje jako README.

### 3. Zaktualizuj `_KONTEKST.md`

- **Na górze: „Priorytety następnej sesji”**, a w nich pierwszy krok, dokładnie co zrobić jako pierwsze, plus 2-4 kolejne. Jeśli sesja kończy się w trakcie zadania, pierwszym krokiem jest jego dokończenie: zapisz, co już zrobione i od czego zacząć.
- **Stan obecny**: gdzie jesteśmy po tej sesji.
- **Decyzje i ustalenia**: co i dlaczego. Edytuj istniejące sekcje, nie dopisuj duplikatów.
- **Otwarte**: zadania, decyzje (i od kogo zależą), czego nie zdążyliśmy dokończyć.
- Parametry, ścieżki, pułapki: tylko te, które dalej obowiązują.

### 4. Pokaż zmiany

W czacie krótko: co zmieniłeś w `_KONTEKST.md` i co z niego wyciąłeś, plus pełna ścieżka do pliku.

### 5. Prompt wznowieniowy do schowka

Napisz krótki prompt do wklejenia na start następnej sesji: projekt, ścieżka do `_KONTEKST.md`, pierwszy krok. Zapisz go w pliku tymczasowym (w UTF-8) i wrzuć do schowka komendą zależną od systemu. Komendy podaj dokładnie tak, z ustawieniem kodowania: bez niego polskie znaki zamieniają się w krzaki (na macOS `pbcopy` uruchomione przez Claude czyta tekst w starym kodowaniu Maca i „ó” staje się „√≥”).

| System | Kopiowanie | Sprawdzenie |
|--------|-----------|-------------|
| macOS | `LC_ALL=en_US.UTF-8 pbcopy < plik` | `LC_ALL=en_US.UTF-8 pbpaste` |
| Windows (Git Bash) | `powershell -NoProfile -Command "Get-Content -Raw -Encoding UTF8 'plik' \| Set-Clipboard"` | `powershell -NoProfile -Command Get-Clipboard` |
| Linux | `xclip -selection clipboard < plik` | `xclip -selection clipboard -o` |

Sprawdź zawartość schowka, zanim napiszesz, że prompt jest w schowku: polskie znaki (ą, ę, ó, ż…) muszą wyglądać tak samo jak w pliku. Kopiowanie się nie udało (np. brak `xclip`, piaskownica) → powiedz to wprost. Prompt pokaż też w czacie w bloku kodu.

Na koniec powiedz userowi, co dalej: wpisać `/clear` (albo otworzyć nową sesję) i wkleić prompt.

## Szablon `_KONTEKST.md`

```markdown
# <Nazwa projektu>: kontekst

> Stan na: <data>. Czytaj przed każdą sesją.

## ▶️ Priorytety następnej sesji

1. <pierwszy krok: dokładnie co zrobić>
2. <kolejny>

## Stan obecny

<Gdzie jesteśmy. Co działa, co nie.>

## Decyzje i ustalenia

- **<decyzja>**: <dlaczego>.

## Parametry, ścieżki, pułapki

- <ID, ścieżki, adresy, rzeczy, które już nas ugryzły, bez sekretów>

## Otwarte

- <zadania, decyzje do podjęcia i od kogo zależą, luki do uzupełnienia>

## Cel projektu

<1-3 zdania: po co to robimy, jak wygląda sukces.>
```
