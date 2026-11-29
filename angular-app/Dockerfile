
# Build Angular application
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

ARG BASE_HREF=/
RUN npm run build -- --configuration production --base-href="${BASE_HREF}"

# Serve application
FROM nginx:alpine

COPY --from=build /app/dist/angular-app/browser /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
