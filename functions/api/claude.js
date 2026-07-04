// Cloudflare Pages Function
// Lives at: /functions/api/claude.js
// Handles POST requests to /api/claude
//
// This keeps your Anthropic API key on the server side (as a Cloudflare
// environment variable / secret) instead of exposing it in the browser.

export async function onRequestPost(context) {
  try {
    const { request, env } = context;

    if (!env.ANTHROPIC_API_KEY) {
      return new Response(
        JSON.stringify({ error: "Server is missing ANTHROPIC_API_KEY. Set it in Cloudflare Pages > Settings > Environment variables." }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const body = await request.json();
    const { system, messages } = body;

    if (!messages) {
      return new Response(
        JSON.stringify({ error: "Missing 'messages' in request body." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const anthropicResponse = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        system: system,
        messages: messages
      })
    });

    const data = await anthropicResponse.json();

    return new Response(JSON.stringify(data), {
      status: anthropicResponse.status,
      headers: { "Content-Type": "application/json" }
    });

  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Proxy error: " + err.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}

// Handle CORS preflight, just in case
export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}
