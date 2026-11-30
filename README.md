# Adud Ai Help

أنشئ واجهة ويب عربية كاملة لمنصة «عَضُد» (منصة دعم نفسي وإرشاد أمني مجهولة الهوية لضحايا الابتزاز الإلكتروني) مع إدراج الشعار المرفق في الرسالة، وفق المواصفات التالية بدقة ومن المرة الأولى:

الشعار والهيدر (RTL): اتجاه الصفحة بالكامل من اليمين إلى اليسار (RTL)، وفي الشريط العلوي يظهر الشعار المرفق وبجانبه اسم «عَضُد» بوضوح، وفي الزاوية المقابلة زر «خروج سريع» بارز بلون أحمر هادئ للانتقال الفوري إلى صفحة آمنة (مثل Google).

الهوية البصرية الإنسانية: خلفية ناعمة مريحة للعين (#F4F7F9)، وبطاقات بيضاء (#FFFFFF) بحدود خفيفة (#DCE5EC)، ولون رئيسي أزرق هادئ/تيل (#1D4E89 أو #0F766E)، ولمسات خفيفة من الأخضر المريمي (#E6F4EA) والسماوي الخفيف (#E8F1FA)، ونصوص داكنة مريحة (#1E293B و#475569) بخط Cairo أو IBM Plex Sans Arabic وزوايا ناعمة (rounded-xl) ومساحات بيضاء مريحة.

نموذج الإدخال: نموذج بسيط ومنظم يحتوي على الحقول الأربعة التالية فقط:

منصة الابتزاز (حقل نصي platform، مثال: واتساب، إنستغرام، تليجرام).

نوع التهديد (قائمة اختيار بسيطة: تهديد بنشر صور/مقاطع، اختراق حساب، ابتزاز مالي، أخرى).

وصف مختصر للحالة (حقل نصي متعدد الأسطر).

الحالة النفسية (خيارات بسيطة: هادئ نسبياً، قلق ومتوتر، خائف جداً).

زر إرسال واضح بعنوان: «احصل على خطة الحماية والدعم الآن».

قسم عرض النتيجة (جاهز للربط لاحقاً): ثلاث بطاقات واضحة ومرتبة تعرض خطة الاستجابة الفورية عند الإرسال (مع بيانات تجريبية افتراضية حالياً ريثما يتم ربطها بـ Webhook لاحقاً):

البطاقة الأولى: الاحتواء النفسي والطمأنة.

البطاقة الثانية: تأمين الحساب وحفظ الأدلة.

البطاقة الثالثة: خطوات التبليغ والجهات المختصة.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://adud-ai-help.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/1eafa748-1167-4671-86b9-dcfde7e7cb72).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
