export async function onRequestPost({ request, env }) {
  let stage = "start";
  try {
    if (!env.AGNES_API_KEY) {
      console.error("[AI MOTION STUDIO] Missing runtime secret AGNES_API_KEY");
      return json({ error: "لم يتم إعداد Secret باسم AGNES_API_KEY في إعدادات تشغيل Worker." }, 500);
    }
    stage = "read_request";
    const body = await request.json();
    const prompt = String(body.prompt || "").trim();
    if (!prompt || prompt.length > 3000) return json({ error: "الوصف مطلوب ويجب ألا يتجاوز 3000 حرف." }, 400);

    const seconds = Number(body.seconds || 5);
    if (![5, 8, 10, 12].includes(seconds)) return json({ error: "المدة غير مدعومة." }, 400);

    const aspect = String(body.aspect_ratio || "9:16");
    if (!["9:16", "16:9", "1:1", "4:3", "3:4", "21:9"].includes(aspect)) {
      return json({ error: "نسبة أبعاد الفيديو غير مدعومة." }, 400);
    }

    const mode = body.mode === "img2video" ? "img2video" : "text";
    const payload = {
      model: "agnes-video-2.5-flash",
      prompt,
      mode,
      seconds: String(seconds),
      size: "720P",
      aspect_ratio: aspect,
      n: 1
    };

    if (mode === "img2video") {
      const frame = String(body.first_frame || "");
      if (!/^data:image\/(jpeg|png|webp);base64,/.test(frame)) {
        return json({ error: "الصورة غير صالحة. ارفع JPG أو PNG أو WebP." }, 400);
      }
      if (frame.length > 11_200_000) return json({ error: "الصورة كبيرة جداً؛ الحد التقريبي 8MB." }, 413);
      payload.first_frame = frame;
    }

    stage = "agnes_request";
    const upstream = await fetch("https://apihub.agnes-ai.com/v1/videos", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.AGNES_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    stage = "agnes_response";
    const responseText = await upstream.text();
    let data = {};
    try { data = responseText ? JSON.parse(responseText) : {}; }
    catch { data = { raw_response: responseText.slice(0, 1500) }; }
    if (!upstream.ok) {
      return json({ error: data.error?.message || data.message || `Agnes API أعاد الحالة ${upstream.status}`, details: data }, upstream.status);
    }
    return json(data, 200);
  } catch (err) {
    console.error("[AI MOTION STUDIO] Generate failed", {
      stage,
      name: err?.name || "Error",
      message: err?.message || String(err)
    });
    return json({ error: `فشل التوليد في مرحلة ${stage}: ${err.message || "خطأ داخلي"}` }, 500);
  }
}
function json(data, status=200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}
