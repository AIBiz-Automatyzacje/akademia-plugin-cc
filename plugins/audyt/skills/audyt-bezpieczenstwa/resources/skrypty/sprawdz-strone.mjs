#!/usr/bin/env node
// Bierne sprawdzenie działającej strony na potrzeby skilla audyt-bezpieczenstwa.
// Bez zależności, Node 18+. Wysyła tylko żądania GET pod wskazany host (i jego pliki JavaScript
// z tej samej domeny) oraz zapytania DNS. Niczego nie wykonuje z pobranej treści: czyta ją jako tekst.
// Wartości kluczy maskuje (cztery pierwsze znaki i długość). Wynik: jeden JSON na standardowym wyjściu.
//
// Użycie:
//   node sprawdz-strone.mjs https://host/ [--subdomeny a.example.com,b.example.com] [--bez-dns]

import dns from 'node:dns/promises';

const WERSJA = '1.0.0';
const LIMIT_ZADAN = 40;
const LIMIT_CZASU_MS = 10_000;
const LIMIT_PLIKU = 3_000_000; // bajtów tekstu z jednego pliku
const LIMIT_PLIKOW_JS = 20;
const UA = `audyt-bezpieczenstwa/${WERSJA} (bierne sprawdzenie; skill Claude Code)`;

const args = process.argv.slice(2);
const cel = args.find((a) => !a.startsWith('--'));
const flaga = (nazwa) => { const i = args.indexOf(nazwa); return i === -1 ? null : (args[i + 1] ?? ''); };
if (!cel) { console.error('Podaj adres: node sprawdz-strone.mjs https://host/'); process.exit(2); }

