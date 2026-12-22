# Krok 9, część dla własnego serwera

**Warunek:** apka stoi na serwerze, za który odpowiada twórca (VPS, serwer dedykowany, Coolify, Dokploy, Portainer), a na jego komputerze jest skonfigurowany dostęp SSH do hosta, który repo albo użytkownik wskazuje jako serwer tej apki. Na platformach współdzielonych (Vercel, Netlify, hostowana baza) ten plik pomijasz. Bez dostępu SSH robisz tylko sprawdzenia z zewnątrz, a resztę wpisujesz do „Do sprawdzenia ręcznie”.

Lista powstała z audytu i zabezpieczania dwóch serwerów z kilkoma projektami (12.2026). Największe ryzyka nie leżały w kodzie apek: baza opisana w notatkach jako zamknięta była dostępna z internetu, kopia nie obejmowała jednego z projektów, a zapomniany bot działał od miesięcy z żywymi kluczami.

Serwer często dzieli kilka projektów. Przejęcie jednego otwiera pozostałe, więc audyt jednej apki obejmuje to, co stoi obok niej, w zakresie z tego pliku. Kodu innych apek nie czytasz.

## Odczyt jednym skryptem

```bash
ssh -o BatchMode=yes -o ConnectTimeout=5 <host> 'bash -s' < <ścieżka-skilla>/resources/skrypty/odczyt-serwera.sh > <tmp>/serwer.txt
```

Skrypt tylko czyta i niczego nie zapisuje na serwerze. Podaje nazwy, prawa, liczby i ustawienia, bez treści plików i bez wartości sekretów. Trwa kilka sekund. Sprawdzony 22.12.2026 na Ubuntu 24.04 z Coolify. Gdy konto nie jest rootem, część pól ma wpis „brak uprawnień”: te pozycje idą do ręcznych, nie podnosisz sobie uprawnień.

Zasady z `dzialajaca-apka.md` („Ustawienia u dostawców”) obowiązują tu w całości. Dodatkowo:

- **Pliku usługi systemd, `.env` ani wyniku `docker inspect` nie wypisujesz w całości.** Mają w sobie wartości sekretów. Wybierasz pola.
- **Zdania z notatek o serwerze to twierdzenia.** „Port zamknięty”, „serwer niewidoczny”, „kopia działa” sprawdzasz odczytem albo próbą z zewnątrz.
- **Niczego nie naprawiasz i nie proponujesz zmiany w SSH ani w zaporze bez drogi powrotu.** W „Naprawie” piszesz wtedy trzy rzeczy: druga otwarta sesja, sposób cofnięcia, próba z zewnątrz po zmianie.

## Co sprawdzić i co jest znaleziskiem

### 1. Co naprawdę widać z internetu

Trzy listy, które rzadko się zgadzają: co nasłuchuje na serwerze (skrypt), co przepuszcza zapora u dostawcy (panel), co odpowiada z zewnątrz (próba portów z `dzialajaca-apka.md`, punkt 7). Liczy się trzecia.

- Port nasłuchujący na `0.0.0.0`, który z zewnątrz nie odpowiada, chroni tylko zapora dostawcy. To stan poprawny, ale na jednej warstwie: utwardzanie, nie znalezisko.
- Próbujesz po IPv4 i po IPv6, gdy serwer ma oba adresy. Reguły zapory bywają ustawione tylko dla jednego.
- Próba z komputera twórcy może mieć wyjątek w zaporze (jego adres jest na liście). Gdy odpowiada port, który miał być zamknięty, napisz, skąd próbowałeś.
- **Tunel omija listę portów.** Usługa wystawiona przez Tailscale Funnel, `cloudflared` albo `ngrok` ma publiczny adres, choć żaden port nie jest otwarty. Skrypt je wypisuje. Adres z tunelu traktujesz jak każde inne wejście: kto może go otworzyć i co za nim stoi.
- **Wejście obok pośrednika.** Gdy domena idzie przez Cloudflare, a dostępu pilnuje jego logowanie albo zapora, sprawdź, czy serwer nie odpowiada wprost: `curl -sk -m 10 -o /dev/null -w "%{http_code}\n" --resolve <domena>:443:<IP> https://<domena>/`. Odpowiedź z treścią apki oznacza, że ochronę na brzegu da się ominąć (CWE-288). Waga jak przy braku tej ochrony.
- **Domena usunięta w panelu wdrożeń nie zawsze zamyka wejście:** etykiety serwera pośredniczącego potrafią zostać. Decyduje próba, nie ustawienie w panelu.

### 2. Wejście na serwer

