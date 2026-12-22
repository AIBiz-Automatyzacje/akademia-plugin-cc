# Etapy 4 i 5: dokumenty i ich wdrożenie w apce

Dokumenty muszą się zgadzać: checkboxy linkują do regulaminu i polityki, regulamin nie przeczy polityce prywatności ani polityce opinii [Nagranie 23:00]. Najczęstszy problem to nie brak dokumentu, tylko sprzeczność między nim, treścią checkboxa i tym, co apka faktycznie robi [Slajd 8].

## Polityka prywatności

To klauzula informacyjna z RODO (art. 13 i 14), tak jak kartka do podpisu u lekarza [Nagranie 25:23]. Sprawdź:

- **Każdy dostawca z mapy danych jest wymieniony** z celem, zakresem danych i krajem przetwarzania (Sentry, PostHog, Supabase, dostawca AI, e-mail, płatności).
- **Nie ma narzędzi, których apka nie używa.** Typowy błąd: polityka przepisana z szablonu dla strony www opisuje narzędzia reklamowe, analityczne i cookies, których w aplikacji nie ma [Slajd 8].
- **Opis narzędzia odpowiada konfiguracji, nie pełnej ofercie dostawcy.** Polityka nie może wymieniać funkcji narzędzia „jeżeli są wykorzystywane”: opisuje to, co apka faktycznie włącza (np. ręczne zdarzenia analityczne zamiast nagrywania sesji) [Audyt DPA PostHog, pkt 16].
- Dla każdego celu: podstawa prawna (umowa, zgoda, obowiązek prawny, uzasadniony interes), okres przechowywania z początkiem liczenia (`przechowywanie-i-usuwanie.md`), sposób wycofania zgody tam, gdzie podstawą jest zgoda. Podstaw nie traktuje się zamiennie: wycofanej zgody nie zastępuje „uzasadniony interes” [Wzór polityki, „Jak uzupełnić” pkt 3].
- **Każda czynność opisana własnymi słowami.** Szukaj resztek ze wzoru: wiersz o zakupie z celem skopiowanym z zapisu na wydarzenie, proces, którego apka nie ma, nieusunięta instrukcja albo dwa warianty obok siebie [Wzór polityki, „Jak uzupełnić” pkt 2 i 6].
- Elementy stałe: pełne dane administratora, czy jest inspektor ochrony danych, których stron i aplikacji dotyczy polityka, dobrowolność podania danych i skutek niepodania, wszystkie prawa, skarga do urzędu, data i wersja, dokładna nazwa linku do ustawień cookies [Wzór polityki].
- Dostawca podany z pełną nazwą spółki, rolą i zakresem danych, a nie samą marką (`podmioty-przetwarzajace.md`).
- Polityki się nie akceptuje. Checkbox „akceptuję politykę prywatności” jest zbędny: wystarcza informacja z linkiem. Zapis „zapoznałem się” w jednym polu z regulaminem też jest dopuszczalny [Katalog, Checkboxy pkt 1; Społeczność, checkboxy z 15.12.2026].
- Monitoring błędów (Sentry) opisany jako podmiot przetwarzający z okresem przechowywania logów [Nagranie 58:50].
- Powiadomienia: podstawa prawna dla każdego rodzaju. Osobna sekcja nie jest wymagana [Nagranie 62:03, 84:17].
- AI: dostawca modelu, gdzie idą dane, cel, podstawa, okres przechowywania [Nagranie 66:15].
- Usunięcie konta a dane zachowane z innej podstawy (np. faktury dla celów podatkowych): wymienione, co zostaje i dlaczego [Nagranie 59:59].
- Dane osób trzecich wpisywane przez użytkownika: kto jest administratorem [Nagranie 46:40].

## Checkboxy i komunikaty

Wzorzec: dokument „Checkboxy” kancelarii dla Nawykometru [Checkboxy]. Zasady ogólne:

