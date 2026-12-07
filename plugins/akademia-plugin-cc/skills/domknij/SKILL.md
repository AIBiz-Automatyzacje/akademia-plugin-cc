---
name: domknij
description: Zamyka zbudowaną zmianę – jeśli powstała na osobnej gałęzi, scala ją z main i usuwa gałąź, aktualizuje CLAUDE.md, dopisuje do planu, co zostało wykonane, przenosi plan do docs/archiwum/ z datą wykonania, oznacza zrobione punkty na liście źródłowej i robi commit oraz push. Używaj zawsze po zakończonej budowie, gdy użytkownik pisze np. „domknij zmianę”, „zamknij ten plan”, „zapisz wszystko i wyślij na GitHuba”, „posprzątaj po budowie”, „zarchiwizuj plan”. Nie buduje i nie uruchamia testów (to robi zbuduj albo workflow zbuduj-wf).
argument-hint: "[ścieżka do planu z docs/plany/, opcjonalnie uwagi]"
---

# Domknij: porządek po zbudowanej zmianie

Po budowie zostają luźne końce: praca leży na osobnej gałęzi, `CLAUDE.md` opisuje projekt sprzed zmiany, plan leży wśród planów do zrobienia, a praca istnieje tylko na tym komputerze. Zamykasz wszystkie, żeby za miesiąc dało się odczytać, co zrobiono i kiedy, a następna sesja zaczynała z aktualnym opisem projektu.

## Wejście

Użytkownik podał: $ARGUMENTS

To może być ścieżka do planu i uwagi do zamknięcia (np. „krok 3 odkładamy”). Uwagi zapisz w sekcji „Wykonanie”.

## 1. Znajdź plan

- Weź plan wskazany przez użytkownika albo jedyny plan w `docs/plany/` ze statusem „zbudowane”.
- Rzuć okiem na zmiany (`git diff`, a jeśli zmiana jest na osobnej gałęzi z własnymi commitami, także `git diff main...<gałąź>`) i porównaj je z odhaczonymi krokami. Nie chodzi o ponowne testowanie, tylko o to, żeby w archiwum nie wylądował plan, który mówi „zrobione” o czymś, czego w kodzie nie ma.
- Krok nieodhaczony, ale wyjaśniony w sekcji „Odstępstwa” (np. odłożony decyzją operatora), nie wymaga pytania. Opisz go w „Wykonaniu” jako niezrobiony.
- Jeśli status jest inny (np. „do zrobienia”), są nieodhaczone kroki bez wyjaśnienia albo odhaczony krok nie ma pokrycia w zmianach, nie zamykaj od razu. Napisz, co jest niedokończone, i zapytaj, czy mimo to domykać. Zamknięcie niedokończonej zmiany jest dozwolone, ale ma być świadomą decyzją i ma zostać opisane w planie.
- Jeśli użytkownik w wejściu sam wyjaśnił brak (np. „krok 3 zostaje otwarty”) i kazał domykać, to jest ta świadoma decyzja. Nie pytaj drugi raz, tylko opisz to w „Wykonaniu”.
- Testów nie uruchamiasz. Sprawdzanie to zadanie budowy, a tutaj polegasz na statusie planu.

## 2. Scal gałąź zmiany z main

Budowa (skill `zbuduj` albo workflow `zbuduj-wf`) pracuje na osobnej gałęzi z pola „Gałąź” na górze planu i niczego nie zapisuje w Gicie. Zanim zrobisz resztę, przenosisz tę pracę do `main` i usuwasz gałąź. Scalasz bez dodatkowej recenzji: sprawdzeniem była budowa z testami i testerem, a operator świadomie zlecił domknięcie.

1. Sprawdź, na jakiej gałęzi jesteś (`git branch --show-current`) i jaką gałąź podaje plan. Jeśli plan nie ma pola „Gałąź”, a Ty jesteś na `main`, albo plan podaje gałąź, której nie ma (`git branch --list <gałąź>`), a Ty jesteś na `main` ze zmianami z budowy, zmiana powstała bezpośrednio na `main`: pomiń ten krok. Jeśli plan podaje gałąź, nie jesteś na niej i ona nie istnieje, a na `main` nie widać zmian z budowy, zatrzymaj się i opisz sytuację; nie zgaduj, gdzie jest praca. Gdy plan nie ma pola „Gałąź”, a jesteś na innej gałęzi niż `main`, zapytaj, czy to gałąź tej zmiany.
2. Jeśli jesteś na gałęzi zmiany, zapisz na niej pracę z budowy: `git status`, dodaj zmiany z budowy razem z planem (bez `.env` i innych plików z kluczami lub danymi; przy plikach, które nie należą do tej zmiany, zapytaj, zanim je dodasz) i zrób commit „Budowa: <nazwa planu>”. Jeśli nie ma nic do zapisania, ale gałąź ma własne commity, idź dalej.
3. Przejdź na `main` (`git switch main`). Jeśli GitHub ma nowsze `main` (`git fetch`, potem `git status`), pobierz je wyłącznie przez `git pull --ff-only`.
4. Scal: `git merge --no-ff <gałąź> -m "Scalenie <gałąź>: <nazwa planu>"`. Dzięki `--no-ff` w historii zostaje jeden wyraźny ślad całej zmiany.
5. Usuń gałąź lokalnie: `git branch -d <gałąź>` (tylko `-d`, które odmówi, jeśli coś nie zostało scalone; nigdy `-D`). Jeśli ta gałąź jest też na GitHubie (`git ls-remote --heads origin <gałąź>`), nie usuwaj jej tam, tylko wspomnij o tym w raporcie.

