# Etapy 1, 4 i 6: jak długo, od kiedy i co znaczy „usunięte”

Polityka obiecuje okres, a kod ma coś, co po tym okresie dane kasuje. Ten plik łączy obie strony. Źródło: dokumenty i odpowiedzi kancelarii dla katalogu z kontami `[Katalog]`, `[Kancelaria, 21.12.2026]` oraz jej wzór polityki prywatności `[Wzór polityki]`.

## Tabela okresów (do briefu)

Dla każdego zbioru danych z mapy danych: **okres → od kiedy liczony → co kończy przechowywanie → co kasuje dane w kodzie (`plik:linia` albo „nic”)**.

Zbiory, o których twórcy zapominają: logi, kopie zapasowe, kolejka i historia wysłanych maili, dane zgłaszających treści, identyfikatory gości, próby logowania i sesje z adresem IP, wygasłe tokeny, historia automatyzacji (n8n, Make), arkusze i eksporty, dowody zgód.

Co jest błędem:
- „Przez okres niezbędny” bez kryterium, po którym da się ten okres ustalić [Wzór polityki, rozdz. 2]. Dokumenty kancelarii też używają opisu przez cel („do rozpatrzenia zgłoszenia”): kryterium wystarcza, puste słowa nie. Priorytet: najwyżej „Ważne”.
- Okres bez początku („6 lat”, ale od czego).
- Okres w polityce, a w kodzie nic nie kasuje. Częsty przypadek: rekord „wygasa po 24 godzinach”, bo kod przestaje go używać, ale wiersz zostaje na zawsze.
- Czas życia ciasteczka podany jako okres przechowywania danych na serwerze: to dwie różne rzeczy.
- Zmiana okresu dotyczy tylko nowych danych. Ciasteczka i rekordy sprzed zmiany żyją po staremu.

## Dowody umowy, zgód i praw

Dowód musi przetrwać usunięcie konta, bo spór przychodzi zwykle po nim. Zostaje minimum, nie całe konto [Katalog, komentarz do polityki].

Kancelaria zaproponowała dla jednego serwisu takie okresy [Kancelaria, 21.12.2026]:

| Dowód | Jak długo |
|---|---|
| Akceptacja regulaminu (treść wersji, data, skrót adresu e-mail) | czas umowy, potem 6 lat od końca roku, w którym umowa się skończyła |
| Zgoda marketingowa i jej wycofanie (treść, zakres, źródło, daty) | czas korzystania ze zgody, potem 3 lata od końca roku wycofania albo zakończenia tej komunikacji |
| Oświadczenie o prawach do materiałów i licencja | cały czas używania materiałów, potem 6 lat od końca roku zakończenia używania. Dopóki materiał jest gdzieś opublikowany, okres nie biegnie, mimo usunięcia konta |
| Minimalny identyfikator na liście wypisanych z marketingu | dopóki jest potrzebny do respektowania rezygnacji |

**To przykład, a nie norma do przepisania.** W raporcie nie piszesz „powinno być 6 lat”. Sprawdzasz, czy twórca ma okres, początek i uzasadnienie dla każdego dowodu, a tabelę podajesz w briefie jako punkt wyjścia do rozmowy z prawnikiem.

- **Skrót (hash) adresu e-mail to nadal dana osobowa**, gdy pozwala sprawdzić, czy konkretny adres coś zaakceptował. Ma być w polityce prywatności [Kancelaria, 21.12.2026].
- **Spór albo skarga** wyłącza potrzebne dowody z automatycznego kasowania. Czy da się to zrobić w kodzie dla jednej osoby?
- Dowodu zgody nie używa się do dalszej wysyłki.

## Anonimizacja

- Podpis „Użytkownik usunięty” i wyzerowany identyfikator konta to jeszcze nie anonimizacja. Autora może zdradzać sama treść: podpis pod komentarzem, link do własnej strony, opis sytuacji [Katalog, komentarz do § 12]. Potrzebna jest ocena treści albo jej usunięcie, a użytkownik może zażądać usunięcia także komentarzy.
- To samo w historii moderacji: po terminie na odwołanie czyści się nazwę konta i cytat, ale też sprawdza opis, uzasadnienie, linki i identyfikatory [Kancelaria, 21.12.2026]. Pełnej historii usuniętych kont nie ma potrzeby trzymać latami.
- Polityka, która nazywa takie dane anonimowymi, obiecuje więcej, niż robi kod.

## Usunięcie konta i kopia danych

- **Kolejność:** gdy ktoś prosi o kopię i o usunięcie, najpierw dostaje kopię. Sprawdź, czy usunięcie konta nie kasuje plików, zanim da się je wydać [Katalog § 12 ust. 7].
- **Kopia z odnośnikami do plików, które zaraz znikną, nie wystarcza.** Eksport zawiera same pliki [Katalog, komentarz do § 12].
- Trzy różne prawa: kopia danych (art. 15 RODO), przeniesienie danych (art. 20, węższe) i wydanie własnych treści po odstąpieniu od umowy (prawo konsumenckie). Polityka nie obiecuje jednego eksportu jako spełnienia wszystkich.
- **Termin z RODO to miesiąc**, nie sztywne 30 dni, z możliwością przedłużenia o dwa miesiące i podaniem przyczyny w pierwszym miesiącu.
- Wypowiedzenie umowy działa od doręczenia, niezależnie od tego, kiedy konto zniknie technicznie.
- Przy wątpliwości, kto prosi, twórca wstrzymuje nieodwracalne usunięcie i dopytuje, ale nie żąda hasła.
- Obsługa mailem jest dopuszczalna, gdy ktoś ją naprawdę prowadzi: pytasz o rejestr żądań i o to, kto pilnuje terminu.
- Dla logowania przez Facebooka Meta wymaga publicznego adresu z instrukcją usunięcia danych: sprawdź, czy link działa i prowadzi do właściwego fragmentu [Katalog].

## Kopie zapasowe

- Polityka mówi, że dane usunięte z apki zostają przez jakiś czas w kopiach i jak długo.
- **Po odtworzeniu kopii wracają dane osób, które zażądały usunięcia.** Trzeba wykonać te żądania ponownie, więc musi istnieć ich lista poza kopią [Katalog, komentarz do polityki].
- Kopie z blokadą kasowania są dobre dla bezpieczeństwa, ale blokada nie może trwać dłużej niż okres podany w polityce `[Dodatek AI]`.

## Sprawdzenie w kodzie

Wyszukaj zadania cykliczne i funkcje kasujące (`cron`, `cleanup`, `purge`, `delete from`, `sprzat`, `retencj`, `expires`, `wygas`), także te, które czyszczą pole przy innej okazji. Potem przejdź tabele z mapy danych od drugiej strony: przy każdej zapisz, co ją czyści. Wiersze z „nic” porównaj z polityką.
