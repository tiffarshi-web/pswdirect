// Retired sitemap address. The only sitemap is generated at build time from the
// app's own page list (scripts/generate-sitemap.ts) and served from the site.
// Every old form of this address, including ?type=main and ?type=psws, goes there.
const CANONICAL_SITEMAP = "https://pswdirect.ca/sitemap.xml";

Deno.serve((req) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  };
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  return new Response(null, {
    status: 301,
    headers: { ...headers, Location: CANONICAL_SITEMAP, "Cache-Control": "public, max-age=3600" },
  });
});