- Checkboxy obowiązkowe **domyślnie niezaznaczone**, dokumenty podlinkowane i dostępne **przed** złożeniem oświadczenia.
- Akceptacja regulaminu musi faktycznie wiązać użytkownika. Historia z rozmowy: firma miała regulamin, ale źle skonfigurowane checkboxy, więc klienci nie byli nim związani i kilkadziesiąt faktur zostało niezapłaconych [Nagranie 04:50].
- Przy konsumentach i płatnej usłudze lub treści cyfrowej: osobny checkbox żądania rozpoczęcia świadczenia przed upływem 14 dni na odstąpienie, przy zakładaniu konta i osobno przy zakupie [Checkboxy, Slajd 7]. **Zanim zgłosisz jego brak, ustal politykę zwrotów** (`kwalifikacja.md`, sekcja 2): gdy twórca zostawia pełny zwrot także po skorzystaniu, oświadczenia o utracie prawa ma nie być. Darmowe konto z danymi używanymi tylko do umowy tego pola nie wymaga.
- Przed przyciskiem zakupu: cena, charakter zakupu (jednorazowy czy subskrypcja), brak lub obecność automatycznego odnowienia, zakres funkcji. Przycisk w rodzaju „Kupuję i płacę - [cena]” [Checkboxy]. Przy sprzedaży konsumentom o obowiązku zapłaty mówi **sam przycisk** („Płacę 99 zł” wystarcza). „Dołącz”, „Dalej”, „Załóż konto” przy płatnej usłudze to luka, także gdy cena stoi obok [Społeczność, checkboxy z 15.12.2026; Kancelaria, 1.12.2026].
- Raty: łączna cena, liczba, kwoty i terminy. Abonament: pełna cena okresu i odnowienie (`kwalifikacja.md`, sekcja 3).
- **Dokumenty dostępne naprawdę:** na telefonie, dla powracającego klienta, przy każdej metodzie płatności. Link ukryty pod „Rozwiń” albo widoczny tylko przy pierwszym zakupie to luka. Link nie musi stać w samej treści checkboxa, gdy dokument jest stale dostępny przed umową [Kancelaria, odpowiedzi 11.2026].
- Komunikat o skutkach odstąpienia, jeśli coś się po nim zmienia w apce (np. odjęcie punktów premium) [Checkboxy].
- Zgody opcjonalne (marketing e-mail, marketing push, analityka): każda osobno, **tylko po wdrożeniu danej funkcji**, możliwe do wycofania. Zgoda marketingowa na push jest odrębna od systemowego uprawnienia na przypomnienia funkcjonalne [Checkboxy].
- Zgoda na analitykę w osobnym panelu ustawień prywatności, odmowa równie łatwa jak zgoda, przyciski równorzędne wizualnie, odmowa nie blokuje podstawowych funkcji [Checkboxy, Audyt DPA PostHog pkt 9].

**Czego nie robić przez checkbox** (nadmiar zgód to też błąd) [Checkboxy, pkt 4]:
- przetwarzanie danych potrzebnych do konta (podstawą jest umowa, nie zgoda),
- wybór logowania przez Apple lub Google,
- przypomnienia funkcjonalne (wystarczy uprawnienie systemowe),
- zapisywanie danych, które są wykonaniem umowy,
- ostrzeżenie przed wpisywaniem danych o zdrowiu (komunikat przy polu, bez zgody).

## Dowód oświadczeń

Dla każdego oświadczenia apka zapisuje co najmniej [Checkboxy, pkt 5]:
- identyfikator konta albo zamówienia, źródło (który formularz, która ścieżka logowania),
- dokładną treść i rodzaj oświadczenia,
- czy checkbox został zaznaczony,
- datę i godzinę,
- wersję regulaminu i polityki,
- przy zgodach opcjonalnych: datę i sposób wycofania.

Bez tego nie wykażesz, że użytkownik zaakceptował dokumenty albo wyraził zgodę [Nagranie 84:17].

Sam numer wersji bez zachowanej treści tej wersji niczego nie dowodzi [Regulamin newslettera, § 7]. Dowód musi przetrwać usunięcie konta: jak długo i w jakim zakresie, opisuje `przechowywanie-i-usuwanie.md`. Szerszy tekst zgody nie rozszerza zgód zebranych na starym, węższym [Katalog, Checkboxy pkt 2].

