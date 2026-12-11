FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends chromium ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --chown=node:node server.mjs fixture.html ./
USER node
ENV NODE_ENV=production
CMD ["node","server.mjs"]
