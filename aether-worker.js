// Aether: chat server for Pharma Rush (Cloudflare Worker).
// Needs a Workers AI binding named AI. Contains no passwords or keys.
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
    if (request.method !== "POST") return new Response("Aether is running.");
    if (request.headers.get("Origin") !== SITE) return reply({ error: "Not allowed" }, 403);
    try {
      const { messages } = await request.json();
      // Keep only the last 6 messages, each cut to 500 characters, to save the daily allowance.
      const history = (Array.isArray(messages) ? messages : []).slice(-6).map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: String(m.content || "").slice(0, 500),
      }));
      if (!history.length) return reply({ error: "Empty message" }, 400);
      const r = await env.AI.run(MODEL, {
        messages: [{ role: "system", content: RULES }, ...history],
        max_tokens: 600,
        chat_template_kwargs: { enable_thinking: false },
      });
      const answer = r.response || r.choices?.[0]?.message?.content;
      return answer ? reply({ answer }) : reply({ error: "No answer" }, 502);
    } catch (e) {
      return reply({ error: "Aether is unavailable right now. The daily limit may be used up." }, 503);
    }
  },
};
