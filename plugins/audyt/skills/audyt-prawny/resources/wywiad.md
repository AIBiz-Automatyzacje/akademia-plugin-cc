# Etap 2: wywiad

Pytania, które kancelaria zadaje przed napisaniem dokumentacji [Kwestionariusz, Slajd 27, Nagranie 04:50]. Wywiad jest krótki i zmienia się w trakcie: zaczynasz od bloku startowego, a kolejne bloki otwierasz albo zamykasz na podstawie odpowiedzi i tego, co ustaliłeś w kodzie.

Zasady:

- Blok startowy zadajesz zawsze. Pozostałe tylko wtedy, gdy otwiera je tabela rozgałęzień.
- Bloki idą po kolei, po 3-5 pytań naraz. Następny blok wybierasz dopiero po odpowiedziach na poprzedni.
- Pytania, na które odpowiedział kod, nie zadajesz. Pokazujesz ustalenie i prosisz o potwierdzenie („w kodzie widzę zakup jednorazowy przez sklep z aplikacjami, potwierdzasz?”).
- Odpowiedzi „nie wiem” i „jeszcze nie zdecydowałem” są w porządku. Nieznany fakt trafia do briefu jako `[DO POTWIERDZENIA]`, nierozstrzygnięta decyzja biznesowa jako `[DECYZJA DO PODJĘCIA]`.
- Gdy twórca nie odpowiada albo chce wynik od razu, nie czekasz: bloki otwierasz na podstawie kodu i treści prośby, a pytania bez odpowiedzi wypisujesz w briefie. Gdy nie wiadomo, komu apka sprzedaje, otwierasz K i F.
- Na końcu powiedz twórcy, które bloki pominąłeś i dlaczego, jednym zdaniem.

## Blok startowy (zawsze)

Trzy rzeczy rozstrzygane przed regulaminem, każda zmienia zestaw przepisów [Slajd 4]:

- **S1. Co sprzedajesz?** Dostęp do aplikacji, licencję na materiały, wynik pracy aplikacji, pośrednictwo między użytkownikami, funkcje premium w darmowej apce.
- **S2. Komu?** Konsumentom, firmom, jednym i drugim.
- **S3. Jak rozliczasz?** Subskrypcja (okres, odnowienie), opłata jednorazowa, za zużycie, prowizja od transakcji, za darmo.

Do tego jedno pytanie o podmiot:

- **S4. Kto jest właścicielem i dostawcą apki?** Spółka czy osoba fizyczna [Kwestionariusz].

## Rozgałęzienia

| Odpowiedź albo fakt z kodu | Otwiera | Zamyka |
|---|---|---|
| S2: konsumenci | K (konsument) | F |
| S2: tylko firmy | F (firmy), P (profil firmy) | K (pytanie o jednoosobowe działalności jest w F) |
| S2: jedni i drudzy | K, F, P | |
| S3: subskrypcja, okres próbny, pakiety | pytanie K2 albo F3 o odnowienie i zwroty | |
| S3: naprawdę za darmo (brak płatności w kodzie i dostęp nie jest częścią płatnego produktu) | | E1, E2, K2 |
| Dostęp do apki jest częścią produktu sprzedawanego gdzie indziej (kurs, abonament, urządzenie) | pytanie, gdzie jest regulamin tamtej sprzedaży i czy obejmuje apkę; K2 albo F3 dotyczą tamtej sprzedaży | |
| S1 albo S3: pośrednictwo, prowizja; w kodzie pieniądze między stronami | M (pośrednictwo i platforma), P | |
| W kodzie albo w odpowiedziach: użytkownicy widzą się nawzajem, publikują, wgrywają pliki | T (treści i inni ludzie), P1 (wielkość firmy) | |
| Darmowa apka, a w kodzie zgoda marketingowa, analityka, reklamy albo promocja cudzych treści | K4 („płacenie danymi”) | |
| W kodzie albo w planach: wywołania modelu AI | AI | |
| W kodzie albo w planach: obniżki, przekreślone ceny, kody rabatowe, opinie, oceny | E (ceny i opinie) | |
| Płatna apka dla konsumentów, w kodzie nie widać obniżek ani opinii | jedno pytanie potwierdzające z E1 i E3 („nie widzę obniżek ani opinii, planujesz je?”) | reszta E |
| Czat albo pole wolnego tekstu, w które można wpisać dane innych osób | T2 | |
| Twórca ma jakiekolwiek dokumenty | D (dokumenty) | |
| Zawsze, na końcu | R (rynki i komunikacja), B (dane i bezpieczeństwo) | |

