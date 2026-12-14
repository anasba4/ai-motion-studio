# AI Motion Studio — Everypixel LTX 2.3

مشروع واجهة عربية لتحويل النص أو الصورة إلى فيديو عبر Everypixel Labs.

## ما الذي يتضمنه؟
- `public/index.html`: واجهة عربية متجاوبة للهاتف.
- `functions/api/generate.js`: إرسال طلب توليد إلى Everypixel Video Generate API.
- `functions/api/status.js`: متابعة حالة المهمة وإرجاع رابط الفيديو.
- `worker.js`: توجيه المسارات إلى وظائف API.

## إعداد مفاتيح الخدمة
بعد إنشاء حساب Everypixel وتفعيل التجربة المجانية لنموذج LTX 2.3، أنشئ/استخدم بيانات API Keys ثم أضف في Cloudflare Worker ضمن Runtime Secrets:
- Name: `EVERYPIXEL_CLIENT_ID`
- Name: `EVERYPIXEL_CLIENT_SECRET`

ضع قيمة Client ID في الأول وClient Secret في الثاني. لا ترسل هذه القيم في المحادثة ولا تضعها في GitHub أو HTML.

## حدود التجربة
تعلن Everypixel عن 10 ثوانٍ مجانية لمرة واحدة لتجربة نماذج LTX 2.3 وMiniMax H3 وH3 Turbo، دون بطاقة بنكية. يجب تفعيل تجربة نموذج LTX 2.3 من لوحة الحساب. الحصة لا تتجدد، وبعد نفادها قد تصبح الطلبات مدفوعة. إذا كنت تريد عدم الدفع إطلاقاً، لا تضف رصيداً ولا تفعّل الدفع التلقائي؛ عند نفاد الرصيد/الحصة قد ترفض الخدمة الطلب.

## إعدادات التوليد
- النموذج: `ltx23`
- Text-to-Video وImage-to-Video.
- مدة 5 أو 10 ثوانٍ.
- دقة 720p.
- نسبة الأبعاد: 9:16 أو 16:9 أو 1:1.

## مرجع الخدمة
- وثائق API: https://labs.everypixel.com/docs
- صفحة تجربة الفيديو: https://labs.everypixel.com/video-generate
