# syntax=docker/dockerfile:1

FROM node:24-alpine AS base
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM base AS dev
COPY . .
EXPOSE 4040
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

FROM base AS test
COPY . .
RUN npm run lint && npx tsc -b && npm test
CMD ["npm", "test"]

FROM base AS build
ARG VITE_API_URL=/api
ENV VITE_API_URL=${VITE_API_URL}
COPY . .
RUN npm run build

FROM alpine:3.21 AS prod
WORKDIR /srv
COPY --from=build /app/dist /opt/frontend-dist
COPY --from=build /app/dist /srv
CMD ["sh", "-c", "rm -rf /srv/* /srv/.[!.]* /srv/..?* 2>/dev/null || true; cp -a /opt/frontend-dist/. /srv/"]
