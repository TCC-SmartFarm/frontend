# ---- 1) Build do painel (Node) --------------------------------------------
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# ---- 2) Servidor (nginx) ----------------------------------------------------
FROM nginx:1.27-alpine
# Site estático gerado no passo 1
COPY --from=build /app/dist /usr/share/nginx/html
# Configuração do nginx. O "${API_UPSTREAM}" é preenchido na subida do contêiner.
COPY docker/nginx.conf.template /etc/nginx/templates/default.conf.template
# Gera o /config.js a partir das variáveis de ambiente, na subida do contêiner
COPY docker/gerar-config-js.sh /docker-entrypoint.d/40-gerar-config-js.sh
RUN chmod +x /docker-entrypoint.d/40-gerar-config-js.sh
ENV API_UPSTREAM=http://api-service:3000
EXPOSE 80
