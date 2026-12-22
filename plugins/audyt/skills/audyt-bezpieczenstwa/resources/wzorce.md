# Krok 4: sprawdzenia według wzorców

Część wspólną przechodzisz zawsze. Potem sekcje wzorców z mapy aplikacji, a na końcu moduły z `moduly-funkcji.md` dla funkcji, które ta apka ma (płatności, AI, zespoły, logowanie, Next.js, automatyzacja wydań). Przy każdym punkcie w nawiasie jest typ błędu (CWE), który wpisujesz przy znalezisku.

Spis: [Wspólne](#wspólne-dla-każdej-apki) · [Resztki po pracy z AI](#resztki-po-pracy-z-ai) · [Gdy wzorce się łączą](#gdy-wzorce-się-łączą-druga-droga-do-tych-samych-danych) · [A. Klient rozmawia z bazą](#a-klient-rozmawia-z-bazą-bezpośrednio) · [B. Własny backend](#b-własny-backend) · [C. Funkcje serverless](#c-funkcje-serverless) · [D. Własny serwer i kontenery](#d-własny-serwer-i-kontenery) · [E. Apka mobilna](#e-apka-mobilna)

Każdy wzorzec ma dwie listy, które chronią przed błędami audytu: **fałszywy spokój** (wygląda bezpiecznie, a nie jest) i **fałszywy alarm** (wygląda groźnie, a jest poprawne).

## Wspólne dla każdej apki

**Sekrety**
- Klucze, hasła i tokeny w plikach śledzonych przez git, także w przykładach, logach, zrzutach, notatkach i plikach narzędzi AI (CWE-798, CWE-540). Plik `.env` na dysku to nie znalezisko. Znaleziskiem jest `.env` w repo, w historii gita albo poza `.gitignore`.
- Sekret, który kiedyś był w repo, jest spalony także po usunięciu: naprawą jest wymiana klucza u dostawcy, nie skasowanie linii.
- Sekret w kodzie klienta. Do paczki trafia każda zmienna z publicznym prefiksem frameworka (`NEXT_PUBLIC_`, `VITE_`, `EXPO_PUBLIC_`, `PUBLIC_`, `REACT_APP_`, `NUXT_PUBLIC_`) i każda wartość wpisana w kod klienta (CWE-200).
- Sekrety w wyjściu: komunikatach błędów, logach, odpowiedziach API (CWE-532, CWE-209).

**Wejście od użytkownika**
- Każdy punkt wejścia z mapy ma walidację kształtu, typu i długości na granicy systemu (CWE-20). Sam brak walidacji, bez pokazanej drogi do szkody, to utwardzanie: trafia do sekcji „Utwardzanie” w załączniku, bez numeru. Znaleziskiem staje się, gdy wartość trafia do zapytania, ścieżki pliku, adresu albo polecenia.
- Wartość z wejścia w treści zapytania do bazy (CWE-89), w poleceniu systemowym (CWE-78), w kodzie wykonywanym dynamicznie (CWE-94), w ścieżce pliku (CWE-22).
- Treść od użytkownika wstawiana jako HTML bez oczyszczenia, adresy z danych w `href` i `src` bez sprawdzenia protokołu (CWE-79).
- Żądanie serwera pod adres podany przez użytkownika: podgląd linku, import z adresu, webhook wychodzący, adres obrazu do pobrania (CWE-918). Sprawdzenie adresu przed pobraniem nie wystarcza, gdy klient HTTP idzie za przekierowaniem: dozwolony adres może przekierować na adres wewnętrzny (`127.0.0.1`, `169.254.169.254`, sieć kontenerów, zapis IPv6). Sprawdź, czy kod blokuje przekierowania albo waliduje każdy skok.
- Przekierowanie pod adres z parametru (CWE-601).
- Eksport do CSV albo arkusza z wartościami od użytkowników: komórka zaczynająca się od `=`, `+`, `-` albo `@` wykona się jako formuła na komputerze tego, kto otworzy plik, zwykle administratora (CWE-1236).
- Przyjmowanie plików: typ sprawdzany po zawartości, limit rozmiaru, nazwa nadawana przez serwer (CWE-434). Plik SVG albo HTML wgrany przez użytkownika i serwowany z domeny apki wykonuje skrypty w tej domenie jak każda jej strona (CWE-79): takie typy odrzucasz, serwujesz z osobnej domeny albo z nagłówkiem wymuszającym pobranie. Adres do bezpośredniego wgrania pliku (podpisany) ma limit rozmiaru i typu.

**Bramki**

Bramka to każde miejsce, które decyduje, co przepuścić: walidator HTML, lista dozwolonych albo zabronionych wartości, wyrażenie regularne, sprawdzenie adresu, limit, filtr typu pliku. Samo istnienie bramki niczego nie dowodzi.

- Dla każdej bramki na drodze głównego wejścia od użytkownika zapisz: co blokuje, co robi dla przypadku, którego nie przewidziała (przepuszcza czy odrzuca), i czy opiera się na liście rzeczy zabronionych (CWE-184) czy dozwolonych (CWE-183).
- **Bramka napisana ręcznie** (własne wyrażenie regularne, własna lista zabronionych wartości, własny filtr HTML albo adresów): czytając jej kod, ułóż co najmniej pięć konkretnych wejść, którymi spróbowałbyś ją obejść, i prześledź każde przez kod. Typowe kierunki: inny zapis tego samego (wielkość liter, białe znaki, encje, kodowanie), adres bez protokołu albo z nietypowym separatorem (`//host`, `\\host`), to samo znaczenie w miejscu, którego bramka nie ogląda (inny znacznik, inny atrybut, inne pole), drugi element listy wartości, wartość graniczna limitu.
- **Bramka z dojrzałej biblioteki** (schemat walidacji typów, znana biblioteka do oczyszczania HTML): nie wymyślasz obejść biblioteki. Sprawdzasz, czy jest użyta na każdej drodze, z jaką konfiguracją i czy jej wynik nie jest potem modyfikowany.
- Najpewniejszy sposób to nie czytanie, tylko próba: przepisz wyrażenie albo funkcję bramki do jednorazowego skryptu w katalogu tymczasowym (bez importów z repo) i przepuść przez nią swoje wejścia. Czytane „na oko” wyrażenie regularne prawie zawsze wygląda na szczelne.
- Znaleziskiem jest wejście, które przechodzi. Podaj je w raporcie dosłownie, razem z linią, która powinna je zatrzymać, i sprawdź, co dzieje się z nim dalej (czy zatrzymuje je inna warstwa, np. polityka treści strony).
- Każdą próbę zapisujesz w sekcji „Bramki” pliku pokrycia: wejście i wynik. W załączniku bramka dostaje jedną linię w sekcji „Bramki”: co chroni, ile wejść sprawdziłeś, które kierunki, ile przeszło. Bez tej linii zdanie „walidacja działa” nie ma pokrycia. Bramka, której nie sprawdziłeś, trafia do „Czego audyt nie objął” po nazwie.

**Pozorne zabezpieczenia.** Kod pisany z asystentem AI często zawiera coś, co wygląda jak ochrona, a nią nie jest. Każde z poniższych czytasz jak bramkę napisaną ręcznie:

- oczyszczanie HTML przez wycinanie znaczników (`.replace(/<script>/gi, '')`) zamiast biblioteki z listą dozwolonych elementów (CWE-184);
- renderowanie Markdownu z włączonym surowym HTML bez oczyszczania wyniku (CWE-79);
- sprawdzanie adresu albo źródła żądania przez „zawiera” albo „zaczyna się od” (`origin.includes('mojadomena.pl')` przepuści `mojadomena.pl.atak.com`) (CWE-183, CWE-346);
- token odczytany bez sprawdzenia podpisu (dekodowanie zamiast weryfikacji) (CWE-347);
- sekret porównywany z wartością domyślną, gdy brakuje zmiennej środowiskowej (`process.env.SEKRET || 'dev'`) (CWE-1392);
- sprawdzenie uprawnień, którego wynik nie przerywa działania (brak `return` albo `throw` po odmowie) (CWE-636).

**Treść użytkownika pokazywana innym pod domeną twórcy**

Strony, profile, oferty, pliki, wiadomości, które jeden użytkownik tworzy, a inni ludzie oglądają. Tu atakującym jest zwykły klient z własnym kontem, a ofiarą jego odbiorca i reputacja domeny.

- Gdy treść użytkownika żyje pod subdomeną domeny twórcy (`oferty.twojadomena.pl`), a skrypt może się w niej wykonać: sprawdź, które ciasteczka ustawiane są dla całej domeny (`Domain=.twojadomena.pl`) i co czytają inne subdomeny (panel, sklep). Skrypt z subdomeny może je nadpisać: zgoda na pliki cookie, wybór języka, identyfikatory analityki, a w złej konfiguracji sesja (CWE-565, CWE-1275).

- Co może zobaczyć odbiorca: czy da się zbudować stronę udającą logowanie albo płatność, przekierować go gdzie indziej (CWE-601), osadzić cudzą treść, uruchomić skrypt (CWE-79).
- Czy treść jest sprawdzana przy zapisie, przy wyświetleniu, czy w obu miejscach. Sprawdzanie tylko przy zapisie działa wyłącznie wtedy, gdy nie ma innej drogi zapisu (następna sekcja).
- Czy treść użytkowników jest oddzielona od panelu i sesji (osobna domena, nagłówki ograniczające skrypty).

**Nadużycie funkcji przez zwykłego użytkownika**

Kod może być poprawny, a funkcja i tak daje się wykorzystać. Atakującym jest tu zwykły użytkownik albo gość, który korzysta z apki zgodnie z jej zasadami, tylko częściej, w innej kolejności albo z pominięciem przeglądarki. Dla każdej funkcji, która coś liczy, ogranicza, nagradza albo zatwierdza (limit na osobę, okres próbny, kod rabatowy, zaproszenie, głos, ocena, ranking, licznik, kolejka do akceptacji), odpowiedz:

- **Do czego przypięty jest limit** i czy użytkownik sam może to wymienić: ciasteczko, identyfikator nadawany przy pierwszym żądaniu, nowe konto na inny adres, pole w żądaniu (CWE-799, CWE-837). Limit „na osobę” przypięty do czegoś, co osoba sama resetuje, działa tylko na uczciwych.
- **Co da się zmienić po zatwierdzeniu.** Gdy treść przechodzi akceptację, sprawdź, które jej części i które rzeczy pokazywane obok niej (profil, link, obraz) autor zmieni później bez ponownej akceptacji.
- **Czy użytkownik może skasować albo nadpisać ślad:** zgłoszenie, decyzję moderacji, historię, licznik. Sprawdź kasowanie kaskadowe: usunięcie własnego rekordu potrafi usunąć cudze zgłoszenia na jego temat. „Kasuje też zgłoszenia, bo treść znika razem z nimi” to nie powód do odrzucenia hipotezy, tylko właśnie znalezisko: ślad moderacji ginie razem z treścią.
- **Kolejność kroków:** czy da się wykonać krok drugi bez pierwszego albo powtórzyć krok jednorazowy (CWE-841).
- **Co z tego wynika dla innych ludzi:** pozycja w rankingu, wyróżnienie, widoczność, koszt po stronie twórcy.
- **Czy da się to zatrzymać** (pytasz przy każdej apce, która pokazuje treść użytkownika pod domeną twórcy: publiczne notatki, profile, oferty, pliki; szczegóły w module „Publiczna treść użytkowników” w `moduly-funkcji.md`): gdy klient opublikuje coś szkodliwego, czy twórca może zdjąć tę jedną rzecz (stronę, plik, ofertę) bez usuwania całego konta, i czy zablokowanie konta wyłącza jego publiczne strony. Brak takiej drogi przy treści widocznej pod domeną twórcy to znalezisko (CWE-841): reakcja na nadużycie trwa wtedy tyle, ile wdrożenie poprawki.

Znaleziskiem jest ścieżka od żądania do skutku, jak przy każdym innym punkcie. Gdy ograniczenie jest świadomym kompromisem twórcy (np. funkcja dostępna bez konta), znalezisko zostaje, z niską albo średnią wagą i zdaniem, że to decyzja do podjęcia świadomie. „Czysto” w tym obszarze wpisujesz dopiero po odpowiedzi na te pytania dla każdej takiej funkcji.

Fałszywy alarm: limit częstości na adres IP obok limitu na konto to poprawna ochrona warstwowa, nie luka.

**Tożsamość i uprawnienia**
- Skąd kod wie, kto pyta: ze zweryfikowanej sesji albo tokenu, nigdy z pola w żądaniu, nagłówka ustawianego przez klienta ani z danych, które użytkownik sam edytuje (CWE-287).
- Skąd kod wie, że użytkownik jest administratorem: z miejsca, którego użytkownik nie zmieni. Lista e-maili w kodzie klienta albo flaga w profilu edytowalnym przez użytkownika to znalezisko (CWE-269, CWE-602).
- Kontrola tylko w interfejsie (ukryty przycisk, przekierowanie w komponencie) bez tej samej kontroli po stronie serwera albo bazy (CWE-602).
- Błąd przy sprawdzaniu uprawnień kończy się odmową, nie przepuszczeniem (CWE-636).

**Pieniądze** (podstawy; gdy apka przyjmuje płatności, ma kredyty albo płatne plany, przejdź też moduł „Płatności, kredyty i limity” w `moduly-funkcji.md`)
- Webhook płatności weryfikuje podpis na surowej treści żądania przed jakimkolwiek zapisem (CWE-345, CWE-347). Bez tego każdy może wysłać zdarzenie „zapłacono”.
- Cena, plan i status płatności ustalane po stronie serwera, nie przyjmowane z klienta (CWE-472).
- Funkcja wywołująca płatną usługę (model AI, SMS, e-mail, generowanie obrazów) wymaga logowania i ma limit na użytkownika. Otwarta funkcja to rachunek, który wystawi ktoś obcy (CWE-306, CWE-770).

**Funkcje AI** (podstawy; gdy apka ma czat, agenta, wyszukiwanie w dokumentach albo narzędzia dla modelu, przejdź też moduł „Funkcje AI” w `moduly-funkcji.md`)
- Klucz dostawcy modelu tylko po stronie serwera.
- Odpowiedź modelu jest wejściem niezaufanym: nie trafia bez walidacji do zapytania, HTML-a ani do narzędzi, które coś zmieniają.
- Treści z zewnątrz (strony, dokumenty, wiersze bazy) podawane modelowi mogą zawierać polecenia. Sprawdź, co model może zrobić narzędziami, jeśli ich posłucha.

**Konfiguracja**
- CORS: `*` albo odbijanie dowolnego źródła przy żądaniach z danymi logowania (CWE-942).
- Tryb deweloperski, szczegółowe błędy, mapy źródeł i panele diagnostyczne włączone na produkcji (CWE-209, CWE-497).
- Ciasteczka sesji bez `HttpOnly` (CWE-1004), `Secure` (CWE-614), `SameSite` (CWE-1275).
- Nagłówki bezpieczeństwa: sprawdzasz w konfiguracji hostingu albo serwera pośredniczącego. Waga niska albo średnia, nigdy krytyczna.

**Skrypty i dane testowe**
- Seedy i skrypty czyszczące bez strażnika środowiska: jedno uruchomienie z produkcyjnymi zmiennymi kasuje dane.
- Konta testowe z domyślnym hasłem i klucze testowe dostawców przyjmowane na produkcji (CWE-1392, CWE-798).

## Resztki po pracy z AI

Apka budowana w rozmowie z asystentem zbiera po drodze rzeczy tymczasowe: trasę do testu, obejście logowania „na chwilę”, kopię pliku, notatkę z kluczem. Cztery szybkie wyszukiwania, każde to jedna komenda:

- **Znaczniki przy ochronie.** `TODO`, `FIXME`, `HACK`, `TEMP`, `bypass`, `skip`, `mock`, `na razie`, `tymczasowo` w plikach, które dotyczą logowania, uprawnień, płatności i walidacji. Komentarz „dodać sprawdzenie” oznacza, że sprawdzenia nie ma (CWE-862).
- **Trasy i strony pomocnicze.** Nazwy z `test`, `debug`, `seed`, `dev`, `admin`, `tmp`, `demo`, `playground` w routingu oraz pliki `*.old.*`, `*-copy.*`, `*.bak`. Każda taka trasa jest publicznym adresem na produkcji, dopóki kod jej nie wyłącza (CWE-489, CWE-306).
- **Wyłączona ochrona.** Zakomentowane sprawdzenie logowania albo roli, warunek zwarty na stałe (`if (true)`, `return true` na początku funkcji sprawdzającej), tryb demo albo flaga, która omija logowanie, i to, co się dzieje, gdy zmiennej z flagą brakuje (CWE-636).
- **Pliki, które nie powinny trafić do repo ani do obrazu.** Lokalne bazy i zrzuty (`*.sqlite`, `*.db`, `dump.sql`), eksporty danych, katalogi narzędzi AI z historią rozmów i notatkami. Sprawdź `.gitignore` i `.dockerignore` (CWE-538).

**Stała lista, którą przechodzisz zawsze** (to, co bez niej wypada raz tak, raz inaczej):

- konfiguracja narzędzi w repo, która uruchamia programy przy otwarciu projektu: haki i serwery MCP w `.claude/settings.json`, `.mcp.json`, `.vscode/`, skrypty w `package.json` uruchamiane automatycznie (`prepare`, `postinstall`). Polecenie pobierające paczkę z sieci w najnowszej wersji (`npx -y paczka@latest`) przy każdej sesji to waga niska albo średnia, zależnie od tego, do czego ma dostęp (CWE-829);
- tryb logowania przez przeglądarkę: przepływ z kodem i PKCE czy tryb „implicit”, w którym token przychodzi w adresie strony (CWE-598);
- zasady bezpieczeństwa zapisane w dokumentacji projektu: przeczytaj je przed pisaniem napraw, bo naprawa, która łamie zasadę projektu (np. „reguły w bazie to jedyna ochrona, serwer nie używa klucza administracyjnego”), zostanie odrzucona albo wprowadzi nową dziurę. Wariant zgodny z zasadą idzie jako pierwszy, a wariant, który ją łamie, ma to napisane wprost („łamie zasadę X”). Gdy naprawa zamyka drogę zapisu, wyszukaj test, który tę drogę dziś utrwala, i wpisz jego odwrócenie do „Jak sprawdzić po naprawie”;
- tokeny dostępu, które wystawia sama apka (klucze API, tokeny MCP, tokeny integracji, linki z tokenem): termin ważności, zakres uprawnień, możliwość unieważnienia. Token bez terminu z pełnymi uprawnieniami konta to znalezisko (CWE-613), nie utwardzanie, z wagą co najmniej średnią, gdy pozwala zapisywać albo usuwać w imieniu konta;
- sekrety produkcji otwartym tekstem na dysku: gdy znajdziesz jeden, wypisz wszystkie pliki tej klasy w repo (każdy `.env.*`, kopie, zrzuty) oraz konfiguracje narzędzi, z których sam skorzystałeś w audycie (plik z tokenem CLI platformy wdrożeniowej). To jedno znalezisko z pełną listą miejsc.

**Każda pozycja stałej listy i pytanie „czy da się to zatrzymać” dostają wiersz w pliku pokrycia i linię w załączniku (sekcja „Jak zbudowana jest apka”), także gdy jest czysto.** Stan: czysto z dowodem, znalezisko albo nie dotyczy z powodem. Tryb logowania nazywasz wprost („kod z PKCE, nie implicit”, plik i linia). Bez wiersza nie da się odróżnić „sprawdzone, nic nie ma” od „pominięte”.

Do tego pliki z instrukcjami dla asystentów (`CLAUDE.md`, `AGENTS.md`, `.cursorrules`, katalogi `.claude/`, `.cursor/`): czy nie zawierają kluczy, haseł albo adresów z danymi logowania i czy nie ma w nich tekstu, którego twórca nie pisał, a który każe asystentowi coś pobrać, wysłać albo pominąć (np. po wklejeniu cudzego szablonu). To drugie zgłaszasz jako znalezisko: steruje każdym asystentem, który otworzy repo (CWE-94).

## Gdy wzorce się łączą: druga droga do tych samych danych

Najczęstsza budowa to mieszanka: jest serwer, który przy zapisie coś sprawdza, oczyszcza, wylicza albo ogranicza, a jednocześnie klient ma bezpośredni dostęp do bazy. Wtedy wszystko, czego pilnuje tylko serwer, jest do obejścia przez każdego, kto zapisze do bazy z pominięciem serwera (CWE-424, CWE-602).

Dla każdej tabeli albo kolekcji, do której klient może pisać bezpośrednio:

1. Wypisz, co serwer robi na swojej drodze zapisu: walidacja treści, oczyszczanie, limity, pola wyliczane (cena, status, właściciel, znaczniki czasu), kolejność kroków.
2. Sprawdź, czy to samo wymusza baza (ograniczenia, wyzwalacze, uprawnienia do kolumn) albo czy uprawnienia w ogóle nie pozwalają klientowi na ten zapis.
3. Różnica to znalezisko. Opisz, co da się zapisać drugą drogą i gdzie to potem wychodzi (komu się wyświetla, co uruchamia).

To samo dotyczy innych dróg obok głównej: importów, skryptów, zadań wsadowych i webhooków, które zapisują z kluczem administracyjnym bez walidacji, jaką ma trasa API, oraz starych wersji tras zostawionych obok nowych.

**Dwie implementacje tej samej decyzji.** Gdy asystent dopisuje funkcję, często pisze ochronę od nowa zamiast użyć istniejącej. Jeśli w repo są dwie wersje tej samej operacji (stary i nowy formularz, akcja serwera i zwykła trasa API, wersja webowa i mobilna, trasa `v1` i `v2`), porównaj je linia po linii: która sprawdza mniej. Słabsza wersja wyznacza poziom ochrony całej operacji.

**Testy uprawnień mogą nie testować uprawnień.** Jeśli repo ma testy dostępu, przeczytaj jeden: gdy podstawia atrapę bazy albo łączy się kluczem administracyjnym, nie sprawdza reguł, które obowiązują klienta. Istnienie takich testów nie jest dowodem na „czysto”.

## A. Klient rozmawia z bazą bezpośrednio

Model: klucz w kliencie jest publiczny z założenia, więc **jedyną bramką są reguły dostępu w bazie**. Każdy może wysłać do bazy dowolne zapytanie z pominięciem interfejsu apki.

Co sprawdzić:
- Każda tabela albo kolekcja dostępna przez publiczne API ma włączone reguły dostępu (CWE-862). Reguły szukasz w migracjach i plikach reguł. Gdy żyją tylko w panelu, nie zgadujesz: pozycja do sprawdzenia ręcznie.
- To dopiero początek. Dla tabel z danymi użytkowników przeczytaj treść każdej reguły i uprawnienia do zapisu (które operacje, które kolumny). Wynik „każda tabela ma reguły” nie jest wynikiem audytu.
- Reguły sprawdzają **właściciela**, nie samo zalogowanie. Zadaj pytanie testowe: co dostanie zalogowany użytkownik B, gdy poprosi o wiersze użytkownika A? (CWE-639, CWE-863)
- Osobno odczyt, dodawanie, zmiana, usuwanie. Reguła dodawania i zmiany sprawdza też nową wartość: bez tego użytkownik przypisze wiersz komuś innemu albo sobie cudzy (CWE-863).
- Kolumny, których użytkownik nie powinien zmieniać sam (rola, plan, status płatności, właściciel). Reguły na wierszach nie chronią kolumn (CWE-915, CWE-269).
- To samo przy odczycie: płatna albo wewnętrzna treść w kolumnie wiersza, który jest publiczny. Interfejs pokazuje kłódkę, a zapytanie wprost do API oddaje całą kolumnę (CWE-201). Sprawdź uprawnienia do kolumn, a nie tylko to, co pobiera kod klienta. Nowa kolumna dodana do publicznej tabeli dziedziczy jej dostępność.
- Funkcje bazy i procedury działające z podwyższonymi uprawnieniami: kto może je wywołać i czy same sprawdzają uprawnienia (CWE-269). Dynamiczny SQL w funkcji składany z parametrów (CWE-89).
- Widoki nad chronionymi tabelami: w wielu bazach widok działa z uprawnieniami tego, kto go utworzył, i omija reguły tabeli, o ile nie włączono trybu „uprawnienia pytającego” (CWE-863). Dokładna składnia dla Supabase: `sciagi-narzedzi.md`.
- Zasobniki plików: publiczne czy prywatne, reguły na obiektach, adresy przewidywalne czy podpisane (CWE-552, CWE-732).
- Kanały czasu rzeczywistego: kto może subskrybować cudze zmiany (CWE-862).
- Klucz administracyjny (omijający reguły) wyłącznie po stronie serwera. W kodzie klienta albo w zmiennej z publicznym prefiksem to znalezisko krytyczne (CWE-798).
- Rola użytkownika brana z danych, które użytkownik sam edytuje (CWE-269).
- Ustawienia logowania w panelu (potwierdzanie e-maila, dozwolone adresy przekierowań, ochrona przed wyciekłymi hasłami): niewidoczne w repo, do sprawdzenia ręcznie.

Fałszywy spokój:
- „Każda tabela ma reguły”, więc kontrola dostępu jest czysta. Poprawna reguła właściciela nie mówi nic o tym, co właściciel może wpisać z pominięciem serwera.
- Reguły włączone, ale z warunkiem zawsze prawdziwym albo „każdy zalogowany”.
- Filtr po właścicielu w kodzie klienta zamiast w regule: atakujący wysyła zapytanie bez filtra.
- Tabela dodana późniejszą migracją bez reguł, gdy starsze je mają.

Fałszywy alarm:
- Publiczny klucz i adres projektu w kodzie klienta. Tak ma być.
- Tabela bez reguł w schemacie, który nie jest wystawiony przez API.
- Reguła zmiany w PostgreSQL z samym warunkiem `USING`, bez `WITH CHECK`: baza stosuje wtedy ten sam warunek także do nowej wartości wiersza, więc właściciela nie da się przepisać na kogoś innego. Zostaje pytanie o kolumny, których reguła na wierszu nie chroni.

## B. Własny backend

Model: baza ufa serwerowi, więc **każda trasa sama odpowiada za to, kto pyta i czy to jego zasób**. Nie ma drugiej bramki.

Co sprawdzić:
- Lista wszystkich tras i akcji serwera z kroku 3. Przy każdej wskaż linię, w której sprawdzane jest logowanie. Trasa bez takiej linii to znalezisko, chyba że ma być publiczna (CWE-306).
- Ochrona we wspólnej warstwie pośredniej liczy się tylko wtedy, gdy jej zakres obejmuje daną trasę. Porównaj listę chronionych ścieżek z listą tras, szczególnie stron z odpowiadającymi im trasami API (CWE-862).
- Akcje serwera i funkcje zdalne wywoływane z klienta są publicznymi punktami wejścia, nawet gdy w kodzie wyglądają jak zwykłe funkcje. Każda sprawdza logowanie sama.
- Przynależność zasobu: zapytanie filtruje po identyfikatorze użytkownika z sesji. Identyfikator rekordu z adresu albo z treści żądania bez sprawdzenia właściciela to dostęp do cudzych danych przez zmianę numeru (CWE-639).
- Zapis całej treści żądania do bazy bez listy dozwolonych pól: użytkownik dopisze `role`, `ownerId`, `isPaid` (CWE-915).
- Sesje i tokeny: weryfikacja podpisu, nie samo dekodowanie (CWE-347); czas ważności (CWE-613); sekret podpisujący z konfiguracji, długi, bez wartości domyślnej w kodzie (CWE-321, CWE-798).
- Hasła: funkcja skrótu przeznaczona do haseł, np. bcrypt, scrypt, Argon2 (CWE-916, CWE-256). Tokeny resetu i linki logowania jednorazowe, z terminem, losowe (CWE-640, CWE-330).
- Limit prób logowania, resetu hasła i wysyłki kodów (CWE-307).
- Ochrona przed żądaniami z obcej strony przy logowaniu ciasteczkiem i trasach zmieniających stan (CWE-352).
- Zapytania surowe i fragmenty SQL w ORM składane z wejścia (CWE-89).
- Kolejność warstw: trasa zarejestrowana przed warstwą logowania, obsługa błędów zwracająca szczegóły (CWE-209).
- Tożsamość albo adres klienta brane z nagłówków, które klient ustawia sam (CWE-346, CWE-287). Sprawdź też odwrotny błąd: apka za serwerem pośredniczącym, która nie ma ustawionego zaufanego pośrednika (`trustProxy` i podobne), widzi u wszystkich ten sam adres. Limit „na adres” jest wtedy jednym wspólnym licznikiem: kilka prób logowania jednej osoby blokuje logowanie wszystkim (CWE-770).
- Limit liczony przed rozpoznaniem użytkownika, choć miał być „na użytkownika”: sprawdź kolejność warstw.
- Trasy administracyjne, diagnostyczne i wewnętrzne: sprawdzenie roli po stronie serwera (CWE-285).
- Zasób zwracany po samym identyfikatorze przez kod z pełnymi uprawnieniami (plik, obraz, eksport): czy sprawdza właściciela albo stan publikacji (CWE-639).
- Tokeny i klucze wydawane użytkownikom albo integracjom: zakres uprawnień, termin ważności, możliwość odwołania (CWE-613).
- **Co wraca w odpowiedzi.** Trasa, która oddaje cały rekord z bazy (wszystkie kolumny, dołączony rekord użytkownika), wysyła też pola, których interfejs nie pokazuje: adres e-mail, telefon, identyfikatory u dostawcy płatności, skróty haseł (CWE-201). Szczególnie na publicznych listach: komentarze, oferty, rankingi, profile. Sprawdź, czy zapytanie albo odpowiedź ma listę dozwolonych pól.
- Listy bez górnego limitu: parametr rozmiaru strony przyjmowany z żądania bez ograniczenia pozwala pobrać całą tabelę jednym zapytaniem (CWE-770).
- GraphQL: introspekcja włączona na produkcji, brak limitu głębokości zapytań, dane osiągalne przez relację z pominięciem sprawdzenia, które ma zapytanie główne (CWE-863). tRPC i podobne: procedura zmieniająca dane zadeklarowana jako publiczna zamiast chronionej (CWE-306).

Fałszywy spokój:
- Strona chroniona przekierowaniem, a trasa API, z której strona bierze dane, otwarta.
- Cała ochrona w jednej warstwie pośredniej frameworka: wystarczy trasa poza jej zakresem albo błąd samej warstwy (moduł „Next.js” w `moduly-funkcji.md`).
- Rola „administrator” sprawdzona, ale nie to, czyim administratorem jest pytający (moduł „Organizacje i zespoły”).
- Sprawdzenie logowania jest, sprawdzenia właściciela nie ma.
- Sesja czytana „jeśli jest”: kod działa dalej także bez niej.
- Walidacja formularza w przeglądarce bez walidacji na serwerze.

Fałszywy alarm:
- Trasa publiczna z założenia (rejestracja, logowanie, webhook z podpisem, strona statusu bez danych).
- Zapytania przez ORM z parametrami.

## C. Funkcje serverless

Model: **każda funkcja ma własny publiczny adres**. To, że woła ją tylko nasza apka, nic nie znaczy.

Co sprawdzić:
- Każda funkcja weryfikuje token albo podpis przed pierwszą operacją na danych (CWE-306). Zanotuj tryb weryfikacji z konfiguracji platformy, jeśli da się go wyłączyć.
- Funkcja używa klucza administracyjnego: wtedy sama sprawdza właściciela i rolę, bo reguły bazy jej nie dotyczą (CWE-862, CWE-639).
- Webhooki: podpis na surowej treści (CWE-347).
- Zadania cykliczne i funkcje wewnętrzne wystawione pod adresem: chronione sekretem w nagłówku (CWE-306).
- Funkcje wołające płatne usługi: logowanie i limit (CWE-770).
- CORS każdej funkcji (CWE-942).
- Zmienne: sekret w zmiennej z publicznym prefiksem albo wpisany w konfigurację trzymaną w repo (CWE-798).
- Importy bez przypiętej wersji w środowiskach, które pobierają zależności z adresu (CWE-829, CWE-494).
- Wdrożenia podglądowe: czy są publiczne i czy korzystają z produkcyjnych danych i sekretów. Niewidoczne w repo, do sprawdzenia ręcznie.
- Obsługa błędów: wyjątek przy sprawdzaniu uprawnień nie może kończyć się odpowiedzią z danymi (CWE-636, CWE-755).

Fałszywy spokój:
- „Funkcję woła tylko nasz frontend”.
- Sekret w nagłówku ustawiany przez kod klienta, czyli widoczny dla każdego.

Fałszywy alarm:
- Funkcja publiczna z założenia, która nie zwraca cudzych danych i ma limit.

## D. Własny serwer i kontenery

Model: sam odpowiadasz za wszystko, co wystawione do internetu. Pytanie główne: **co poza portami 80 i 443 jest osiągalne z zewnątrz?**

Co sprawdzić w repo:
- `ports:` w plikach compose i mapowania w skryptach: baza, pamięć podręczna, panele i narzędzia wystawione na wszystkich interfejsach (CWE-668). Usługa wewnętrzna nie potrzebuje publikacji portu albo dostaje `127.0.0.1:`. Zapora systemowa tego nie naprawia: Docker publikuje porty z pominięciem reguł ufw (nota w `sciagi-narzedzi.md`).
- Hasła domyślne i przykładowe w compose, w plikach przykładowych i w skryptach startowych (CWE-1392, CWE-259).
- Sekrety w `Dockerfile` (`ARG`, `ENV`, kopiowanie `.env`), w warstwach obrazu, w plikach compose trzymanych w repo (CWE-798, CWE-538). Sprawdź `.dockerignore`.
- Proces w kontenerze działa jako root bez potrzeby (CWE-250). Kontener uruchomiony w trybie uprzywilejowanym albo z podłączonym gniazdem Dockera (`/var/run/docker.sock`) daje temu, kto przejmie kontener, kontrolę nad całym serwerem: uzasadnione tylko dla narzędzi zarządzających kontenerami.
- Obrazy bazowe bez przypiętej wersji (`latest`) i stare wersje systemu albo środowiska (CWE-1104).
- Serwer pośredniczący: wymuszenie HTTPS (CWE-319), nagłówki, zaufanie do nagłówków z adresem klienta, limity rozmiaru żądań.
- Tryb produkcyjny naprawdę produkcyjny: bez serwera deweloperskiego, bez trybu debug, bez otwartych paneli diagnostycznych (CWE-497).
- Panele administracyjne narzędzi (bazy, kolejek, automatyzacji, samego panelu wdrożeń) osiągalne bez dodatkowej ochrony (CWE-306).
- Kopie zapasowe: czy istnieją, gdzie leżą, czy nie w katalogu serwowanym publicznie (CWE-552).
- Logi: czy nie zbierają haseł, tokenów i danych osobowych (CWE-532).

Czego nie widać w repo (do odczytu przez SSH w kroku 9 według `wlasny-serwer.md` albo do sprawdzenia ręcznie): zapora u dostawcy serwera, logowanie do serwera (klucze zamiast haseł, konto root), sekrety na dysku czytelne dla innych kont, aktualizacje systemu, kto ma dostęp, kopie poza serwerem i czy ktoś próbował je odtworzyć.

Fałszywy spokój:
- „Mam zaporę”, a porty kontenerów ją omijają.
- Baza „tylko dla aplikacji”, a z opublikowanym portem i hasłem z przykładu.

Fałszywy alarm:
- Port opublikowany tylko na `127.0.0.1`.
- Sekret przekazywany przez zmienną środowiskową ustawianą w panelu, nie w repo.

## E. Apka mobilna

Model: **paczkę aplikacji da się rozpakować**, urządzenie może być przejęte, a odnośnik do apki może wysłać dowolna inna aplikacja. Nic, co jest w paczce, nie jest tajemnicą. Backend apki sprawdzasz według wzorców A, B i C.

Co sprawdzić:
- Sekrety w paczce: zmienne z publicznym prefiksem, pliki konfiguracyjne, kod (CWE-798). Klucz płatnej usługi w paczce to cudzy rachunek; klucz administracyjny bazy to znalezisko krytyczne.
- Dane z odnośnika do apki, kodu QR, powiadomienia i wybranego pliku traktowane jak wejście z zewnątrz i walidowane (CWE-20, CWE-939).
- Logowanie przez przeglądarkę: z ochroną przed przechwyceniem kodu (PKCE), adresy powrotu wypisane jawnie, bez symboli wieloznacznych (CWE-601).
- Ekrany za logowaniem chronione także przy wejściu odnośnikiem (CWE-862).
- Przechowywanie: hasła i klucze w bezpiecznym magazynie systemu, nie w zwykłej pamięci apki (CWE-312).
- Widok przeglądarki w apce: lista dozwolonych adresów, walidacja wiadomości ze strony, brak wstrzykiwania skryptów z danymi użytkownika (CWE-79).
- Adresy z danych otwierane dopiero po sprawdzeniu protokołu.
- Biometria to bramka interfejsu, nie autoryzacja: uprawnienia sprawdza serwer (CWE-602).
- Wyjątki od wymuszania HTTPS w konfiguracji platformy (CWE-319).
- Aktualizacje wysyłane poza sklepem: kto ma dostęp do kanałów wydań, czy kanał produkcyjny jest oddzielony od testowego i czy aktualizacje są podpisywane (CWE-494). Kto wyśle aktualizację, podmienia kod apki na wszystkich telefonach.
- Powrót z logowania przez własny schemat adresu (`mojaapka://`): inny program na telefonie może zarejestrować ten sam schemat i przechwycić kod logowania. Odnośniki zweryfikowane domeną (Universal Links, App Links) tego nie mają (CWE-939).
- Dane po wylogowaniu i zmianie konta: lokalna baza, pamięć podręczna, zapisane pliki i rejestracja powiadomień poprzedniego użytkownika zostają na urządzeniu, o ile kod ich nie czyści (CWE-212).
- Most między stroną w widoku przeglądarki a kodem apki: źródło wiadomości sprawdzane przy każdej wiadomości, nie tylko przy pierwszym ładowaniu (CWE-346).
- Android: kopia zapasowa danych apki włączona przy danych wrażliwych, składniki apki wystawione dla innych aplikacji bez potrzeby (CWE-926).
- Dane osobowe i tokeny w logach konsoli, widoczne w narzędziach systemowych (CWE-532).

Fałszywy spokój:
- „Klucz jest zaciemniony w kodzie”.
- Kontrola dostępu w nawigacji apki bez kontroli w backendzie.

Fałszywy alarm:
- Token sesji w domyślnym magazynie biblioteki logowania przy apce bez danych wrażliwych: waga najwyżej średnia przy danych wrażliwych, w pozostałych apkach nie zgłaszasz.
- Brak nagłówków przeglądarkowych (CSP, HSTS): nie dotyczą klienta natywnego, tylko strony web projektu.
- Brak przypinania certyfikatu: utwardzanie, waga niska.

W raporcie: backend oceniasz według OWASP Top 10:2025. Przy apce wypisujesz, które punkty z tej sekcji sprawdziłeś i z jakim wynikiem. Nie deklarujesz zgodności z OWASP MASVS ani Mobile Top 10: ta lista pokrywa ich najczęstsze punkty (przechowywanie danych, komunikacja, logowanie, interakcja z platformą, aktualizacje), a nie całość. Standardy podajesz jako dalszą lekturę: https://mas.owasp.org/MASVS/
