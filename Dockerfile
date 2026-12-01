FROM node:22-alpine
WORKDIR /app
COPY package.json server.js ./
COPY src ./src
COPY public ./public
RUN mkdir -p /app/data && chown node:node /app/data
ENV CW_DATA_DIR=/app/data
USER node
EXPOSE 8080
CMD ["node", "src/server.js"]
