# AI Motion Studio — Cloudflare Pages

مشروع جاهز لواجهة عربية لتوليد الفيديو من النص والصورة عبر Agnes Video 2.5 Flash.

## ما الذي يتضمنه؟
- `public/index.html`: واجهة عربية متجاوبة.
- `functions/api/generate.js`: يرسل طلب توليد الفيديو إلى Agnes.
- `functions/api/status.js`: يستعلم عن حالة المهمة ويعيد رابط الفيديو.
- مفتاح API لا يظهر في HTML؛ يُحفظ في Cloudflare كـ Secret.

## النشر المقترح من الهاتف

1. أنشئ مستودعاً جديداً في GitHub باسم `ai-motion-studio`.
2. فك ضغط ملف ZIP على جهازك إن أمكن، ثم ارفع **محتويات المجلد** إلى المستودع مع الحفاظ على المجلدين `public` و`functions`.
   - لا ترفع ملف ZIP نفسه فقط؛ يجب أن تظهر `public/` و`functions/` في جذر المستودع.
3. في Cloudflare Dashboard افتح Workers & Pages ثم Create application ثم Pages ثم Connect to Git.
4. اربط مستودع GitHub الذي أنشأته.
5. إعدادات البناء:
   - Framework preset: None
   - Build command: اتركه فارغاً
   - Build output directory: `public`
   - Root directory: `/`
6. انشر المشروع.
7. افتح مشروع Pages ثم Settings > Variables and Secrets (أو Environment variables).
8. أضف متغيراً من نوع Secret:
   - Name: `AGNES_API_KEY`
   - Value: الصق مفتاح Agnes الجديد
   احفظه في Production، وأضفه إلى Preview فقط إن احتجت المعاينة.
9. أعد النشر (Redeploy) إذا طلب Cloudflare ذلك.
10. افتح رابط Pages وجرب وصفاً قصيراً أولاً.

## ملاحظات مهمة
- لا تضع مفتاح Agnes في `public/index.html` أو في GitHub.
- المفتاح الذي سبق مشاركته في محادثة يجب إلغاؤه. استخدم مفتاحاً جديداً فقط.
- النموذج المستخدم `agnes-video-2.5-flash` ويعمل على 720P، ومدة 4–12 ثانية بحسب مرجع Agnes. الواجهة تعرض 5 و8 و10 و12 ثانية.
- توليد الفيديو غير متزامن: يُنشأ الطلب أولاً ثم تستعلم الواجهة عن `video_id` حتى يكتمل.
- حصة Agnes المجانية وتوفر النموذج قد يتغيران؛ قد تواجه حدوداً أو ازدحاماً أو حاجة إلى رصيد/اشتراك. هذا المشروع لا يضمن توليداً مجانياً غير محدود.
- رفع الصور في هذه النسخة محدود إلى 8MB.
- لا توجد مفاتيح API مضمنة في المشروع.

## مرجع API
مرجع Agnes API:
https://github.com/1038lab/Agnes-AI/blob/main/references/api.md