**Gdy scalenie się nie uda** (konflikt, odmowa przejścia na `main`, nieudane `pull --ff-only`), zatrzymaj się. Niczego nie rozwiązuj na własną rękę i nie wybieraj, czyja wersja wygrywa:

- przy konflikcie spisz pliki, które kolidują (`git diff --name-only --diff-filter=U`), i dla każdego krótko, co się w nim gryzie (co zmieniła gałąź, a co w tym czasie `main`), potem cofnij scalenie (`git merge --abort`);
- wróć na gałąź zmiany (`git switch <gałąź>`), żeby praca była tam, gdzie była;
- opisz operatorowi prostym językiem, co koliduje i jakie są wyjścia, z dosłownym komunikatem Gita. Pozostałych kroków domknięcia nie robisz.

Po udanym scaleniu zmiany z budowy są już w commicie scalenia, więc w kroku 3 oglądasz je przez `git diff HEAD^1 HEAD` (to, co scalenie wniosło do `main`), a nie przez samo `git diff`.

## 3. Zaktualizuj CLAUDE.md

Porównaj zmiany (`git status`, `git diff`) z treścią `CLAUDE.md` i popraw tylko to, co przestało być prawdą albo czego brakuje: polecenia, budowa projektu, ograniczenia, ścieżki do plików. Nie przepisuj pliku od nowa i nie wklejaj do niego historii zmiany, bo ta zostaje w planie. `CLAUDE.md` czytany jest na starcie każdej sesji, więc ma być krótki (do ok. 200 linii).

Jeśli zmiana nie wpływa na nic, co opisuje `CLAUDE.md`, zostaw go bez zmian i napisz to w raporcie.

## 4. Dopisz do planu sekcję „Wykonanie”

```markdown
## Wykonanie
- **Zakończono:** RRRR-MM-DD
- **Zrobione:** krótko, co powstało (prostym językiem)
- **Odstępstwa od planu:** skrót z sekcji „Odstępstwa” albo „brak”
- **Niezrobione:** kroki pominięte i dlaczego, albo „brak”
- **Do sprawdzenia ręcznie:** co operator powinien sam obejrzeć
```

Jeśli plan ma już sekcję „Wykonanie” z notatkami z budowy, zostaw je i dopisz te pola pod spodem.

Zmień status na górze planu na „zrobione”.

## 5. Przenieś plan do archiwum

Przenieś plik do `docs/archiwum/` poleceniem `git mv` (zachowuje historię pliku) i dodaj na początku nazwy datę wykonania:

`docs/plany/2026-11-18-poprawki-panelu.md` → `docs/archiwum/2026-11-21-wykonano-poprawki-panelu.md`

Jeśli folderu nie ma, utwórz go. Po tym kroku w `docs/plany/` zostają wyłącznie plany, które czekają na budowę.

## 6. Oznacz punkty na liście źródłowej

Jeśli plan ma w polu „Źródło” plik (np. listę poprawek albo pomysł), zaznacz w nim zrobione punkty: dopisz przy nich „✅ zrobione RRRR-MM-DD, plan: <ścieżka w archiwum>”. Punktów niezrobionych nie ruszaj. Treści punktów nie kasuj.

## 7. Commit i push

- Sprawdź `git status`. Do commita mają wejść: zmiany z budowy (jeśli nie weszły już przez scalenie w kroku 2), `CLAUDE.md`, przeniesiony plan i lista źródłowa. Nie dodawaj plików z kluczami ani danych (np. `.env`, folder z bazą). Jeśli widzisz w zmianach coś, co nie należy do tej zmiany, zapytaj, zanim to dodasz.
- Zrób jeden commit z opisem prostym językiem: co się zmieniło dla użytkownika narzędzia, plus ścieżka do planu w archiwum.
- Wyślij na GitHuba (`git push`). Jeśli push się nie uda, nie próbuj na siłę (żadnego `--force`), tylko podaj dosłowny komunikat.

## 8. Raport

Krótko, prostym językiem: czy gałąź została scalona z main i usunięta (albo że zmiana nie miała osobnej gałęzi), co dopisano do `CLAUDE.md`, gdzie jest plan w archiwum, które punkty listy źródłowej są oznaczone, czy commit i push przeszły, oraz co operator ma sprawdzić ręcznie.
