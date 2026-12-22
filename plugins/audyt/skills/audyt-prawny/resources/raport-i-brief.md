# Etap 8: wynik, raport luk i brief dla prawnika

Trzy teksty, trzech odbiorców. Domyślne miejsce: `docs/audyt/` w audytowanym repo:

- **część „Prawo” we wspólnym wyniku** (`wynik.md` i `wynik.html`) dla twórcy, który nie jest prawnikiem i ma zrozumieć, co mu grozi i co zrobić najpierw;
- `zalaczniki/RRRR-MM-DD-prawo-luki.md` (**raport luk**) dla asystenta AI twórcy i dla prawnika: te same luki z miejscem i źródłem;
- `zalaczniki/RRRR-MM-DD-brief-dla-prawnika.md` (**brief**) dla kancelarii.

Kolejność pisania: raport luk i brief, potem na ich podstawie część wyniku. Zasady wspólnego pliku (gdzie leży, jak dopisać się do istniejącego, jak powstaje HTML, jak pisać dla człowieka) są w `resources/wspolny-wynik.md`. Przeczytaj go przed pisaniem.

Pisz prostą polszczyzną. Nazwy przepisów pełne przy pierwszym użyciu, potem skrót.

## Raport luk

Zawiera tylko luki i ich naprawy, z miejscem i źródłem. Wszystko, co jest tłem dla prawnika (kwalifikacja, mapa danych, dostawcy, bezpieczeństwo A-J), jest w briefie, a raport tylko do niego odsyła.

```markdown
# Audyt prawny: [nazwa apki], [data]

> Narzędzie wspierające, nie porada prawna. Raport wskazuje braki i niespójności do omówienia z prawnikiem. Tło (model, mapa danych, dostawcy) jest w briefie dla prawnika: [ścieżka]. Wersja dla twórcy: `docs/audyt/wynik.md`.

Weryfikacja: [niezależna, data, potwierdzone n, zawężone n, obalone n, poprawione zdania n / samokontrola autora].

## Najważniejsze
[3-5 luk o najwyższym priorytecie, po jednym zdaniu: co i co zrobić]

## Dokumenty
[Jedna linia na dokument: jest / brak / niepełny / nie dotyczy]

## Luki
### Krytyczne
- **P1. [tytuł].** [Stan i dlaczego to problem, 1-2 zdania ze źródłem.] Gdzie: [dokument § / plik:linia]. Co zrobić: [kod / decyzja / prawnik].

### Ważne
[ten sam format]

### Do uporządkowania
- **P9. [tytuł]:** [jedna linia]

## Do poprawy w kodzie
- [ ] [numer luki, konkretna zmiana, plik:linia]

## Czego audyt nie sprawdził
[jedna linia na pozycję]

## Sprawdzone i odrzucone
[jedna linia na zarzut, który się nie potwierdził, z dowodem]
```

**Numeracja:** luki mają jedną ciągłą numerację `P1`, `P2`, `P3`… przez cały raport, w kolejności priorytetów. Ten sam numer i tytuł stoi w wyniku. Nowy audyt numeruje od nowa według priorytetów, także gdy w folderze leży poprzedni raport.

**Długość:** każda luka krytyczna i ważna ma najwyżej 3 zdania. Rozjazd dokumentu z kodem opisujesz jako lukę („polityka mówi X, kod robi Y, plik:linia”), bez osobnej tabeli. **Celujesz w najwyżej 10 luk ważnych.** Priorytetu nie obniżasz dla samej liczby: twórca i tak widzi w wyniku najwyżej 8 pełnych kart. Najpierw łączysz luki o tej samej przyczynie albo naprawie, potem przenosisz do „Do uporządkowania” te, które nie zmieniają praw użytkownika ani ryzyka sporu. Długa lista równych sobie punktów nie mówi twórcy, od czego zacząć. Szczegóły, które przydadzą się prawnikowi, a nie twórcy, idą do briefu.

