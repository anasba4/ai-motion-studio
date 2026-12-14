import { onRequestPost as generate } from "./functions/api/generate.js";
import { onRequestGet as status } from "./functions/api/status.js";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/api/generate") {
      if (request.method !== "POST") {
        return new Response(JSON.stringify({ error: "استخدم POST لإرسال طلب التوليد." }), {
          status: 405,
          headers: { "Content-Type": "application/json; charset=utf-8", "Allow": "POST" }
        });
      }
      return generate({ request, env, ctx, params: {} });
    }

    if (url.pathname === "/api/status") {
      if (request.method !== "GET") {
        return new Response(JSON.stringify({ error: "استخدم GET للتحقق من حالة الفيديو." }), {
          status: 405,
          headers: { "Content-Type": "application/json; charset=utf-8", "Allow": "GET" }
        });
      }
      return status({ request, env, ctx, params: {} });
    }

    return env.ASSETS.fetch(request);
  }
};
