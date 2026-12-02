EDUBRIDGE — MUSTAQIL ISH UCHUN TAKOMILLASHTIRILGAN MVP
========================================================

1. ISHGA TUSHIRISH
------------------
1) ZIP arxivni oching.
2) EduBridge_Innovative/amaliyot_platforma_updated papkasiga kiring.
3) index.html faylini Google Chrome yoki Microsoft Edge’da oching.
4) Administrator demo:
   Email: admin@amaliyot.uz
   Parol: admin123
5) Kompaniya demo:
   Email: company@technova.uz
   Parol: company123
6) Talaba hisobini ro‘yxatdan o‘tish orqali yarating.

2. LOYIHA MODULLARI
-------------------
Talaba:
- Topshiriqlar katalogi va ariza yuborish
- Profil va portfolio / Career Passport
- AI Assistant (qoidaviy demo yordamchi, tashqi AI API emas)
- Team Collaboration (jamoa va vazifalar)
- Skill Assessment Center (ko‘nikma testi)
- Mentor Booking (demo mentorlar va so‘rovlar)

Kompaniya:
- Topshiriqlarni boshqarish
- Kelgan arizalarni ko‘rish
- Talent Radar (ko‘nikma bo‘yicha nomzod qidirish)
- Jamoa va vazifalarni boshqarish
- Mentor so‘rovlarini ko‘rish

Administrator:
- Foydalanuvchilar va mavjud boshqaruv sahifalari.

3. TAKOMILLASHTIRILGAN QISMLAR
------------------------------
- edubridge-core.js: umumiy validatsiya va ruxsat qoidalari.
- Email formati, parol uzunligi va self-registration roli tekshiriladi.
- Talaba bo‘lmagan rolga ariza yuborish bloklanadi.
- Takroriy ariza bloklanadi.
- Kompaniya faqat o‘ziga tegishli topshiriqni o‘chira oladi.
- LocalStorage yozish xatosi ushlanadi va foydalanuvchiga xabar beriladi.
- 11 ta avtomatik unit test qo‘shilgan.

4. TESTLARNI ISHGA TUSHIRISH
----------------------------
Node.js o‘rnatilgan bo‘lsa, loyiha ildiz papkasida terminal oching:
   npm test
   npm run check

Testlar Node.js built-in test runner orqali ishlaydi. Qo‘shimcha npm kutubxonasi shart emas.

5. HISOBOT VA HUJJATLAR
-----------------------
documentation/EduBridge_Mustaqil_Ish_Hisobot.docx — ustoz talablariga mos hisobot.
documentation/diagrams/ — Use Case, Class, Sequence, arxitektura va UX wireframe rasmlari.
documentation/test_natijalari.txt — test va sintaksis tekshiruvi natijalari.
Google Forms.pdf — 21 respondentli so‘rovnoma manbasi.
EduBridge_Pitch_Saida_Shahlo.pptx — dastlabki pitch taqdimoti.

6. MUHIM CHEKLOVLAR VA XAVFSIZLIK
---------------------------------
Bu loyiha hozircha frontend demo/MVP:
- Ma’lumotlar shu brauzer LocalStorage xotirasida saqlanadi.
- Qurilmalar o‘rtasida real sinxronlash yo‘q.
- Demo parollar LocalStorage ichida ochiq ko‘rinishda saqlanishi mumkin.
- AI Assistant tashqi AI modelga ulanmagan, qoidaviy javob beradi.
- Mentor profillari demo ma’lumotlardir.
- Frontenddagi ruxsat tekshiruvlari production xavfsizligi hisoblanmaydi.

Haqiqiy foydalanuvchilar uchun ishga tushirishdan oldin Node.js/Express backend,
SQL ma’lumotlar bazasi, server-side autentifikatsiya va avtorizatsiya,
parol xeshlash, HTTPS, zaxira nusxa va monitoring joriy etilishi shart.
Demo parollarni va shaxsiy/maxfiy ma’lumotlarni production’da ishlatmang.

7. TOPSHIRISHDAN OLDIN
----------------------
- Hisobotdagi vaqt jurnalini faqat o‘zingizning haqiqiy sarflagan vaqtingiz bilan to‘ldiring.
- Kamida 3 foydalanuvchidan haqiqiy fikr oling va hisobot jadvaliga kiriting.
- O‘z kompyuteringizda ilovaning landing, login, talaba va kompaniya kabineti ekranlaridan screenshot oling.
- Titul varag‘idagi guruh va tekshiruvchi maydonlarini to‘ldiring.
- Himoyadan oldin testlarni qayta bajaring.


8. YANGI TIL VA TEST IMKONIYATLARI
---------------------------------
- Ommaviy bosh sahifada ham UZ / RU / EN tanlovi mavjud.
- Bosh sahifada kunduzgi / kechki rejim tugmasi qo‘shildi.
- Tanlangan til va mavzu brauzerda saqlanadi va kirish oynasiga o‘tadi.
- Dashboard tarjimalari kengaytirildi: administrator statistikasi, foydalanuvchilar,
  kompaniyalar, topshiriqlar va katalogdagi asosiy matnlar.
- Skill Assessment Center 6 ta mavzuga ajratildi:
  HTML, CSS, JavaScript, Python, Git va Web/Internet asoslari.
- Har bir mavzuda 8 tadan, jami 48 ta savol mavjud.
- Har urinishda 5 tagacha savol aralashtiriladi. Mavzu savollari tugamaguncha
  avval ishlangan savollar qayta berilmaydi; qolgan savollar uchun qisqa urinish
  ham berilishi mumkin. Barcha savollar tugagach yangi aylanish boshlanadi.
- Savollar, javob variantlari, natija va test tarixi UZ / RU / EN tilida ko‘rinadi.


9. SO‘NGGI TUZATISHLAR
---------------------
- Ommaviy bosh sahifada kunduzgi/kechki rejim tugmasi olib tashlandi.
- Bosh sahifadagi UZ/RU/EN tanlovi endi alohida til holatini boshqaradi.
- Til almashtirilganda tarjima qilingan matnlar avval o‘zbekcha manbaga qaytarilib,
  so‘ng tanlangan tilga o‘giriladi; RU/EN dan UZ ga qaytish ham ishlaydi.
- AI Assistant oynasining sarlavhasi, izohi, boshlang‘ich xabari, promptlari,
  kiritish maydoni va tugmasi UZ/RU/EN tillarida.
- AI yordamchisi salomlashish, hol-ahvol so‘rash, minnatdorchilik, xayrlashish,
  o‘zini tanishtirish va yordam imkoniyatlarini tushuntirishga javob beradi.
- Loyiha, portfolio, jamoa, kompaniya, o‘qish va EduBridge funksiyalari bo‘yicha
  oldingi mavzuli tavsiyalar uch tilda saqlangan.
- Yordamchi demo/qoidaviy rejimda ishlaydi; tashqi AI API ga ulanmagan.
