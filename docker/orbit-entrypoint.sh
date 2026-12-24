#!/bin/sh
set -eu

# Keep the connected Docker bridge route so published localhost traffic works,
# but remove every default route. With no default IPv4 or IPv6 route, ORBIT
# cannot initiate connections to the LAN, Tailscale, or the public Internet.
while ip -4 route del default 2>/dev/null; do :; done
while ip -6 route del default 2>/dev/null; do :; done

if ip -4 route show default | grep -q . || ip -6 route show default | grep -q .; then
  echo "ORBIT could not remove all default routes; refusing to start." >&2
  exit 1
fi

# Drop all startup capabilities and run the static server as an unprivileged user.
exec su-exec 10001:10001 "$@"
