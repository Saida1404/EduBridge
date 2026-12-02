EDUBRIDGE RPC INTEGRATSIYALANGAN VERSIYA

Asosiy ilovani ishga tushirish bo'yicha to'liq ko'rsatma loyiha ildizidagi
ISHGA_TUSHIRISH_RPC.txt faylida berilgan.

Arxitektura:
Brauzer (HTML/CSS/JS) -> Node.js HTTP API Gateway -> Python gRPC Server -> data.json
Ariza holatini yangilash ham shu zanjir orqali RPC UpdateApplicationStatus metodi bilan bajariladi.

RPC metodlari:
- GetStudentProfile: talaba profilini olish
- UpsertStudentProfile: talaba profilini serverda yaratish/yangilash
- ListProjects: kompaniyalar joylashtirgan loyihalarni olish
- CreateProject: yangi loyihani serverga joylashtirish
- SubmitApplication: talabadan arizani serverga yuborish
- ListApplications: arizalarni olish
- UpdateApplicationStatus: kompaniya arizani qabul qilish yoki rad etish holatini serverda yangilash
- GetRecommendedProjects: talaba ko'nikmalariga mos loyihalarni tavsiya qilish

Birinchi ishga tushirishda Python gRPC bog'liqliklarini va Node.js paketlarini
internet orqali o'rnatish talab qilinadi. Python protobuf fayllari loyiha ichida
oldindan mavjud; ularni qayta generatsiya qilish shart emas.

Bu o'quv MVP. Production uchun autentifikatsiya, avtorizatsiya, TLS/HTTPS,
parol xeshlash, SQL ma'lumotlar bazasi, monitoring va input cheklovlari zarur.


ICHKI CHAT (YANGI):
- Chat bo‘limi faqat arizasi kompaniya tomonidan "Qabul qilindi" holatiga o‘tgan talaba va loyiha egasiga ko‘rinadi.
- Talaba va kompaniya EduBridge menyusidagi "Chat" bo‘limidan suhbatni ochadi.
- Xabarlar gRPC SendChatMessage/ListChatMessages metodlari orqali serverga yuboriladi va data.json ichida saqlanadi.
- Eski data.json fayli saqlanadi; server uni ishga tushirganda messages maydonini avtomatik qo‘shadi.
- Bu o‘quv MVP: haqiqiy internetga chiqarishdan oldin JWT autentifikatsiya, TLS, rate limiting va fayl yuklash tekshiruvlari zarur.
