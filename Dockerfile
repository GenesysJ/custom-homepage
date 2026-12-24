FROM node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33
ENV NODE_ENV=production PORT=10000 HOST=0.0.0.0 NODE_OPTIONS=--max-old-space-size=32
WORKDIR /app
LABEL org.opencontainers.image.title="ORBIT Personal Cloud" \
      org.opencontainers.image.description="Premium bilingual dashboard for self-hosted applications" \
      org.opencontainers.image.source="https://github.com/GenesysJ/custom-homepage"

# Keep the runtime image limited to files the server actually needs.
COPY --chown=node:node server.js index.html app.js config.js seasonal.js styles.css ./
COPY --chown=node:node assets/ ./assets/

USER node
EXPOSE 10000
HEALTHCHECK --interval=5m --timeout=2s --start-period=10s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:10000/api/health || exit 1
CMD ["node","server.js"]
