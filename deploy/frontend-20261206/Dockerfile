FROM homa-landing-20261204-hyuod7:latest
COPY deploy/frontend-20261206/artifact/ /usr/share/nginx/html/
COPY deploy/frontend-20261206/runtime/ /
RUN test -s /usr/share/nginx/html/marketing/how-it-works.html && node --check /render-bot.mjs && node --check /blog-render.mjs
HEALTHCHECK --interval=15s --timeout=10s --start-period=15s CMD node -e "Promise.all(['http://127.0.0.1/health','http://127.0.0.1:8081/'].map(url=>fetch(url,{signal:AbortSignal.timeout(7000)}))).then(responses=>process.exit(responses.every(response=>response.ok)?0:1)).catch(()=>process.exit(1))"
