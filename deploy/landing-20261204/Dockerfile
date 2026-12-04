FROM homa-zibal-frontend-20261129-cicpos:latest
COPY deploy/landing-20261204/artifact/ /usr/share/nginx/html/
COPY deploy/landing-20261204/runtime/ /
RUN test -s /usr/share/nginx/html/marketing/how-it-works.html && node --check /render-bot.mjs
