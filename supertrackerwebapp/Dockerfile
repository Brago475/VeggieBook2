# Built from the repo root so the shared web/src code is available:
#   docker build -f supertrackerwebapp/Dockerfile .
# Dockerfile.dockerignore limits what the build can see.

FROM node:22-alpine AS build
WORKDIR /repo/supertrackerwebapp

# package files first so npm ci is cached and only reruns when deps change.
COPY supertrackerwebapp/package*.json ./
RUN npm ci

COPY web/src /repo/web/src
COPY web/public /repo/web/public
COPY supertrackerwebapp/ ./
RUN npm run build

FROM nginx:alpine
COPY --from=build /repo/supertrackerwebapp/dist /usr/share/nginx/html