## Potwierdzenie umowy

Przy umowie z konsumentem na odległość klient dostaje potwierdzenie na trwałym nośniku, najpóźniej przed rozpoczęciem świadczenia [Katalog § 5, Checkboxy pkt 8; Społeczność, checkboxy z 15.12.2026; art. 21 ustawy o prawach konsumenta]. Sprawdź w kodzie i w szablonach maili:

- Czy mail w ogóle wychodzi, także przy rejestracji przez Google, Apple czy Facebooka. Mail „potwierdź adres” to nie potwierdzenie umowy.
- Czy ma **załączoną albo wklejoną w całości** wersję regulaminu, którą klient przyjął, z informacją o odstąpieniu i formularzem. Sam link do strony, która się zmienia, nie wystarcza.
- Przy zakupie: zakres, okres dostępu, cena brutto, harmonogram rat albo zasady odnowienia, złożone oświadczenia w dosłownym brzmieniu.
- Czy nie ma w nim reklamy i czy nie zależy od zgody marketingowej.
- Czy nie potwierdza płatności, zanim zrobi to operator.
- Czy zostaje ślad wysłania.

Przy darmowej usłudze, która nie podlega ustawie o prawach konsumenta (`kwalifikacja.md`, sekcja 2), brak tego maila jest pytaniem do prawnika, nie luką krytyczną.

## Cookies i podobne technologie

Źródło: instrukcja kancelarii do ustawień cookies z 18.11.2026 `[Instrukcja cookies]`, dokumenty i odpowiedzi dla katalogu. Zasada: przed wyborem i po odmowie działa tylko to, co jest konieczne do usługi, o którą użytkownik poprosił.

**Każdy zapis oceniasz osobno**, własne cookies apki też. Kancelaria odpowiadała na te pytania dla każdego pliku z osobna [Kancelaria, 18.12.2026]:
1. Do czego służy i czy ta funkcja bez niego nie działa.
2. Kiedy powstaje: przy wejściu na stronę czy dopiero po użyciu funkcji. Zapis „na zapas” przy innej czynności to luka.
3. Jak długo żyje i dlaczego tak długo. „Niezbędny” z rocznym czasem życia wymaga uzasadnienia, dlaczego trzeba rozpoznawać przeglądarkę przez cały rok. Bez uzasadnienia: krócej, najczęściej do końca sesji.
4. Czy znika, gdy przestał być potrzebny.
5. Czy skrócenie nie psuje obietnicy z regulaminu (np. „głosy przeniesiemy na konto”).

**Pamięć przeglądarki** (localStorage, sessionStorage, IndexedDB) liczy się tak samo jak cookies, zapis i odczyt. Nie wygasa sama: termin musi pilnować kod. Bezterminowo zapisany e-mail i identyfikatory kliknięć reklam zapisane bez zgody to luki [Instrukcja cookies, rozdz. 8].

**Baner i panel** [Instrukcja cookies, rozdz. 3-4]:
- odmowa w pierwszej warstwie, równie łatwa i widoczna jak zgoda, także na telefonie,
- osobne przełączniki dla analityki, reklam i wideo; zgoda na jedno nie uruchamia drugiego,
- brak wyboru, przewijanie i zamknięcie okna to nie zgoda,
- odtwarzacz wideo wpisany do „niezbędnych” to luka,
- opis celu mówi prawdę: jeśli piksel służy też do grup odbiorców i ponownego kierowania reklam, a panel mówi tylko o pomiarze, to rozjazd,
- stały link „Ustawienia cookies” na każdej stronie, o nazwie takiej jak w polityce.

**Blokada ma działać w ruchu sieciowym, nie w panelu.** Przypisanie cookie do kategorii nie blokuje kodu. W kodzie szukasz tagów wpisanych na stałe, obrazków `noscript`, wczytania po upływie czasu i zachowania, gdy narzędzie do zgód się nie załaduje (ma zostać wyłączone). W trybie zaawansowanym Google tagi potrafią wysyłać pomiary mimo odmowy. Tego, co dzieje się w kontenerze tagów, z kodu nie widać: wpisujesz do „Czego audyt nie sprawdził” z listą prób niżej.

