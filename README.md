# AI MOTION STUDIO

واجهة عربية لتوليد الفيديو من النص والصورة عبر Everypixel Labs — نموذج LTX 2.3.

## الإعداد
أضف هذين المتغيرين كـ Runtime Secrets في Cloudflare Worker:
- `EVERYPIXEL_CLIENT_ID`
- `EVERYPIXEL_CLIENT_SECRET`

لا تضع بيانات الدخول في GitHub أو داخل `public/index.html`.

## التجربة المجانية
Everypixel Labs يعلن عن تجربة مجانية لمرة واحدة تصل إلى 10 ثوانٍ لنماذج منها LTX 2.3، دون الحاجة إلى بطاقة بنكية. يجب تفعيل تجربة Video Generation / LTX 2.3 من حسابك أولاً. بعد استهلاك الحصة، قد تُفرض رسوم على الطلبات اللاحقة؛ لا تضف رصيداً ولا تفعّل Auto-payment إذا كنت لا تريد الدفع.

## API
- Generate: `POST https://api.everypixel.com/v1/video_generate`
- Status: `GET https://api.everypixel.com/v1/status?task_id=...`

النموذج: `ltx23`، يدعم النص إلى فيديو والصورة إلى فيديو. مدة الواجهة 5 أو 10 ثوانٍ، ودقة الإخراج 720p.

## الملفات
- `public/index.html`: واجهة عربية متجاوبة.
- `functions/api/generate.js`: إنشاء مهمة الفيديو.
- `functions/api/status.js`: متابعة المهمة وإرجاع رابط MP4.
- `worker.js`: توجيه API من Cloudflare Worker.