- Skrypt pokazuje ustawienia, które obowiązują (`sshd -T`), a nie treść jednego pliku: wartość z `sshd_config` bywa nadpisana w `sshd_config.d/`. `passwordauthentication yes` przy porcie 22 dostępnym z internetu: średnia, a gdy jednocześnie `permitrootlogin yes` i konto root ma ustawione hasło: wysoka.
- `permitrootlogin without-password` znaczy „tylko klucz”. To nie znalezisko.
- Konta z powłoką, których nikt nie używa, i klucze SSH, których twórca nie rozpoznaje: podajesz liczbę kluczy na konto i prosisz o potwierdzenie w „Do sprawdzenia ręcznie”. Konto w grupie `docker` ma w praktyce prawa administratora serwera (CWE-250).
- Konta wyglądającego na zbędne nie zalecasz od razu usuwać: procesy z kontenerów potrafią działać pod tym samym numerem użytkownika. Zalecenie to blokada konta.
- Czyj klucz trzyma panel wdrożeń. Prywatny klucz twórcy wgrany do panelu otwiera wszystko, do czego ten klucz pasuje, także inne serwery.

### 3. Sekrety na dysku

- Lista ze skryptu powstaje z próby odczytu z konta bez uprawnień, a nie z samych praw pliku. Pozycja z listy to znalezisko (CWE-732): niska, gdy na serwerze nie ma innych kont ani obcych procesów, średnia, gdy są.
- Plik usługi systemd z kluczem w `Environment=` jest domyślnie czytelny dla każdego konta. Naprawa: osobny plik z prawami 600 i `EnvironmentFile=`.
- Repo sklonowane z tokenem w adresie (`.git/config`): token otwiera repo każdemu, kto przeczyta plik.
- Stare kopie `.env`: klucz wymieniony w głównym pliku bywa nadal ważny w kopii albo odwrotnie. Panel wdrożeń potrafi odkładać kopię przy każdej aktualizacji: gdy leżą w katalogu dostępnym tylko dla roota, to porządki, nie dziura.

### 4. Bazy i usługi pomocnicze

- Baza z publicznym portem, nawet z hasłem: wysoka (`dzialajaca-apka.md`, punkt 7). Port ograniczony do jednego adresu to stan poprawny: sprawdź wtedy szyfrowanie. Po stronie klienta ma być `sslmode=require` albo mocniejsze, bo domyślne `prefer` tylko próbuje i bez ostrzeżenia łączy się otwartym tekstem (CWE-319).
- Czy baza zapisuje udane logowania. W PostgreSQL ustawienie `log_connections` jest domyślnie wyłączone: widać wtedy tylko nieudane próby, więc po wystawieniu portu nie da się wykluczyć wejścia. Pojedynczo to utwardzanie, ale przy bazie, która była dostępna z internetu, napisz wprost, czego nie da się już ustalić.
- Panele (wdrożeń, bazy, automatyzacji, monitoringu): czy mają drugi składnik logowania, ile jest kont i kluczy API, z jakim zakresem i kiedy ostatnio użyte. **Klucz API omija drugi składnik.** Klucz z pełnymi prawami używany tylko do publikowania to znalezisko: średnia (CWE-250). Naprawa: osobny klucz na zadanie, stary usunięty dopiero wtedy, gdy nowy działa i data ostatniego użycia starego stoi w miejscu.
- Wersje panelu, serwera pośredniczącego, narzędzia do automatyzacji i monitoringu porównujesz z komunikatami bezpieczeństwa producenta (GitHub Security Advisories w repo projektu). Zasady wagi jak dla bibliotek (`zaleznosci.md`).
- Obraz bez numeru wersji (`latest` albo brak znacznika) przy usłudze z bazą: zwykły restart może wciągnąć nową dużą wersję i przebudować bazę bez drogi powrotu (CWE-1104). Średnia, gdy nie ma świeżej kopii, niska, gdy jest.

### 5. Kopie zapasowe

Pytanie nie brzmi „czy są kopie”, tylko „co stracimy, gdy ten serwer zniknie”. Dla każdej bazy i każdego katalogu z plikami użytkowników tej apki ustal:

