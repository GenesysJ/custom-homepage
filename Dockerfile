FROM --platform=$BUILDPLATFORM node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS landscape-optimizer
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

FROM node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS runtime
ENV NODE_ENV=production PORT=10000 HOST=0.0.0.0 NODE_OPTIONS=--max-old-space-size=32 ORBIT_WEBP_ASSETS=1
WORKDIR /app
LABEL org.opencontainers.image.title="ORBIT Personal Cloud" org.opencontainers.image.description="Bilingual dashboard for self-hosted applications" org.opencontainers.image.source="https://github.com/GenesysJ/custom-homepage"

# Keep the runtime image limited to the Node server, frontend and optimized assets.
COPY --chown=node:node server.js index.html app.js config.js seasonal.js styles.css ./
COPY --chown=node:node assets/favicon.svg ./assets/favicon.svg
COPY --from=landscape-optimizer --chown=node:node /optimized/ ./assets/landscapes/

USER node
EXPOSE 10000
HEALTHCHECK --interval=5m --timeout=2s --start-period=10s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:10000/api/health || exit 1
CMD ["node","server.js"]
