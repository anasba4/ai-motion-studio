export async function onRequestGet({ request, env }) {
  try {
    if (!env.AGNES_API_KEY) return json({ error: "لم يتم إعداد Secret باسم AGNES_API_KEY في Cloudflare." }, 500);
    const u = new URL(request.url);
    const video_id = u.searchParams.get("video_id");
    const model = u.searchParams.get("model") || "agnes-video-2.5-flash";
    if (!video_id) return json({ error: "video_id مطلوب." }, 400);
    if (!["agnes-video-2.5-flash", "agnes-video-2.5"].includes(model)) return json({ error: "اسم النموذج غير صالح." }, 400);

    const upstream = await fetch(
      `https://apihub.agnes-ai.com/agnesapi?video_id=${encodeURIComponent(video_id)}&model_name=${encodeURIComponent(model)}`,
      { headers: { "Authorization": `Bearer ${env.AGNES_API_KEY}` } }
    );
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return json({ error: data.error?.message || data.message || `Agnes API أعاد الحالة ${upstream.status}`, details: data }, upstream.status);
    }
    return json(data);
  } catch (err) {
    return json({ error: err.message || "خطأ داخلي." }, 500);
  }
}
function json(data, status=200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}
