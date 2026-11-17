# Build the static site, then serve it with nginx. Works on any machine with Docker.
#   docker build -t clothing-store --build-arg NEXT_PUBLIC_SITE_URL=https://your-site.com .
#   docker run -p 8080:80 clothing-store
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG NEXT_PUBLIC_SITE_URL
ARG PRODUCTS_API_URL
ARG USD_TO_INR
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL PRODUCTS_API_URL=$PRODUCTS_API_URL USD_TO_INR=$USD_TO_INR
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY nginx-headers.conf /etc/nginx/security-headers.conf
COPY --from=build /app/out /usr/share/nginx/html
EXPOSE 80
