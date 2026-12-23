FROM docker.io/library/node:22 AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG SERVER_URL=http://localhost:19223
ENV EXPO_PUBLIC_SERVER_URL=$SERVER_URL
RUN npx expo export --platform web

FROM docker.io/library/nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html