FROM scratch AS bundle
COPY deploy/frontend-20261206/artifact/ /usr/share/nginx/html/
COPY deploy/frontend-20261206/runtime/ /
# Existing production runtime on the Dokploy host. Preserve its entrypoint and config.
FROM homa-frontend-20261206-nwgbjo:latest
COPY --from=bundle / /
LABEL ir.myhoma.studio="sepideh-20261214"
RUN test -s /usr/share/nginx/html/marketing/how-it-works.html && node --check /render-bot.mjs && node --check /blog-render.mjs
HEALTHCHECK --interval=15s --timeout=10s --start-period=15s CMD node -e "Promise.all(['http://127.0.0.1/health','http://127.0.0.1:8081/'].map(url=>fetch(url,{signal:AbortSignal.timeout(7000)}))).then(responses=>process.exit(responses.every(response=>response.ok)?0:1)).catch(()=>process.exit(1))"