**Priorytety:**
- **Krytyczne:** brak regulaminu albo polityki tam, gdzie są wymagane, akceptacja niewiążąca (checkboxy), przy płatnej treści bez prawa zwrotu brak oświadczenia o 14 dniach, przy sprzedaży konsumentom płatny przycisk bez słowa o zapłacie, analityka albo reklamy przed zgodą (także z serwera), publiczne treści użytkowników bez żadnej drogi zgłoszenia, dane wrażliwe bez podstawy, pieniądze między stronami bez operatora, funkcja AI bez oznaczenia, prawdziwe dane w środowisku testowym.
- **Ważne:** brak dowodu umowy powierzenia z dostawcą (z repo widać tylko brak dowodu, nie brak umowy; krytyczne dopiero, gdy twórca potwierdzi, że umowy nie ma), polityka niezgodna z kodem, brak potwierdzenia umowy na trwałym nośniku przy umowie z konsumentem, oświadczenie o utracie prawa odstąpienia sprzeczne z przyjętą polityką zwrotów, reklamacja konsumenta z terminem dłuższym niż 14 dni, decyzje moderacji bez uzasadnienia albo bez możliwości przywrócenia treści, „Użytkownik usunięty” nazwany anonimizacją, własne cookie bez zgody z niewyjaśnionym długim czasem życia, wpisy w pamięci przeglądarki nieopisane w polityce, okres w polityce, którego nic w kodzie nie realizuje, raty bez łącznej ceny, brak momentu zawarcia umowy, brak prawa do zmiany regulaminu, brak zasad dla danych po zakończeniu umowy, brak zapisu dowodu oświadczeń, brak historii działań, obniżka bez najniższej ceny z 30 dni albo z ceną „przed”, po której produkt nie był sprzedawany, opinie bez informacji o ich sprawdzaniu, firma może podlegać ustawie o krajowym systemie cyberbezpieczeństwa i nikt tego nie sprawdził, klienci z sektorów objętych tą ustawą przy umowie bez zasad dotyczących incydentów.
- **Do uporządkowania:** luki redakcyjne (daty, adresy, wersje systemów), drobne rozjazdy opisu.

## Brief dla prawnika

Format oparty na odpowiedziach, które przygotowaliśmy dla kancelarii przy Nawykometrze [Kwestionariusz]. Kancelaria traktuje go jako punkt wyjścia: widzi, co twórca chce zabezpieczyć i jak opisuje swój proces [Nagranie 12:33].

```markdown
# [Nazwa apki]: informacje do przygotowania dokumentacji prawnej

> Rozdzielamy stan na dziś (co jest w kodzie) od stanu docelowego (co ma być przed publikacją).
> Oznaczenia: [DO POTWIERDZENIA] to fakt do sprawdzenia, [DECYZJA DO PODJĘCIA] to decyzja biznesowa, [PYTANIE DO PRAWNIKA] to kwestia prawna.
> Miejsca w kodzie (pliki i linie) są w raporcie luk pod tym samym numerem, tutaj ich nie ma.

## Podstawy
Platforma · dla kogo · model rozliczeń · właściciel i wydawca w sklepach · główne funkcje

## Kwalifikacja
Co sprzedajesz / komu / jak rozliczasz · treść czy usługa cyfrowa (wstępnie albo [PYTANIE DO PRAWNIKA]) · przepisy, które dotyczą apki, z jednym zdaniem „dlaczego” · wymagane dokumenty

## Konta, treści, płatności
Konta i logowanie · treści użytkowników · kontakt między użytkownikami · model płatności · kto obsługuje płatności · odnowienia i okresy próbne

## Dane osobowe
Mapa danych (tabela: kategoria, cel, gdzie trafia, jak długo) · dane szczególnych kategorii · lokalizacja danych · tabela dostawców z etapu 6 · stan umów powierzenia · zabezpieczenia (lista A-J)

## Narzędzia zewnętrzne i AI
Lista integracji · czy i jak apka używa AI · czy wyniki wpływają na decyzje o użytkowniku

## Odbiorcy, rynki, marketing
Wiek · kraje · marketing, newsletter, profilowanie · powiadomienia · opinie · obniżki i sposób pokazywania cen

## Profil firmy i cyberbezpieczeństwo
Wielkość firmy (osoby, obrót) · czym firma zarabia poza apką · klienci z sektorów objętych ustawą o krajowym systemie cyberbezpieczeństwa · wymagania klientów w umowach i ankietach · wynik wstępny z `nis2.md` z powodem

## Zakończenie korzystania
Usuwanie konta · eksport danych (z plikami czy bez) · reklamacje · zwroty · co zostaje po usunięciu i dlaczego · tabela okresów: zbiór danych, okres, od kiedy, co kasuje (`przechowywanie-i-usuwanie.md`)

## Treści użytkowników i moderacja
[Tylko gdy apka je ma: co jest publiczne, jak wygląda zgłoszenie, decyzja, odwołanie i zawieszenie, zasady kolejności, zakres licencji i planowane użycie w promocji]

## Istniejące dokumenty
Co jest, skąd pochodzi, znane braki (z raportu luk)

## Podsumowanie luk przed publikacją
[Tylko numery i tytuły luk z raportu, bez powtarzania opisów]

## Pytania do prawnika
[Kwestie „to zależy” z etapów 3, 6 i 7, każda z kontekstem z kodu i wywiadu. Reguły oznaczone `[Dodatek AI]` zawsze trafiają tu jako pytanie, nie jako ustalenie]
```

