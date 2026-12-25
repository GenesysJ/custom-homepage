FROM --platform=$BUILDPLATFORM alpine:3.23@sha256:469c9ea410b9215eaee7976ba6c0639039b444be8e5d638f7abbada189971eb2 AS landscape-optimizer
RUN apk add --no-cache libwebp-tools
COPY assets/landscapes/ /source/
RUN set -eux; \
    mkdir -p /optimized; \
    count=0; \
    for source in /source/*; do \
      [ -f "$source" ] || continue; \
      case "$source" in *.jpg|*.jpeg|*.png) ;; *) continue ;; esac; \
      filename="${source##*/}"; \
      name="${filename%.*}"; \
      cwebp -quiet -q 80 -m 6 -resize 1920 0 "$source" -o "/optimized/${name}.webp"; \
      count=$((count + 1)); \
    done; \
    [ "$count" -eq 24 ]; \
    total_kb="$(du -sk /optimized | cut -f1)"; \
    [ "$total_kb" -le 15360 ]

# Nginx serves the prebuilt static site; Node and all build tools stay out of runtime.
FROM alpine:3.23@sha256:469c9ea410b9215eaee7976ba6c0639039b444be8e5d638f7abbada189971eb2 AS runtime
RUN apk add --no-cache nginx \
    && addgroup -S -g 10001 orbit \
    && adduser -S -D -H -u 10001 -G orbit orbit
WORKDIR /usr/share/nginx/html
LABEL org.opencontainers.image.title="ORBIT Personal Cloud" org.opencontainers.image.description="Offline, low-resource static homepage for self-hosted applications" org.opencontainers.image.source="https://github.com/GenesysJ/custom-homepage"

COPY --chown=10001:10001 index.html app.js config.js seasonal.js styles.css ./
COPY --chown=10001:10001 assets/favicon.svg ./assets/favicon.svg
COPY --from=landscape-optimizer --chown=10001:10001 /optimized/ ./assets/landscapes/
COPY nginx.conf /etc/nginx/nginx.conf
COPY nginx-security-headers.conf /etc/nginx/security-headers.conf
RUN nginx -t
# Nginx binds to an unprivileged port and runs as an unprivileged user from PID 1.
USER 10001:10001
EXPOSE 10000
HEALTHCHECK --interval=10m --timeout=2s --start-period=10s --retries=2 CMD wget -q -O /dev/null http://127.0.0.1:10000/api/health || exit 1
CMD ["nginx","-e","stderr","-g","daemon off;"]
