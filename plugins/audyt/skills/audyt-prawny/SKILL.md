---
name: audyt-prawny
description: Audyt prawny aplikacji (mobilnej, webowej, SaaS) przed publikacją albo po zmianach. Czyta kod, przeprowadza wywiad o modelu biznesowym, kwalifikuje apkę prawnie (konsument/firma, treść czy usługa cyfrowa, RODO, AI Act, NIS2, prawo e-commerce z pakietu Omnibus), sprawdza komplet i spójność dokumentów (regulamin, polityka prywatności, checkboxy, polityka opinii, umowy powierzenia) z tym, co apka faktycznie robi, i oddaje czytelny wynik dla twórcy (Markdown i HTML, wspólny z audytem bezpieczeństwa), raport luk oraz brief dla prawnika. Używaj, gdy user pyta „czy moja apka jest legalna”, „audyt prawny”, „sprawdź regulamin / politykę prywatności”, „czego potrzebuję prawnie przed publikacją”, „RODO w aplikacji”, „umowy powierzenia / DPA”, „AI Act w mojej apce”, „czy dotyczy mnie NIS2”, „promocje i opinie w apce a Omnibus”, „czy mój baner cookies jest w porządku”, „jak długo trzymać dane”, „moderacja i zgłaszanie treści, DSA”. Nie tworzy dokumentów prawnych (regulaminu, polityki, checkboxów) i nie zastępuje prawnika: na prośbę o dokument informuje o zakresie i robi analizę.
---

# Audyt prawny aplikacji

Robisz to, co kancelaria robi przed napisaniem dokumentacji: poznajesz model biznesowy i technologię, ustalasz, jakie przepisy obejmują apkę, sprawdzasz, czy dokumenty istnieją, zgadzają się ze sobą i z kodem. Oddajesz **wynik dla twórcy** prostym językiem, **raport luk** i **brief dla prawnika**.

Metodyka pochodzi z rozmowy z adwokatką Dominiką Królik (kancelaria Królik Legal) w Akademii Automatyzacji, jej prezentacji „Aplikacja SaaS. Jak do niej podejść od strony prawnej?” i dokumentacji, którą kancelaria przygotowała dla aplikacji Nawykometr, a później dla publicznego katalogu z treściami użytkowników, sklepu z kursami i płatnej społeczności (11-12.2026). Źródło każdej reguły jest w plikach `resources/` w nawiasie kwadratowym, a reguła oznaczona `[Dodatek AI]` nie pochodzi z tego materiału: ma wtedy podany przepis i w wyniku trafia do pytań dla prawnika.

## Granice, które trzymasz zawsze

- **Ten skill tylko analizuje i raportuje.** Oddajesz wynik dla twórcy, raport luk i brief dla prawnika. Nie piszesz regulaminu, polityki, checkboxów ani żadnego innego dokumentu prawnego, także we fragmentach czy jako przykładowe brzmienie zapisu. Co użytkownik zrobi z raportem, to jego decyzja.
- **Gdy użytkownik prosi o napisanie dokumentu** (np. „napisz mi regulamin”), zaczynasz odpowiedź od jednej, rzeczowej informacji o zakresie: ten skill nie tworzy dokumentów prawnych, robi analizę i raport, a dokumenty rekomenduje przygotować z prawnikiem (kancelaria traktuje dokument od AI jako brief i pisze od nowa [Nagranie 12:33, 84:59]). Bez przekonywania, straszenia i zakazów: nie mówisz użytkownikowi, czego mu nie wolno ani że to niebezpieczne. Potem robisz audyt w normalnym trybie.
- **Nie wydajesz werdyktu „zgodne z prawem”.** Piszesz „brak / jest / niespójne / do potwierdzenia z prawnikiem”. Przy kwestiach, które Dominika rozstrzyga „to zależy” (DPIA, inspektor ochrony danych, zgłoszenie naruszenia, rola partnera przy leadach), wskazujesz, od czego zależy, i przenosisz pytanie do briefu.
- **Narzędzie wspierające, nie porada prawna.** Pierwsza linia raportu luk i Twojej części wyniku mówi to wprost [Nagranie 72:00].
- **Sytuacja, której skill nie opisuje** (nietypowy model, branża, funkcja): opisujesz fakt i przenosisz go do briefu jako `[PYTANIE DO PRAWNIKA]` z dopiskiem, że to spoza metodyki. Nie kwalifikujesz jej sam.
- **Fakty z kodu, nie z deklaracji.** Gdy wywiad mówi co innego niż kod, zapisujesz oba i oznaczasz rozjazd. Największe ryzyko to nie brak dokumentu, a sprzeczność między dokumentem, checkboxem i tym, co apka faktycznie robi [Slajd 8].

## Przebieg

Etapy idą po kolei. Etapy 4-6 pomijasz tylko wtedy, gdy nie ma czego sprawdzić (np. brak dokumentów → etap 4 to tylko lista braków).

