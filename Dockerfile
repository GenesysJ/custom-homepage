FROM --platform=$BUILDPLATFORM node:26-alpine3.23@sha256:871eb674ad6e692c91330a8959f1ce2f80ba3f445cdc54e306869d2ea265e42d AS landscape-optimizer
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

# Keep a target-architecture Node binary, but do not ship npm, headers or build tools.
FROM node:26-alpine3.23@sha256:871eb674ad6e692c91330a8959f1ce2f80ba3f445cdc54e306869d2ea265e42d AS node-runtime

FROM alpine:3.23@sha256:469c9ea410b9215eaee7976ba6c0639039b444be8e5d638f7abbada189971eb2 AS runtime
RUN apk add --no-cache libstdc++ \
    && addgroup -S -g 10001 orbit \
    && adduser -S -D -H -u 10001 -G orbit orbit
ENV NODE_ENV=production PORT=10000 HOST=0.0.0.0 NODE_OPTIONS=--max-old-space-size=24 ORBIT_WEBP_ASSETS=1
WORKDIR /app
LABEL org.opencontainers.image.title="ORBIT Personal Cloud" org.opencontainers.image.description="Offline, low-resource homepage for self-hosted applications" org.opencontainers.image.source="https://github.com/GenesysJ/custom-homepage"

COPY --from=node-runtime /usr/local/bin/node /usr/local/bin/node
COPY --chown=10001:10001 server.js index.html app.js config.js seasonal.js styles.css ./
COPY --chown=10001:10001 assets/favicon.svg ./assets/favicon.svg
COPY --from=landscape-optimizer --chown=10001:10001 /optimized/ ./assets/landscapes/

RUN node --version
USER 10001:10001
EXPOSE 10000
HEALTHCHECK --interval=10m --timeout=2s --start-period=20s --retries=2 CMD wget -q -O /dev/null http://127.0.0.1:10000/api/health || exit 1
CMD ["node","server.js"]