„W planach” czytasz także z repo (backlog, plan wdrożenia, lista zadań), nie tylko z odpowiedzi twórcy. Planowane kody rabatowe, promocje i obniżki otwierają blok E nawet bez cen w kodzie, a bez wywiadu idą do briefu jako pytanie.

Blok P otwierasz też wtedy, gdy apka jest platformą handlową, wyszukiwarką albo serwisem społecznościowym, niezależnie od tego, komu sprzedaje.

## K. Konsument

- **K1.** Czy apka jest dla dorosłych? Czy jest bramka wiekowa? Czy może trafić do dzieci?
- **K2.** Okres próbny, odnowienie, zwroty za niewykorzystany okres: jak to działa dziś?
- **K3.** Na kogo są konta deweloperskie Apple i Google (spółka czy osoba fizyczna)? To wpływa na to, kto jest sprzedawcą wobec użytkownika [Kwestionariusz].
- **K4.** Do czego poza samym działaniem apki używasz danych użytkowników: newsletter z ofertami, reklamy, analityka powiązana z osobą, promocja ich treści? Podaj przykład. Przy darmowej apce od tego zależy, czy stosuje się prawo konsumenckie [Kancelaria, 8.12.2026].
- **K5.** Czy klient dostanie zwrot w 14 dni także wtedy, gdy zaczął już korzystać? To decyzja, od której zależy treść oświadczeń w koszyku [Kursy].
- **K6.** Raty: ile, jakie kwoty, czy następne pobierają się same? Co się dzieje przy zaległości?

## F. Firmy

- **F0.** Czy wśród klientów będą jednoosobowe działalności kupujące nie w związku ze swoją działalnością zawodową? Mają prawa konsumenta, nawet gdy biorą fakturę [Nagranie 25:23]. Gdy tak: otwórz też K.
- **F1.** Jak klient zawiera umowę: sam zakłada konto (self-service) czy dostaje dostęp na podstawie indywidualnej umowy (enterprise)? [Slajd 14]
- **F2.** Czy klient wgrywa do apki dane swoich klientów albo pracowników? [Slajd 19]
- **F3.** Okres rozliczeniowy, odnowienie, wypowiedzenie, nadlimity.
- **F4.** Czy klienci proszą o gwarancje dostępności albo opis zabezpieczeń? [Nagranie 60:39]

## P. Profil firmy

`[Dodatek AI]`: pytania potrzebne do `nis2.md`.

- **P1.** Ile osób pracuje w firmie i jaki ma roczny obrót? Wystarczy przedział: poniżej czy powyżej 50 osób i 10 mln euro.
- **P2.** Czym firma zarabia poza apką? Czy utrzymuje albo administruje systemami IT klientów, hostuje cudze usługi, świadczy usługi bezpieczeństwa?
- **P3.** Czy wśród klientów są albo mają być firmy z sektorów regulowanych (energia, transport, banki, ochrona zdrowia, woda, administracja publiczna, infrastruktura cyfrowa, produkcja)?
- **P4.** Czy któryś klient wymagał już w umowie albo w ankiecie: zgłaszania incydentów w określonym czasie, audytu, listy podwykonawców?

Gdy P1 to mała firma, P2 „tylko apka”, a P3 „nie”: zamykasz temat NIS2 jednym zdaniem i nie pytasz o P4.

Gdy blok P jest zamknięty (apka tylko dla konsumentów, nie platforma): o nic nie pytasz, a wynik NIS2 to „raczej nie dotyczy” z tym powodem. Wyjątek: z kodu albo z rozmowy wynika duża firma.

## M. Pośrednictwo i platforma

- **M1.** Czy przez apkę przechodzą pieniądze między innymi stronami (np. klient płaci usługodawcy przez apkę)? Kto je trzyma i kto wypłaca? [Nagranie 29:16]
- **M2.** Kto sprzedaje na platformie: firmy, osoby prywatne, jedni i drudzy? `[Dodatek AI]`
- **M3.** Jak ustalana jest kolejność ofert w wynikach? Czy można zapłacić za wyższą pozycję? `[Dodatek AI]`

## T. Treści i inni ludzie

