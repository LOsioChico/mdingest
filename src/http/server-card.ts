const CARD_HEADERS = {
  "Content-Type": "application/mcp-server-card+json",
  "Cache-Control": "public, max-age=3600",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET",
  "Access-Control-Allow-Headers": "Content-Type, If-None-Match",
  "Access-Control-Expose-Headers": "ETag",
};

function withCardHeaders(res: Response): Response {
  const headers = new Headers(res.headers);
  for (const [key, value] of Object.entries(CARD_HEADERS)) headers.set(key, value);
  return new Response(res.body, { status: res.status, headers });
}

export async function serveServerCard(request: Request, env: Env): Promise<Response> {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CARD_HEADERS });
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, {
      status: 405,
      headers: { ...CARD_HEADERS, Allow: "GET, HEAD, OPTIONS" },
    });
  }
  return withCardHeaders(await env.ASSETS.fetch(request));
}
