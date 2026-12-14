export async function onRequestGet({ request, env }) {
  try {
    const u = new URL(request.url);
    const taskId = u.searchParams.get("task_id") || u.searchParams.get("video_id");
    if (!taskId) return json({ error: "task_id مطلوب." }, 400);

    const upstream = await fetch(
      `https://api.everypixel.com/v1/status?task_id=${encodeURIComponent(taskId)}`,
      { headers: { "Cache-Control": "no-store" } }
    );
    const raw = await upstream.text();
    let data = {};
    try { data = raw ? JSON.parse(raw) : {}; } catch { data = { message: raw.slice(0, 1000) }; }
    if (!upstream.ok) {
      return json({ error: data.message || data.error || `Everypixel Status أعاد الحالة ${upstream.status}`, details: data }, upstream.status);
    }

    const state = String(data.status || "").toUpperCase();
    const result = data.result;
    let url = "";
    if (typeof result === "string") url = result;
    else if (result && typeof result === "object") {
      url = result.url || result.video_url || result.video || result.output_url || "";
      if (!url && Array.isArray(result)) {
        const first = result[0];
        if (typeof first === "string") url = first;
        else if (first && typeof first === "object") url = first.url || first.video_url || "";
      }
    }

    if (state === "SUCCESS") {
      return json({ status: "completed", progress: 100, url, result: data.result, task_id: taskId });
    }
    if (["FAILURE", "REVOKED"].includes(state)) {
      return json({ status: "failed", error: data.message || data.error || state, task_id: taskId });
    }
    return json({
      status: "processing",
      progress: state === "STARTED" ? 50 : 5,
      queue: data.queue ?? null,
      task_id: taskId
    });
  } catch (err) {
    console.error("[AI MOTION STUDIO] Status failed", err);
    return json({ error: err.message || "خطأ أثناء التحقق من حالة الفيديو." }, 500);
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}
