export const meta = {
  name: 'zbuduj-wf',
  description: 'Buduje zmianę według planu z docs/plany/ na gałęzi z planu: grupami kroków (kroki jednej grupy naraz), z testami po każdej grupie i sprawdzeniem przez agenta tester',
  whenToUse: 'Gdy jest gotowy plan w docs/plany/ ze statusem „do zrobienia” (zrobiony skillem zaplanuj, z polem „Gałąź” i grupami kroków) i użytkownik chce go wykonać („zbuduj”, „wdrażamy plan”, „kontynuuj budowę”). Opcjonalny argument: ścieżka do planu, np. {"plan": "docs/plany/2026-12-07-nowy-widok.md"}. Nie scala z main i nie wysyła na GitHuba (to robi skill domknij).',
  phases: [
    { title: 'Przygotowanie', detail: 'wybór planu, sekcja operatora, gałąź' },
    { title: 'Budowa', detail: 'grupy kroków, testy po każdej grupie, zapis w planie' },
    { title: 'Tester', detail: 'scenariusze z planu, najwyżej trzy rundy poprawek' },
  ],
}

// ---------------------------------------------------------------------------
// Ustawienia
// ---------------------------------------------------------------------------

const MODEL_BUDOWY = 'sonnet' // agenci kroków i naprawiający (Sonnet 5.5)
const MAX_POWROTOW_KROKU = 2 // ile razy krok wraca do agenta, gdy jego pliki się nie zmieniły
const MAX_NAPRAW_TESTOW = 3 // ile prób naprawy testów po jednej grupie
const MAX_RUND_TESTERA = 3 // ile rund poprawek po raporcie testera

// Uzupełniane po odczycie planu i CLAUDE.md (faza Przygotowanie).
let POLECENIE_TESTOW = '' // polecenie uruchamiające wszystkie testy projektu; puste = projekt nie ma testów
let NIE_URUCHAMIAJ = ''
let WIEDZA = '' // wskazówka o docs/wiedza/, gdy projekt ma taką bazę wiedzy // polecenia zakazane w CLAUDE.md (płatne API, wysyłka, prawdziwe dane)

const zasadyWspolne = () => `
Zasady, których pilnujesz bez wyjątku:
- Nie rób commita, nie scalaj gałęzi, nie przełączaj gałęzi i nie wysyłaj niczego na GitHuba (żadnego git commit, merge, rebase, switch, checkout, push).
- Nie zmieniaj pliku planu w docs/plany/. Odhaczenia i odstępstwa wpisuje do planu sam workflow.
- Nie uruchamiaj niczego, co kosztuje pieniądze albo limit, wysyła coś na zewnątrz albo zmienia prawdziwe dane (płatne API, maile, publikacja, produkcyjna baza).${NIE_URUCHAMIAJ ? ` W tym projekcie CLAUDE.md zabrania w szczególności: ${NIE_URUCHAMIAJ}` : ''} Do prób używaj danych przykładowych i testów.
- Nie otwieraj pliku .env ani innych plików z kluczami.
- Nie osłabiaj i nie usuwaj testów po to, żeby przeszły.
- Nikogo nie możesz o nic zapytać. Gdy czegoś nie da się zrobić dokładnie tak, jak jest w planie, wybierz rozwiązanie najbliższe planowi i opisz je w polu "odstepstwa" (co zmieniłeś względem planu i dlaczego). Gdy wszystko jest zgodne z planem, zostaw "odstepstwa" puste.`

// ---------------------------------------------------------------------------
// Schematy odpowiedzi
// ---------------------------------------------------------------------------