| Pytanie | Co jest błędem |
|---|---|
| Czy jest w harmonogramie | Kopia obejmuje inne projekty, a tej bazy nie. Kopia bazy jest, wgranych plików nie |
| Gdzie leży | Tylko na tym samym serwerze albo na tym samym koncie dostawcy |
| Kiedy ostatnia i jaki ma rozmiar | Harmonogram jest, a ostatni plik stary, pusty albo dużo mniejszy od poprzednich |
| Czy ktoś ją odtworzył | „Nie wiadomo”. Kopia, której nikt nie odtworzył, to założenie, nie kopia |
| Czy klucze szyfrowania są poza serwerem | Klucz panelu wdrożeń albo narzędzia do automatyzacji jest tylko na serwerze: po odtworzeniu zapisane hasła są nie do odczytania |
| Czy da się ją skasować tym samym kluczem, którym się ją zapisuje | Kto przejmie serwer, skasuje też kopie. Ochrona: blokada kasowania na określony czas w magazynie plików |
| Ile się ich zbiera | Brak limitu: rosnący rachunek i dane osobowe trzymane dłużej, niż obiecuje polityka prywatności (to punkt dla `audyt-prawny`) |

Brak kopii poza serwerem przy apce z prawdziwymi danymi użytkowników: wysoka. Kopia bez próby odtworzenia: średnia. Odtworzenia sam nie robisz. W „Naprawie” podajesz wzór próby: plik pobrany z magazynu, pusta baza w kontenerze bez sieci, porównanie liczby wierszy z oryginałem.

### 6. Aktualizacje i odporność

- System po końcu wsparcia albo restart czekający od miesięcy: jądro nie jest łatane mimo automatycznych poprawek. Średnia, a gdy usługa z podatnością jest dostępna z internetu, według tej podatności.
- Kontener bez limitu pamięci (`pamiec=0`): jedna apka może wyłączyć wszystkie pozostałe. Utwardzanie. Sam panel wdrożeń i serwer pośredniczący zwykle zostają bez limitu celowo.
- Monitoring na tym samym serwerze nie powie, że serwer padł. Brak strażnika z zewnątrz: utwardzanie.
- Czy ktokolwiek dowie się o wejściu na serwer z nowego adresu i o nieudanej kopii. Brak: utwardzanie, z CWE-778.

### 7. Zapomniane usługi i automaty z dużymi prawami

- Usługi, timery i kontenery ze skryptu porównujesz z tym, czego używa apka i co opisuje dokumentacja. Program, o którym nikt nie pamięta, ma zwykle żywe klucze i nikt go nie aktualizuje. Pozycja do potwierdzenia przez twórcę, z propozycją: zatrzymać, po tygodniu usunąć.
- Kontener z gniazdem Dockera (`GNIAZDO_DOCKERA`) poza narzędziami do zarządzania kontenerami: wysoka (CWE-250).
- **Agent AI działający na serwerze bez pytania o zgodę** (Claude Code z `--dangerously-skip-permissions`, bot z dostępem do powłoki), który czyta treści pisane przez obcych: posty, maile, zgłoszenia, strony. Tekst z zewnątrz może wydać mu polecenie, a agent ma dostęp do wszystkiego, co widzi jego konto (CWE-1427). Ustal, jakie treści czyta, do jakich plików i kluczy sięga i czy może coś wysłać na zewnątrz. Wszystkie trzy naraz: wysoka. Naprawa: osobne konto z dostępem tylko do potrzebnych plików, klucze o najwęższym zakresie, potwierdzenie człowieka przed wysyłką i kasowaniem.

## Fałszywy spokój

- „Mam zaporę ufw”, a Docker publikuje porty z jej pominięciem.
- „Skan portów czysty”, a usługa jest wystawiona tunelem.
- „Panel mówi: zapisano, skasowano, zastosowano”. O skutku mówi odczyt po zmianie. Lista reguł w panelu zapory bywa inna niż reguły działające na serwerze.
- „Kopie robią się codziennie”, a nikt nie sprawdził, czy docierają do magazynu poza serwerem.

## Fałszywy alarm

- Port nasłuchujący na wszystkich adresach, zamknięty przez zaporę dostawcy i potwierdzony próbą z zewnątrz.
- Plik `.env` z prawami 644 w katalogu, do którego wchodzi tylko root.
- Tysiące prób logowania SSH w dzienniku przy logowaniu tylko kluczem: zwykły szum internetu.
- Kontener bazy bez numeru użytkownika w konfiguracji: oficjalny obraz sam przechodzi na konto bez uprawnień.

## W raporcie

W sekcji „Ustawienia u dostawców” dopisujesz: host (nazwa, bez adresu IP w części dla twórcy), konto, z którego czytano, datę odczytu, wynik siedmiu punktów po jednej linii i to, skąd robiono próbę portów. Znaleziska z serwera mają numery na wspólnej liście, a dowodem jest odczytana właściwość z datą. Przy naprawie, która daje przerwę w działaniu stron, piszesz to wprost.
