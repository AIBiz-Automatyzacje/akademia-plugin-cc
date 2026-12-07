# Krok 10: mechanizmy obronne (OWASP Proactive Controls)

Top 10 odpowiada na pytanie „jakie dziury są dziś”. Proactive Controls odpowiada na inne: **czy zabezpieczenia są wbudowane w apkę**, tak żeby następna funkcja dopisana przez AI nie otworzyła nowej dziury. Apka może dziś nie mieć znalezisk i jednocześnie nie mieć żadnego z tych mechanizmów: wtedy jest bezpieczna przypadkiem.

Lista: OWASP Top 10 Proactive Controls, wydanie 2024 (https://top10proactive.owasp.org/the-top-10/), nazwy sprawdzone 12.11.2026.

## Jak oceniać

Przy każdej kontroli jedna z odpowiedzi i dowód:

- **tak:** mechanizm jest i obejmuje całą apkę (plik albo miejsce, w którym żyje),
- **częściowo:** jest, ale nie wszędzie (gdzie jest, gdzie go brakuje),
- **nie:** nie ma,
- **nie dotyczy:** z powodem,
- **nie ustalono:** mechanizm może istnieć poza repo (panel dostawcy, konfiguracja serwera), a nie dało się go odczytać. To nie jest ani „tak”, ani „nie”.

„Tak” wymaga wskazania mechanizmu, a nie braku znalezisk. Jedna trasa z walidacją to „częściowo”.

| Kontrola | Pytanie | Czego szukasz jako dowodu |
|---|---|---|
| C1: Implement Access Control | Czy dostęp jest odmawiany domyślnie i sprawdzany w jednym, wspólnym miejscu? | Reguły w bazie na każdej tabeli albo wspólna warstwa uprawnień, przez którą przechodzi każda trasa; testy odmowy |
| C2: Use Cryptography to Protect Data | Czy dane w drodze i w spoczynku są chronione sprawdzonymi mechanizmami? | Wymuszony HTTPS, hasła skracane funkcją do haseł, sekrety w menedżerze albo zmiennych środowiskowych, brak własnej kryptografii |
| C3: Validate all Input & Handle Exceptions | Czy każde wejście przechodzi przez walidację, a błąd kończy się bezpiecznie? | Schematy walidacji na granicy systemu, wspólna obsługa błędów, która nie zdradza szczegółów i przy błędzie odmawia |
| C4: Address Security from the Start | Czy bezpieczeństwo jest częścią procesu budowania, a nie dodatkiem na koniec? | Reguły bezpieczeństwa w instrukcjach dla asystenta AI, przegląd bezpieczeństwa zmian, testy uprawnień, opis tego, kto co może |
| C5: Secure By Default Configurations | Czy ustawienia domyślne są bezpieczne, a produkcja różni się od środowiska deweloperskiego? | Osobne konfiguracje środowisk, brak haseł domyślnych, wyłączone tryby diagnostyczne, porty i panele zamknięte, dopóki ktoś ich świadomie nie otworzy |
| C6: Keep your Components Secure | Czy biblioteki są śledzone i aktualizowane? | Plik blokady w repo, automatyczne powiadomienia o dziurach, audyt w procesie budowania, przypięte wersje obrazów |
| C7: Secure Digital Identities | Czy logowanie i sesje opierają się na sprawdzonym rozwiązaniu? | Dostawca logowania albo dojrzała biblioteka zamiast własnego kodu, drugi składnik tam, gdzie dane tego wymagają, wygasanie sesji, limit prób |
| C8: Leverage Browser Security Features | Czy apka korzysta z zabezpieczeń przeglądarki? | Nagłówki (CSP, HSTS, `X-Content-Type-Options`, ochrona przed osadzaniem), atrybuty ciasteczek, ograniczony CORS. Przy apce czysto mobilnej: nie dotyczy |
| C9: Implement Security Logging and Monitoring | Czy po incydencie da się ustalić, co się stało, i czy ktoś się o nim dowie? | Zapis logowań, odmów i działań administracyjnych, monitoring błędów, powiadomienia, logi bez haseł i tokenów |
| C10: Stop Server Side Request Forgery | Czy serwer pobiera cokolwiek spod adresu od użytkownika, a jeśli tak, to tylko z dozwolonych miejsc? | Lista dozwolonych hostów, blokada adresów wewnętrznych. Gdy apka nie ma takiej funkcji: nie dotyczy |

## W raporcie

Tabela z dziesięcioma wierszami: kontrola, odpowiedź, jedno zdanie dowodu. Bez rozpisywania: wypełniasz ją z tego, co już ustaliłeś, i nie prowadzisz dla niej osobnego śledztwa.

Kontrole z odpowiedzią „nie” albo „częściowo” nie są znaleziskami same w sobie i nie dostają numeru. Wyjątek: gdy brak mechanizmu jest przyczyną kilku znalezisk naraz (np. pięć tras bez sprawdzenia logowania, bo nie ma wspólnej warstwy). Wtedy w podsumowaniu raportu wskaż mechanizm jako naprawę u źródła zamiast pięciu osobnych łatek.