const PLAN_SCHEMA = {
  type: 'object',
  properties: {
    znaleziony: { type: 'boolean', description: 'czy jest dokładnie jeden plan do zbudowania' },
    powod: { type: 'string', description: 'gdy znaleziony=false: dlaczego, prostym językiem (brak planów, kilka planów – wypisz je, ścieżka nie istnieje)' },
    sciezka: { type: 'string' },
    nazwa: { type: 'string', description: 'tytuł planu z pierwszego nagłówka' },
    status: { type: 'string' },
    galaz: { type: 'string', description: 'nazwa gałęzi z pola „Gałąź” bez znaczków `; pusty tekst, gdy pola nie ma' },
    polecenie_testow: { type: 'string', description: 'polecenie uruchamiające wszystkie testy projektu, dosłownie (z CLAUDE.md, a gdy go tam nie ma: z README, package.json, pyproject.toml, Makefile); pusty tekst, gdy projekt nie ma testów' },
    nie_uruchamiaj: { type: 'string', description: 'polecenia albo działania, których CLAUDE.md zabrania uruchamiać lub które kosztują (płatne API, wysyłka), krótko, dosłownie z CLAUDE.md; pusty tekst, gdy nic takiego nie ma' },
    plik_wygladu: { type: 'string', description: 'ścieżka do pliku z zasadami wyglądu (DESIGN.md albo design.md w korzeniu projektu), jeśli istnieje; inaczej pusty tekst' },
    tester_projektu: { type: 'boolean', description: 'czy projekt ma własnego agenta w .claude/agents/tester.md' },
    nieodhaczone_operatora: { type: 'array', items: { type: 'string' }, description: 'nieodhaczone punkty „- [ ]” z sekcji „Do przygotowania przez operatora”, dosłownie' },
    grupy: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          numer: { type: 'integer' },
          tytul: { type: 'string' },
          kroki: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                numer: { type: 'integer' },
                tytul: { type: 'string' },
                zrobione: { type: 'boolean', description: 'czy pole „Zrobione” jest odhaczone [x]' },
                pliki: { type: 'array', items: { type: 'string' }, description: 'ścieżki z pola „Pliki”, bez znaczków ` i bez dopisku „(nowy)”' },
                tresc: { type: 'string', description: 'cała treść kroku dosłownie, od nagłówka do następnego nagłówka' },
                krok_testera: { type: 'boolean', description: 'czy to krok sprawdzenia agentem tester' },
              },
              required: ['numer', 'tytul', 'zrobione', 'pliki', 'tresc', 'krok_testera'],
            },
          },
        },
        required: ['numer', 'tytul', 'kroki'],
      },
    },
    notatki_wiedzy: {
      type: 'array',
      description: 'wszystkie notatki z docs/wiedza/ poza README.md',
      items: {
        type: 'object',
        properties: {
          sciezka: { type: 'string' },
          tytul: { type: 'string' },
          dotyczy: { type: 'array', items: { type: 'string' } },
        },
        required: ['sciezka', 'tytul', 'dotyczy'],
      },
    },
  },
  required: ['znaleziony', 'powod'],
}

const GALAZ_SCHEMA = {
  type: 'object',
  properties: {
    ok: { type: 'boolean' },
    galaz_przed: { type: 'string' },
    galaz_teraz: { type: 'string' },
    utworzona: { type: 'boolean', description: 'true: gałąź powstała teraz; false: już istniała i tylko na nią przełączono' },
    komunikat: { type: 'string', description: 'gdy ok=false: dosłowny komunikat błędu' },
  },
  required: ['ok', 'galaz_teraz', 'utworzona', 'komunikat'],
}

const ODCISKI_SCHEMA = {
  type: 'object',
  properties: {
    pliki: {
      type: 'array',
      items: {
        type: 'object',
        properties: { sciezka: { type: 'string' }, odcisk: { type: 'string' } },
        required: ['sciezka', 'odcisk'],
      },
    },
  },
  required: ['pliki'],
}

const KROK_SCHEMA = {
  type: 'object',
  properties: {
    co_zrobione: { type: 'string', description: '1–3 zdania prostym językiem, co się zmieniło' },
    zmienione_pliki: { type: 'array', items: { type: 'string' } },
    odstepstwa: { type: 'string', description: 'puste, gdy krok zrobiony dokładnie według planu' },
  },
  required: ['co_zrobione', 'zmienione_pliki', 'odstepstwa'],
}

const TESTY_SCHEMA = {
  type: 'object',
  properties: {
    przechodza: { type: 'boolean', description: 'true tylko, gdy polecenie zakończyło się kodem 0 i nie ma żadnych nieudanych testów ani błędów' },
    podsumowanie: { type: 'string', description: 'linia podsumowania z wyniku testów (ile przeszło, ile nie), dosłownie' },
    bledy: { type: 'string', description: 'nazwy testów, które nie przechodzą, i najważniejsze linie komunikatów, dosłownie (najwyżej ok. 80 linii); puste, gdy przechodzą' },
  },
  required: ['przechodza', 'podsumowanie', 'bledy'],
}

const NAPRAWA_SCHEMA = {
  type: 'object',
  properties: {
    co_zrobione: { type: 'string' },
    zmienione_pliki: { type: 'array', items: { type: 'string' } },
    odstepstwa: { type: 'string' },
  },
  required: ['co_zrobione', 'zmienione_pliki', 'odstepstwa'],
}

const ZAPIS_SCHEMA = {
  type: 'object',
  properties: { ok: { type: 'boolean' }, komunikat: { type: 'string' } },
  required: ['ok', 'komunikat'],
}

const TESTER_SCHEMA = {
  type: 'object',
  properties: {
    udalo_sie_sprawdzic: { type: 'boolean', description: 'false, gdy narzędzie się nie uruchomiło albo przeglądarka nie działała' },
    czysty: { type: 'boolean', description: 'true tylko, gdy wszystkie scenariusze DZIAŁA i nie ma problemów w tle' },
    dziala: { type: 'integer' },
    blad: { type: 'integer' },
    nie_da_sie: { type: 'integer' },
    bledy: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          scenariusz: { type: 'string' },
          co_nie_dziala: { type: 'string' },
          jak_powtorzyc: { type: 'string' },
        },
        required: ['scenariusz', 'co_nie_dziala', 'jak_powtorzyc'],
      },
    },
    raport: { type: 'string', description: 'cały raport w układzie z pliku agenta' },
  },
  required: ['udalo_sie_sprawdzic', 'czysty', 'dziala', 'blad', 'nie_da_sie', 'bledy', 'raport'],
}

