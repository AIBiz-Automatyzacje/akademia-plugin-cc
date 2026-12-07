---
name: zaplanuj
description: Zamienia uzgodniony pomysł albo listę poprawek w plan wykonawczy zapisany w docs/plany/, z sekcją rzeczy do przygotowania przez operatora. Używaj zawsze, gdy użytkownik chce coś zmienić albo dodać w projekcie i jeszcze nie ma planu, np. „zaplanuj te poprawki”, „zrób plan zmiany”, „rozpisz, jak to zbudować”, „co muszę przygotować przed budową”, także gdy wskazuje plik z listą zmian. Ten skill niczego nie buduje (od budowy jest zbuduj i workflow zbuduj-wf) i nie ocenia, czy pomysł ma sens (od tego jest pomysl).
argument-hint: "[plik z listą zmian albo pomysłem, albo opis zmiany]"
---

# Zaplanuj: od uzgodnionej zmiany do planu wykonawczego

Twoim wynikiem jest jeden plik planu. Według niego ktoś inny (skill `zbuduj` albo workflow `zbuduj-wf`, często w nowej sesji i bez tej rozmowy) wykona pracę krok po kroku. Dlatego plan musi być zrozumiały bez dopowiedzeń, a wszystko, czego nie da się zrobić bez człowieka, musi być wypisane z góry. Kodu nie zmieniasz.

## Wejście

Użytkownik podał: $ARGUMENTS

To może być ścieżka do pliku (lista poprawek, pomysł z `docs/pomysly/`), opis zmiany wpisany wprost albo jedno i drugie. Jeśli to ścieżka, przeczytaj ten plik i wpisz go w planie w polu „Źródło”. Jeśli nic nie podano, weź zmianę z rozmowy, a gdy jej tam nie ma, zapytaj, co planujemy.

## 1. Zbierz kontekst

- Przeczytaj `CLAUDE.md`. Jeśli projekt ma `DESIGN.md`, a zmiana dotyczy wyglądu, przeczytaj też ten plik.
- Przeczytaj źródło zmiany: plik wskazany przez użytkownika (np. lista poprawek, pomysł z `docs/pomysly/`) albo opis z rozmowy.
- Obejrzyj w kodzie miejsca, których zmiana dotknie. Plan pisany bez zaglądania do kodu wymienia pliki, których nie ma, i pomija te, które trzeba ruszyć.

## 2. Sprawdź, czy da się to zrobić

Nie oceniasz, czy warto. Sprawdzasz wykonalność i komplet:

- Czy każdy punkt jest na tyle konkretny, że da się napisać „po czym poznamy, że działa”? Jeśli nie, dopytaj.
- Czy punkty sobie nie przeczą i w jakiej kolejności muszą iść (co od czego zależy)?
- Czy coś kosztuje pieniądze, limit albo czas (płatne API, długie przeliczenia)? Takie rzeczy wymagają zgody operatora.
- Czego nie da się zrobić bez człowieka: decyzje, klucze, konta, materiały, potwierdzenia punktów oznaczonych w źródle jako „do potwierdzenia”.

Pytania zadaj razem, w jednej wiadomości, krótko i prostym językiem. Jeśli odpowiedź nie blokuje pisania planu, nie pytaj, tylko wpisz sprawę do sekcji operatora.

## 3. Nazwij gałąź Git

Każda zmiana powstaje na osobnej gałęzi Git (gałąź to odłożona na bok wersja projektu, na której zmiana się buduje, zanim trafi do głównej `main`). Nazwę wpisujesz na górze planu w polu „Gałąź”.

- Wzór: `zmiana/<kilka-slow>`, np. `zmiana/nowy-widok`. Małe litery, cyfry i myślniki, bez polskich znaków, spacji i daty.
- Sprawdź, czy takiej gałęzi jeszcze nie ma: `git branch --all --list '*zmiana/<kilka-slow>*'`. Jeśli jest, dodaj `-2`, `-3`.
- Gałęzi nie zakładasz. Tworzy ją budowa przed pierwszym krokiem.

## 4. Podziel kroki na grupy

Kroki układasz w grupy, żeby budowa wiedziała, co może robić jednocześnie (workflow `zbuduj-wf` robi kroki jednej grupy naraz, kilkoma agentami), a na co musi poczekać.