- **T1.** Czy użytkownicy widzą się nawzajem, kontaktują, publikują treści widoczne dla innych?
- **T2.** Czy wpisują dane innych osób (rodzina, dzieci, klienci, kontakty)? [Nagranie 46:40]
- **T3.** Kto i jak usuwa treści zgłoszone jako bezprawne? [Slajd 13] Czy usuniętą treść da się przywrócić po odwołaniu i czy umiesz zawiesić konto bez usuwania?

Gdy treści są publiczne, dopytaj też [Kancelaria, 8.12.2026]:
- **T4.** Co decyduje o kolejności na liście i w wyszukiwarce? Czy wyróżniasz coś ręcznie, za pieniądze albo pokazujesz własne produkty?
- **T5.** Czy sprawdzasz, że autor opinii korzystał z produktu?
- **T6.** Gdzie poza apką pokazujesz treści użytkowników i czego używasz: linku, opisu, zrzutów, wizerunku? Co z tymi publikacjami po usunięciu treści z apki?
- **T7.** Jakie dane o swojej treści widzi autor i co z nich zostaje po zakończeniu publikacji?

## AI

- **A1.** Czy funkcja AI jest pokazywana pod Twoją marką, czy jako zewnętrzne rozwiązanie?
- **A2.** Czy wynik AI wpływa na decyzje o człowieku (ocena, scoring, rekomendacja, odrzucenie)? Kto podejmuje ostateczną decyzję?
- **A3.** Czy apka publikuje treści generowane przez AI (np. na koncie użytkownika)?
- **A4.** Czy funkcja dotyka zdrowia, psychiki, finansów, prawa, zatrudnienia, edukacji? [Nagranie 14:36]

Gdy A2 to „tak” albo A4 to „tak”: dopytaj, kto korzysta z wyniku i co się dzieje, gdy wynik jest błędny.

## E. Ceny i opinie

- **E1.** Czy pokazujesz albo planujesz obniżki (przekreślona cena, procent, „promocja”, oferta czasowa)? Skąd bierze się cena „przed”? `[Dodatek AI]`
- **E2.** Czy cena zależy od tego, kto ogląda ofertę (automatyczne dopasowanie do użytkownika)? `[Dodatek AI]`
- **E3.** Czy apka albo jej strona sprzedażowa pokazuje opinie i oceny (np. przy przycisku zakupu, w reklamie)? Skąd pochodzą? [Slajd 8]

## D. Dokumenty, które już są

- **D1.** Jakie dokumenty istnieją i skąd się wzięły (prawnik, generator, AI, szablon)?
- **D2.** Czy prawnik je widział? Kiedy ostatnio aktualizowane?
- **D3.** Czy apka działa już na rynku? Czy były reklamacje, zwroty, incydenty?

## R. Rynki i komunikacja (zawsze)

- **R1.** W jakich krajach będzie dostępna? Sklepy domyślnie proponują publikację globalną [Kwestionariusz].
- **R2.** Marketing: newsletter, SMS, komunikatory, powiadomienia marketingowe, profilowanie, reklamy, program poleceń. Których marek dotyczą oferty i czy zgoda je wymienia? Do czego służy piksel: tylko pomiar czy też grupy odbiorców?
- **R3.** Kanały kontaktu z użytkownikiem: e-mail, komunikat w apce, push. Przy logowaniu przez Apple adres e-mail może być ukryty, więc komunikat w apce bywa jedynym pewnym kanałem [README dokumentacji Nawykometru].

## B. Dane i bezpieczeństwo (zawsze, tylko to, czego nie widać w kodzie)

Pełna lista A-J kancelarii jest w `bezpieczenstwo-rodo.md`. W wywiadzie pytasz o organizację, nie o kod:

- **B1.** Kto z zespołu i współpracowników ma dostęp do bazy produkcyjnej i na jakich zasadach?
- **B2.** Czy są zawarte umowy powierzenia z dostawcami (z dowodem: PDF, data akceptacji)?
- **B3.** Czy jest wewnętrzna dokumentacja RODO: rejestr czynności, rejestr naruszeń, upoważnienia?
- **B4.** Kopie zapasowe: gdzie, jak często, czy odtworzenie było testowane?
- **B5.** Jak długo trzymasz dane po usunięciu konta i po zakończeniu umowy? Osobno dowody akceptacji i zgód: jak długo, od kiedy i dlaczego tyle (`przechowywanie-i-usuwanie.md`).
- **B6.** Z jaką spółką masz umowę u każdego dostawcy (nazwa z panelu albo faktury)?
- **B7.** Kto odbiera skrzynkę podaną w dokumentach i w jakich językach odpowiada?
