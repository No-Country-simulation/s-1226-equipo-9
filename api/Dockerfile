FROM node:22-alpine AS base

WORKDIR /app

FROM base AS development

COPY package*.json ./

RUN npm ci

COPY . .

ENV NODE_ENV=development

EXPOSE 3000

CMD ["npm", "run", "dev"]

FROM base AS builder

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

FROM base AS production

ENV NODE_ENV=production

COPY package*.json ./

RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist

EXPOSE 3000

CMD ["npm", "start"]
