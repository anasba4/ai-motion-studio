export async function onRequestPost({ request, env }) {
  let stage = "start";
  try {
    if (!env.EVERYPIXEL_CLIENT_ID || !env.EVERYPIXEL_CLIENT_SECRET) {
      return json({ error: "أضف Runtime Secrets باسم EVERYPIXEL_CLIENT_ID وEVERYPIXEL_CLIENT_SECRET في Cloudflare بعد تفعيل التجربة المجانية." }, 500);
    }

    stage = "read_request";
    const body = await request.json();
    const prompt = String(body.prompt || "").trim();
    if (!prompt || prompt.length > 3000) return json({ error: "الوصف مطلوب ويجب ألا يتجاوز 3000 حرف." }, 400);

    const seconds = Number(body.seconds || 5);
    if (![5, 10].includes(seconds)) return json({ error: "مدة LTX المدعومة هنا 5 أو 10 ثوانٍ." }, 400);

    const aspect = String(body.aspect_ratio || "9:16");
    if (!["9:16", "16:9", "1:1"].includes(aspect)) {
      return json({ error: "نسبة أبعاد الفيديو غير مدعومة من محرك التجربة." }, 400);
    }

    const mode = body.mode === "img2video" ? "img2video" : "text";
    const payload = {
      model: "ltx23",
      prompt,
      duration: seconds,
      resolution: "720p",
      aspect_ratio: aspect,
      generate_audio: false
    };

    if (mode === "img2video") {
      const frame = String(body.first_frame || "");
      if (!/^data:image\/(jpeg|png|webp);base64,/.test(frame)) {
        return json({ error: "الصورة غير صالحة. ارفع JPG أو PNG أو WebP." }, 400);
      }
      if (frame.length > 10_500_000) return json({ error: "الصورة كبيرة جداً؛ الحد التقريبي 7.5MB." }, 413);
      payload.image_url = frame;
    }

    stage = "everypixel_request";
    const auth = btoa(env.EVERYPIXEL_CLIENT_ID + ":" + env.EVERYPIXEL_CLIENT_SECRET);
    const upstream = await fetch("https://api.everypixel.com/v1/video_generate", {
      method: "POST",
      headers: {
        "Authorization": `Basic ${auth}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    stage = "everypixel_response";
    const responseText = await upstream.text();
    let data = {};
    try { data = responseText ? JSON.parse(responseText) : {}; }
    catch { data = { raw_response: responseText.slice(0, 1500) }; }

    if (!upstream.ok) {
      const message = data.message || data.error || `Everypixel API أعاد الحالة ${upstream.status}`;
      return json({ error: message, details: data }, upstream.status);
    }
    if (!data.task_id) return json({ error: "لم يرجع محرك الفيديو رقم المهمة المتوقع.", details: data }, 502);
    return json({ task_id: data.task_id, status: data.status || "PENDING", model: "ltx23" });
  } catch (err) {
    console.error("[AI MOTION STUDIO] Generate failed", {
      stage,
      name: err?.name || "Error",
      message: err?.message || String(err)
    });
    return json({ error: `فشل التوليد في مرحلة ${stage}: ${err.message || "خطأ داخلي"}` }, 500);
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}
