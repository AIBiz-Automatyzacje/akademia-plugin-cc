# Etap 7: AI Act

Tylko gdy apka używa AI. Najczęstsza konfiguracja: apka nie trenuje żadnego modelu, tylko woła cudzy, często przez agregatora. Od tego, kim wtedy jesteś, zależą wszystkie obowiązki [Slajd 25].

## 1. Czy nie stajesz się dostawcą systemu AI

Dostawca ma dużo szersze obowiązki niż podmiot, który tylko korzysta z gotowego modelu [Nagranie 41:46, 63:08]. Ryzyko rośnie, gdy:
- funkcja AI jest pokazywana pod Twoją marką i logo, bez informacji, że to zewnętrzny model,
- system jest używany przy danych wysokiej wrażliwości albo z dużym wpływem na człowieka.

Sprawdź w interfejsie i w dokumentach: czy jest zaznaczone, że to integracja z zewnętrznym modelem i jakim.

## 2. Co musi być w interfejsie, w miejscu użycia funkcji [Slajd 26, Nagranie 66:15]

Polityka prywatności to za daleko. Przy funkcji AI widać:
1. informację, że użytkownik ma do czynienia z AI (od początku interakcji, nie po fakcie),
2. brak gwarancji trafności wyniku,
3. zalecenie weryfikacji przez człowieka przed decyzją.

W polityce prywatności: dostawca modelu, gdzie idą dane, cel, podstawa prawna, okres przechowywania.

## 3. Oznaczanie treści generowanych przez AI [Slajd 26, Nagranie 64:09, 64:53]

- Dwie warstwy: oznaczenie widoczne dla człowieka i odczytywalne maszynowo.
- Metadane, które można usunąć jednym poleceniem, są słabym dowodem. Podpis kryptograficzny (np. C2PA) jest trwalszy. Wybór techniczny warto skonsultować ze specjalistą od bezpieczeństwa.
- Gdy apka publikuje treść na koncie użytkownika na jego polecenie, za publikację odpowiada podmiot, w ramach którego to się dzieje, czyli twórca apki.

## 4. Funkcje scoringowe i decyzje [Slajd 26, Nagranie 65:27]

- Podsumowanie treści to jedno. Ocena szans, prognoza ceny, rekomendacja opłacalności to wpływ na decyzje.
- Wyższe wymogi pojawiają się, gdy na podstawie wyniku zapadają decyzje o człowieku z daleko idącym skutkiem (praca, premia, leczenie). Gdy człowiek sięga do danych źródłowych i sam podejmuje decyzję, ryzyko jest niższe.
- **Wymaganie:** zaklasyfikuj funkcję świadomie i udokumentuj, dlaczego uważasz ją za niskiego ryzyka. Brak takiego uzasadnienia to luka w raporcie.

## 5. Zakazane praktyki [Nagranie 41:46]

Sprawdź, czy funkcja nie wpływa na emocje, nie manipuluje i nie podejmuje autonomicznie decyzji o ludziach (szczególnie tryby agentowe i automatyzacje). W wyniku nie pisz o „zakazie wpływu na emocje”: opisz, co funkcja robi, a kwalifikację zostaw prawnikowi. Pełną listę zakazanych praktyk i klasyfikację wysokiego ryzyka rozstrzyga prawnik: w raporcie oznacz funkcje, które mogą się o nie ocierać, i przenieś pytanie do briefu.

## 6. Odpowiedzialność za błędy modelu [Slajd 26, Nagranie 67:04, 72:00]

- Wyłączenie odpowiedzialności za błąd modelu działa w B2B tylko wtedy, gdy jednocześnie uczciwie opisujesz ograniczenia funkcji.
- Narzędzie, które deklaruje udzielanie porad (prawnych, medycznych), naraża twórcę na odpowiedzialność. Narzędzie opisane jako wspierające, z ograniczeniem odpowiedzialności, ją zmniejsza.
- Utraconych korzyści nie da się zawsze wyłączyć w pełni (np. przeoczony termin jest szkodą). Konkretne brzmienie zapisu ustala prawnik.

## 7. Dane wysyłane do modelu

Przejdź z `podmioty-przetwarzajace.md` (sekcja „Dostawcy modeli AI”): umowa powierzenia, kraj serwerów, cel uzasadniający wysyłkę danych osobowych, maskowanie.
