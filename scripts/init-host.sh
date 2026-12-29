#!/bin/sh
# Run once as the publishing account, from its SFTP starting directory.
# Refuse to adopt or overwrite an existing site.
set -eu
umask 022
LC_ALL=C
export LC_ALL
if [ "$#" -ne 1 ] || [ "$(id -u)" = 0 ]; then
  echo "As the publishing account, run sh init-host.sh example.org" >&2
  exit 1
fi

domain=$1
case "$domain" in
  ""|*[!a-z0-9.-]*|.*|*.|-*|*-|*.-*|*-.*|*..*) echo "Invalid domain" >&2; exit 1 ;;
  *.*) ;;
  *) echo "Use a full domain name." >&2; exit 1 ;;
esac
test "${#domain}" -le 253
IFS=.
for label in $domain; do test "${#label}" -le 63; done
test ! -L sites
mkdir -p sites
mkdir "sites/$domain"
cd "sites/$domain"
mkdir -p releases/initial/site
printf '%s\n' '{"version":1,"id":"initial","previous":null,"files":{}}' > releases/initial/manifest.json
ln -s releases/initial current
echo "$domain is ready for its first upload."
