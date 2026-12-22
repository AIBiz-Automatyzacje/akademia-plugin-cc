# akademia-plugin-cc: od pomysłu do gotowej zmiany

Plugin do Claude Code z kursu „Claude Code od podstaw” (Akademia Automatyzacji). Cztery skille, które prowadzą zmianę w Twoim narzędziu od pomysłu do zapisu na GitHubie, workflow, który buduje plan kilkoma agentami naraz, skill, który domyka sesję i zapisuje kontekst na następną, skill, który kopiuje wygląd wskazanej strony, i agent, który sprawdza wynik w przeglądarce.

| Skill | Co robi | Co zostawia |
|---|---|---|
| `/akademia-plugin-cc:pomysl` | Przegaduje pomysł, podważa go i wydaje werdykt: robimy, odkładamy albo odrzucamy | plik w `docs/pomysly/` |
| `/akademia-plugin-cc:zaplanuj` | Zamienia uzgodnioną zmianę w plan z krokami i listą rzeczy, które musisz przygotować | plik w `docs/plany/` |
| `/akademia-plugin-cc:zbuduj` | Buduje według planu, krok po kroku, z testami i sprawdzeniem przez testera | odhaczone kroki w planie |
| `/akademia-plugin-cc:zbuduj-wf` | Workflow: buduje ten sam plan grupami, kroki jednej grupy naraz, z testami po każdej grupie i testerem na końcu | odhaczone kroki i odstępstwa w planie, raport |
| `/akademia-plugin-cc:domknij` | Scala gałąź zmiany z `main`, aktualizuje `CLAUDE.md`, przenosi plan do `docs/archiwum/`, robi commit i push | plan w archiwum z datą wykonania |
| `/akademia-plugin-cc:koniec-sesji` | Zapisuje to, co ważne z rozmowy, w pliku `_KONTEKST.md` projektu i przygotowuje prompt na start nowej sesji | `_KONTEKST.md` i prompt wznowieniowy w schowku |
| `/akademia-plugin-cc:kopiuj-styl` | Ogląda wskazaną stronę w przeglądarce i spisuje jej wygląd | plik `design.md` w głównym folderze projektu |

Po nazwie skilla podajesz plik albo opis, np. `/akademia-plugin-cc:zaplanuj docs/poprawki.md`.

W tym repo jest też drugi plugin, `audyt`, który sprawdza aplikację przed publikacją pod kątem bezpieczeństwa i prawa. Opis jest niżej, w sekcji „Plugin audyt (beta)”.

## Zbuduj szybciej: workflow `zbuduj-wf`

Skill `zaplanuj` dzieli kroki planu na grupy: kroki jednej grupy zmieniają różne pliki, więc mogą powstawać jednocześnie. Workflow `zbuduj-wf` to wykorzystuje. Zamiast jednej sesji, która robi krok po kroku, uruchamia osobnego agenta na każdy krok grupy, po każdej grupie odpala testy (i naprawia je, jeśli nie przechodzą), a na końcu wysyła agenta `tester`. Wszystko dzieje się na gałęzi z pola „Gałąź” w planie, więc `main` zostaje nietknięty, dopóki nie uruchomisz `domknij`.

```
/akademia-plugin-cc:zbuduj-wf
```

Bez argumentu workflow bierze jedyny plan w `docs/plany/` ze statusem „do zrobienia”. Plan nie może mieć nieodhaczonych punktów w sekcji „Do przygotowania przez operatora”. Workflow nikogo nie pyta w trakcie: gdy czegoś nie da się zrobić dokładnie według planu, wybiera rozwiązanie najbliższe planowi i wpisuje je do sekcji „Odstępstwa”. Przeczytaj ją przed `domknij`.

Agenci budujący pracują na modelu Sonnet, tester na Opusie. Workflow wymaga Claude Code z obsługą workflow (komenda pojawia się na liście poleceń po instalacji pluginu). Skill `zbuduj` zostaje dla prostszych zmian, które chcesz śledzić krok po kroku w jednej rozmowie.

## Kopiuj styl

Podajesz adres strony, która Ci się podoba, a skill otwiera ją w przeglądarce wbudowanej w aplikację desktopową Claude. Robi zrzuty ekranu w widoku komputera i telefonu, odczytuje prawdziwe kolory, czcionki, zaokrąglenia i cienie, po czym zapisuje je w pliku `design.md` w głównym folderze projektu.

```
/akademia-plugin-cc:kopiuj-styl https://example.com
```

W następnym poleceniu wystarczy napisać na przykład „Zbuduj ekran logowania. Wygląd weź z pliku @design.md”. Skill bierze z cudzej strony tylko wygląd. Teksty, zdjęcia i logo zostają tam, gdzie były. Płatną czcionkę zamienia na darmową z Google Fonts, a za słabo widoczny tekst przyciemnia albo rozjaśnia, żeby dało się go przeczytać. Bez wbudowanej przeglądarki (na przykład w terminalu) skill odczyta kolory i czcionki z kodu strony i uprzedzi, że pracuje bez zrzutów.