## Część „Prawo” w wyniku

```markdown
# Prawo

Stan na [data]. To narzędzie wspierające, nie porada prawna: pokazuje braki i niespójności do omówienia z prawnikiem. [Jedno zdanie o założeniach: czy był wywiad, jaki stan docelowy przyjęto.]

## Najkrócej

[3-5 zdań: jakie dokumenty są i skąd pochodzą, czy pasują do tego, co apka robi dziś i do tego, co planujesz, co jest najpilniejsze.]

## Dotyczy już dziś

### P1. [Tytuł: stan jednym zdaniem]

[Stan w jednym, dwóch zdaniach. Fakt do potwierdzenia ma to napisane w tym samym zdaniu.]

**Co z tego wynika:** [jedno, dwa zdania: czego twórca nie wykaże, o co zapyta klient albo urząd, jaki spór przegra]

**Co zrobić:** [kto i co: poprawka w apce, decyzja twórcy albo pytanie do prawnika]

## Zanim [opublikujesz / zaczniesz sprzedawać / wejdziesz na nowy rynek]

- **P5. [Tytuł].** [Stan i co z niego wynika, najwyżej dwa zdania.] **Co zrobić:** [jedno zdanie]

## Drobne

- **P11. [Tytuł].** [jedno zdanie]

## Czego audyt nie sprawdził

- [jedna linia na pozycję: czego nie dało się ustalić i kto to wie]

## Co teraz

1. Odpowiedz na pytania, których audyt nie mógł rozstrzygnąć bez Ciebie ([ile], są w briefie).
2. Przekaż prawnikowi brief (`[ścieżka briefu]`) razem z obecnymi dokumentami.
3. Poprawki w apce (punkty [numery]) zleć asystentowi AI: „Przeczytaj `[ścieżka raportu luk]`. Potwierdź w kodzie punkty z sekcji »Do poprawy w kodzie« i pokaż mi plan zmian. Niczego nie zmieniaj, dopóki nie zaakceptuję planu.”
```

### Co gdzie trafia

- **„Dotyczy już dziś”** to luki krytyczne i ważne, które obowiązują przy obecnym stanie apki. Pełnych kart jest najwyżej 8, w kolejności priorytetów. Pozostałe ważne zapisujesz pod nimi jako krótką listę w formacie z sekcji „Zanim…”. **„Zanim…”** to luki, które zaczną boleć dopiero w stanie docelowym z etapu 0 (publikacja, płatności, nowa grupa klientów). Tytuł tej sekcji dopasuj do planu twórcy. Gdy stan docelowy nie różni się od dzisiejszego, sekcji „Zanim…” nie ma. W obu sekcjach kolejność według priorytetu z raportu luk.
- **„Drobne”** to luki z „Do uporządkowania”.
- **Pełne karty mają tylko punkty z „Dotyczy już dziś”:** trzy krótkie akapity (stan, „Co z tego wynika”, „Co zrobić”), razem najwyżej około 80 słów. **„Zanim…” to lista:** tytuł, najwyżej dwa zdania i „Co zrobić” w jednym zdaniu. Szczegóły, wyliczenia dostawców i wyjątki zostają w raporcie luk pod tym samym numerem. Luki o tej samej naprawie możesz połączyć w jeden punkt z zakresem numerów (`P4-P6`).
- **Bez paragrafów, plików, linii i oznaczeń źródeł.** Rozjazd dokumentu z kodem opisujesz po ludzku: „polityka obiecuje X, apka robi Y”.
- **Luka oparta na regule `[Dodatek AI]`** dostaje w wyniku dopisek „spoza metodyki kancelarii, do potwierdzenia z prawnikiem”.
- **Kwestie „to zależy”** nazywasz pytaniem do prawnika i mówisz, od czego zależą. Nie rozstrzygasz ich w wyniku.
- **`[DO POTWIERDZENIA]` z raportu luk i briefu zostaje zastrzeżeniem w wyniku.** Fakt, którego nie widać w kodzie (kto dostał dostęp, co jest ustawione w panelu, co ktoś komuś przekazał), piszesz jako „do potwierdzenia”, nie jako zdarzenie.
- **Zdania o tym, co działa dobrze**, piszesz tylko o tym, co potwierdziłeś w kodzie tej apki. To, co wynika z dokumentacji projektu albo z konfiguracji poza repo, podajesz jako „według dokumentacji, nie sprawdzono na żywo”. Opisując funkcję, piszesz, kto ją wykonuje: użytkownik sam, administrator na jego prośbę czy nikt.
- **Pomyłkę w czytaniu kodu łatwo tu zamienić w fałszywy zarzut.** Zanim napiszesz „apka nie ma X”, upewnij się, że raport luk ma przy tym punkcie przeszukane miejsce.

