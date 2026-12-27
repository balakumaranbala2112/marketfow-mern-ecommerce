# Stage 1: Install production dependencies and fetch AWS DocumentDB CA bundle
FROM node:24-alpine AS deps
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

RUN mkdir -p /app/certs && \
    wget -qO /app/certs/global-bundle.pem https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem

# Stage 2: Minimal non-root runtime image
FROM node:24-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV MONGO_TLS_CA_FILE=/app/certs/global-bundle.pem
ENV MONGO_RETRY_WRITES=false

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/certs ./certs
COPY package*.json ./
COPY server.js ./
COPY src ./src
COPY scripts ./scripts

RUN chown -R node:node /app
USER node

EXPOSE 5000

HEALTHCHECK --interval=15s \
    --timeout=5s \
    --start-period=20s \
    --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:5000/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server.js"]