## Plugin `audyt` (beta)

Drugi plugin w tym repo. Sprawdza bezpieczeństwo i stronę prawną aplikacji przed publikacją i oddaje jeden wynik do przeczytania w przeglądarce: co się może stać, dlaczego to Twój problem i co zrobić, od najpilniejszego. Obok wyniku zostawia załączniki z plikami i liniami dla asystenta AI oraz brief dla prawnika.

| Skill | Co robi | Co zostawia |
|---|---|---|
| `/audyt:audyt` | Robi obie części po kolei: bezpieczeństwo, potem prawo. Każdy raport sprawdza drugi agent, który go nie pisał | `docs/audyt/wynik.html` i `docs/audyt/wynik.md` |
| `/audyt:audyt-bezpieczenstwa` | Czyta kod i konfigurację. Sprawdza, kto ma dostęp do czyich danych, czy w repo nie ma kluczy, czy biblioteki nie mają znanych dziur i jak ustawione są usługi u dostawców. Gdy aplikacja stoi na Twoim serwerze, sprawdza też wejście na serwer, sekrety na dysku i kopie zapasowe | załącznik techniczny w `docs/audyt/zalaczniki/` |
| `/audyt:audyt-prawny` | Sprawdza, czy regulamin, polityka prywatności i checkboxy zgadzają się z tym, co aplikacja robi (RODO, AI Act, prawo konsumenckie). Obejmuje cookies, okresy przechowywania danych i moderację treści użytkowników | raport luk i brief dla prawnika w `docs/audyt/zalaczniki/` |

W folderze projektu wpisujesz `/audyt:audyt`. Audyt zadaje najwyżej jedno pytanie, o zgodę na doinstalowanie skanerów, których brakuje na komputerze. W naszych testach pełny przebieg trwał od 25 do 50 minut, a od wersji 0.10 dochodzi sprawdzenie części prawnej przez drugiego agenta. Audyt niczego nie naprawia i nie zmienia kodu, zapisuje tylko folder `docs/audyt/`. Naprawy zlecasz asystentowi osobno, według numerów z wyniku, np. „napraw B1 i B2”.

### Zanim uruchomisz

- To wersja beta. Dwa przebiegi na tej samej aplikacji potrafią dać różne listy i trafny punkt z jednego może wypaść z drugiego. Brak punktu w wyniku nie znaczy, że dany obszar jest bezpieczny.
- Część o bezpieczeństwie to przegląd kodu i konfiguracji, a nie test penetracyjny.
- Część prawna nie jest poradą prawną. Pokazuje braki do omówienia z prawnikiem i przygotowuje dla niego brief. Metodyka pochodzi z materiałów kancelarii udostępnionych w Akademii Automatyzacji, a reguły spoza nich mają oznaczenie `[Dodatek AI]`.
- Audyt czyta ustawienia u dostawców (GitHub, baza, hosting) i na Twoim serwerze (przez SSH, jeśli jest skonfigurowany) narzędziami zalogowanymi na Twoim komputerze, tylko do odczytu. Jeśli tego nie chcesz, dopisz w poleceniu „tylko kod” albo „bez produkcji”.
- Wynik to mapa słabych miejsc Twojej aplikacji. W publicznym repozytorium audyt sam wyłącza folder `docs/audyt/` z Gita. Nie dodawaj go tam ręcznie.
- Uruchamiaj na Opusie. W naszym teście Sonnet znalazł te same problemy, ale częściej mylił się w ocenie ich wagi.
- W sesji bez okna (`claude -p`, zadanie z harmonogramu) ustaw zmienną `CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0`. Bez niej Claude Code przerywa zadania w tle po 10 minutach i audyt się nie kończy.

## Instalacja

### W aplikacji desktopowej Claude

1. Otwórz **Customize**, potem **Plugins**.
2. Kliknij **Add**, a następnie **Add marketplace**.
3. Wpisz adres `AIBiz-Automatyzacje/akademia-plugin-cc` i zatwierdź.
4. Na liście pluginów zainstaluj `akademia-plugin-cc`, a jeśli chcesz też audyt, `audyt`.

### W terminalu

W sesji Claude Code wpisz po kolei:

```
/plugin marketplace add AIBiz-Automatyzacje/akademia-plugin-cc
/plugin install akademia-plugin-cc@akademia-automatyzacji
```

Plugin z audytem instalujesz osobno:

```
/plugin install audyt@akademia-automatyzacji
```

## Czego potrzebuje projekt

- pliku `CLAUDE.md` z opisem projektu i poleceniem uruchamiającym testy,
- repozytorium Git połączonego z GitHubem (skill `domknij` scala gałąź zmiany z `main`, robi commit i push),
- folderu `docs/` (skille same założą w nim `pomysly`, `plany` i `archiwum`).

Agent `tester` korzysta z przeglądarki wbudowanej w aplikację desktopową Claude.