## Zasady pisania

- Każde ustalenie z kodu ma plik i linię w raporcie luk. Brief czyta kancelaria: opisuje funkcję słowami, bez ścieżek plików, numerów linii, adresów IP, nazw plików środowiska, skrótów commitów i nazw repo, a słabości bezpieczeństwa podaje ogólnie, z numerem `B…` z części bezpieczeństwa. Każda reguła ma źródło z materiału (np. [Slajd 7], [Nagranie 18:31]) albo przepis, gdy to `[Dodatek AI]`.
- Lukę opartą na regule `[Dodatek AI]` oznaczasz tak w raporcie i w briefie: twórca i prawnik mają widzieć, że nie pochodzi z metodyki kancelarii.
- Nie wymyślaj faktów ani liczb o apce (skala, liczba użytkowników). Czego nie wiesz, oznacz [DO POTWIERDZENIA].
- Liczby podajesz z przeliczenia, nie z szacunku. Gdy liczysz coś, co może się powtarzać (te same rekordy w kilku plikach), piszesz, że liczba może zawierać powtórzenia. Zbiór danych liczysz w całym katalogu, nie w jednym pliku (`rozpoznanie-z-kodu.md`).
- Zanim napiszesz, że czegoś nie ma, sprawdź, czy nie ma tego częściowo. Napisz, co jest, i czego dokładnie brakuje: „zapisuje się czas decyzji, nie zapisuje się, kto ją podjął” zamiast „nie ma historii działań”. Dotyczy też dokumentów: przy „regulamin nie opisuje X” podajesz najbliższy zapis z numerem punktu albo piszesz „przeszukano cały dokument, brak słowa o X”. Przy „nic nie kasuje” szukasz też funkcji, które zerują pole przy innej okazji, nie tylko zadań cyklicznych.
- Termin albo obietnicę z dokumentu podajesz razem z sekcją, w której stoi. Termin z sekcji szczególnej (np. o logowaniu przez Facebooka) nie jest regułą ogólną dla całej apki.
- „Najważniejsze” to pierwsze pozycje z listy luk, w tej samej kolejności priorytetów: luka z „Ważne” nie wyprzedza tam luki z „Krytyczne”.
- W briefie nie oceniasz zgodności z prawem. Opisujesz stan i zadajesz pytania.
- **Rozwiązania przyjęte dla innego serwisu to przykład, nie norma.** Okresy, terminy i brzmienia z oznaczeniem `[Katalog]`, `[Kursy]`, `[Społeczność]` i `[Kancelaria, data]` pokazują, na co zwrócić uwagę. Nie piszesz „powinno być 14 dni” ani „6 lat”, gdy przepis tego nie mówi: piszesz, czego w apce brakuje, a przykład podajesz w briefie.
- Luka, która powstała przez zbędny element (nadmiarowa zgoda, oświadczenie sprzeczne z polityką zwrotów), jest tak samo ważna jak brakujący.
- Bez danych osobowych użytkowników apki w żadnym z plików (przykłady z bazy zanonimizuj).
