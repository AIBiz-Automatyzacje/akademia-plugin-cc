# Wzór planu

Poniżej układ, którego trzymasz się w każdym planie. Tekst w nawiasach ostrych `<...>` zastępujesz treścią. Nazwy sekcji (`## ...`), pola pogrubione w krokach i ich kolejność zostają dokładnie takie, jak tutaj, bo czytają je skill `zbuduj`, workflow `zbuduj-wf`, skill `domknij` i agent `tester`. Wewnątrz „Kroków” są nagłówki grup (`### Grupa N. …`), a pod nimi kroki (`#### Krok N. …`); kroki numerujesz po kolei przez cały plan.

```markdown
# Plan: <krótka nazwa zmiany, zrozumiała dla użytkownika>

- **Gałąź:** `zmiana/<kilka-slow>`
- **Status:** do zrobienia
- **Data utworzenia:** <RRRR-MM-DD>
- **Źródło:** <ścieżka do pliku z punktami, np. `docs/poprawki.md`, pkt 1–3> / <„opis od użytkownika:” i jego słowa w jednym, dwóch zdaniach> / <jedno i drugie>

## Cel

<2–4 zdania: co się zmieni dla użytkownika narzędzia i po co. Bez opisu kodu.>

## Do przygotowania przez operatora

- [ ] **Decyzja:** <pytanie>. Propozycja: <co zakładamy, jeśli operator się zgodzi>. Czeka na to: krok <N>.
- [ ] **Zgoda na koszt:** <co i ile, np. „pobranie 200 rekordów z płatnego API: ok. 0,20 USD”>. Czeka na to: krok <N>.
- [ ] **Klucze / ustawienia:** <co operator ma sprawdzić albo ustawić i gdzie>.
- [ ] **Materiały:** <co operator ma dostarczyć>.

<Jeśli nic: „Nic do przygotowania. Plan można wykonywać od razu.”>

## Kroki

Kroki w jednej grupie zmieniają różne pliki i mogą iść równolegle. Kolejna grupa zaczyna się dopiero, gdy wszystkie kroki poprzedniej są zrobione i testy przechodzą.

### Grupa 1. <co ta grupa daje, w kilku słowach>

#### Krok 1. <co robimy, w kilku słowach>

- [ ] **Zrobione**
- **Co robimy:** <1–3 zdania prostym językiem>
- **Pliki:** `<ścieżka>`, `<ścieżka>` <(nowy), jeśli krok tworzy plik>
- **Po czym poznamy, że działa:** <sprawdzalny wynik: co widać na ekranie, które polecenie przechodzi, jaka liczba się pojawia>
- **Koszt:** <brak / płatne API: ok. … / limit: ok. …>
- **Czeka na:** <nic / krok N / operator: decyzja o …>

#### Krok 2. <...>

<...kolejne kroki tej grupy w tym samym układzie; żadne dwa kroki grupy nie mają wspólnego pliku...>

### Grupa 2. <...>

<Zaczyna się po zakończeniu grupy 1.>

#### Krok 3. <...>

<...kolejne grupy i kroki w tym samym układzie...>

### Grupa <ostatnia>. Sprawdzenie

#### Krok <N>. Sprawdzenie agentem tester

<...krok w tym samym układzie: tester przechodzi „Scenariusze dla testera” z tego planu; w polu „Pliki” napisz „brak (tester niczego nie zmienia)”...>

## Scenariusze dla testera

<Skąd tester uruchamia narzędzie, np. „podgląd z `.claude/launch.json`” albo polecenie z CLAUDE.md.>

### Scenariusz 1. <nazwa zrozumiała dla użytkownika>

1. <co użytkownik robi, nazwami z ekranu>
2. <...>

**Ma zobaczyć:** <dokładnie co, gdzie, z jakimi napisami lub liczbami>. <Na telefonie: … — jeśli coś się różni>

### Scenariusz 2. <...>

## Poza zakresem

- <czego ten plan nie robi i dlaczego>

## Odstępstwa

_Wypełnia się podczas wykonania planu._

## Wykonanie

_Wypełnia się podczas wykonania planu._
```
