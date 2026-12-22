#!/usr/bin/env bash
# Odczyt ustawień własnego serwera (Linux). Niczego nie zmienia, niczego nie zapisuje.
# Nie wypisuje treści plików, wartości zmiennych ani kluczy: tylko nazwy, prawa, liczby i ustawienia.
# Użycie z komputera twórcy:
#   ssh -o BatchMode=yes -o ConnectTimeout=5 <host> 'bash -s' < odczyt-serwera.sh > <tmp>/serwer.txt
# Pełny obraz daje konto root. Z innego konta część pól ma wpis „brak uprawnień”.
export LC_ALL=C
jest() { command -v "$1" >/dev/null 2>&1; }
naglowek() { printf '\n== %s\n' "$1"; }

naglowek "kto czyta"
echo "konto=$(id -un) uid=$(id -u) data=$(date -u +%Y-%m-%dT%H:%MZ)"

naglowek "system i aktualizacje"
( . /etc/os-release 2>/dev/null && echo "system=$PRETTY_NAME" )
echo "jadro=$(uname -r)"
uptime -p 2>/dev/null
if [ -f /var/run/reboot-required ]; then echo "restart_po_aktualizacji=czeka"; else echo "restart_po_aktualizacji=nie_zgloszony"; fi
jest apt && echo "pakiety_do_aktualizacji=$(apt list --upgradable 2>/dev/null | grep -c upgradable)"
jest systemctl && echo "automatyczne_poprawki=$(systemctl is-enabled unattended-upgrades 2>/dev/null || echo brak)"

naglowek "ssh: ustawienia, które naprawdę obowiązują"
SSHD=$(command -v sshd || echo /usr/sbin/sshd)
if [ "$(id -u)" = 0 ]; then
  "$SSHD" -T 2>/dev/null | grep -Ei '^(port|passwordauthentication|kbdinteractiveauthentication|permitrootlogin|pubkeyauthentication|permitemptypasswords) '
else echo "brak uprawnień"; fi

naglowek "konta z powłoką (haslo: P ustawione, L zablokowane, NP puste)"
getent passwd | awk -F: '$7 !~ /(nologin|false|sync)$/ {print $1":"$6}' | while IFS=: read -r u h; do
  if [ -r "$h/.ssh/authorized_keys" ]; then n=$(grep -cvE '^[[:space:]]*(#|$)' "$h/.ssh/authorized_keys")
  elif [ "$(id -u)" = 0 ]; then n=0; else n="brak uprawnień"; fi
  p=$(passwd -S "$u" 2>/dev/null | awk '{print $2}')
  echo "$u | klucze_ssh=$n | grupy=$(id -nG "$u" | tr ' ' ',') | haslo=${p:-brak uprawnień}"
done

naglowek "nasłuch na wszystkich adresach (to nie to samo co dostęp z internetu)"
jest ss && ss -Htuln | awk '{print $1, $5}' | grep -E '(0\.0\.0\.0|\*|\[::\]):' | sort -u

naglowek "zapora na serwerze (zapora u dostawcy jest osobno)"
if [ "$(id -u)" = 0 ]; then jest ufw && ufw status 2>/dev/null | head -20; jest nft && echo "tabele nft: $(nft list tables 2>/dev/null | tr '\n' ';')"; else echo "brak uprawnień"; fi

if jest docker && docker ps >/dev/null 2>&1; then
  naglowek "kontenery: obraz i porty"
  docker ps --format '{{.Names}} | {{.Image}} | {{.Ports}}'
  naglowek "kontenery: limit pamięci w bajtach (0 = brak), tryb uprzywilejowany, użytkownik, gniazdo Dockera"
  docker ps -q | xargs -r docker inspect --format '{{.Name}} | pamiec={{.HostConfig.Memory}} | uprzywilejowany={{.HostConfig.Privileged}} | uzytkownik={{if .Config.User}}{{.Config.User}}{{else}}domyslny{{end}}{{range .Mounts}}{{if eq .Source "/var/run/docker.sock"}} | GNIAZDO_DOCKERA rw={{.RW}}{{end}}{{end}}'
  naglowek "kontenery zatrzymane"
  docker ps -a --filter status=exited --format '{{.Names}} | {{.Status}}' | head -20
else naglowek "kontenery"; echo "brak Dockera albo uprawnień"; fi

naglowek "tunele i publiczne adresy poza listą portów"
jest tailscale && { echo "tailscale funnel:"; tailscale funnel status 2>/dev/null | grep -v '^#' | head -10; }
{ jest docker && docker ps --format '{{.Names}}' 2>/dev/null; ps -eo comm 2>/dev/null; } | grep -iE 'cloudflared|ngrok|frpc' | sort -u

naglowek "pliki z sekretami, które przeczyta konto bez uprawnień"
# Jedno przejście po dysku, z pominięciem dużych katalogów i z limitem czasu.
LISTA=$(timeout 40 find /home /root /opt /srv /data /var/www /etc/systemd/system -xdev \
  \( -name node_modules -o -name overlay2 -o -name venv -o -name .venv -o -name .linuxbrew -o -name site-packages -o -name .cache \) -prune -o \
  -type f \( -name '.env*' -o -name '*.env' -o -name '*.pem' -o -name '*.key' -o -name 'id_*' -o -name 'credentials*' -o -path '*/.git/config' -o -path '/etc/systemd/system/*.service' \) \
  ! -name '*.pub' ! -name '*.example' -print 2>/dev/null)
[ $? = 124 ] && echo "UWAGA: przeszukiwanie przerwane po 40 s, lista niepełna"
if [ "$(id -u)" = 0 ] && jest setpriv; then
  # Prawa pliku nie wystarczą: katalog wyżej bywa zamknięty. Dlatego próba odczytu z konta nobody.
  printf '%s\n' "$LISTA" | setpriv --reuid=65534 --regid=65534 --clear-groups sh -c 'while IFS= read -r f; do [ -n "$f" ] && [ -r "$f" ] && printf "%s\n" "$f"; done; true' | while IFS= read -r f; do
    case "$f" in
      *.service) grep -qiE '^Environment=.*(token|secret|key|pass|webhook)' "$f" || continue ;;
      */.git/config) grep -qE 'https://[^/@]+@' "$f" || continue ;;
      *.pem|*.key) grep -q 'PRIVATE KEY' "$f" || continue ;;
    esac
    echo "$(stat -c '%a %U' "$f") $f"
  done | head -40
else echo "brak uprawnień"; fi
echo "kopie plików .env na dysku: $(printf '%s\n' "$LISTA" | grep -cE '/\.env[.-][^/]*(bak|old|copy|kopia|[0-9]{4}-?[0-9]{2})[^/]*$')"

naglowek "usługi i timery dodane na tym serwerze"
find /etc/systemd/system -maxdepth 1 -type f \( -name '*.service' -o -name '*.timer' \) -printf '%f\n' 2>/dev/null | sort | head -40
for u in $(getent passwd | awk -F: '$7 !~ /(nologin|false|sync)$/ {print $1}'); do
  c=$(crontab -l -u "$u" 2>/dev/null | grep -cvE '^[[:space:]]*(#|$)'); [ "${c:-0}" -gt 0 ] && echo "crontab $u: wpisów $c"
done
true
