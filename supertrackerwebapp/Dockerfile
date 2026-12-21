# Built from the repo root so the shared web/src code is available:
#   docker build -f supertrackerwebapp/Dockerfile .
# Dockerfile.dockerignore limits what the build can see.

FROM node:22-alpine AS build

# The shared code in web/src imports packages listed in web/package.json
# (icon sets), so both package lists are installed, the same layout as a
# local checkout. Package files first so npm ci is cached.
WORKDIR /repo/web
COPY web/package*.json ./
RUN npm ci

WORKDIR /repo/supertrackerwebapp
COPY supertrackerwebapp/package*.json ./
RUN npm ci

COPY web/src /repo/web/src
COPY web/public /repo/web/public
COPY supertrackerwebapp/ ./
RUN npm run build

FROM nginx:alpine
COPY --from=build /repo/supertrackerwebapp/dist /usr/share/nginx/html