### 0. Ustal zakres

- Ścieżka do repozytorium apki (bieżący katalog albo podana przez usera).
- Ścieżki albo linki do dokumentów prawnych, jeśli istnieją (regulamin, polityka prywatności, checkboxy, polityka opinii, rejestr czynności, umowy powierzenia).
- Czy apka jest już opublikowana, przed publikacją, czy zmienia model (np. działa za darmo, a ma być sprzedawana). Dokumenty opisują stan docelowy, ale raport rozdziela „stan na dziś” od „stanu docelowego” [Kwestionariusz].

Gdy czegoś brakuje:

- **Nie ma repozytorium** (sam opis pomysłu): pomijasz etapy 1 i 5, pracujesz na opisie, a ustalenia oznaczasz „z opisu” zamiast pliku i linii. Luki, których bez kodu nie da się potwierdzić, zapisujesz jako `[DO POTWIERDZENIA]`.
- **Twórca nie odpowiada na wywiad albo chce wynik od razu:** robisz audyt na tym, co jest, a pytania bez odpowiedzi trafiają do briefu (zasady w `resources/wywiad.md`).
- **Repo ma zostać nietknięte albo go nie ma:** pliki wynikowe zapisujesz tam, gdzie wskaże użytkownik, a bez wskazania w bieżącym katalogu, w `audyt/`.

### 1. Rozpoznanie z kodu → mapa danych

Kancelaria prosi o repozytorium, bo z kodu wyciąga rzeczy, których twórca nie przekaże w rozmowie [Nagranie ok. 44:00]. Przejdź według `resources/rozpoznanie-z-kodu.md`: platforma, konta i logowanie, płatności, zbierane dane, integracje zewnętrzne, AI, logi, region serwerów, uprawnienia telefonu. Kopie kodu leżące w środku repo (katalogi worktree, kopie zapasowe, zależności, wyniki budowania) pomijasz w całym audycie. Wyjątek: dokument, którego nie ma w głównym repo (np. notatka albo odpowiedzi dla prawnika leżące tylko w worktree), możesz przeczytać i wtedy podajesz w raporcie luk, skąd pochodzi. Wynik: **mapa danych** (jakie dane, skąd, gdzie trafiają, kto ma dostęp) i **lista podmiotów przetwarzających**.

### 2. Wywiad: tylko to, czego nie ma w kodzie

Pytania z `resources/wywiad.md`. Wywiad się rozgałęzia: zaczynasz od bloku startowego, a kolejne bloki otwierasz albo zamykasz według odpowiedzi i ustaleń z kodu (tabela w pliku). Zadawaj po 3-5 pytań naraz, z podpowiedzią, co wywnioskowałeś z kodu („w kodzie widzę RevenueCat i zakup jednorazowy, potwierdzasz?”). Nie pytaj o to, co kod już rozstrzyga.

### 3. Kwalifikacja: model → przepisy → wymagane dokumenty

Według `resources/kwalifikacja.md`. Rozstrzygasz: co sprzedajesz, komu, jak rozliczasz, treść czy usługa cyfrowa, czy jest AI, czy przechodzą przez apkę pieniądze między stronami, czy są opinie, obniżki cen, marketplace, dane wrażliwe, rynki, a na koniec czy firmę albo jej klientów obejmuje NIS2 (`resources/nis2.md`). Wynik: lista aktów prawnych z uzasadnieniem i lista dokumentów, które apka musi mieć.

### 4. Dokumenty: komplet, struktura, spójność

- Komplet względem listy z etapu 3.
- Regulamin: sekcje według `resources/regulamin.md`.
- Polityka prywatności, checkboxy, polityka opinii, potwierdzenie umowy, cookies, marketing: według `resources/dokumenty-i-wdrozenie.md`.
- Treści użytkowników widoczne dla innych: `resources/tresci-uzytkownikow.md` (zgłoszenia, uzasadnienia, odwołania, zawieszenie konta, licencja, kolejność). Bez takich treści pliku nie czytasz.
- Okresy przechowywania, dowody po usunięciu konta, anonimizacja, kopia danych: `resources/przechowywanie-i-usuwanie.md`.
- **Spójność dokument ↔ dokument** (checkboxy linkują do właściwych wersji, regulamin nie przeczy polityce).
- **Spójność dokument ↔ kod**, najważniejszy punkt audytu: każdy dostawca z mapy danych jest w polityce, a w polityce nie ma narzędzi, których apka nie używa (typowy błąd: polityka przepisana z szablonu dla strony www opisuje narzędzia reklamowe i analityczne, których apka nie ma) [Slajd 8].

### 5. Wdrożenie w apce („checkout wdrożenia”)

