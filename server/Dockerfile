FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
USER node
EXPOSE 5000
HEALTHCHECK --interval=15s \
    --timeout=15s \
    --start-period=20s \
    --retries=3 \
    CMD wget -qO- http://127.0.0.1:5000/health || exit 1

CMD ["node", "src/server.js"]