// ---------------------------------------------------------------------------
// Pomocnicze
// ---------------------------------------------------------------------------

const bezUkosnika = (s) => s.replace(/^\.\//, '').replace(/\/+$/, '')

// Notatka dotyczy pliku, gdy ścieżka jest ta sama albo „dotyczy” wskazuje folder, w którym plik leży.
function notatkiDlaPlikow(notatki, pliki) {
  const p = pliki.map(bezUkosnika)
  return notatki.filter((n) =>
    (n.dotyczy || []).map(bezUkosnika).some((d) => p.some((f) => f === d || f.startsWith(d + '/'))),
  )
}

async function odciski(pliki, etykieta, faza) {
  if (!pliki.length) return {}
  const lista = pliki.map((f) => `"${f}"`).join(' ')
  const wynik = await agent(
    `Uruchom w korzeniu projektu dokładnie to polecenie i oddaj wynik, nic więcej nie rób:

for f in ${lista}; do if [ -e "$f" ]; then printf '%s %s\\n' "$f" "$(git hash-object "$f")"; else printf '%s BRAK\\n' "$f"; fi; done

Dla każdej linii wyniku oddaj ścieżkę i drugi wyraz (odcisk albo BRAK).`,
    { label: etykieta, phase: faza, schema: ODCISKI_SCHEMA, model: MODEL_BUDOWY, effort: 'low' },
  )
  const mapa = {}
  for (const x of wynik?.pliki || []) mapa[bezUkosnika(x.sciezka)] = x.odcisk
  return mapa
}

async function uruchomTesty(etykieta, faza) {
  if (!POLECENIE_TESTOW) return { przechodza: true, podsumowanie: 'projekt nie ma testów', bledy: '', brak: true }
  return agent(
    `Uruchom w korzeniu projektu wszystkie testy: \`${POLECENIE_TESTOW}\`. Niczego nie zmieniaj i niczego nie naprawiaj, tylko oddaj wynik.`,
    { label: etykieta, phase: faza, schema: TESTY_SCHEMA, model: MODEL_BUDOWY, effort: 'low' },
  )
}

// Testy po grupie albo po poprawkach testera; gdy nie przechodzą, osobny agent naprawia (do MAX_NAPRAW_TESTOW razy).
async function testyZNaprawa(sciezkaPlanu, kontekst, faza, odstepstwa) {
  let testy = await uruchomTesty(`testy: ${kontekst}`, faza)
  let proby = 0
  while (testy && !testy.przechodza && proby < MAX_NAPRAW_TESTOW) {
    proby++
    log(`${kontekst}: testy nie przechodzą (${testy.podsumowanie}), naprawa ${proby}/${MAX_NAPRAW_TESTOW}`)
    const naprawa = await agent(
      `Po ${kontekst} w projekcie nie przechodzą testy (\`${POLECENIE_TESTOW}\`). Napraw kod tak, żeby przeszły, zgodnie z planem ${sciezkaPlanu} (przeczytaj go, żeby wiedzieć, jak ma działać zmiana).

Wynik testów:
${testy.podsumowanie}
${testy.bledy}

${WIEDZA}
Naprawiaj przyczynę w kodzie. Test zmieniasz tylko wtedy, gdy plan wprost zmienia zachowanie, które ten test sprawdzał; opisz to wtedy w "odstepstwa".
Na koniec uruchom \`${POLECENIE_TESTOW}\` i sprawdź, że testy przechodzą.
${zasadyWspolne()}`,
      { label: `naprawa testów ${proby}: ${kontekst}`, phase: faza, schema: NAPRAWA_SCHEMA, model: MODEL_BUDOWY },
    )
    if (naprawa?.odstepstwa?.trim()) odstepstwa.push(`Naprawa testów po ${kontekst}: ${naprawa.odstepstwa.trim()}`)
    testy = await uruchomTesty(`testy po naprawie ${proby}: ${kontekst}`, faza)
  }
  return { testy, proby }
}

async function zapiszWPlanie(sciezkaPlanu, polecenia, etykieta, faza) {
  return agent(
    `Jesteś jedyną osobą, która zmienia plik planu ${sciezkaPlanu}. Wprowadź w nim dokładnie te zmiany i nic poza nimi (żadnych innych poprawek treści, nazw sekcji ani formatowania):

${polecenia}

Odhaczenie kroku: w kroku o podanym numerze zamień pole „- [ ] **Zrobione**” (albo „- [ ] zrobione”) na „- [x]” z tym samym tekstem.
Odstępstwa: dopisz punkty na końcu sekcji „## Odstępstwa” (przed „## Wykonanie”). Jeśli w sekcji jest tylko notka (np. „_Wypełnia się podczas wykonania planu._” albo tekst w nawiasie), zastąp ją punktami. Każdy punkt w formie „- **Krok N:** treść”.
Niczego innego w projekcie nie zmieniaj. Nie rób commita.`,
    { label: etykieta, phase: faza, schema: ZAPIS_SCHEMA, model: MODEL_BUDOWY, effort: 'low' },
  )
}

// ---------------------------------------------------------------------------
// 1. Przygotowanie
// ---------------------------------------------------------------------------

phase('Przygotowanie')

const wskazanyPlan = typeof args === 'string' ? args : args?.plan

const plan = await agent(
  `Znajdź plan do zbudowania i oddaj jego zawartość w uporządkowanej formie. Niczego nie zmieniaj.

${wskazanyPlan
    ? `Plan wskazany przez użytkownika: ${wskazanyPlan}. Jeśli plik nie istnieje, oddaj znaleziony=false z powodem.`
    : `Przejrzyj pliki *.md w docs/plany/ i weź te, które mają „**Status:** do zrobienia”. Jeśli jest dokładnie jeden, to on. Jeśli nie ma żadnego albo jest kilka, oddaj znaleziony=false i w "powod" wypisz sytuację (przy kilku: ścieżki i tytuły wszystkich).`}

Z planu odczytaj: tytuł, status, gałąź (pole „Gałąź”), nieodhaczone punkty „- [ ]” z sekcji „## Do przygotowania przez operatora” (dosłownie), oraz sekcję „## Kroki” podzieloną na grupy („### Grupa N. …”) i kroki („#### Krok N. …”).
Jeśli plan nie ma nagłówków grup, a ma kroki „### Krok N.”, potraktuj każdy krok jako osobną grupę o numerze i tytule kroku.
Krok testera to krok, którego treść każe sprawdzić całość agentem tester.

Przeczytaj CLAUDE.md w korzeniu projektu i odczytaj z niego polecenie uruchamiające wszystkie testy oraz polecenia, których nie wolno uruchamiać (kosztują, wysyłają coś na zewnątrz, zmieniają prawdziwe dane). Gdy CLAUDE.md nie podaje polecenia testów, poszukaj go w README, package.json, pyproject.toml albo Makefile. Sprawdź, czy w korzeniu jest DESIGN.md albo design.md i czy istnieje plik .claude/agents/tester.md.

Jeśli istnieje folder docs/wiedza/, odczytaj wszystkie notatki w nim (bez README.md): ścieżkę, tytuł (pierwszy nagłówek) i listę „dotyczy” z nagłówka między liniami ---. Jeśli folderu nie ma, oddaj pustą listę.`,
  { label: 'wybór i odczyt planu', schema: PLAN_SCHEMA, model: MODEL_BUDOWY, effort: 'low' },
)

if (!plan || !plan.znaleziony) {
  return `Nie zaczynam budowy: ${plan?.powod || 'nie udało się odczytać planu.'}`
}

const sciezkaPlanu = plan.sciezka
POLECENIE_TESTOW = (plan.polecenie_testow || '').trim()
NIE_URUCHAMIAJ = (plan.nie_uruchamiaj || '').trim()
const PLIK_WYGLADU = (plan.plik_wygladu || '').trim()
if ((plan.notatki_wiedzy || []).length) WIEDZA = 'Zanim zmienisz plik, przeczytaj spis docs/wiedza/README.md i notatki, które dotyczą zmienianych plików.'
const TESTER = plan.tester_projektu ? 'tester' : 'akademia-plugin-cc:tester'
if (!POLECENIE_TESTOW) log('Projekt nie ma polecenia testów w CLAUDE.md: buduję bez testów automatycznych, sprawdza tylko tester.')

if ((plan.nieodhaczone_operatora || []).length) {
  return [
    `Nie zaczynam budowy planu „${plan.nazwa}” (${sciezkaPlanu}).`,
    '',
    'W sekcji „Do przygotowania przez operatora” są jeszcze nieodhaczone punkty:',
    ...plan.nieodhaczone_operatora.map((p) => `- ${p.replace(/^-\s*\[ \]\s*/, '')}`),
    '',
    'Gdy je przygotujesz, odhacz je w planie ([x]) i uruchom workflow jeszcze raz (/akademia-plugin-cc:zbuduj-wf).',
  ].join('\n')
}

if (!plan.galaz) {
  return `Nie zaczynam budowy planu „${plan.nazwa}” (${sciezkaPlanu}): plan nie ma pola „Gałąź”. Dopisz je na górze planu (np. \`zmiana/kilka-slow\`) albo przygotuj plan na nowo skillem /akademia-plugin-cc:zaplanuj.`
}

const galaz = await agent(
  `Przełącz projekt na gałąź Git \`${plan.galaz}\`, na której powstanie zmiana.

1. Zapisz, na jakiej gałęzi jesteś teraz (\`git branch --show-current\`).
2. Jeśli gałąź \`${plan.galaz}\` już istnieje lokalnie, przełącz się na nią: \`git switch ${plan.galaz}\`. Jeśli nie istnieje, utwórz ją od bieżącego miejsca: \`git switch -c ${plan.galaz}\`.
3. Niezapisane zmiany w plikach (np. sam plan) mają przejść razem z tobą; nie rób stash, commita ani reset.
4. Sprawdź \`git branch --show-current\`.

Nie rób niczego więcej: żadnego commita, merge ani push. Jeśli przełączenie się nie uda, oddaj ok=false z dosłownym komunikatem.`,
  { label: `gałąź ${plan.galaz}`, schema: GALAZ_SCHEMA, model: MODEL_BUDOWY, effort: 'low' },
)

if (!galaz || !galaz.ok || galaz.galaz_teraz !== plan.galaz) {
  return `Nie zaczynam budowy: nie udało się przejść na gałąź \`${plan.galaz}\`. ${galaz?.komunikat || ''}`.trim()
}
log(`Buduję na gałęzi ${plan.galaz} (${galaz.utworzona ? 'nowa' : 'już istniała'}).`)

// ---------------------------------------------------------------------------
// 2. Budowa grupami
// ---------------------------------------------------------------------------

phase('Budowa')

const wynikiKrokow = [] // { numer, tytul, co_zrobione, zrobione, uwagi }
const wszystkieOdstepstwa = [] // teksty do raportu
let zatrzymanie = null // powód przerwania budowy
let ostatnieTesty = null
const krokTestera = plan.grupy.flatMap((g) => g.kroki).find((k) => k.krok_testera)

for (const grupa of plan.grupy) {
  const doZrobienia = grupa.kroki.filter((k) => !k.zrobione && !k.krok_testera)
  if (!doZrobienia.length) continue

  const faza = `Budowa`
  log(`Grupa ${grupa.numer}. ${grupa.tytul}: ${doZrobienia.length} krok(i) naraz.`)

  // Kontrola planu: dwa kroki grupy z tym samym plikiem nadpisywałyby sobie pracę.
  const wspolne = []
  doZrobienia.forEach((a, i) => doZrobienia.slice(i + 1).forEach((b) => {
    const pa = a.pliki.map(bezUkosnika)
    b.pliki.map(bezUkosnika).filter((f) => pa.includes(f)).forEach((f) => wspolne.push(`${f} (kroki ${a.numer} i ${b.numer})`))
  }))
  const naraz = wspolne.length === 0
  if (!naraz) {
    const tekst = `Grupa ${grupa.numer}: kroki zmieniają te same pliki (${wspolne.join(', ')}), więc workflow zrobił je po kolei zamiast naraz.`
    log(tekst)
    wszystkieOdstepstwa.push({ krok: `Grupa ${grupa.numer}`, tekst })
  }

  const odstepstwaGrupy = [] // { krok, tekst }
  if (!naraz) odstepstwaGrupy.push({ krok: `Grupa ${grupa.numer}`, tekst: wszystkieOdstepstwa[wszystkieOdstepstwa.length - 1].tekst })

  const zrobKrok = async (krok) => {
    const notatki = notatkiDlaPlikow(plan.notatki_wiedzy || [], krok.pliki)
    const przed = await odciski(krok.pliki, `odciski przed: krok ${krok.numer}`, faza)
    const opisNotatek = notatki.length
      ? `Przed pracą przeczytaj te notatki z wiedzy projektu (dotyczą plików tego kroku) i trzymaj się ich:\n${notatki.map((n) => `- ${n.sciezka} – ${n.tytul}`).join('\n')}`
      : ''

    let wynik = await agent(
      `Budujesz jeden krok planu ${sciezkaPlanu} („${plan.nazwa}”). Przeczytaj plan dla kontekstu (cel, poza zakresem), ale rób wyłącznie ten krok:

${krok.tresc}

Pliki, które ten krok zmienia: ${krok.pliki.join(', ')}.
Zmieniaj tylko te pliki. W tym samym czasie inni agenci robią inne kroki tej grupy na innych plikach, więc każdy inny plik może się zmieniać pod tobą: nie ruszaj go, nawet żeby coś poprawić. Jeśli bez zmiany innego pliku krok jest niewykonalny, nie zmieniaj go, tylko opisz to w "odstepstwa".

${opisNotatek}

${PLIK_WYGLADU ? `Jeśli krok zmienia wygląd, przeczytaj najpierw ${PLIK_WYGLADU}.` : ''}
Jeśli krok dodaje albo zmienia działanie, a na liście plików jest plik z testami, dopisz albo zaktualizuj test sprawdzający „Po czym poznamy, że działa”.
Nie dokładaj niczego, czego w kroku nie ma: żadnych ulepszeń przy okazji ani porządków w kodzie.
${POLECENIE_TESTOW ? `Możesz uruchomić testy (\`${POLECENIE_TESTOW}\`), ale ich wynik może zależeć od niedokończonej pracy innych kroków; pełne testy workflow uruchomi po całej grupie.` : ''}
${zasadyWspolne()}`,
      { label: `krok ${krok.numer}: ${krok.tytul}`, phase: faza, schema: KROK_SCHEMA, model: MODEL_BUDOWY },
    )

    // Sprawdzenie, czy pliki kroku naprawdę się zmieniły; jeśli nie, krok wraca do agenta.
    let niezmienione = []
    for (let powrot = 0; powrot <= MAX_POWROTOW_KROKU; powrot++) {
      const po = await odciski(krok.pliki, `odciski po: krok ${krok.numer}${powrot ? ` (powrót ${powrot})` : ''}`, faza)
      niezmienione = krok.pliki.map(bezUkosnika).filter((f) => !po[f] || po[f] === przed[f])
      if (!niezmienione.length || powrot === MAX_POWROTOW_KROKU) break
      log(`Krok ${krok.numer}: bez zmian w ${niezmienione.join(', ')} – wraca do agenta (${powrot + 1}/${MAX_POWROTOW_KROKU}).`)
      const poprawka = await agent(
        `Robiłeś krok planu ${sciezkaPlanu}:

${krok.tresc}

Według planu ten krok zmienia pliki: ${krok.pliki.join(', ')}. Te pliki są nadal bez zmian: ${niezmienione.join(', ')}.
Twoja poprzednia odpowiedź: ${wynik ? wynik.co_zrobione : '(brak odpowiedzi)'}

Dokończ krok tak, żeby wprowadzić w tych plikach zmiany, których wymaga krok. Jeśli któregoś pliku naprawdę nie trzeba zmieniać, nie zmieniaj go na siłę, tylko napisz w "odstepstwa", który to plik i dlaczego.
Zmieniaj tylko pliki tego kroku: ${krok.pliki.join(', ')}.
${opisNotatek}
${zasadyWspolne()}`,
        { label: `krok ${krok.numer}: powrót ${powrot + 1}`, phase: faza, schema: KROK_SCHEMA, model: MODEL_BUDOWY },
      )
      if (poprawka) {
        wynik = {
          co_zrobione: [wynik?.co_zrobione, poprawka.co_zrobione].filter(Boolean).join(' '),
          zmienione_pliki: [...new Set([...(wynik?.zmienione_pliki || []), ...poprawka.zmienione_pliki])],
          odstepstwa: [wynik?.odstepstwa, poprawka.odstepstwa].filter((s) => s && s.trim()).join(' '),
        }
      }
    }

    const odst = []
    if (wynik?.odstepstwa?.trim()) odst.push(wynik.odstepstwa.trim())
    if (niezmienione.length) odst.push(`Pliki z planu bez zmian po ${MAX_POWROTOW_KROKU} powrotach do agenta: ${niezmienione.join(', ')}.`)
    const poza = (wynik?.zmienione_pliki || []).map(bezUkosnika).filter((f) => !krok.pliki.map(bezUkosnika).includes(f))
    if (poza.length) odst.push(`Agent zgłosił zmiany w plikach spoza kroku: ${poza.join(', ')}.`)

    return {
      numer: krok.numer,
      tytul: krok.tytul,
      co_zrobione: wynik?.co_zrobione || '',
      // Krok bez odpowiedzi agenta albo bez żadnej zmiany w swoich plikach nie jest zrobiony.
      zrobione: !!wynik && niezmienione.length < krok.pliki.length,
      odstepstwa: odst,
    }
  }

  let wynikiGrupy
  if (naraz) {
    wynikiGrupy = await parallel(doZrobienia.map((k) => () => zrobKrok(k)))
  } else {
    wynikiGrupy = []
    for (const k of doZrobienia) wynikiGrupy.push(await zrobKrok(k).catch(() => null))
  }
  wynikiGrupy = wynikiGrupy.map((w, i) => w || { numer: doZrobienia[i].numer, tytul: doZrobienia[i].tytul, co_zrobione: '', zrobione: false, odstepstwa: ['Agent kroku nie oddał wyniku.'] })

  for (const w of wynikiGrupy) {
    for (const t of w.odstepstwa) odstepstwaGrupy.push({ krok: `Krok ${w.numer}`, tekst: t })
  }

  // Testy po całej grupie, z naprawą.
  const odstNaprawy = []
  const { testy, proby } = await testyZNaprawa(sciezkaPlanu, `grupie ${grupa.numer}`, faza, odstNaprawy)
  ostatnieTesty = testy
  for (const t of odstNaprawy) odstepstwaGrupy.push({ krok: `Grupa ${grupa.numer}`, tekst: t })
  const zielone = !!testy?.przechodza
  if (!zielone) {
    odstepstwaGrupy.push({
      krok: `Grupa ${grupa.numer}`,
      tekst: `Po ${proby} próbach naprawy testy nadal nie przechodzą (${testy?.podsumowanie || 'brak wyniku'}). Budowa zatrzymana przed kolejną grupą; kroki tej grupy zostają nieodhaczone.`,
    })
  }

  // Zapis do planu robi tylko workflow, raz na grupę.
  const doOdhaczenia = zielone ? wynikiGrupy.filter((w) => w.zrobione).map((w) => w.numer) : []
  const polecenia = [
    doOdhaczenia.length ? `Odhacz kroki: ${doOdhaczenia.join(', ')}.` : 'Nie odhaczaj żadnego kroku.',
    odstepstwaGrupy.length
      ? `Dopisz do sekcji „Odstępstwa” te punkty:\n${odstepstwaGrupy.map((o) => `- **${o.krok}:** ${o.tekst}`).join('\n')}`
      : 'Nie dopisuj odstępstw.',
  ].join('\n\n')
  if (doOdhaczenia.length || odstepstwaGrupy.length) {
    const zapis = await zapiszWPlanie(sciezkaPlanu, polecenia, `zapis w planie: grupa ${grupa.numer}`, faza)
    if (!zapis?.ok) log(`Nie udało się zapisać grupy ${grupa.numer} w planie: ${zapis?.komunikat || 'brak odpowiedzi'}`)
  }

  for (const w of wynikiGrupy) wynikiKrokow.push({ ...w, zrobione: w.zrobione && zielone })
  for (const o of odstepstwaGrupy) if (!wszystkieOdstepstwa.some((x) => x.tekst === o.tekst)) wszystkieOdstepstwa.push(o)

  if (!zielone) {
    zatrzymanie = `testy nie przechodzą po grupie ${grupa.numer} („${grupa.tytul}”)`
    break
  }
  const niezrobione = wynikiGrupy.filter((w) => !w.zrobione)
  if (niezrobione.length) {
    zatrzymanie = `w grupie ${grupa.numer} nie udało się zrobić kroków: ${niezrobione.map((w) => w.numer).join(', ')}`
    break
  }
}

// ---------------------------------------------------------------------------
// 3. Tester
// ---------------------------------------------------------------------------

const rundyTestera = [] // { runda, wynik }
let testerCzysty = false

if (!zatrzymanie) {
  phase('Tester')
  const sprawdz = (runda) => agent(
    `Sprawdź narzędzie według planu ${sciezkaPlanu}: przejdź wszystkie scenariusze z sekcji „Scenariusze dla testera”, z przypadkami brzegowymi i na dwóch szerokościach ekranu, tak jak opisuje twój plik agenta. To runda ${runda}.
W polu "raport" oddaj cały raport w swoim zwykłym układzie, a w pozostałych polach jego podsumowanie.`,
    { label: `tester: runda ${runda}`, phase: 'Tester', schema: TESTER_SCHEMA, agentType: TESTER },
  )

  let raport = await sprawdz(1)
  rundyTestera.push({ runda: 1, wynik: raport })
  let poprawki = 0
  while (raport && raport.udalo_sie_sprawdzic && !raport.czysty && poprawki < MAX_RUND_TESTERA) {
    poprawki++
    log(`Tester: ${raport.blad} błąd(y), ${raport.nie_da_sie} niesprawdzone – runda poprawek ${poprawki}/${MAX_RUND_TESTERA}.`)
    const odstPoprawek = []
    const poprawka = await agent(
      `Tester sprawdził zmianę z planu ${sciezkaPlanu} i znalazł błędy. Popraw je w kodzie zgodnie z planem (przeczytaj go: cel, kroki, poza zakresem).

Raport testera:
${raport.raport}

${WIEDZA}
${PLIK_WYGLADU ? `Jeśli zmieniasz wygląd, przeczytaj ${PLIK_WYGLADU}. ` : ''}${POLECENIE_TESTOW ? `Gdy da się, dopisz test, który łapie ten błąd.` : ''}
Poprawiaj tylko zgłoszone błędy.${POLECENIE_TESTOW ? ` Na koniec uruchom \`${POLECENIE_TESTOW}\`.` : ''}
${zasadyWspolne()}`,
      { label: `poprawki po testerze ${poprawki}`, phase: 'Tester', schema: NAPRAWA_SCHEMA, model: MODEL_BUDOWY },
    )
    if (poprawka?.odstepstwa?.trim()) odstPoprawek.push(`Poprawki po testerze, runda ${poprawki}: ${poprawka.odstepstwa.trim()}`)
    const { testy } = await testyZNaprawa(sciezkaPlanu, `poprawkach po testerze (runda ${poprawki})`, 'Tester', odstPoprawek)
    ostatnieTesty = testy
    if (odstPoprawek.length) {
      const nowe = odstPoprawek.map((t) => ({ krok: 'Tester', tekst: t }))
      wszystkieOdstepstwa.push(...nowe)
      await zapiszWPlanie(sciezkaPlanu, `Nie odhaczaj żadnego kroku.\n\nDopisz do sekcji „Odstępstwa” te punkty:\n${nowe.map((o) => `- **${o.krok}:** ${o.tekst}`).join('\n')}`, `zapis w planie: poprawki ${poprawki}`, 'Tester')
    }
    if (!testy?.przechodza) {
      zatrzymanie = `testy nie przechodzą po poprawkach z rundy ${poprawki} testera`
      break
    }
    raport = await sprawdz(poprawki + 1)
    rundyTestera.push({ runda: poprawki + 1, wynik: raport })
  }
  testerCzysty = !!(raport && raport.udalo_sie_sprawdzic && raport.czysty)
}

// ---------------------------------------------------------------------------
// 4. Zakończenie: status w planie
// ---------------------------------------------------------------------------

const wszystkieKroki = plan.grupy.flatMap((g) => g.kroki).filter((k) => !k.krok_testera)
const zrobioneTeraz = new Set(wynikiKrokow.filter((w) => w.zrobione).map((w) => w.numer))
const wszystkoZrobione = wszystkieKroki.every((k) => k.zrobione || zrobioneTeraz.has(k.numer))
const zbudowane = !zatrzymanie && wszystkoZrobione && testerCzysty && !!ostatnieTesty?.przechodza

if (zbudowane) {
  await zapiszWPlanie(
    sciezkaPlanu,
    `${krokTestera ? `Odhacz krok ${krokTestera.numer}.` : 'Nie odhaczaj żadnego kroku.'}\n\nZmień na górze planu „**Status:** do zrobienia” na „**Status:** zbudowane”.\n\nNie dopisuj odstępstw.`,
    'status: zbudowane',
    'Tester',
  )
}

// ---------------------------------------------------------------------------
// 5. Raport prostym językiem
// ---------------------------------------------------------------------------

const ostatniTester = rundyTestera.length ? rundyTestera[rundyTestera.length - 1].wynik : null
const r = []
r.push(`# Budowa: ${plan.nazwa}`)
r.push('')
r.push(zbudowane
  ? `**Gotowe.** Wszystkie kroki zrobione, testy przechodzą, tester nie znalazł błędów. Plan ma status „zbudowane”.`
  : `**Nie skończone.** ${zatrzymanie ? `Budowa zatrzymała się, bo ${zatrzymanie}.` : !testerCzysty ? 'Tester nie oddał czystego raportu.' : 'Nie wszystkie kroki są zrobione.'} Status planu zostaje „do zrobienia”.`)
r.push('')
r.push(`- Plan: ${sciezkaPlanu}`)
r.push(`- Gałąź: \`${plan.galaz}\` (${galaz.utworzona ? 'utworzona teraz' : 'już istniała'}; wcześniej byłeś na \`${galaz.galaz_przed || '?'}\`). Nic nie jest zapisane w Gicie, nic nie jest scalone z main ani wysłane na GitHuba.`)
r.push('')
r.push('## Co zrobione')
if (!wynikiKrokow.length) r.push('- Żaden krok nie był do zrobienia w tym uruchomieniu (wszystkie były już odhaczone).')
for (const w of wynikiKrokow) r.push(`- **Krok ${w.numer}. ${w.tytul}** – ${w.zrobione ? 'zrobiony' : 'NIE zrobiony'}. ${w.co_zrobione}`)
const pominiete = wszystkieKroki.filter((k) => !k.zrobione && !wynikiKrokow.some((w) => w.numer === k.numer))
if (pominiete.length) r.push(`- Nie ruszone przez zatrzymanie: kroki ${pominiete.map((k) => k.numer).join(', ')}.`)
r.push('')
r.push('## Testy')
r.push(!POLECENIE_TESTOW
  ? '- Projekt nie ma testów automatycznych (CLAUDE.md nie podaje polecenia testów), więc całość sprawdzał tylko tester.'
  : ostatnieTesty
    ? `- ${ostatnieTesty.przechodza ? 'Przechodzą' : 'NIE przechodzą'}: ${ostatnieTesty.podsumowanie}`
    : '- Nie były uruchamiane.')
if (ostatnieTesty && !ostatnieTesty.przechodza && ostatnieTesty.bledy) r.push('', '```', ostatnieTesty.bledy, '```')
r.push('')
r.push('## Tester')
if (!rundyTestera.length) {
  r.push('- Nie był uruchamiany, bo budowa zatrzymała się wcześniej.')
} else {
  for (const { runda, wynik } of rundyTestera) {
    r.push(wynik
      ? `- Runda ${runda}: ${wynik.udalo_sie_sprawdzic ? `działa ${wynik.dziala}, błąd ${wynik.blad}, nie da się sprawdzić ${wynik.nie_da_sie}` : 'nie udało się sprawdzić narzędzia'}.`
      : `- Runda ${runda}: tester nie oddał raportu.`)
  }
  if (ostatniTester && !ostatniTester.udalo_sie_sprawdzic) r.push('- Tester nie mógł uruchomić sprawdzenia, więc to nie jest czysty raport. Szczegóły są w raporcie poniżej.')
  if (ostatniTester && ostatniTester.bledy.length) {
    r.push('', 'Co nadal nie działa:')
    for (const b of ostatniTester.bledy) r.push(`- **${b.scenariusz}:** ${b.co_nie_dziala}`)
  }
}
r.push('')
r.push('## Odstępstwa od planu')
if (!wszystkieOdstepstwa.length) r.push('- Brak. Wszystko zrobione dokładnie według planu.')
for (const o of wszystkieOdstepstwa) r.push(`- **${o.krok}:** ${o.tekst}`)
r.push('')
r.push(zbudowane
  ? 'Następny krok: obejrzyj zmianę sam, a potem zamknij ją skillem `/akademia-plugin-cc:domknij` (zapisze pracę, scali gałąź z main i wyśle na GitHuba).'
  : 'Następny krok: przeczytaj odstępstwa i błędy powyżej, zdecyduj, co poprawić w planie albo w kodzie, i uruchom workflow jeszcze raz (zrobione kroki zostaną pominięte).')
if (ostatniTester?.raport) r.push('', '---', '', '## Pełny raport testera (ostatnia runda)', '', ostatniTester.raport)

return r.join('\n')
