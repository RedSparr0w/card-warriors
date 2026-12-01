FROM node:22-alpine
WORKDIR /app
COPY server.js engine.js effects.js ai.js progression.js retail-progress.js battle-metrics.js journey.js challenges.js tutorials.js tutorials-legacy.js campaign-decks.js legacy-starter.json accounts.js match-store.js ./
COPY public ./public
RUN mkdir -p /app/data && chown node:node /app/data
ENV CW_DATA_DIR=/app/data
USER node
EXPOSE 8080
CMD ["node","server.js"]