let baza;
try { baza = new URL(/^https?:\/\//i.test(cel) ? cel : `https://${cel}`); }
catch { console.error('Niepoprawny adres.'); process.exit(2); }

const wynik = {
  narzedzie: 'sprawdz-strone.mjs', wersja: WERSJA, cel: baza.href, data: new Date().toISOString(),
  naglowki: null, paczka: { pliki: [], sekrety: [], publiczne_z_zalozenia: [], mapy_zrodel: [], skrypty_obce: [], przejete_cdn: [] },
  pliki_publiczne: [], poczta: null, subdomeny: [], ograniczenia: [], liczba_zadan: 0,
};

// ---------- sieć ----------

const SUFIKSY_DWUCZLONOWE = ['com.pl', 'org.pl', 'net.pl', 'edu.pl', 'gov.pl', 'info.pl', 'biz.pl', 'waw.pl', 'co.uk', 'org.uk', 'com.au', 'co.jp', 'com.br', 'co.nz', 'com.tr', 'com.mx', 'co.za', 'com.ua'];
function domenaGlowna(host) {
  const h = host.toLowerCase().replace(/\.$/, '');
  const cz = h.split('.');
  if (cz.length <= 2) return h;
  const dwa = cz.slice(-2).join('.');
  return SUFIKSY_DWUCZLONOWE.includes(dwa) ? cz.slice(-3).join('.') : dwa;
}
const DOMENA = domenaGlowna(baza.hostname);
const tenSamSerwis = (host) => { const h = host.toLowerCase(); return h === DOMENA || h.endsWith(`.${DOMENA}`); };

async function pobierz(url, { zakres = null, tylkoNaglowki = false, przekierowania = 3 } = {}) {
  let u = new URL(url);
  for (let skok = 0; skok <= przekierowania; skok++) {
    if (wynik.liczba_zadan >= LIMIT_ZADAN) { return { blad: 'limit żądań' }; }
    wynik.liczba_zadan++;
    const kontroler = new AbortController();
    const zegar = setTimeout(() => kontroler.abort(), LIMIT_CZASU_MS);
    try {
      const headers = { 'user-agent': UA, accept: '*/*' };
      if (zakres) headers.range = zakres;
      const r = await fetch(u, { method: 'GET', redirect: 'manual', headers, signal: kontroler.signal });
      if (r.status >= 300 && r.status < 400 && r.headers.get('location')) {
        const dalej = new URL(r.headers.get('location'), u);
        await r.body?.cancel().catch(() => {});
        if (przekierowania === 0) { return { status: r.status, url: u.href, lokalizacja: dalej.href, naglowki: r.headers }; }
        if (!tenSamSerwis(dalej.hostname)) { return { status: r.status, url: u.href, przekierowanie_poza_serwis: dalej.hostname, naglowki: r.headers }; }
        u = dalej; continue;
      }
      if (tylkoNaglowki) { await r.body?.cancel().catch(() => {}); return { status: r.status, url: u.href, naglowki: r.headers }; }
      const czytnik = r.body?.getReader();
      const kawalki = []; let rozmiar = 0; let uciete = false;
      while (czytnik) {
        const { done, value } = await czytnik.read();
        if (done) break;
        rozmiar += value.length; kawalki.push(value);
        if (rozmiar >= LIMIT_PLIKU) { uciete = true; await czytnik.cancel().catch(() => {}); break; }
      }
      const tekst = Buffer.concat(kawalki.map((k) => Buffer.from(k))).toString('utf8');
      return { status: r.status, url: u.href, naglowki: r.headers, tekst, rozmiar, uciete };
    } catch (e) {
      return { blad: e.name === 'AbortError' ? 'limit czasu' : String(e.cause?.code || e.message) };
    } finally { clearTimeout(zegar); }
  }
  return { blad: 'za dużo przekierowań' };
}

// ---------- sekrety ----------

const maska = (s) => `${s.slice(0, 4)}… (dł. ${s.length})`;
const ATRAPA = /(example|placeholder|your[_-]?|xxxx|0000000|changeme|dummy|sample|fake|<[^>]+>|\$\{|haslo|password123)/i;

// [rodzaj, waga, wyrażenie, uwaga]
const WZORCE = [
  ['Klucz prywatny (PEM)', 'krytyczna', /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/g, ''],
  ['Token GitHub', 'krytyczna', /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b/g, ''],
  ['Token GitLab', 'krytyczna', /\bglpat-[A-Za-z0-9_-]{20,}\b/g, ''],
  ['Klucz tajny produkcyjny (Stripe albo Clerk, sk_live/rk_live)', 'krytyczna', /\b[sr]k_live_[A-Za-z0-9]{20,}\b/g, ''],
  ['Klucz tajny testowy (sk_test/rk_test)', 'niska', /\b[sr]k_test_[A-Za-z0-9]{20,}\b/g, 'klucz testowy: nie daje dostępu do prawdziwych płatności, ale nie powinien być w paczce'],
  ['Sekret webhooka Stripe', 'krytyczna', /\bwhsec_[A-Za-z0-9]{24,}\b/g, ''],
  ['Klucz OpenAI', 'krytyczna', /\bsk-(?:proj|svcacct|admin)-[A-Za-z0-9_-]{30,}\b|\bsk-[A-Za-z0-9]{48}\b/g, ''],
  ['Klucz Anthropic', 'krytyczna', /\bsk-ant-[A-Za-z0-9_-]{30,}\b/g, ''],
  ['Klucz OpenRouter', 'krytyczna', /\bsk-or-(?:v1-)?[A-Za-z0-9]{40,}\b/g, ''],
  ['Klucz Groq', 'krytyczna', /\bgsk_[A-Za-z0-9]{40,}\b/g, ''],
  ['Klucz xAI', 'krytyczna', /\bxai-[A-Za-z0-9]{40,}\b/g, ''],
  ['Klucz Perplexity', 'krytyczna', /\bpplx-[A-Za-z0-9]{40,}\b/g, ''],
  ['Token Hugging Face', 'krytyczna', /\bhf_[A-Za-z0-9]{30,}\b/g, ''],
  ['Token Replicate', 'krytyczna', /\br8_[A-Za-z0-9]{30,}\b/g, ''],
  ['Klucz tajny Supabase (sb_secret)', 'krytyczna', /\bsb_secret_[A-Za-z0-9_-]{20,}\b/g, 'omija reguły dostępu w bazie'],
  ['Osobisty token Supabase (sbp)', 'krytyczna', /\bsbp_[a-f0-9]{40}\b/g, 'dostęp do całego konta u dostawcy'],
  ['Token Slack', 'krytyczna', /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g, ''],
  ['Adres webhooka Slack', 'średnia', /https:\/\/hooks\.slack\.com\/services\/[A-Za-z0-9/]{20,}/g, 'każdy, kto zna adres, wyśle wiadomość na kanał'],
  ['Adres webhooka Discord', 'średnia', /https:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[A-Za-z0-9_-]{30,}/g, 'każdy, kto zna adres, wyśle wiadomość na kanał'],
  ['Klucz SendGrid', 'krytyczna', /\bSG\.[A-Za-z0-9_-]{16,32}\.[A-Za-z0-9_-]{16,64}\b/g, ''],
  ['Klucz Resend', 'krytyczna', /\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{16,}\b/g, ''],
  ['Klucz Brevo', 'krytyczna', /\bxkeysib-[a-f0-9]{64}-[A-Za-z0-9]{16}\b/g, ''],
  ['Klucz Mailgun', 'wysoka', /\bkey-[0-9a-f]{32}\b/g, ''],
  ['Token bota Telegram', 'krytyczna', /\b\d{8,10}:AA[A-Za-z0-9_-]{33}\b/g, ''],
  ['Token npm', 'krytyczna', /\bnpm_[A-Za-z0-9]{36}\b/g, ''],
  ['Token Notion', 'krytyczna', /\b(?:secret_[A-Za-z0-9]{43}|ntn_[A-Za-z0-9]{40,})\b/g, ''],
  ['Token Airtable', 'krytyczna', /\bpat[A-Za-z0-9]{14}\.[a-f0-9]{64}\b/g, ''],
  ['Klucz Linear', 'krytyczna', /\blin_api_[A-Za-z0-9]{40}\b/g, ''],
  ['Token Sentry (nie DSN)', 'wysoka', /\bsntrys_[A-Za-z0-9+/=_-]{40,}\b/g, ''],
  ['Token DigitalOcean', 'krytyczna', /\bdop_v1_[a-f0-9]{64}\b/g, ''],
  ['Token Shopify', 'krytyczna', /\bshp(?:at|ss|ca|pa)_[a-fA-F0-9]{32}\b/g, ''],
  ['Klucz Pinecone', 'krytyczna', /\bpcsk_[A-Za-z0-9_]{40,}\b/g, ''],
  ['Klucz Tavily', 'wysoka', /\btvly-[A-Za-z0-9-]{20,}\b/g, ''],
  ['Token Apify', 'krytyczna', /\bapify_api_[A-Za-z0-9]{30,}\b/g, ''],
  ['Klucz tajny Mapbox', 'wysoka', /\bsk\.eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}\b/g, ''],
  ['Identyfikator klucza AWS', 'średnia', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g, 'sam identyfikator nie daje dostępu: sprawdź, czy obok nie ma klucza tajnego'],
  ['Nazwa zmiennej publicznej sugerująca sekret', 'średnia', /\b(?:NEXT_PUBLIC|VITE|EXPO_PUBLIC|REACT_APP|NUXT_PUBLIC|PUBLIC)_[A-Z0-9_]*(?:SECRET|PRIVATE|SERVICE_ROLE|PASSWORD)[A-Z0-9_]*\b/g, 'zmienna z publicznym prefiksem trafia do paczki: sprawdź w repo, co w niej jest'],
];
const ADRES_BAZY = /\b(postgres(?:ql)?|mysql|mongodb(?:\+srv)?|rediss?|amqps?):\/\/([^\s:@/'"`<>]+):([^\s@/'"`<>]{3,})@([^\s/'"`<>:]+)/g;
const KLUCZ_GOOGLE = /\bAIza[0-9A-Za-z_-]{35}\b/g;
const JWT = /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g;

function dopisz(lista, wpis) {
  if (!lista.some((w) => w.rodzaj === wpis.rodzaj && w.wartosc === wpis.wartosc && w.plik === wpis.plik)) lista.push(wpis);
}

function szukajSekretow(tekst, plik) {
  for (const [rodzaj, waga, wyr, uwaga] of WZORCE) {
    wyr.lastIndex = 0;
    for (const m of tekst.matchAll(wyr)) {
      if (ATRAPA.test(m[0])) continue;
      dopisz(wynik.paczka.sekrety, { rodzaj, waga, wartosc: maska(m[0]), plik, ...(uwaga ? { uwaga } : {}) });
    }
  }
  for (const m of tekst.matchAll(ADRES_BAZY)) {
    const [, protokol, , haslo, host] = m;
    if (ATRAPA.test(haslo) || /^(localhost|127\.|0\.0\.0\.0|host$|db$)/i.test(host)) continue;
    dopisz(wynik.paczka.sekrety, { rodzaj: `Adres bazy z hasłem (${protokol})`, waga: 'krytyczna', wartosc: `${protokol}://…@${host} (hasło dł. ${haslo.length})`, plik });
  }
  for (const m of tekst.matchAll(KLUCZ_GOOGLE)) {
    dopisz(wynik.paczka.publiczne_z_zalozenia, { rodzaj: 'Klucz Google (AIza)', wartosc: maska(m[0]), plik, uwaga: 'publiczny z założenia w konfiguracji Firebase; sprawdź u dostawcy, czy klucz ma ograniczenia i czy w projekcie nie są włączone płatne usługi' });
  }
  for (const m of tekst.matchAll(JWT)) {
    let dane = null;
    try { dane = JSON.parse(Buffer.from(m[0].split('.')[1], 'base64url').toString('utf8')); } catch { continue; }
    if (dane?.role === 'service_role') {
      dopisz(wynik.paczka.sekrety, { rodzaj: 'Token Supabase z rolą service_role', waga: 'krytyczna', wartosc: maska(m[0]), plik, uwaga: 'klucz administracyjny: omija wszystkie reguły dostępu w bazie' });
    } else if (dane?.role === 'anon') {
      dopisz(wynik.paczka.publiczne_z_zalozenia, { rodzaj: 'Token Supabase z rolą anon', wartosc: maska(m[0]), plik, uwaga: 'publiczny z założenia: jedyną ochroną danych są reguły w bazie' });
    } else {
      const wygasa = typeof dane?.exp === 'number' ? new Date(dane.exp * 1000).toISOString().slice(0, 10) : 'brak terminu';
      dopisz(wynik.paczka.sekrety, { rodzaj: 'Token JWT wpisany w kod', waga: 'do oceny', wartosc: maska(m[0]), plik, uwaga: `pola: ${Object.keys(dane || {}).slice(0, 8).join(', ')}; wygasa: ${wygasa}. Sprawdź w repo, czyj to token i co daje` });
    }
  }
}

// ---------- nagłówki ----------

function ocenNaglowki(h, url) {
  const wez = (n) => h.get(n);
  const wymagane = ['strict-transport-security', 'content-security-policy', 'x-content-type-options', 'referrer-policy'];
  const obecne = {}; const brak = [];
  for (const n of [...wymagane, 'x-frame-options', 'permissions-policy', 'content-security-policy-report-only', 'access-control-allow-origin']) {
    const v = wez(n); if (v) obecne[n] = v.length > 300 ? `${v.slice(0, 300)}…` : v;
  }
  for (const n of wymagane) if (!wez(n)) brak.push(n);
  const csp = wez('content-security-policy') || '';
  if (!wez('x-frame-options') && !/frame-ancestors/i.test(csp)) brak.push('x-frame-options albo frame-ancestors w CSP');
  const uwagiCsp = [];
  if (!csp && wez('content-security-policy-report-only')) uwagiCsp.push('polityka działa tylko w trybie raportowania i niczego nie blokuje');
  if (csp) {
    const skrypty = (csp.match(/(?:^|;)\s*script-src([^;]*)/i) || csp.match(/(?:^|;)\s*default-src([^;]*)/i) || [])[1] || '';
    if (!skrypty) uwagiCsp.push('brak script-src i default-src: polityka nie ogranicza skryptów');
    if (/'unsafe-inline'/i.test(skrypty) && !/'nonce-|'sha(256|384|512)-|'strict-dynamic'/i.test(skrypty)) uwagiCsp.push("script-src z 'unsafe-inline' bez nonce: wstrzyknięty skrypt się wykona");
    if (/'unsafe-eval'/i.test(skrypty)) uwagiCsp.push("script-src z 'unsafe-eval'");
    if (/(^|\s)(\*|https?:)(\s|$)/i.test(skrypty)) uwagiCsp.push('script-src dopuszcza dowolne źródło');
  }
  const ciasteczka = (h.getSetCookie?.() || []).map((c) => {
    const [para, ...atr] = c.split(';').map((x) => x.trim());
    const a = atr.map((x) => x.toLowerCase());
    return { nazwa: para.split('=')[0], secure: a.includes('secure'), httpOnly: a.includes('httponly'), sameSite: (a.find((x) => x.startsWith('samesite=')) || '').split('=')[1] || null };
  });
  const wersje = ['server', 'x-powered-by', 'x-aspnet-version', 'x-generator'].map((n) => [n, wez(n)]).filter(([, v]) => v && /\d/.test(v)).map(([n, v]) => `${n}: ${v}`);
  return { adres: url, obecne, brak, csp_uwagi: uwagiCsp, ciasteczka, wersje_oprogramowania: wersje };
}

// ---------- strona i paczka ----------

const PRZEJETE_CDN = ['polyfill.io', 'bootcss.com', 'bootcdn.net', 'staticfile.org', 'staticfile.net'];

async function strona() {
  const glowna = await pobierz(baza.href);
  if (glowna.blad || !glowna.tekst) { wynik.ograniczenia.push(`Nie udało się pobrać strony głównej: ${glowna.blad || `kod ${glowna.status}`}`); return; }
  wynik.naglowki = ocenNaglowki(glowna.naglowki, glowna.url);
  wynik.naglowki.kod = glowna.status;

  if (baza.protocol === 'https:') {
    // przekierowania: 0 zwraca pierwszy skok bez podążania: sprawdzamy, czy prowadzi na https
    const http = await pobierz(`http://${baza.hostname}/`, { tylkoNaglowki: true, przekierowania: 0 });
    wynik.naglowki.http_na_https = http.blad ? `nie sprawdzono (${http.blad})`
      : http.lokalizacja ? http.lokalizacja.startsWith('https://') : false;
  }

  const html = glowna.tekst;
  szukajSekretow(html, glowna.url);
  const skrypty = [...html.matchAll(/<script\b([^>]*)>/gi)].map((m) => m[1]);
  const doPobrania = [];
  for (const atrybuty of skrypty) {
    const src = (atrybuty.match(/\bsrc\s*=\s*["']?([^"'\s>]+)/i) || [])[1];
    if (!src) continue;
    let u; try { u = new URL(src, glowna.url); } catch { continue; }
    if (!/^https?:$/.test(u.protocol)) continue;
    if (tenSamSerwis(u.hostname)) { if (!doPobrania.includes(u.href)) doPobrania.push(u.href); continue; }
    const przejete = PRZEJETE_CDN.find((d) => u.hostname === d || u.hostname.endsWith(`.${d}`));
    if (przejete) dopisz(wynik.paczka.przejete_cdn, { rodzaj: 'cdn', wartosc: u.hostname, plik: glowna.url });
    if (!wynik.paczka.skrypty_obce.some((s) => s.host === u.hostname)) wynik.paczka.skrypty_obce.push({ host: u.hostname, integrity: /\bintegrity\s*=/i.test(atrybuty) });
  }
  for (const m of html.matchAll(/<link\b[^>]*\brel\s*=\s*["']?modulepreload["']?[^>]*>/gi)) {
    const href = (m[0].match(/\bhref\s*=\s*["']?([^"'\s>]+)/i) || [])[1];
    try { const u = new URL(href, glowna.url); if (tenSamSerwis(u.hostname) && !doPobrania.includes(u.href)) doPobrania.push(u.href); } catch { /* pomiń */ }
  }
  if (doPobrania.length > LIMIT_PLIKOW_JS) wynik.ograniczenia.push(`Strona odsyła do ${doPobrania.length} plików JavaScript, sprawdzono pierwsze ${LIMIT_PLIKOW_JS}.`);

  for (const url of doPobrania.slice(0, LIMIT_PLIKOW_JS)) {
    const js = await pobierz(url);
    if (js.blad || js.status !== 200 || !js.tekst) { wynik.paczka.pliki.push({ url, blad: js.blad || `kod ${js.status}` }); continue; }
    wynik.paczka.pliki.push({ url: js.url, rozmiar: js.rozmiar, uciete: js.uciete });
    if (js.uciete) wynik.ograniczenia.push(`Plik ${js.url} jest większy niż ${LIMIT_PLIKU} bajtów: sprawdzono tylko początek.`);
    szukajSekretow(js.tekst, js.url);
    const mapa = (js.tekst.slice(-600).match(/sourceMappingURL=([^\s'"*]+)/) || [])[1];
    if (mapa && !mapa.startsWith('data:')) {
      let mu; try { mu = new URL(mapa, js.url); } catch { continue; }
      if (!tenSamSerwis(mu.hostname)) continue;
      const r = await pobierz(mu.href, { zakres: 'bytes=0-63', tylkoNaglowki: true });
      wynik.paczka.mapy_zrodel.push({ url: mu.href, status: r.blad || r.status, dostepna: r.status === 200 || r.status === 206 });
    }
  }
}

// ---------- pliki, które nie powinny być publiczne ----------

async function plikiPubliczne() {
  for (const sciezka of ['/.env', '/.git/HEAD', '/.git/config', '/.DS_Store', '/docker-compose.yml', '/backup.sql']) {
    const r = await pobierz(new URL(sciezka, baza).href, { zakres: 'bytes=0-255' });
    if (r.blad) { wynik.pliki_publiczne.push({ sciezka, wynik: `nie sprawdzono (${r.blad})` }); continue; }
    const typ = r.naglowki?.get('content-type') || '';
    const poczatek = (r.tekst || '').slice(0, 256);
    const toHtml = /<!doctype|<html|<head|<body/i.test(poczatek) || /text\/html/i.test(typ);
    const dostepny = (r.status === 200 || r.status === 206) && !toHtml && poczatek.length > 0;
    // Treści nie zapisujemy: tylko kod, typ i to, czy wygląda na właściwy plik.
    const wyglada = sciezka === '/.git/HEAD' ? /^ref: |^[0-9a-f]{40}/.test(poczatek)
      : sciezka === '/.git/config' ? /\[core\]/.test(poczatek)
      : sciezka === '/.env' ? /^[A-Za-z_][A-Za-z0-9_]*\s*=/m.test(poczatek) : null;
    wynik.pliki_publiczne.push({ sciezka, kod: r.status, typ: typ.split(';')[0], dostepny, ...(dostepny && wyglada !== null ? { wyglada_na_wlasciwy_plik: wyglada } : {}) });
  }
}

// ---------- DNS ----------

const DOSTAWCY = ['vercel.app', 'vercel-dns.com', 'netlify.app', 'github.io', 'herokuapp.com', 'herokudns.com', 'azurewebsites.net', 'cloudapp.net', 'pages.dev', 'workers.dev', 'fly.dev', 'onrender.com', 'railway.app', 'web.app', 'firebaseapp.com', 'amazonaws.com', 'cloudfront.net', 'surge.sh', 'ghost.io', 'webflow.io', 'myshopify.com', 'readme.io', 'zendesk.com'];
const zLimitem = (p) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(Object.assign(new Error('limit czasu'), { code: 'ETIMEOUT' })), 6000))]);
const txt = async (nazwa) => { try { return (await zLimitem(dns.resolveTxt(nazwa))).map((cz) => cz.join('')); } catch (e) { return e.code === 'ENOTFOUND' || e.code === 'ENODATA' ? [] : null; } };

async function poczta() {
  const spf = await txt(DOMENA);
  const dmarc = await txt(`_dmarc.${DOMENA}`);
  let mx = null; try { mx = (await zLimitem(dns.resolveMx(DOMENA))).length > 0; } catch (e) { mx = e.code === 'ENODATA' || e.code === 'ENOTFOUND' ? false : null; }
  let caa = null; try { caa = (await zLimitem(dns.resolveCaa(DOMENA))).length > 0; } catch (e) { caa = e.code === 'ENODATA' || e.code === 'ENOTFOUND' ? false : null; }
  const wpisSpf = spf?.find((t) => /^v=spf1/i.test(t)) || null;
  const wpisDmarc = dmarc?.find((t) => /^v=DMARC1/i.test(t)) || null;
  const polityka = wpisDmarc ? (wpisDmarc.match(/\bp\s*=\s*(\w+)/i) || [])[1]?.toLowerCase() || null : null;
  wynik.poczta = {
    domena: DOMENA, przyjmuje_poczte: mx,
    spf: spf === null ? 'nie sprawdzono' : wpisSpf ? { jest: true, konczy_sie: (wpisSpf.match(/[~\-?+]all\b/i) || [null])[0] } : { jest: false },
    dmarc: dmarc === null ? 'nie sprawdzono' : wpisDmarc ? { jest: true, polityka } : { jest: false },
    caa: caa === null ? 'nie sprawdzono' : caa,
  };
}

async function subdomeny() {
  const podane = (flaga('--subdomeny') || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  const lista = [...new Set([baza.hostname.toLowerCase(), `www.${DOMENA}`, ...podane])].filter((h) => tenSamSerwis(h));
  for (const nazwa of lista) {
    let cname = null;
    try { cname = (await zLimitem(dns.resolveCname(nazwa)))[0] || null; } catch { cname = null; }
    if (!cname) continue;
    const dostawca = DOSTAWCY.find((d) => cname === d || cname.endsWith(`.${d}`)) || null;
    let celIstnieje = null;
    try { await zLimitem(dns.lookup(cname)); celIstnieje = true; } catch (e) { celIstnieje = e.code === 'ENOTFOUND' ? false : null; }
    wynik.subdomeny.push({ nazwa, cname, dostawca, cel_istnieje: celIstnieje, ...(dostawca && celIstnieje === false ? { sygnal: 'wpis wskazuje na adres u dostawcy, który nie istnieje: do potwierdzenia u dostawcy (ryzyko przejęcia subdomeny)' } : {}) });
  }
}

// ---------- start ----------

try {
  await strona();
  await plikiPubliczne();
  if (!args.includes('--bez-dns')) { await poczta(); await subdomeny(); } else { wynik.ograniczenia.push('Sprawdzenia DNS pominięte (--bez-dns).'); }
} catch (e) {
  wynik.ograniczenia.push(`Błąd skryptu: ${e.message}`);
}
if (wynik.liczba_zadan >= LIMIT_ZADAN) wynik.ograniczenia.push(`Osiągnięto limit ${LIMIT_ZADAN} żądań: część sprawdzeń mogła się nie wykonać.`);
wynik.ograniczenia.push('Sprawdzono tylko stronę główną i skrypty, do których odsyła. Paczki ładowane dopiero po zalogowaniu albo na podstronach nie były czytane.');
process.stdout.write(`${JSON.stringify(wynik, null, 2)}\n`);
