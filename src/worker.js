// Redirect www and plain-http requests to the canonical origin, then serve static assets.
const CANONICAL_HOST = "btcpaper.org";

function needsRedirect(request) {
    const url = new URL(request.url);
    if (url.hostname !== CANONICAL_HOST && !url.hostname.endsWith("." + CANONICAL_HOST)) return false;
    if (url.hostname !== CANONICAL_HOST) return true;
    // Cloudflare reports the visitor's scheme in cf-visitor; absent in local dev.
    const visitor = request.headers.get("cf-visitor");
    return visitor !== null && visitor.includes('"http"');
}

export default {
    async fetch(request, env) {
        if (needsRedirect(request)) {
            const url = new URL(request.url);
            return Response.redirect(`https://${CANONICAL_HOST}${url.pathname}${url.search}`, 301);
        }
        return env.ASSETS.fetch(request);
    },
};
