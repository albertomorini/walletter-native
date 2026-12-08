# Stage 1: build the static web bundle from the Expo app
FROM node:20-alpine AS build

WORKDIR /build

# default backend address baked into the bundle (overridable at runtime in
# the app settings; this only changes the initial default)
ARG BACKEND_URL=http://localhost:12349

COPY app/package.json app/package-lock.json ./
RUN npm ci

# app source (node_modules/.expo excluded by the root .dockerignore)
COPY app/ ./

RUN sed -i "s|http://10.0.0.3:12349|${BACKEND_URL}|" src/config.ts \
    && grep -n "DEFAULT_SERVER_URL" src/config.ts

RUN CI=1 npx expo export --platform web

# Stage 2: serve the static bundle with nginx
FROM nginx:alpine

COPY docker/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /build/dist /usr/share/nginx/html

EXPOSE 80
