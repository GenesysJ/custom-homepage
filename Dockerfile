FROM node:26-alpine
ENV NODE_ENV=production PORT=8080 NODE_OPTIONS=--max-old-space-size=64
WORKDIR /app

# Keep the runtime image limited to files the server actually needs.
COPY --chown=node:node server.js index.html app.js config.js styles.css ./
COPY --chown=node:node assets/ ./assets/

USER node
EXPOSE 8080
HEALTHCHECK --interval=60s --timeout=2s --start-period=5s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:8080/api/health || exit 1
CMD ["node","server.js"]