**Wycofanie zgody** zatrzymuje zdarzenia, usuwa zapisy tej kategorii, zamyka odtwarzacz i zatrzymuje niewysłane zdarzenia. Sam przełącznik w panelu nie wystarcza [Instrukcja cookies, rozdz. 12].

**Filmy, mapy, czcionki z cudzych serwerów** [Instrukcja cookies, rozdz. 7; Katalog, Checkboxy pkt 7]: przed wyborem nie ładuje się ramka, skrypt, miniatura ani połączenie wyprzedzające. Przycisk mówi, kto dostanie dane („Zgadzam się i wczytuję film z YouTube”), samo „Odtwórz” nie wystarcza. Tryb zwiększonej prywatności (`youtube-nocookie.com`) nie zwalnia ze zgody. Czcionki z serwerów Google: zalecany własny hosting.

**Koszyk albo panel na innej domenie** ma własną zgodę. Baner strony go nie obejmuje, zwłaszcza przy wejściu prosto z maila. Za własny piksel wstawiony w cudzym serwisie odpowiada ten, kto go wstawił [Instrukcja cookies, rozdz. 9; Wzór polityki, rozdz. 6].

**Dowód zgody:** identyfikator, czas, domena, zakres, wersja komunikatu i polityki, zmiana i wycofanie. Odmowa jest pamiętana tak samo jak zgoda.

**Próby dla twórcy** (do „Czego audyt nie sprawdził”, gdy strona jest niedostępna): czyste okno bez wyboru, odmowa i przejście na podstronę, tylko analityka, tylko marketing, jeden film, wycofanie, wejście prosto do koszyka. Przy każdej patrzy się na żądania w karcie „Sieć”, nie tylko na listę cookies. Próby powtarza się po każdej zmianie tagów, odtwarzacza albo wgraniu nowej wersji strony.

## Marketing

- **Kanał i cel osobno.** E-mail, SMS i komunikator to trzy zgody. Przypomnienie o wydarzeniu to nie oferta. Numer telefonu podany do zamówienia nie jest zgodą na SMS-y [Społeczność, checkboxy z 15.12.2026]. Numeru nie wymaga się bez potrzeby.
- **Kto i o czym pisze:** nazwa firmy i zakres ofert są w treści zgody. Zgoda na oferty jednej marki nie obejmuje pozostałych. Wysyłka z innej domeny tej samej firmy nie wymaga nowej zgody, ale wypis działa dla wszystkich domen [Kancelaria, 1.12.2026].
- **Podanie adresu może być zgodą**, gdy przy polu jest jasno napisane, kto będzie pisał i że będą oferty. Samo pole „e-mail” bez celu nią nie jest [Kancelaria, 26.10 i 7.12.2026; art. 398 Prawa komunikacji elektronicznej].
- **Potwierdzanie adresu linkiem (double opt-in) nie jest wymogiem prawa**, tylko mocniejszym dowodem [Kancelaria, 7.12.2026]. Jego brak nie jest luką. Luką jest rozjazd: regulamin obiecuje potwierdzenie, a zapis działa bez niego, albo odwrotnie.
- **Coś „za zapis”** (materiał, webinar w zamian za newsletter): powiązanie widać przed zapisem i jest opisane w regulaminie newslettera. Obowiązkowa zgoda na oferty ukryta przy zapisie na wydarzenie podważa jej dobrowolność.
- **Regulamin newslettera i mail z potwierdzeniem**, wypis jednym linkiem bez logowania, zatrzymanie już zaplanowanych wysyłek.
- Wiadomości o działaniu usługi nie zawierają reklamy.
- **Czy wysyłka naprawdę sprawdza zgodę:** prześledź drogę od pola w formularzu do listy wysyłkowej, także przez automatyzacje. Numer bez zaznaczonej zgody nie może trafić na listę.

