// Aether: chat server for Pharma Rush (Cloudflare Worker).
// Needs a Workers AI binding named AI. Contains no passwords or keys.
// Optional backup: add a Secret named OPENROUTER_KEY in the Worker settings (never write the key in this file).
const SITE = "https://sinbad-777.github.io";
const MODEL = "@cf/google/gemma-4-26b-a4b-it";
const RULES = "You are Aether, a study helper inside a pharmacy quiz game. Answer in the user's language (English, Arabic or Turkish), briefly and clearly. You are for study only: do not give personal medical advice or patient-specific doses, and remind the user to check the BNF or another current reference for drug facts. If you are not sure, say so.";

export default {
  async fetch(request, env) {
    const headers = {
      "Access-Control-Allow-Origin": SITE,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    const reply = (body, status = 200) => Response.json(body, { status, headers });
    if (request.method === "OPTIONS") return new Response(null, { headers });
    if (request.method !== "POST") return new Response(`Aether is running. v3 | Cloudflare AI: ${env.AI ? "connected" : "not connected"} | Backup key: ${env.OPENROUTER_KEY ? "found" : "missing"}`);
    if (request.headers.get("Origin") !== SITE) return reply({ error: "Not allowed" }, 403);
    let history;
    try {
      const { messages } = await request.json();
      // Keep only the last 6 messages, each cut to 500 characters, to save the daily allowance.
      history = (Array.isArray(messages) ? messages : []).slice(-6).map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: String(m.content || "").slice(0, 500),
      }));
    } catch (e) {
      return reply({ error: "Bad request" }, 400);
    }
    if (!history.length) return reply({ error: "Empty message" }, 400);
    const chat = [{ role: "system", content: RULES }, ...history];

    // First choice: Cloudflare Workers AI.
    try {
      const r = await env.AI.run(MODEL, { messages: chat, max_tokens: 600, chat_template_kwargs: { enable_thinking: false } });
      const answer = r.response || r.choices?.[0]?.message?.content;
      if (answer) return reply({ answer });
    } catch (e) {}

    // Backup: OpenRouter free models, used only when Cloudflare gives no answer.
    let why = "no backup key";
    if (env.OPENROUTER_KEY) {
      try {
        const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: { Authorization: "Bearer " + env.OPENROUTER_KEY, "Content-Type": "application/json" },
          body: JSON.stringify({ model: "openrouter/free", messages: chat, max_tokens: 1500 }),
        });
        const data = await res.json();
        const answer = data.choices?.[0]?.message?.content;
        if (answer) return reply({ answer });
        why = `backup error ${res.status}: ${String(data.error?.message || "empty answer").slice(0, 160)}`;
      } catch (e) {
        why = "backup unreachable";
      }
    }
    return reply({ error: "Aether is unavailable right now. The daily limit may be used up.", detail: why }, 503);
  },
};