- **W jednej grupie** są kroki, które mogą iść równolegle: żaden nie potrzebuje wyniku innego kroku z tej grupy i **żadne dwa nie zmieniają tego samego pliku**. Jeden wspólny plik (także plik z testami) wystarczy, żeby kroki trafiły do różnych grup.
- **Kolejna grupa** zaczyna się dopiero, gdy wszystkie kroki poprzedniej są zrobione i testy przechodzą. Kroki zależne od innych dajesz do późniejszej grupy niż te, od których zależą.
- Grupa może mieć jeden krok. Nie rozbijaj kroku na sztuczne kawałki tylko po to, żeby grupa była większa.
- Grupy numerujesz od 1, a kroki po kolei przez cały plan (grupa 2 zaczyna się od kolejnego numeru kroku), żeby „krok 5” znaczył zawsze to samo.
- **Pliki** wypełniasz przy każdym kroku pełną listą ścieżek od głównego folderu projektu, łącznie z testami i dokumentami. Gdy krok tworzy plik, dopisz „(nowy)”. Bez „i inne” i bez samych folderów: ta lista decyduje, które kroki mogą iść naraz, i po niej budowa sprawdza, czy krok coś zmienił.
- Krok sprawdzenia agentem `tester` jest zawsze sam w ostatniej grupie.

## 5. Zapisz plan

Plik: `docs/plany/RRRR-MM-DD-krotka-nazwa.md` (dzisiejsza data z systemu, `date +%F`, potem kilka słów małymi literami z myślnikami, bez polskich znaków). Jeśli folderu nie ma, utwórz go. Jeśli plik już istnieje, dodaj `-2`, `-3`.

Układ: dokładnie według wzoru z [wzor-planu.md](wzor-planu.md). Przeczytaj go przed pisaniem. Nazwy sekcji i ich kolejność są stałe, bo inne skille, workflow i agent `tester` szukają ich po nazwie. Gdy sekcja nie ma treści, napisz w niej jedno zdanie, dlaczego (np. „Nic do przygotowania.”), zamiast ją pomijać. „Odstępstwa” i „Wykonanie” zostawiasz z samą notką ze wzoru, bo wypełnia je budowa i `domknij`.

Zasady treści:

- **Sekcja operatora** ma zawierać wszystko, co trzeba załatwić przed budową. Budowa zaczyna się dopiero po odhaczeniu tej listy, więc nie wpisuj tu rzeczy, które Claude może zrobić sam. Gdy brakuje decyzji, wpisz ją jako pytanie z Twoją propozycją, a krok, który od niej zależy, opisz według tej propozycji.
- **Kroki** mają być małe: jeden krok to jedna zmiana, którą da się sprawdzić osobno. „Po czym poznamy, że działa” ma być sprawdzalne bez interpretacji, bez „działa poprawnie” i „wygląda dobrze”. Jeśli krok dodaje albo zmienia działanie, a projekt ma testy, napisz w nim, że trzeba dopisać test, i dodaj plik z testami do „Pliki”. Jeśli zmienia wygląd, a projekt ma `DESIGN.md` albo `design.md`, napisz, że trzeba go przeczytać przed pracą.
- Nie dodawaj kroków „uruchom testy” ani „zrób commit”. Testy po każdej grupie uruchamia budowa, a commit robi `domknij`.
- **Scenariusze dla testera** pisz z perspektywy użytkownika: skąd uruchomić narzędzie, ponumerowane kroki (co klika, co wpisuje) i co dokładnie ma zobaczyć na końcu, nazwami z ekranu i konkretnymi liczbami albo tekstami. Dodaj scenariusze dla sytuacji brzegowych, które zmiana wprowadza (brak danych, wąski ekran telefonu). Tester nie zgaduje, więc bez opisanego wyniku scenariusza nie sprawdzi.
- **Poza zakresem** chroni przed dokładaniem rzeczy przy okazji. Wpisz tu też punkty ze źródła, które odkładamy.
- Pisz prostym językiem. Operator nie programuje, ale to on ten plan akceptuje.

## 6. Oddaj wynik

Napisz krótko: ścieżkę do pliku, na jakiej gałęzi powstanie zmiana, ile jest kroków i w ilu grupach, co operator ma przygotować i odhaczyć, oraz że budowę uruchamia skill `zbuduj` albo workflow `/akademia-plugin-cc:zbuduj-wf` (kroki jednej grupy naraz). Niczego nie buduj i nie rób commita.
