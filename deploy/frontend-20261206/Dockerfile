FROM homa-landing-20261204-hyuod7:latest
COPY deploy/frontend-20261206/artifact/ /usr/share/nginx/html/
COPY deploy/frontend-20261206/runtime/ /
RUN test -s /usr/share/nginx/html/marketing/how-it-works.html && node --check /render-bot.mjs && node --check /blog-render.mjs