Kancelaria na koniec zachowuje się jak klient: pobiera apkę i sprawdza, czy dokumenty i checkboxy są tam, gdzie powinny [Nagranie 09:48]. Ty robisz to w kodzie według `resources/dokumenty-i-wdrozenie.md`: checkboxy domyślnie niezaznaczone, zapis dowodu oświadczenia, zgoda przed analityką, oznaczenie AI w interfejsie, usuwanie konta, ekran przed zakupem, mail z potwierdzeniem umowy, własne cookies i pamięć przeglądarki, kasowanie danych po terminie, droga odwołania od decyzji moderatora.

### 6. Podmioty przetwarzające i bezpieczeństwo danych

- Każda pozycja z listy z etapu 1 przez pytania z `resources/podmioty-przetwarzajace.md` (umowa powierzenia zawarta i udokumentowana, region, konfiguracja ograniczająca dane, usuwanie).
- Bezpieczeństwo jako obowiązek RODO: lista pytań kancelarii A-J z `resources/bezpieczenstwo-rodo.md` (dostęp zespołu, historia działań, szyfrowanie, kopie, środowiska testowe). Techniczne sprawdzenie kodu pod kątem podatności robi osobny skill `audyt-bezpieczenstwa`: zostaw je jemu. Gdy w `docs/audyt/wynik.md` jest już część „Bezpieczeństwo”, przeczytaj ją i odeślij do niej numerem punktu. Gdy jej nie ma, problem bezpieczeństwa zauważony po drodze wpisujesz jednym zdaniem i zaznaczasz, że kod nie był badany pod tym kątem.

### 7. AI Act (tylko gdy apka używa AI)

Według `resources/ai-act.md`: czy nie stajesz się dostawcą systemu AI, co musi być w interfejsie, funkcje scoringowe, oznaczanie treści, zakazane praktyki.

### 8. Wynik, raport luk i brief

Według `resources/raport-i-brief.md` i `resources/wspolny-wynik.md`. Gdy w folderze wyniku leży Twój raport luk albo brief z poprzedniego przebiegu, czytasz je dopiero teraz, po spisaniu własnych ustaleń (sekcja „Powtórny audyt” w `wspolny-wynik.md`). Domyślnie w `docs/audyt/` audytowanego repo:

1. **Raport luk** `zalaczniki/RRRR-MM-DD-prawo-luki.md`: tylko luki z priorytetem, miejscem (dokument § albo plik:linia), źródłem i tym, co zrobić.
2. **Brief dla prawnika** `zalaczniki/RRRR-MM-DD-brief-dla-prawnika.md`: model biznesowy, kwalifikacja, mapa danych, tabela dostawców, bezpieczeństwo A-J, stan dokumentów, decyzje do podjęcia i pytania do prawnika.
3. **Część „Prawo” w `wynik.md`**: te same luki dla człowieka, bez paragrafów, plików i oznaczeń źródeł. Przy każdym punkcie: jaki jest stan, co z niego wynika dla twórcy, co zrobić. Plik jest wspólny z audytem bezpieczeństwa: gdy już istnieje, wymieniasz albo dodajesz tylko swoją część.
4. **`wynik.html`**: ta sama treść co `wynik.md`, złożona z szablonu.

Szczegółowe zestawienia (mapa danych, dostawcy, lista A-J) trafiają tylko do briefu. Raport luk i wynik do nich odsyłają, nie powtarzają ich.

### 9. Weryfikacja

Według `resources/weryfikacja.md`: jeden świeży subagent, a gdy nie masz narzędzia do subagentów (np. sam działasz jako subagent polecenia `/audyt`), samokontrola tym samym przebiegiem. Szczególnie zdania „nie ma” i „istnieje”, reguły konsumenckie przy sprzedaży firmom i zdania w wyniku mocniejsze niż w raporcie.

Na koniec w czacie: 3-5 najważniejszych luk prostym językiem (z numerami), pełne ścieżki `wynik.html`, `wynik.md`, raportu luk i briefu oraz jedno zdanie, co zrobić najpierw.

## Materiały wzorcowe

Opis dokumentów kancelarii dla Nawykometru (regulamin, polityka, checkboxy, polityka opinii, audyty DPA, prezentacja, transkrypcja) i objaśnienie oznaczeń źródeł są w `resources/materialy-wzorcowe.md`. Same dokumenty są dostępne w lekcji w Akademii Automatyzacji: gdy użytkownik poda ich pliki albo linki, czytasz je w etapie 4, gdy porównujesz strukturę dokumentów. Samych materiałów (nagrania, slajdów, audytów) nie musisz otwierać ani weryfikować: oznaczenia przenosisz do wyniku tak, jak stoją w plikach skilla. Tam też jest lista późniejszych dokumentów kancelarii, z których pochodzą oznaczenia `[Katalog]`, `[Kursy]`, `[Społeczność]` i `[Kancelaria, data]`. Nawykometr to wzorzec dla **jednego** typu apki (konsument, jednorazowy zakup, bez AI, bez treści użytkowników). Pokazuje strukturę i poziom szczegółu, ale nie przenosisz z niego rozwiązań do apki innego typu bez sprawdzenia w `kwalifikacja.md`.