## Polityka publikowania opinii

Wymagana, gdy apka albo reklama pokazuje opinie użytkowników (np. pod przyciskiem zakupu). Opisuje, skąd są opinie i jak sprawdzasz, że pochodzą od prawdziwych użytkowników [Nagranie 23:00, Slajd 8]. Gdy apka nie ma opinii, dokument nie jest potrzebny (Nawykometr go pominął z tego powodu [README]). Podstawa prawna i zakazane praktyki: `kwalifikacja.md`, sekcja 7. Gdy opinie to komentarze i głosy w serwisie, zasady mogą stać w regulaminie razem z krótką informacją przy samych opiniach [Katalog § 7].

## Sprawdzenie wdrożenia w kodzie

Kancelaria robi to jako „checkout wdrożenia”: pobiera apkę, wpisuje dane i sprawdza, czy dokumenty i checkboxy są tam, gdzie zostały zaprojektowane. Zmiany zwykle dotyczą checkboxów, bo deweloper nie miał na nie miejsca w interfejsie [Nagranie 09:48].

W kodzie sprawdź:

| Punkt | Co jest błędem |
|---|---|
| Ekran rejestracji | Brak checkboxów, zaznaczone domyślnie, brak linków, akceptacja „przez dalsze korzystanie” |
| Zapis oświadczeń | Brak tabeli albo brak wersji dokumentu i znacznika czasu |
| Ekran zakupu | Brak ceny i charakteru zakupu przed przyciskiem, przy konsumentach przycisk bez słowa o zapłacie, oświadczenie o 14 dniach niezgodne z przyjętą polityką zwrotów (brakujące albo zbędne) |
| Mail po rejestracji i zakupie | Brak potwierdzenia umowy, sam link zamiast dokumentu, brak przy logowaniu zewnętrznym |
| Cookies własne i pamięć przeglądarki | Zapis przed użyciem funkcji, okres dłuższy niż potrzeba, wpis nieopisany w polityce, `localStorage` bez terminu |
| Osadzone filmy | Miniatura, ramka albo skrypt dostawcy ładowane przed wyborem |
| Wycofanie zgody | Przełącznik zmienia zapis, ale identyfikatory i zdarzenia zostają |
| Informacja o obniżce | Przekreślona cena, procent albo hasło „promocja” bez najniższej ceny z 30 dni przed obniżką [Zasady ofert, pkt 2]. Cena „przed” wpisana na stałe w kodzie albo w konfiguracji ekranu zakupu, bez związku z historią cen `[Dodatek AI]` (`kwalifikacja.md`, sekcja 7) |
| Opinie i oceny | Opinie wpisane na stałe w kodzie albo bez źródła. Brak informacji, czy i jak sprawdzasz ich pochodzenie [Katalog § 7] (`kwalifikacja.md`, sekcja 7) |
| Zgłoszenia i decyzje moderacji | Lista w `tresci-uzytkownikow.md` (gdy użytkownicy publikują treści) |
| Analityka | SDK inicjowane przed zgodą. Po wycofaniu zgody SDK nadal działa albo zostaje lokalny identyfikator [Audyt DPA PostHog, pkt 10] |
| Usuwanie konta | Brak funkcji (wymaga jej Google Play [Nagranie 59:59]) albo usuwa mniej, niż obiecuje polityka |
| Odstąpienie i zwrot | Apka nie reaguje na zwrot w sklepie tak, jak opisuje regulamin |
| Funkcje AI | Brak oznaczenia w miejscu użycia (`ai-act.md`) |
| Pola wolnego tekstu | Brak ostrzeżenia przed danymi wrażliwymi, gdy pole to prowokuje |
| Linki do dokumentów | Prowadzą do starej wersji, szablonu albo 404 |
| Deklaracja w sklepie | Formularz „Bezpieczeństwo danych” w Google Play (albo etykiety prywatności w App Store [Dodatek AI]) nie zgadza się z mapą danych. Weryfikuje to sklep przy publikacji, a ostatecznie UODO [Nagranie 82:54] |
