const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const DB_KEY = "amaliyot_platform_v1";
const API_BASE = "http://127.0.0.1:3000/api";
let rpcRecommendations = [];
async function rpcRequest(path, options={}) { const response=await fetch(API_BASE+path,{headers:{"Content-Type":"application/json"},...options}); const body=await response.json().catch(()=>({})); if(!response.ok) throw new Error(body.error||`Server xatosi: ${response.status}`); return body; }
async function syncProfileToRpc(user){ if(!user)return; const saved=await rpcRequest(`/profile/${encodeURIComponent(user.email)}`,{method:"PUT",body:JSON.stringify({name:user.name,role:user.role,skills:user.skills||[]})}); user.skills=saved.skills||user.skills||[]; persist(); }
async function refreshRpcData(){ if(!current)return; try { const [profile,projects,apps]=await Promise.all([rpcRequest(`/profile/${encodeURIComponent(current.email)}`),rpcRequest("/projects"),rpcRequest(`/applications?${current.role==="student"?`studentId=${encodeURIComponent(current.email)}`:current.role==="company"?`owner=${encodeURIComponent(current.email)}`:""}`)]); current.name=profile.name||current.name; current.skills=profile.skills||[]; db.tasks=projects; db.applications=apps; persist(); if(current.role==="student") rpcRecommendations=await rpcRequest(`/recommendations/${encodeURIComponent(current.email)}`); else rpcRecommendations=[]; if(page==="home"||page==="catalog"||page==="manageTasks"||page==="applications"||page==="profile") renderPage(); } catch(error){ showToast("RPC server bilan aloqa yo‘q: "+error.message); } }
const translations = {
 uz:{home:"Bosh sahifa",catalog:"Topshiriqlar katalogi",projects:"Mening loyihalarim",applications:"Arizalar",portfolio:"Portfolio",profile:"Mening profilim",settings:"Sozlamalar",users:"Foydalanuvchilar",companies:"Kompaniyalar",manageTasks:"Topshiriqlar",chat:"Chat",logout:"Chiqish",student:"Talaba",company:"Kompaniya",admin:"Administrator",welcome:"Xush kelibsiz",overview:"Faoliyatingiz bo‘yicha qisqacha ma’lumot.",tasks:"Mavjud topshiriqlar",applied:"Yuborilgan arizalar",accepted:"Qabul qilingan",completed:"Yakunlangan loyihalar",recent:"So‘nggi topshiriqlar",viewAll:"Barchasini ko‘rish",search:"Loyiha yoki kompaniyani qidiring...",all:"Barcha yo‘nalishlar",apply:"Ariza yuborish",appliedBtn:"Ariza yuborilgan",save:"Saqlash",language:"Til",appearance:"Ko‘rinish",day:"Kunduzgi rejim",night:"Kechki rejim",profileSettings:"Profil sozlamalari",fullName:"To‘liq ism",email:"Email",role:"Hisob turi",noTasks:"Hozircha topshiriqlar yo‘q",addTask:"Topshiriq qo‘shish",applicationsTitle:"Kelgan arizalar",studentName:"Talaba",project:"Loyiha",status:"Holat",date:"Sana",actions:"Amallar",pending:"Kutilmoqda",approved:"Qabul qilindi",rejected:"Rad etildi",companyCab:"Kompaniya kabineti",studentCab:"Talaba kabineti",adminCab:"Admin kabineti",profileSaved:"Profil sozlamalari saqlandi",noApps:"Hozircha arizalar mavjud emas.",myApps:"Mening arizalarim",portfolioText:"Yakunlangan ishlaringiz va loyihalaringiz shu yerda ko‘rinadi.",usersText:"Platformada ro‘yxatdan o‘tgan foydalanuvchilar.",companyText:"Platformadagi kompaniyalar ro‘yxati."},
 ru:{home:"Главная",catalog:"Каталог заданий",projects:"Мои проекты",applications:"Заявки",portfolio:"Портфолио",profile:"Мой профиль",settings:"Настройки",users:"Пользователи",companies:"Компании",manageTasks:"Задания",chat:"Чат",logout:"Выйти",student:"Студент",company:"Компания",admin:"Администратор",welcome:"Добро пожаловать",overview:"Краткая информация о вашей активности.",tasks:"Доступные задания",applied:"Отправленные заявки",accepted:"Принято",completed:"Завершённые проекты",recent:"Последние задания",viewAll:"Посмотреть все",search:"Поиск проекта или компании...",all:"Все направления",apply:"Откликнуться",appliedBtn:"Заявка отправлена",save:"Сохранить",language:"Язык",appearance:"Внешний вид",day:"Дневной режим",night:"Ночной режим",profileSettings:"Настройки профиля",fullName:"Полное имя",email:"Эл. почта",role:"Тип аккаунта",noTasks:"Пока нет заданий",addTask:"Добавить задание",applicationsTitle:"Входящие заявки",studentName:"Студент",project:"Проект",status:"Статус",date:"Дата",actions:"Действия",pending:"Ожидает",approved:"Принято",rejected:"Отклонено",companyCab:"Кабинет компании",studentCab:"Кабинет студента",adminCab:"Панель администратора",profileSaved:"Настройки профиля сохранены",noApps:"Пока нет заявок.",myApps:"Мои заявки",portfolioText:"Здесь отображаются завершённые работы и проекты.",usersText:"Пользователи, зарегистрированные на платформе.",companyText:"Список компаний на платформе."},
 en:{home:"Dashboard",catalog:"Task catalog",projects:"My projects",applications:"Applications",portfolio:"Portfolio",profile:"My profile",settings:"Settings",users:"Users",companies:"Companies",manageTasks:"Tasks",chat:"Chat",logout:"Log out",student:"Student",company:"Company",admin:"Administrator",welcome:"Welcome",overview:"A quick overview of your activity.",tasks:"Available tasks",applied:"Applications sent",accepted:"Accepted",completed:"Completed projects",recent:"Recent tasks",viewAll:"View all",search:"Search project or company...",all:"All categories",apply:"Apply now",appliedBtn:"Applied",save:"Save",language:"Language",appearance:"Appearance",day:"Day mode",night:"Night mode",profileSettings:"Profile settings",fullName:"Full name",email:"Email",role:"Account type",noTasks:"No tasks yet",addTask:"Add a task",applicationsTitle:"Incoming applications",studentName:"Student",project:"Project",status:"Status",date:"Date",actions:"Actions",pending:"Pending",approved:"Accepted",rejected:"Rejected",companyCab:"Company dashboard",studentCab:"Student dashboard",adminCab:"Admin dashboard",profileSaved:"Profile settings saved",noApps:"There are no applications yet.",myApps:"My applications",portfolioText:"Your completed work and projects will appear here.",usersText:"Users registered on the platform.",companyText:"Companies on the platform."}
};
const seedTasks=[
 {id:1,title:"Talabalar uchun veb-sayt yaratish",company:"TechNova",category:"IT va dasturlash",level:"O‘rta",description:"Kichik biznes uchun moslashuvchan va qulay veb-sayt interfeysini ishlab chiqish.",deadline:"2026-12-15",owner:"company@technova.uz"},
 {id:2,title:"Mobil ilova UX/UI dizayni",company:"DesignLab",category:"Dizayn va kreativ",level:"Boshlang‘ich",description:"Ta’lim mobil ilovasi uchun foydalanuvchi tajribasi va interfeys prototipini tayyorlash.",deadline:"2026-12-20",owner:"company@designlab.uz"},
 {id:3,title:"Marketing strategiyasi tahlili",company:"MarketPro",category:"Marketing va biznes",level:"O‘rta",description:"Mahsulot uchun auditoriyani o‘rganish va raqamli marketing takliflarini ishlab chiqish.",deadline:"2026-12-25",owner:"company@marketpro.uz"},
 {id:4,title:"Ma’lumotlar tahlili va vizualizatsiya",company:"DataWay",category:"Iqtisodiyot va tahlil",level:"Yuqori",description:"Berilgan jadval ma’lumotlarini tahlil qilish va interaktiv hisobot tayyorlash.",deadline:"2027-01-05",owner:"company@dataway.uz"},
 {id:5,title:"Elektron qurilma prototipi",company:"InnoTech",category:"Muhandislik va texnika",level:"Yuqori",description:"Oddiy sensorli qurilma uchun loyiha konsepsiyasi va texnik hujjat tayyorlash.",deadline:"2027-01-12",owner:"company@innotech.uz"}
];
function loadDB(){let d;try{d=JSON.parse(localStorage.getItem(DB_KEY))}catch(e){} if(!d)d={users:[{name:"Administrator",email:"admin@amaliyot.uz",password:"admin123",role:"admin",lang:"uz",theme:"light"},{name:"TechNova",email:"company@technova.uz",password:"company123",role:"company",lang:"uz",theme:"light"}],tasks:seedTasks,applications:[]};if(!d.tasks)d.tasks=seedTasks;if(!d.users)d.users=[];if(!d.applications)d.applications=[];return d}
let db=loadDB(), current=null, page="home", activeChatAppId=null;
function persist(){
  try { localStorage.setItem(DB_KEY,JSON.stringify(db)); return true; }
  catch (error) { showToast("Brauzer xotirasiga saqlab bo‘lmadi. Xotira cheklovini tekshiring."); return false; }
}
function t(k){return (translations[current?.lang||$("#authLang")?.value||"uz"]||translations.uz)[k]||k}
function roleName(r){return t(r)}
function initials(name){return (name||"A").split(" ").slice(0,2).map(x=>x[0]).join("").toUpperCase()}
function showToast(msg){let el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2500)}
function switchAuth(which){$$(".auth-tab").forEach(b=>b.classList.toggle("active",b.dataset.auth===which));$("#loginForm").classList.toggle("hidden",which!=="login");$("#registerForm").classList.toggle("hidden",which!=="register");$("#authMessage").textContent=""}
$$(".auth-tab").forEach(b=>b.addEventListener("click",()=>switchAuth(b.dataset.auth)));
$$(".show-pass").forEach(b=>b.addEventListener("click",()=>{let i=$("#"+b.dataset.target);i.type=i.type==="password"?"text":"password"}));
$("#authLang").addEventListener("change",()=>{});
$("#loginBtn").addEventListener("click",()=>{
  const email=EduBridgeCore.normalizeEmail($("#loginEmail").value), pass=$("#loginPassword").value;
  const u=db.users.find(x=>EduBridgeCore.normalizeEmail(x.email)===email&&x.password===pass);
  if(!EduBridgeCore.isValidEmail(email)||!u){$("#authMessage").textContent="Email yoki parol noto‘g‘ri.";return}
  login(u)
});
$("#registerBtn").addEventListener("click",()=>{
  const name=$("#regName").value.trim(),email=EduBridgeCore.normalizeEmail($("#regEmail").value);
  const password=$("#regPassword").value,role=$("#regRole").value;
  if(!name||!EduBridgeCore.isValidEmail(email)||!EduBridgeCore.isValidPassword(password)||!EduBridgeCore.isAllowedRole(role)){
    $("#authMessage").textContent="Ma’lumotlarni tekshiring: to‘liq ism, to‘g‘ri email va kamida 6 belgili parol kiriting.";return
  }
  if(db.users.some(u=>EduBridgeCore.normalizeEmail(u.email)===email)){
    $("#authMessage").textContent="Bu email bilan hisob mavjud.";return
  }
  const u={name,email,password,role,lang:$("#authLang").value,theme:"light"};
  db.users.push(u);persist();login(u);syncProfileToRpc(u).then(refreshRpcData).catch(e=>showToast("RPC profil saqlashda xato: "+e.message));showToast("Hisob muvaffaqiyatli yaratildi")
});
function login(u){current=u;$("#authView").classList.add("hidden");$("#appView").classList.remove("hidden");document.body.classList.toggle("dark",u.theme==="dark");renderNav();go("home");syncProfileToRpc(u).then(refreshRpcData).catch(e=>showToast("RPC serverga ulanishda xato: "+e.message))}
$("#logoutBtn").addEventListener("click",()=>{current=null;$("#appView").classList.add("hidden");$("#authView").classList.remove("hidden");$("#loginPassword").value=""});
$("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#profileShortcut").addEventListener("click",()=>go("profile"));
function navItems(){if(current.role==="student")return [["home","⌂"],["catalog","▦"],["projects","▤"],["applications","✉"],["chat","▤"],["portfolio","▣"],["profile","◉"],["settings","⚙"]];if(current.role==="company")return [["home","⌂"],["manageTasks","▦"],["applications","✉"],["chat","▤"],["catalog","▤"],["profile","◉"],["settings","⚙"]];return [["home","⌂"],["users","♙"],["companies","▣"],["manageTasks","▦"],["catalog","⌕"],["profile","◉"],["settings","⚙"]]}
function renderNav(){let nav=$("#mainNav");nav.innerHTML=navItems().map(([p,ic])=>`<button class="nav-item ${page===p?"active":""}" data-page="${p}"><span class="nav-icon">${ic}</span><span>${t(p)}</span></button>`).join("");$$("[data-page]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.page)));$("#topName").textContent=current.name;$("#topRole").textContent=roleName(current.role);$("#topAvatar").textContent=initials(current.name)}
function go(p){page=p;$("#sidebar").classList.remove("open");renderNav();let title=t(p);$("#pageHeading").textContent=title;$("#crumb").textContent=title;renderPage()}
function stat(label,value,icon,note){return `<div class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><div class="stat-number">${value}</div><div class="stat-note">${note}</div></div>`}
function projectRow(task){return `<div class="project-row"><div class="project-symbol">✧</div><div class="project-info"><b>${esc(task.title)}</b><small>${esc(task.company)} · ${esc(task.category)}</small><div class="progress"><span style="width:${task.progress||35}%"></span></div></div><span class="tag ${task.level==="Yuqori"?"orange":"blue"}">${esc(task.level)}</span></div>`}
function renderHome(){
 const mine=db.applications.filter(a=>a.student===current.email);
 const owned=db.tasks.filter(x=>x.owner===current.email);
 const apps=current.role==="company"?db.applications.filter(a=>owned.some(x=>x.id===a.taskId)):db.applications;
 const date=new Date().toLocaleDateString(current.lang==="en"?"en-US":current.lang==="ru"?"ru-RU":"uz-UZ",{day:"numeric",month:"long",year:"numeric"});
 const mini=(label,value,icon,sub)=>`<div class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><div class="stat-number">${value}</div><div class="stat-note">${sub}</div></div>`;
 if(current.role==="company"){
  const pending=apps.filter(a=>a.status==="Kutilmoqda").length;
  return `<div class="dash-hero company-hero"><div><span class="dash-eyebrow">EDUBRIDGE · KOMPANIYA ISH MAYDONI</span><h3>Xush kelibsiz, ${esc(current.name)}!</h3><p>Loyihalaringizni boshqaring, talabalar arizalarini ko‘rib chiqing va yangi iste’dodlarni kashf eting.</p><button class="primary-btn" id="homeAddTask">＋ Yangi loyiha yaratish</button></div><div class="hero-orbit">✦</div></div>
  <div class="stats-grid">${mini("Joylashtirilgan loyihalar",owned.length,"▦","Barcha loyihalaringiz")}${mini("Kelgan arizalar",apps.length,"✉","Talabalardan kelib tushgan")}${mini("Ko‘rib chiqilmagan",pending,"◷","Javob kutayotgan arizalar")}${mini("Talabalar",new Set(apps.map(a=>a.student)).size,"♙","Ariza yuborgan talabalar")}</div>
  <div class="company-dashboard-grid"><section class="panel"><div class="panel-head"><div><h3>Loyihalarim</h3><p class="panel-subtitle">Joylashtirgan topshiriqlaringiz holati</p></div><button class="text-btn" data-page="manageTasks">Barchasi →</button></div>
  <div class="company-project-list">${owned.length?owned.slice(0,5).map(x=>{let count=apps.filter(a=>a.taskId===x.id).length;return `<article class="company-project"><div class="company-project-icon">✧</div><div class="company-project-main"><b>${esc(x.title)}</b><small>${esc(x.category)} · ${esc(x.level)}</small><div class="project-meta-line"><span>◷ ${esc(x.deadline)}</span><span>✉ ${count} ta ariza</span></div></div><span class="tag ${count?"blue":"orange"}">${count?"Faol":"Ariza yo‘q"}</span></article>`}).join(""):`<div class="empty-state"><b>Hozircha loyiha yo‘q</b>Birinchi loyihangizni joylashtiring.</div>`}</div></section>
  <section class="panel"><div class="panel-head"><div><h3>Arizalar holati</h3><p class="panel-subtitle">Talabalar murojaatlari</p></div><button class="text-btn" data-page="applications">Ko‘rish →</button></div>
  <div class="status-summary"><div><span class="status-dot pending-dot"></span><span>Kutilmoqda</span><b>${pending}</b></div><div><span class="status-dot accepted-dot"></span><span>Qabul qilindi</span><b>${apps.filter(a=>a.status==="Qabul qilindi").length}</b></div><div><span class="status-dot rejected-dot"></span><span>Rad etildi</span><b>${apps.filter(a=>a.status==="Rad etildi").length}</b></div></div>
  <div class="panel-divider"></div><h4 class="small-heading">So‘nggi arizalar</h4>${renderApplicationRows(apps.slice().reverse(),4)}</section></div>`;
 }
 if(current.role==="admin"){
  const students=db.users.filter(u=>u.role==="student").length,companies=db.users.filter(u=>u.role==="company").length;
  return `<div class="dash-hero admin-hero"><div><span class="dash-eyebrow">ADMINISTRATOR PANELI</span><h3>Platforma boshqaruvi</h3><p>Foydalanuvchilar, kompaniyalar va amaliyot loyihalarini yagona panel orqali nazorat qiling.</p></div><div class="hero-orbit">⚙</div></div>
  <div class="stats-grid">${mini("Jami foydalanuvchilar",db.users.length,"♙","Ro‘yxatdan o‘tganlar")}${mini("Talabalar",students,"🎓","Talaba hisoblari")}${mini("Kompaniyalar",companies,"▣","Kompaniya hisoblari")}${mini("Topshiriqlar",db.tasks.length,"▦","Platformadagi loyihalar")}</div>
  <div class="admin-dashboard-grid"><section class="panel"><div class="panel-head"><div><h3>Foydalanuvchilar</h3><p class="panel-subtitle">Platformadagi so‘nggi hisoblar</p></div><button class="text-btn" data-page="users">Barchasi →</button></div><div class="admin-user-list">${db.users.slice(-6).reverse().map(u=>`<div class="admin-user-row"><span class="mini-avatar">${initials(u.name)}</span><span class="admin-user-info"><b>${esc(u.name)}</b><small>${esc(u.email)}</small></span><span class="tag ${u.role==="company"?"blue":u.role==="admin"?"orange":""}">${roleName(u.role)}</span></div>`).join("")}</div></section>
  <section class="panel"><div class="panel-head"><div><h3>Platforma ko‘rsatkichlari</h3><p class="panel-subtitle">Umumiy faollik</p></div></div><div class="admin-metric"><span>Talabalar ulushi</span><b>${db.users.length?Math.round(students/db.users.length*100):0}%</b></div><div class="progress"><span style="width:${db.users.length?students/db.users.length*100:0}%"></span></div><div class="admin-metric"><span>Kompaniyalar ulushi</span><b>${db.users.length?Math.round(companies/db.users.length*100):0}%</b></div><div class="progress"><span style="width:${db.users.length?companies/db.users.length*100:0}%"></span></div><div class="admin-shortcuts"><button class="secondary-btn" data-page="companies">Kompaniyalar</button><button class="secondary-btn" data-page="manageTasks">Topshiriqlar</button></div></section></div>
  <section class="panel"><div class="panel-head"><div><h3>Oxirgi joylashtirilgan topshiriqlar</h3><p class="panel-subtitle">Platformadagi yangi loyihalar</p></div><button class="text-btn" data-page="manageTasks">Katalogni ochish →</button></div><div class="project-list">${db.tasks.slice(0,4).map(projectRow).join("")||`<div class="empty-state">Topshiriqlar mavjud emas.</div>`}</div></section>`;
 }
 const accepted=mine.filter(a=>a.status==="Qabul qilindi").length, completed=mine.filter(a=>a.status==="Yakunlandi").length;
 return `<div class="dash-hero student-hero"><div><span class="dash-eyebrow">TALABA ISH MAYDONI</span><h3>Xush kelibsiz, ${esc(current.name.split(" ")[0])}!</h3><p>O‘zingizga mos amaliyot loyihalarini toping, ariza yuboring va tajribangizni portfolio orqali namoyish eting.</p><button class="primary-btn" data-page="catalog">Loyihalarni ko‘rish <span>→</span></button></div><div class="hero-orbit">✦</div></div>
 <div class="stats-grid">${mini("Mavjud loyihalar",db.tasks.length,"▦","Katalogdagi topshiriqlar")}${mini("Yuborilgan arizalar",mine.length,"✉","Siz yuborgan murojaatlar")}${mini("Qabul qilingan",accepted,"✓","Ish boshlash mumkin")}${mini("Yakunlangan loyihalar",completed,"🏆","Portfolio natijalari")}</div>
 <section class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h3>✦ AI Project Matcher <span class="tag blue">RPC</span></h3><p class="panel-subtitle">gRPC server talaba ko‘nikmalarini loyihalar talablari bilan solishtirib, moslik foizini hisoblaydi.</p></div></div><div class="student-opportunities">${rpcRecommendations.slice(0,3).map(x=>`<article class="opportunity-card"><div class="opportunity-top"><span class="company-mark">${initials(x.company)}</span><span class="tag blue">${x.matchScore}% mos</span></div><b>${esc(x.title)}</b><small>${esc(x.company)} · ${esc((x.requiredSkills||[]).join(", "))}</small></article>`).join("")||`<div class="empty-state">Tavsiyalarni olish uchun profil bo‘limida ko‘nikmalaringizni kiriting.</div>`}</div></section>
 <div class="student-dashboard-grid"><section class="panel"><div class="panel-head"><div><h3>Barcha loyihalar</h3><p class="panel-subtitle">Yangi imkoniyatlarni ko‘rib chiqing</p></div><button class="text-btn" data-page="catalog">Katalog →</button></div><div class="student-opportunities">${db.tasks.slice(0,4).map(x=>`<article class="opportunity-card"><div class="opportunity-top"><span class="company-mark">${initials(x.company)}</span><span class="tag ${x.level==="Yuqori"?"orange":"blue"}">${esc(x.level)}</span></div><b>${esc(x.title)}</b><small>${esc(x.company)} · ${esc(x.category)}</small><div class="opportunity-bottom"><span>◷ ${esc(x.deadline)}</span><button class="action-link" data-open-catalog="1">Batafsil →</button></div></article>`).join("")||`<div class="empty-state">Hozircha loyihalar mavjud emas.</div>`}</div></section>
 <section class="panel"><div class="panel-head"><div><h3>Mening arizalarim</h3><p class="panel-subtitle">Arizalaringiz holatini kuzating</p></div><button class="text-btn" data-page="applications">Barchasi →</button></div>${renderApplicationRows(mine.slice().reverse(),5)}<div class="portfolio-promo"><div><b>Portfolioingizni shakllantiring</b><p>Yakunlangan loyihalaringizni bir joyda jamlang.</p></div><button class="secondary-btn" data-page="portfolio">Portfolioga o‘tish →</button></div></section></div>`;
}
function renderApplicationRows(apps,limit=99){if(!apps.length)return `<div class="empty-state"><b>${t("noApps")}</b>Yangi loyihalarga ariza yuborishingiz mumkin.</div>`;return `<div class="table-wrap"><table class="data-table"><thead><tr><th>${t("project")}</th><th>${t("studentName")}</th><th>${t("status")}</th><th>${t("date")}</th></tr></thead><tbody>${apps.slice(0,limit).map(a=>{let task=db.tasks.find(x=>x.id===a.taskId),student=db.users.find(u=>u.email===a.student);return `<tr><td><b>${esc(task?.title||"O‘chirilgan loyiha")}</b></td><td>${esc(student?.name||a.student)}</td><td><span class="tag ${a.status==="Qabul qilindi"?"":a.status==="Rad etildi"?"red":"orange"}">${esc(a.status)}</span></td><td>${a.date}</td></tr>`}).join("")}</tbody></table></div>`}
function renderCatalog(){return `<div class="catalog-hero"><div><span class="dash-eyebrow">IMKONIYATLAR MARKAZI</span><h3>${t("catalog")}</h3><p>O‘z bilim va ko‘nikmalaringizga mos loyihani toping. Filtrlar yordamida qidiruvni aniqlashtiring.</p></div>${current.role!=="student"?`<button class="primary-btn" id="addTaskBtn">＋ ${t("addTask")}</button>`:`<div class="catalog-total"><b>${db.tasks.length}</b><span>faol loyiha</span></div>`}</div><div class="catalog-toolbar catalog-toolbar-enhanced"><div class="searchbox"><span>⌕</span><input id="taskSearch" placeholder="${t("search")}"></div><select class="filter-select" id="categoryFilter"><option value="">${t("all")}</option>${["IT va dasturlash","Marketing va biznes","Dizayn va kreativ","Iqtisodiyot va tahlil","Muhandislik va texnika"].map(x=>`<option>${x}</option>`).join("")}</select><select class="filter-select" id="levelFilter"><option value="">Barcha darajalar</option><option>Boshlang‘ich</option><option>O‘rta</option><option>Yuqori</option></select></div><div class="catalog-result-head"><b>Barcha loyihalar</b><span id="catalogCount">${db.tasks.length} ta natija</span></div><div id="catalogResults" class="catalog-grid"></div>`}
function drawTasks(){let q=($("#taskSearch")?.value||"").toLowerCase(),cat=$("#categoryFilter")?.value||"",lev=$("#levelFilter")?.value||"";let list=db.tasks.filter(x=>(x.title+" "+x.company+" "+x.description).toLowerCase().includes(q)&&(!cat||x.category===cat)&&(!lev||x.level===lev));$("#catalogCount") && ($("#catalogCount").textContent=list.length+" ta natija");$("#catalogResults").innerHTML=list.length?list.map(x=>{let applied=db.applications.some(a=>a.taskId===x.id&&a.student===current.email);return `<article class="task-card"><div class="task-card-top"><div class="company-mark">${initials(x.company)}</div><span class="tag ${x.level==="Yuqori"?"orange":"blue"}">${esc(x.level)}</span></div><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p><div class="task-meta"><span>▦ ${esc(x.category)}</span><span>◷ ${esc(x.deadline)}</span></div><div class="task-meta"><span>♙ ${esc(x.company)}</span><span></span></div>${current.role==="student"?`<button class="primary-btn ${applied?"disabled":""}" ${applied?"disabled":""} data-apply="${x.id}">${applied?t("appliedBtn"):t("apply")} →</button>`:current.role==="company"&&x.owner===current.email?`<button class="secondary-btn" data-delete-task="${x.id}">Topshiriqni o‘chirish</button>`:""}</article>`}).join(""):`<div class="empty-state" style="grid-column:1/-1"><b>Natija topilmadi</b>Qidiruv yoki filtrlarni o‘zgartirib ko‘ring.</div>`;$$("[data-apply]").forEach(b=>b.addEventListener("click",()=>applyTask(b.dataset.apply)));$$("[data-delete-task]").forEach(b=>b.addEventListener("click",()=>deleteTask(+b.dataset.deleteTask)))}
async function applyTask(id){
  const task=db.tasks.find(item=>String(item.id)===String(id));
  if(!EduBridgeCore.canApplyToTask(current,task,db.applications)){showToast("Ariza yuborish mumkin emas yoki ariza avval yuborilgan.");return}
  try { const saved=await rpcRequest("/applications",{method:"POST",body:JSON.stringify({projectId:String(id),studentId:current.email,studentName:current.name})}); db.applications.push(saved);persist();drawTasks();showToast("Arizangiz RPC server orqali yuborildi"); } catch(error){showToast("Ariza yuborilmadi: "+error.message)}
}
function deleteTask(id){
  const task=db.tasks.find(item=>item.id===id);
  if(!task||!EduBridgeCore.canDeleteTask(current,task)){showToast("Bu topshiriqni o‘chirishga ruxsatingiz yo‘q.");return}
  db.tasks=db.tasks.filter(item=>item.id!==id);persist();drawTasks();showToast("Topshiriq o‘chirildi")
}
function renderApplications(){let apps=current.role==="company"?db.applications.filter(a=>db.tasks.some(x=>x.id===a.taskId&&x.owner===current.email)):current.role==="admin"?db.applications:db.applications.filter(a=>a.student===current.email);return `<div class="welcome-row"><div><h3>${t("applications")}</h3><p>Arizalar holatini kuzating va boshqaring.</p></div></div><div class="panel"><div class="panel-head"><h3>${current.role==="student"?t("myApps"):t("applicationsTitle")}</h3><span class="tag blue">${apps.length} ta</span></div>${!apps.length?`<div class="empty-state"><b>${t("noApps")}</b></div>`:`<div class="table-wrap"><table class="data-table"><thead><tr><th>${t("project")}</th><th>${t("studentName")}</th><th>${t("status")}</th><th>${t("date")}</th>${current.role!=="student"?"<th>Amallar</th>":""}</tr></thead><tbody>${apps.map(a=>{let task=db.tasks.find(x=>x.id===a.taskId),student=db.users.find(u=>u.email===a.student);return `<tr><td><b>${esc(task?.title||"Loyiha")}</b><br><small class="muted">${esc(task?.company||"")}</small></td><td>${esc(student?.name||a.student)}</td><td><span class="tag ${a.status==="Qabul qilindi"?"":a.status==="Rad etildi"?"red":"orange"}">${esc(a.status)}</span></td><td>${a.date}</td>${current.role!=="student"?`<td><button class="action-link" data-status="${a.id}|Qabul qilindi">Qabul</button> <button class="action-link" data-status="${a.id}|Rad etildi">Rad etish</button></td>`:""}</tr>`}).join("")}</tbody></table></div>`}</div>`}
function renderProfile(){return `<div class="welcome-row"><div><h3>${t("profile")}</h3><p>Shaxsiy ma’lumotlaringizni ko‘ring va yangilang.</p></div></div><div class="profile-layout"><div class="panel profile-card"><div class="profile-big">${initials(current.name)}</div><h3>${esc(current.name)}</h3><p>${roleName(current.role)}</p><span class="tag blue">Faol foydalanuvchi</span><div class="profile-detail"><span>${t("email")}</span>${esc(current.email)}</div><div class="profile-detail"><span>${t("role")}</span>${roleName(current.role)}</div><div class="profile-detail"><span>Ro‘yxatdan o‘tgan</span>Platforma a’zosi</div></div><div class="panel"><h3 class="section-title">${t("profileSettings")}</h3><label class="muted">${t("fullName")}</label><input class="field" id="profileName" value="${esc(current.name)}"><label class="muted" style="display:block;margin:15px 0 7px">${t("email")}</label><input class="field" value="${esc(current.email)}" disabled><label class="muted" style="display:block;margin:15px 0 7px">Ko‘nikmalar (vergul bilan)</label><input class="field" id="profileSkills" value="${esc((current.skills||[]).join(", "))}" placeholder="python, sql, html, css"><button class="primary-btn small" id="saveProfile">${t("save")}</button><div class="divider"></div><h3 class="section-title" style="margin-top:25px">Umumiy sozlamalar</h3><p class="muted" style="font-size:11px;line-height:1.7">Til va kunduzgi/kechki rejimni har bir sahifaning yuqori qismidan boshqarishingiz mumkin.</p><h3 class="section-title" style="margin-top:25px">Portfolio haqida</h3><p class="muted" style="font-size:11px;line-height:1.7">${t("portfolioText")}</p></div></div>`}
function renderSettings(){return `<div class="welcome-row"><div><h3>${t("settings")}</h3><p>Til va ko‘rinish sozlamalari barcha sahifalar uchun yuqori panelda joylashgan.</p></div></div><div class="panel"><div class="empty-state"><b>Umumiy sozlamalar</b>Tilni yoki kunduzgi/kechki rejimni istalgan sahifaning yuqori qismidan o‘zgartirishingiz mumkin. Tanlov avtomatik saqlanadi va barcha kabinetlarda bir xil qo‘llanadi.</div></div>`}
function renderAdminUsers(){let users=db.users.filter(u=>u.role==="student");return `<div class="welcome-row"><div><h3>${t("users")}</h3><p>${t("usersText")}</p></div><span class="tag blue">${db.users.length} ta jami</span></div><div class="panel"><div class="table-wrap"><table class="data-table"><thead><tr><th>Foydalanuvchi</th><th>Email</th><th>Rol</th><th>Til</th><th>Holat</th></tr></thead><tbody>${db.users.map(u=>`<tr><td><div class="person-cell"><span class="mini-avatar">${initials(u.name)}</span><b>${esc(u.name)}</b></div></td><td>${esc(u.email)}</td><td>${roleName(u.role)}</td><td>${u.lang||"uz"}</td><td><span class="tag">Faol</span></td></tr>`).join("")}</tbody></table></div></div>`}
function renderCompanies(){let companies=db.users.filter(u=>u.role==="company");return `<div class="welcome-row"><div><h3>${t("companies")}</h3><p>${t("companyText")}</p></div></div><div class="catalog-grid">${companies.length?companies.map(c=>`<div class="task-card"><div class="company-mark">${initials(c.name)}</div><h3 style="margin-top:15px">${esc(c.name)}</h3><p>${esc(c.email)}</p><div class="task-meta"><span>${db.tasks.filter(x=>x.owner===c.email).length} ta topshiriq</span></div></div>`).join(""):`<div class="empty-state">Kompaniyalar hali mavjud emas.</div>`}</div>`}
function renderPortfolio(){let done=db.applications.filter(a=>a.student===current.email&&a.status==="Yakunlandi");return `<div class="welcome-row"><div><h3>${t("portfolio")}</h3><p>${t("portfolioText")}</p></div></div><div class="panel">${done.length?done.map(a=>{let x=db.tasks.find(q=>q.id===a.taskId);return projectRow(x||{title:"Loyiha",company:"",category:"",level:""})}).join(""):`<div class="empty-state"><b>Portfolio hozircha bo‘sh</b>Qabul qilingan loyihalarni yakunlab, portfoliongizni shakllantiring.</div>`}</div>`}
function renderProjects(){return `<div class="welcome-row"><div><h3>${t("projects")}</h3><p>Ariza yuborgan loyihalaringiz va ularning holati.</p></div></div><div class="panel">${renderApplicationRows(db.applications.filter(a=>a.student===current.email))}</div>`}

function renderChat(){
 const accepted=db.applications.filter(a=>a.status==="Qabul qilindi" && (current.role==="student"?a.student===current.email:current.role==="company"?db.tasks.some(x=>x.id===a.taskId&&x.owner===current.email):false));
 if(!accepted.length) return `<div class="welcome-row"><div><h3>Ichki chat</h3><p>Chat faqat kompaniya arizangizni qabul qilgandan keyin ochiladi.</p></div></div><div class="panel"><div class="empty-state"><b>Hozircha faol suhbat yo‘q</b>Avval loyiha arizasi kompaniya tomonidan tasdiqlanishi kerak.</div></div>`;
 if(!activeChatAppId || !accepted.some(a=>a.id===activeChatAppId)) activeChatAppId=accepted[0].id;
 const selected=accepted.find(a=>a.id===activeChatAppId), task=db.tasks.find(x=>x.id===selected.taskId);
 const other=current.role==="student"?(task?.company||"Kompaniya"):(db.users.find(u=>u.email===selected.student)?.name||selected.student);
 return `<div class="welcome-row"><div><h3>Ichki chat</h3><p>Tasdiqlangan loyiha bo‘yicha talaba va kompaniya o‘rtasidagi suhbat.</p></div></div>
 <div class="panel"><div class="panel-head"><div><h3>${esc(other)}</h3><p class="panel-subtitle">${esc(task?.title||"Loyiha")} · Tasdiqlangan hamkorlik</p></div><span class="tag blue">RPC chat</span></div>
 <div class="chat-layout" style="display:grid;grid-template-columns:minmax(180px,260px) 1fr;gap:16px;min-height:420px">
 <div class="chat-contacts"><h4 class="small-heading">Suhbatlar</h4>${accepted.map(a=>{let p=db.tasks.find(x=>x.id===a.taskId);let name=current.role==="student"?(p?.company||"Kompaniya"):(db.users.find(u=>u.email===a.student)?.name||a.student);return `<button class="secondary-btn" style="width:100%;margin:5px 0;text-align:left;${a.id===selected.id?'border:2px solid #5264e8':''}" data-chat-app="${esc(a.id)}"><b>${esc(name)}</b><br><small>${esc(p?.title||"Loyiha")}</small></button>`}).join("")}</div>
 <div class="chat-window"><div id="chatMessages" style="height:310px;overflow:auto;border:1px solid var(--border-color,#e5e7eb);border-radius:12px;padding:12px;margin-bottom:12px"><p class="muted">Xabarlar yuklanmoqda...</p></div>
 <form id="chatForm" style="display:flex;gap:8px"><input id="chatText" maxlength="4000" required placeholder="Xabar yozing..." style="flex:1;min-width:0"><button class="primary-btn" type="submit">Yuborish ➤</button></form></div></div></div>`;
}
async function loadChatMessages(){
 const a=db.applications.find(x=>x.id===activeChatAppId); if(!a)return;
 const task=db.tasks.find(x=>x.id===a.taskId); if(!task)return;
 const q=new URLSearchParams({studentId:a.student,owner:task.owner,requesterId:current.email});
 try{
  const messages=await rpcRequest(`/chat/${encodeURIComponent(a.taskId)}?${q}`);
  const box=$("#chatMessages"); if(!box)return;
  box.innerHTML=messages.length?messages.map(m=>`<div style="display:flex;justify-content:${m.senderId===current.email?'flex-end':'flex-start'};margin:8px 0"><div style="max-width:80%;padding:10px 13px;border-radius:12px;background:${m.senderId===current.email?'#e8ecff':'var(--surface-secondary,#f3f4f6)'}"><b style="font-size:12px">${esc(m.senderName)}</b><div>${esc(m.text)}</div><small class="muted">${new Date(m.createdAt).toLocaleString()}</small></div></div>`).join(""):`<p class="muted">Hali xabar yo‘q. Birinchi xabarni yuboring.</p>`;
  box.scrollTop=box.scrollHeight;
 }catch(e){const box=$("#chatMessages");if(box)box.innerHTML=`<p class="muted">Chatni yuklab bo‘lmadi: ${esc(e.message)}</p>`;}
}
async function sendChatMessage(text){
 const a=db.applications.find(x=>x.id===activeChatAppId); if(!a)return;
 const task=db.tasks.find(x=>x.id===a.taskId); if(!task)return;
 await rpcRequest(`/chat/${encodeURIComponent(a.taskId)}`,{method:"POST",body:JSON.stringify({studentId:a.student,owner:task.owner,senderId:current.email,senderName:current.name,text})});
 await loadChatMessages();
}

function renderPage(){let html=page==="home"?renderHome():page==="catalog"||page==="manageTasks"?renderCatalog():page==="applications"?renderApplications():page==="chat"?renderChat():page==="profile"?renderProfile():page==="settings"?renderSettings():page==="users"?renderAdminUsers():page==="companies"?renderCompanies():page==="portfolio"?renderPortfolio():page==="projects"?renderProjects():renderHome();$("#pageContent").innerHTML=html;$$("[data-page]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.page)));if(page==="catalog"||page==="manageTasks"){["taskSearch","categoryFilter","levelFilter"].forEach(id=>$("#"+id)?.addEventListener(id==="taskSearch"?"input":"change",drawTasks));drawTasks();$("#addTaskBtn")?.addEventListener("click",openTaskModal)}if(page==="home"){ $("#homeAddTask")?.addEventListener("click",openTaskModal); $$("[data-open-catalog]").forEach(b=>b.addEventListener("click",()=>go("catalog"))); }if(page==="applications")$$("[data-status]").forEach(b=>b.addEventListener("click",async()=>{const [id,status]=b.dataset.status.split("|");b.disabled=true;try{await rpcRequest(`/applications/${encodeURIComponent(id)}/status`,{method:"PUT",body:JSON.stringify({owner:current.role==="company"?current.email:"",status})});await refreshRpcData();showToast(status==="Qabul qilindi"?"Ariza RPC orqali qabul qilindi":"Ariza RPC orqali rad etildi");}catch(error){b.disabled=false;showToast("Ariza holatini yangilab bo‘lmadi: "+error.message)}}));if(page==="chat"){ $$("[data-chat-app]").forEach(b=>b.addEventListener("click",()=>{activeChatAppId=b.dataset.chatApp;renderPage();loadChatMessages()})); loadChatMessages(); $("#chatForm")?.addEventListener("submit",async e=>{e.preventDefault();const input=$("#chatText"),value=input.value.trim();if(!value)return;input.disabled=true;try{await sendChatMessage(value);input.value="";}catch(err){showToast("Xabar yuborilmadi: "+err.message)}finally{input.disabled=false;input.focus()}}); }if(page==="profile")$("#saveProfile")?.addEventListener("click",()=>{let name=$("#profileName").value.trim();if(name){current.name=name;current.skills=($("#profileSkills")?.value||"").split(",").map(x=>x.trim()).filter(Boolean);persist();syncProfileToRpc(current).then(refreshRpcData).catch(e=>showToast(e.message));renderNav();renderPage();showToast(t("profileSaved"))}});if(page==="settings"){ /* Umumiy sozlamalar yuqori paneldan boshqariladi. */ }}
function openTaskModal(){let root=$("#modalRoot");root.innerHTML=`<div class="modal-backdrop"><div class="modal"><h3>Yangi topshiriq joylash</h3><label>Topshiriq nomi</label><input id="newTitle" placeholder="Masalan: Landing page yaratish"><label>Yo‘nalish</label><select id="newCategory"><option>IT va dasturlash</option><option>Marketing va biznes</option><option>Dizayn va kreativ</option><option>Iqtisodiyot va tahlil</option><option>Muhandislik va texnika</option></select><label>Qiyinlik darajasi</label><select id="newLevel"><option>Boshlang‘ich</option><option>O‘rta</option><option>Yuqori</option></select><label>Tavsif</label><textarea id="newDesc" placeholder="Topshiriq haqida qisqacha..."></textarea><label>Kerakli ko‘nikmalar (vergul bilan)</label><input id="newSkills" placeholder="python, sql, html"><label>Muddat</label><input id="newDeadline" type="date"><div class="modal-actions"><button class="secondary-btn" id="cancelModal">Bekor qilish</button><button class="primary-btn" id="createTask">Joylashtirish</button></div></div></div>`;$("#cancelModal").onclick=()=>root.innerHTML="";$("#createTask").onclick=()=>{let title=$("#newTitle").value.trim(),description=$("#newDesc").value.trim();if(!title||!description){showToast("Nom va tavsifni kiriting");return}rpcRequest("/projects",{method:"POST",body:JSON.stringify({title,company:current.name,category:$("#newCategory").value,level:$("#newLevel").value,description,deadline:$("#newDeadline").value||"Belgilanmagan",requiredSkills:($("#newSkills")?.value||"").split(",").map(x=>x.trim()).filter(Boolean),owner:current.email})}).then(project=>{db.tasks.unshift(project);persist();root.innerHTML="";renderPage();showToast("Loyiha RPC serverga joylashtirildi")}).catch(error=>showToast("Loyiha serverga yuborilmadi: "+error.message))}}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}

// Global language and appearance controls (shared by every dashboard page).
function syncGlobalPreferences(){
  const lang=$("#globalLanguage"), theme=$("#globalTheme");
  if(!current || !lang || !theme) return;
  lang.value=current.lang||"uz";
  theme.textContent=current.theme==="dark"?"☀":"☾";
  theme.title=current.theme==="dark"?"Kunduzgi rejimga o‘tish":"Kechki rejimga o‘tish";
  theme.setAttribute("aria-label",theme.title);
}
document.addEventListener("change",e=>{
  if(e.target && e.target.id==="globalLanguage" && current){
    current.lang=e.target.value;
    persist();
    go(page);
    syncGlobalPreferences();
    showToast("Til o‘zgartirildi");
  }
});
document.addEventListener("click",e=>{
  if(e.target && e.target.id==="globalTheme" && current){
    current.theme=current.theme==="dark"?"light":"dark";
    document.body.classList.toggle("dark",current.theme==="dark");
    persist();
    syncGlobalPreferences();
    showToast(current.theme==="dark"?"Kechki rejim yoqildi":"Kunduzgi rejim yoqildi");
  }
});
const _oldLogin = login;
login = function(u){ _oldLogin(u); syncGlobalPreferences(); };

/* Unified interface localization: applies to authentication, dashboard, every panel and dynamic content. */
const uiText = {
  uz: {},
  ru: {
    "BILIMDAN TAJRIBAGA":"ОТ ЗНАНИЙ К ОПЫТУ",
    "Kelajagingizni":"Создавайте своё будущее",
    "amaliyotda":"на практике",
    "yarating.":"уже сегодня.",
    "Haqiqiy loyihalar, tajribali mutaxassislar va yangi imkoniyatlar — barchasi bir platformada.":"Реальные проекты, опытные специалисты и новые возможности — всё на одной платформе.",
    "So‘rovnoma javoblari":"Ответы на опрос",
    "Asosiy bo‘lim":"Основные разделы",
    "Til tanlovi":"Выбор языка",
    "Talabalar • Kompaniyalar • Imkoniyatlar":"Студенты • Компании • Возможности",
    "Kirish":"Войти",
    "Ro‘yxatdan o‘tish":"Регистрация",
    "Qaytganingizdan xursandmiz!":"С возвращением!",
    "Hisobingizga kirish uchun ma’lumotlarni kiriting.":"Введите данные для входа в аккаунт.",
    "Email manzil":"Электронная почта",
    "Parol":"Пароль",
    "Parolingiz":"Ваш пароль",
    "Tizimga kirish":"Войти в систему",
    "Hisob yaratish":"Создать аккаунт",
    "Platformaga qo‘shiling va imkoniyatlardan foydalaning.":"Присоединяйтесь к платформе и используйте новые возможности.",
    "To‘liq ism":"Полное имя",
    "Ism Familiya":"Имя Фамилия",
    "Kamida 6 ta belgi":"Не менее 6 символов",
    "Hisob turi":"Тип аккаунта",
    "Talaba":"Студент",
    "Kompaniya":"Компания",
    "Davom etish orqali platformadan foydalanish shartlariga rozilik bildirasiz.":"Продолжая, вы соглашаетесь с условиями использования платформы.",
    "ISH MAYDONI":"РАБОЧАЯ ОБЛАСТЬ",
    "Yangi imkoniyatlar":"Новые возможности",
    "Bilimingizni amaliyotda sinab ko‘ring.":"Применяйте свои знания на практике.",
    "Loyihalarni ko‘rish":"Посмотреть проекты",
    "Bosh sahifa":"Главная",
    "Joylangan topshiriqlar":"Опубликованные задания",
    "Talabalar":"Студенты",
    "Foydalanuvchilar":"Пользователи",
    "Faollik ko‘rsatkichi":"Показатель активности",
    "Yangilangan ma’lumot":"Обновлённые данные",
    "Platforma bo‘yicha":"По платформе",
    "Faollik statistikasi":"Статистика активности",
    "So‘nggi 6 oy":"Последние 6 месяцев",
    "Platformadagi faollik":"Активность на платформе",
    "Profil to‘liqligi":"Заполненность профиля",
    "Profilingizni to‘ldiring va kompaniyalarga o‘zingiz haqingizda ko‘proq ma’lumot bering.":"Заполните профиль, чтобы компании узнали о вас больше.",
    "Profilni tahrirlash":"Редактировать профиль",
    "Bilimingizni haqiqiy loyihalarda sinab ko‘ring.":"Проверьте свои знания на реальных проектах.",
    "Barcha yo‘nalishlar":"Все направления",
    "Barcha darajalar":"Все уровни",
    "Natija topilmadi":"Ничего не найдено",
    "Qidiruv yoki filtrlarni o‘zgartirib ko‘ring.":"Измените поисковый запрос или фильтры.",
    "Topshiriqni o‘chirish":"Удалить задание",
    "Arizalar holatini kuzating va boshqaring.":"Отслеживайте и управляйте статусом заявок.",
    "Kelgan arizalar":"Входящие заявки",
    "Amallar":"Действия",
    "Qabul":"Принять",
    "Rad etish":"Отклонить",
    "Faol foydalanuvchi":"Активный пользователь",
    "Ro‘yxatdan o‘tgan":"Дата регистрации",
    "Platforma a’zosi":"Участник платформы",
    "Umumiy sozlamalar":"Общие настройки",
    "Til va kunduzgi/kechki rejimni har bir sahifaning yuqori qismidan boshqarishingiz mumkin.":"Язык и дневной/ночной режим можно менять в верхней панели на любой странице.",
    "Portfolio haqida":"О портфолио",
    "Sozlamalar":"Настройки",
    "Til va ko‘rinish sozlamalari barcha sahifalar uchun yuqori panelda joylashgan.":"Настройки языка и темы доступны в верхней панели на всех страницах.",
    "Tilni yoki kunduzgi/kechki rejimni istalgan sahifaning yuqori qismidan o‘zgartirishingiz mumkin. Tanlov avtomatik saqlanadi va barcha kabinetlarda bir xil qo‘llanadi.":"Вы можете изменить язык или дневной/ночной режим в верхней панели любой страницы. Выбор сохраняется автоматически и применяется во всех разделах.",
    "Kompaniyalar hali mavjud emas.":"Компании пока отсутствуют.",
    "Portfolio hozircha bo‘sh":"Портфолио пока пусто",
    "Qabul qilingan loyihalarni yakunlab, portfoliongizni shakllantiring.":"Завершайте принятые проекты и пополняйте портфолио.",
    "Yangi loyihalarga ariza yuborishingiz mumkin.":"Вы можете откликнуться на новые проекты.",
    "Hozircha topshiriqlar yo‘q":"Пока нет заданий",
    "Hozircha arizalar mavjud emas.":"Пока нет заявок.",
    "Mening arizalarim":"Мои заявки",
    "Qabul qilindi":"Принято",
    "Rad etildi":"Отклонено",
    "Kutilmoqda":"Ожидает",
    "Boshlang‘ich":"Начальный",
    "O‘rta":"Средний",
    "Yuqori":"Высокий",
    "Bekor qilish":"Отмена",
    "Joylashtirish":"Опубликовать",
    "Yangi topshiriq joylash":"Опубликовать новое задание",
    "Topshiriq nomi":"Название задания",
    "Yo‘nalish":"Направление",
    "Qiyinlik darajasi":"Уровень сложности",
    "Tavsif":"Описание",
    "Topshiriq haqida qisqacha...":"Кратко опишите задание...",
    "Muddat":"Срок",
    "Nom va tavsifni kiriting":"Введите название и описание",
    "Siz allaqachon ariza yuborgansiz":"Вы уже отправили заявку",
    "Arizangiz muvaffaqiyatli yuborildi":"Ваша заявка успешно отправлена",
    "Ariza holati yangilandi":"Статус заявки обновлён",
    "Topshiriq joylashtirildi":"Задание опубликовано",
    "Topshiriq o‘chirildi":"Задание удалено",
    "Chiqish":"Выйти"
  },
  en: {
    "BILIMDAN TAJRIBAGA":"FROM KNOWLEDGE TO EXPERIENCE",
    "Kelajagingizni":"Build your future",
    "amaliyotda":"through practice",
    "yarating.":"starting today.",
    "Haqiqiy loyihalar, tajribali mutaxassislar va yangi imkoniyatlar — barchasi bir platformada.":"Real projects, experienced professionals and new opportunities — all on one platform.",
    "So‘rovnoma javoblari":"Survey responses",
    "Asosiy bo‘lim":"Main sections",
    "Til tanlovi":"Language options",
    "Talabalar • Kompaniyalar • Imkoniyatlar":"Students • Companies • Opportunities",
    "Kirish":"Log in",
    "Ro‘yxatdan o‘tish":"Sign up",
    "Qaytganingizdan xursandmiz!":"Welcome back!",
    "Hisobingizga kirish uchun ma’lumotlarni kiriting.":"Enter your details to access your account.",
    "Email manzil":"Email address",
    "Parol":"Password",
    "Parolingiz":"Your password",
    "Tizimga kirish":"Log in",
    "Hisob yaratish":"Create an account",
    "Platformaga qo‘shiling va imkoniyatlardan foydalaning.":"Join the platform and explore new opportunities.",
    "To‘liq ism":"Full name",
    "Ism Familiya":"First and last name",
    "Kamida 6 ta belgi":"At least 6 characters",
    "Hisob turi":"Account type",
    "Talaba":"Student",
    "Kompaniya":"Company",
    "Davom etish orqali platformadan foydalanish shartlariga rozilik bildirasiz.":"By continuing, you agree to the platform's terms of use.",
    "ISH MAYDONI":"WORKSPACE",
    "Yangi imkoniyatlar":"New opportunities",
    "Bilimingizni amaliyotda sinab ko‘ring.":"Put your knowledge into practice.",
    "Loyihalarni ko‘rish":"Explore projects",
    "Bosh sahifa":"Dashboard",
    "Joylangan topshiriqlar":"Posted tasks",
    "Talabalar":"Students",
    "Foydalanuvchilar":"Users",
    "Faollik ko‘rsatkichi":"Activity indicator",
    "Yangilangan ma’lumot":"Updated information",
    "Platforma bo‘yicha":"Across the platform",
    "Faollik statistikasi":"Activity statistics",
    "So‘nggi 6 oy":"Last 6 months",
    "Platformadagi faollik":"Platform activity",
    "Profil to‘liqligi":"Profile completion",
    "Profilingizni to‘ldiring va kompaniyalarga o‘zingiz haqingizda ko‘proq ma’lumot bering.":"Complete your profile so companies can learn more about you.",
    "Profilni tahrirlash":"Edit profile",
    "Bilimingizni haqiqiy loyihalarda sinab ko‘ring.":"Test your skills on real projects.",
    "Barcha yo‘nalishlar":"All categories",
    "Barcha darajalar":"All levels",
    "Natija topilmadi":"No results found",
    "Qidiruv yoki filtrlarni o‘zgartirib ko‘ring.":"Try changing your search or filters.",
    "Topshiriqni o‘chirish":"Delete task",
    "Arizalar holatini kuzating va boshqaring.":"Track and manage application statuses.",
    "Kelgan arizalar":"Incoming applications",
    "Amallar":"Actions",
    "Qabul":"Accept",
    "Rad etish":"Reject",
    "Faol foydalanuvchi":"Active user",
    "Ro‘yxatdan o‘tgan":"Registered",
    "Platforma a’zosi":"Platform member",
    "Umumiy sozlamalar":"General settings",
    "Til va kunduzgi/kechki rejimni har bir sahifaning yuqori qismidan boshqarishingiz mumkin.":"You can change the language and light/dark mode from the top bar on every page.",
    "Portfolio haqida":"About portfolio",
    "Sozlamalar":"Settings",
    "Til va ko‘rinish sozlamalari barcha sahifalar uchun yuqori panelda joylashgan.":"Language and appearance settings are available in the top bar on every page.",
    "Tilni yoki kunduzgi/kechki rejimni istalgan sahifaning yuqori qismidan o‘zgartirishingiz mumkin. Tanlov avtomatik saqlanadi va barcha kabinetlarda bir xil qo‘llanadi.":"Change the language or light/dark mode from the top bar on any page. Your choice is saved automatically and applied throughout the dashboard.",
    "Kompaniyalar hali mavjud emas.":"No companies yet.",
    "Portfolio hozircha bo‘sh":"Your portfolio is empty",
    "Qabul qilingan loyihalarni yakunlab, portfoliongizni shakllantiring.":"Complete accepted projects to build your portfolio.",
    "Yangi loyihalarga ariza yuborishingiz mumkin.":"You can apply to new projects.",
    "Hozircha topshiriqlar yo‘q":"No tasks yet",
    "Hozircha arizalar mavjud emas.":"No applications yet.",
    "Mening arizalarim":"My applications",
    "Qabul qilindi":"Accepted",
    "Rad etildi":"Rejected",
    "Kutilmoqda":"Pending",
    "Boshlang‘ich":"Beginner",
    "O‘rta":"Intermediate",
    "Yuqori":"Advanced",
    "Bekor qilish":"Cancel",
    "Joylashtirish":"Publish",
    "Yangi topshiriq joylash":"Post a new task",
    "Topshiriq nomi":"Task title",
    "Yo‘nalish":"Category",
    "Qiyinlik darajasi":"Difficulty level",
    "Tavsif":"Description",
    "Topshiriq haqida qisqacha...":"Briefly describe the task...",
    "Muddat":"Deadline",
    "Nom va tavsifni kiriting":"Enter a title and description",
    "Siz allaqachon ariza yuborgansiz":"You have already applied",
    "Arizangiz muvaffaqiyatli yuborildi":"Your application was submitted successfully",
    "Ariza holati yangilandi":"Application status updated",
    "Topshiriq joylashtirildi":"Task published",
    "Topshiriq o‘chirildi":"Task deleted",
    "Chiqish":"Log out"
  }
};
function applyTextLanguage(root=document.body, languageOverride=null){
  const lang=languageOverride||current?.lang||document.documentElement.dataset.language||"uz";
  const dict=uiText[lang]||{};
  const reversePairs=[];
  ["ru","en"].forEach(code=>{
    Object.entries(uiText[code]||{}).forEach(([uzValue,translated])=>{
      if(uzValue && translated) reversePairs.push([translated,uzValue]);
    });
  });
  reversePairs.sort((a,b)=>b[0].length-a[0].length);
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  const nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
  const keys=Object.keys(dict).sort((a,b)=>b.length-a.length);
  nodes.forEach(node=>{
    let value=node.nodeValue;
    if(!value.trim()) return;
    let leading=value.match(/^\s*/)?.[0]||"", trailing=value.match(/\s*$/)?.[0]||"";
    let core=value.trim();
    // Always normalize known RU/EN phrases back to Uzbek first. This makes UZ reversible.
    reversePairs.forEach(([translated,uzValue])=>{
      if(core===translated) core=uzValue;
      else if(core.includes(translated)) core=core.split(translated).join(uzValue);
    });
    if(lang!=="uz"){
      if(dict[core]) core=dict[core];
      else keys.forEach(k=>{if(core.includes(k))core=core.split(k).join(dict[k]);});
    }
    node.nodeValue=leading+core+trailing;
  });
  root.querySelectorAll("input[placeholder],textarea[placeholder],input[aria-label],button[aria-label],[title]").forEach(el=>{
    ["placeholder","aria-label","title"].forEach(attr=>{
      const v=el.getAttribute(attr); if(!v)return;
      let normalized=v;
      reversePairs.forEach(([translated,uzValue])=>{
        if(normalized===translated) normalized=uzValue;
        else if(normalized.includes(translated)) normalized=normalized.split(translated).join(uzValue);
      });
      if(lang!=="uz"&&dict[normalized]) normalized=dict[normalized];
      el.setAttribute(attr,normalized);
    });
  });
  if(languageOverride) root.querySelectorAll("select#publicLanguage").forEach(el=>el.value=lang);
  document.documentElement.lang=lang;
}
function applyAuthLanguage(){
  const lang=$("#authLang")?.value||"uz";
  document.documentElement.dataset.language=lang;
  applyTextLanguage($("#authView"));
  const select=$("#authLang");
  if(select){select.options[0].text="O‘zbekcha";select.options[1].text="Русский";select.options[2].text="English";}
}
const previousLoginForLocalization=login;
login=function(u){
  u.lang=$("#authLang")?.value||u.lang||"uz";
  previousLoginForLocalization(u);
  syncGlobalPreferences();
  applyTextLanguage(document.body);
};
// Authentication language changes are handled by the stable listener below.

/* Re-render from the original language source when switching languages, preventing mixed or stuck translations. */
const originalAuthMarkup = $("#authView").innerHTML;
const baseRenderPage = renderPage;
renderPage = function(){
  baseRenderPage();
  applyTextLanguage($("#pageContent"));
  applyTextLanguage($("#sidebar"));
};
const baseApplyAuthLanguage = applyAuthLanguage;
applyAuthLanguage = function(){
  $("#authView").innerHTML=originalAuthMarkup;
  // Reconnect authentication controls because the auth markup has been restored.
  $$(".auth-tab").forEach(b=>b.addEventListener("click",()=>switchAuth(b.dataset.auth)));
  $$(".show-pass").forEach(b=>b.addEventListener("click",()=>{let i=$("#"+b.dataset.target);i.type=i.type==="password"?"text":"password"}));
  $("#loginBtn").addEventListener("click",()=>{let email=$("#loginEmail").value.trim().toLowerCase(),pass=$("#loginPassword").value;let u=db.users.find(x=>x.email.toLowerCase()===email&&x.password===pass);if(!u){$("#authMessage").textContent=({uz:"Email yoki parol noto‘g‘ri.",ru:"Неверный email или пароль.",en:"Incorrect email or password."})[$("#authLang").value];return}login(u)});
  $("#registerBtn").addEventListener("click",()=>{let name=$("#regName").value.trim(),email=$("#regEmail").value.trim().toLowerCase(),password=$("#regPassword").value,role=$("#regRole").value;if(!name||!email||password.length<6){$("#authMessage").textContent=({uz:"Barcha maydonlarni to‘ldiring. Parol kamida 6 ta belgidan iborat bo‘lsin.",ru:"Заполните все поля. Пароль должен содержать не менее 6 символов.",en:"Complete all fields. Password must contain at least 6 characters."})[$("#authLang").value];return}if(db.users.some(u=>u.email.toLowerCase()===email)){$("#authMessage").textContent=({uz:"Bu email bilan hisob mavjud.",ru:"Аккаунт с таким email уже существует.",en:"An account with this email already exists."})[$("#authLang").value];return}let u={name,email,password,role,lang:$("#authLang").value,theme:"light"};db.users.push(u);persist();login(u)});
  $("#authLang").value=document.documentElement.dataset.language||"uz";
  // Translate labels from the pristine Uzbek markup.
  applyTextLanguage($("#authView"));
  // Reattach the selector after replacing the markup.
  $("#authLang").addEventListener("change",()=>{document.documentElement.dataset.language=$("#authLang").value;applyAuthLanguage();});
};
// Replace the first auth-language listener with a stable handler that restores source text on every change.
$("#authLang")?.addEventListener("change",()=>{
  document.documentElement.dataset.language=$("#authLang").value;
  applyAuthLanguage();
});
document.addEventListener("change",e=>{
  if(e.target?.id==="globalLanguage" && current){
    current.lang=e.target.value;persist();
    document.documentElement.dataset.language=current.lang;
    go(page);syncGlobalPreferences();applyTextLanguage($("#pageContent"));applyTextLanguage($("#sidebar"));
  }
});

Object.assign(uiText.ru,{
  "IT va dasturlash":"IT и программирование","Marketing va biznes":"Маркетинг и бизнес","Dizayn va kreativ":"Дизайн и творчество","Iqtisodiyot va tahlil":"Экономика и аналитика","Muhandislik va texnika":"Инженерия и техника",
  "Barcha darajalar":"Все уровни","Barcha yo‘nalishlar":"Все направления","Topshiriqlar katalogi":"Каталог заданий","Mening loyihalarim":"Мои проекты","Arizalar":"Заявки","Portfolio":"Портфолио","Mening profilim":"Мой профиль",
  "So‘nggi topshiriqlar":"Последние задания","Barchasini ko‘rish":"Посмотреть все","Mavjud topshiriqlar":"Доступные задания","Yuborilgan arizalar":"Отправленные заявки","Qabul qilingan":"Принято","Yakunlangan loyihalar":"Завершённые проекты",
  "Yuqori":"Высокий","O‘rta":"Средний","Boshlang‘ich":"Начальный","Yangi topshiriq joylash":"Опубликовать новое задание","Foydalanuvchi":"Пользователь","Email":"Эл. почта","Sana":"Дата","Holat":"Статус","Loyiha":"Проект",
  "Profil sozlamalari":"Настройки профиля","Saqlash":"Сохранить","To‘liq ism":"Полное имя","Kompaniyalar":"Компании","Chiqish":"Выйти","Topshiriqlar":"Задания","Faol foydalanuvchi":"Активный пользователь",
  "Yakunlangan ishlaringiz va loyihalaringiz shu yerda ko‘rinadi.":"Здесь отображаются завершённые работы и проекты.","Ariza yuborgan loyihalaringiz va ularning holati.":"Проекты, на которые вы откликнулись, и их статус.",
  "Barcha maydonlarni to‘ldiring. Parol kamida 6 ta belgidan iborat bo‘lsin.":"Заполните все поля. Пароль должен содержать не менее 6 символов.","Bu email bilan hisob mavjud.":"Аккаунт с таким email уже существует.","Email yoki parol noto‘g‘ri.":"Неверный email или пароль."
});
Object.assign(uiText.en,{
  "IT va dasturlash":"IT and programming","Marketing va biznes":"Marketing and business","Dizayn va kreativ":"Design and creative","Iqtisodiyot va tahlil":"Economics and analytics","Muhandislik va texnika":"Engineering and technology",
  "Topshiriqlar katalogi":"Task catalog","Mening loyihalarim":"My projects","Arizalar":"Applications","Portfolio":"Portfolio","Mening profilim":"My profile",
  "So‘nggi topshiriqlar":"Recent tasks","Barchasini ko‘rish":"View all","Mavjud topshiriqlar":"Available tasks","Yuborilgan arizalar":"Applications sent","Qabul qilingan":"Accepted","Yakunlangan loyihalar":"Completed projects",
  "Yuqori":"Advanced","O‘rta":"Intermediate","Boshlang‘ich":"Beginner","Yangi topshiriq joylash":"Post a new task","Foydalanuvchi":"User","Email":"Email","Sana":"Date","Holat":"Status","Loyiha":"Project",
  "Profil sozlamalari":"Profile settings","Saqlash":"Save","To‘liq ism":"Full name","Kompaniyalar":"Companies","Chiqish":"Log out","Topshiriqlar":"Tasks","Faol foydalanuvchi":"Active user",
  "Yakunlangan ishlaringiz va loyihalaringiz shu yerda ko‘rinadi.":"Your completed work and projects will appear here.","Ariza yuborgan loyihalaringiz va ularning holati.":"Projects you have applied to and their status.",
  "Barcha maydonlarni to‘ldiring. Parol kamida 6 ta belgidan iborat bo‘lsin.":"Complete all fields. Password must be at least 6 characters.","Bu email bilan hisob mavjud.":"An account with this email already exists.","Email yoki parol noto‘g‘ri.":"Incorrect email or password."
});


/* Final preference and localization fixes: auth screen also supports theme switching. */
let authTheme = localStorage.getItem("amaliyot_auth_theme") || "light";
function syncAuthTheme(){
  document.body.classList.toggle("dark", authTheme === "dark");
  const b=$("#authTheme");
  if(b){
    b.textContent=authTheme==="dark"?"☀":"☾";
    b.title=authTheme==="dark"?"Kunduzgi rejimga o‘tish":"Kechki rejimga o‘tish";
    b.setAttribute("aria-label",b.title);
  }
}
document.addEventListener("click",e=>{
  if(e.target && (e.target.id==="authTheme" || e.target.closest?.("#authTheme"))){
    authTheme=authTheme==="dark"?"light":"dark";
    localStorage.setItem("amaliyot_auth_theme",authTheme);
    syncAuthTheme();
  }
});
const loginWithAuthTheme=login;
login=function(u){
  u.theme=authTheme;
  loginWithAuthTheme(u);
  syncAuthTheme();
};
const logoutWithAuthTheme=$("#logoutBtn");
if(logoutWithAuthTheme){
  logoutWithAuthTheme.addEventListener("click",()=>{authTheme=localStorage.getItem("amaliyot_auth_theme")||"light";syncAuthTheme();});
}
syncAuthTheme();

/* Complete common interface terms that were previously left untranslated. */
Object.assign(uiText.ru,{
 "EDUBRIDGE · KOMPANIYA ISH MAYDONI":"РАБОЧАЯ ОБЛАСТЬ КОМПАНИИ",
 "TALABA ISH MAYDONI":"РАБОЧАЯ ОБЛАСТЬ СТУДЕНТА",
 "ADMINISTRATOR ISH MAYDONI":"РАБОЧАЯ ОБЛАСТЬ АДМИНИСТРАТОРА",
 "Xush kelibsiz,":"Добро пожаловать,",
 "Loyihalaringizni boshqaring, talabalar arizalarini ko‘rib chiqing va yangi iste’dodlarni kashf eting.":"Управляйте проектами, рассматривайте заявки студентов и находите новые таланты.",
 "Yangi loyiha yaratish":"Создать новый проект",
 "Joylashtirilgan loyihalar":"Опубликованные проекты",
 "Kelgan arizalar":"Входящие заявки",
 "Ko‘rib chiqilmagan":"Не рассмотрено",
 "Talabalar":"Студенты",
 "Barcha loyihalaringiz":"Все ваши проекты",
 "Talabalardan kelib tushgan":"Получено от студентов",
 "Javob kutayotgan arizalar":"Заявки, ожидающие ответа",
 "Ariza yuborgan talabalar":"Студенты, отправившие заявки",
 "Loyihalarim":"Мои проекты",
 "Joylashtirgan loyihalaringiz":"Опубликованные вами проекты",
 "Yangi loyiha":"Новый проект",
 "Loyiha yoki kompaniyani qidiring...":"Поиск проекта или компании...",
 "Barcha loyihalar":"Все проекты",
 "faol loyiha":"активных проектов",
 "Barcha darajalar":"Все уровни",
 "Barcha yo‘nalishlar":"Все направления",
 "O‘z bilim va ko‘nikmalaringizga mos loyihani toping. Filtrlar yordamida qidiruvni aniqlashtiring.":"Найдите проект, соответствующий вашим знаниям и навыкам. Уточните поиск с помощью фильтров.",
 "Kichik biznes uchun moslashuvchan va qulay web-sayt interfeysini ishlab chiqish.":"Разработка удобного и адаптивного интерфейса сайта для малого бизнеса.",
 "Ta’lim mobil ilovasi uchun foydalanuvchi tajribasi va interfeys prototipini tayyorlash.":"Подготовка пользовательского опыта и прототипа интерфейса образовательного мобильного приложения.",
 "Marketing strategiyasi tahlili":"Анализ маркетинговой стратегии",
 "Boshlang‘ich":"Начальный","O‘rta":"Средний","Yuqori":"Высокий",
 "IT va dasturlash":"IT и программирование","Dizayn va kreativ":"Дизайн и творчество","Marketing va biznes":"Маркетинг и бизнес","Iqtisodiyot va tahlil":"Экономика и аналитика","Muhandislik va texnika":"Инженерия и техника",
 "Ariza yuborish":"Отправить заявку","Ariza yuborilgan":"Заявка отправлена",
 "Muddati":"Срок","Muddat":"Срок","Kompaniya":"Компания","Tavsif":"Описание",
 "Yangi topshiriq joylash":"Опубликовать новое задание","Topshiriq nomi":"Название задания",
 "Topshiriq haqida qisqacha...":"Кратко опишите задание...","Joylashtirish":"Опубликовать",
 "Bekor qilish":"Отмена","Qidiruv yoki filtrlarni o‘zgartirib ko‘ring.":"Попробуйте изменить поиск или фильтры.",
 "Hozircha loyihalar mavjud emas.":"Пока нет проектов.","Arizalar holatini kuzating va boshqaring.":"Отслеживайте заявки и управляйте ими.",
 "Tilni o‘zgartirish":"Изменить язык","Kunduzgi rejimga o‘tish":"Переключить на дневной режим","Kechki rejimga o‘tish":"Переключить на ночной режим",
 "Kunduzgi / kechki rejim":"Дневной / ночной режим","Kirish":"Войти","Ro‘yxatdan o‘tish":"Регистрация",
 "Qaytganingizdan xursandmiz!":"С возвращением!","Hisobingizga kirish uchun ma’lumotlarni kiriting.":"Введите данные для входа в аккаунт.",
 "Email manzil":"Электронная почта","Parol":"Пароль","Tizimga kirish":"Войти в систему"
});
Object.assign(uiText.en,{
 "EDUBRIDGE · KOMPANIYA ISH MAYDONI":"COMPANY WORKSPACE",
 "TALABA ISH MAYDONI":"STUDENT WORKSPACE",
 "ADMINISTRATOR ISH MAYDONI":"ADMINISTRATOR WORKSPACE",
 "Xush kelibsiz,":"Welcome,",
 "Loyihalaringizni boshqaring, talabalar arizalarini ko‘rib chiqing va yangi iste’dodlarni kashf eting.":"Manage your projects, review student applications and discover new talent.",
 "Yangi loyiha yaratish":"Create a new project",
 "Joylashtirilgan loyihalar":"Published projects",
 "Kelgan arizalar":"Incoming applications",
 "Ko‘rib chiqilmagan":"Pending review",
 "Talabalar":"Students",
 "Barcha loyihalaringiz":"All your projects",
 "Talabalardan kelib tushgan":"Received from students",
 "Javob kutayotgan arizalar":"Applications awaiting a response",
 "Ariza yuborgan talabalar":"Students who applied",
 "Loyihalarim":"My projects",
 "Joylashtirgan loyihalaringiz":"Projects you have published",
 "Yangi loyiha":"New project",
 "Loyiha yoki kompaniyani qidiring...":"Search project or company...",
 "Barcha loyihalar":"All projects",
 "faol loyiha":"active projects",
 "Barcha darajalar":"All levels",
 "Barcha yo‘nalishlar":"All categories",
 "O‘z bilim va ko‘nikmalaringizga mos loyihani toping. Filtrlar yordamida qidiruvni aniqlashtiring.":"Find a project that matches your knowledge and skills. Refine your search using filters.",
 "Marketing strategiyasi tahlili":"Marketing strategy analysis",
 "Boshlang‘ich":"Beginner","O‘rta":"Intermediate","Yuqori":"Advanced",
 "IT va dasturlash":"IT and programming","Dizayn va kreativ":"Design and creative","Marketing va biznes":"Marketing and business","Iqtisodiyot va tahlil":"Economics and analytics","Muhandislik va texnika":"Engineering and technology",
 "Ariza yuborish":"Apply","Ariza yuborilgan":"Application sent",
 "Muddati":"Deadline","Muddat":"Deadline","Kompaniya":"Company","Tavsif":"Description",
 "Yangi topshiriq joylash":"Post a new task","Topshiriq nomi":"Task title",
 "Topshiriq haqida qisqacha...":"Briefly describe the task...","Joylashtirish":"Publish",
 "Bekor qilish":"Cancel","Qidiruv yoki filtrlarni o‘zgartirib ko‘ring.":"Try changing your search or filters.",
 "Hozircha loyihalar mavjud emas.":"No projects yet.","Arizalar holatini kuzating va boshqaring.":"Track and manage applications.",
 "Tilni o‘zgartirish":"Change language","Kunduzgi rejimga o‘tish":"Switch to light mode","Kechki rejimga o‘tish":"Switch to dark mode",
 "Kunduzgi / kechki rejim":"Light / dark mode","Kirish":"Log in","Ro‘yxatdan o‘tish":"Register",
 "Qaytganingizdan xursandmiz!":"Welcome back!","Hisobingizga kirish uchun ma’lumotlarni kiriting.":"Enter your account details to sign in.",
 "Email manzil":"Email address","Parol":"Password","Tizimga kirish":"Sign in"
});

Object.assign(uiText.ru,{
 "TALABA ISH MAYDONI":"РАБОЧАЯ ОБЛАСТЬ СТУДЕНТА",
 "O‘zingizga mos amaliyot loyihalarini toping, ariza yuboring va tajribangizni portfolio orqali namoyish eting.":"Находите подходящие проекты стажировки, отправляйте заявки и демонстрируйте опыт в портфолио.",
 "Loyihalarni ko‘rish":"Посмотреть проекты",
 "Mavjud loyihalar":"Доступные проекты","Katalogdagi topshiriqlar":"Задания в каталоге",
 "Yuborilgan arizalar":"Отправленные заявки","Siz yuborgan murojaatlar":"Ваши отправленные заявки",
 "Ish boshlash mumkin":"Можно начинать работу","Yakunlangan loyihalar":"Завершённые проекты","Portfolio natijalari":"Результаты портфолио",
 "Tavsiya etilgan loyihalar":"Рекомендуемые проекты","Yangi imkoniyatlarni ko‘rib chiqing":"Посмотрите новые возможности",
 "Katalog":"Каталог","Mening arizalarim":"Мои заявки","Arizalaringiz holatini kuzating":"Отслеживайте статус заявок",
 "Barchasi":"Все","Portfolioingizni shakllantiring":"Создайте своё портфолио",
 "Yakunlangan loyihalaringizni bir joyda jamlang.":"Соберите завершённые проекты в одном месте.",
 "Portfolioga o‘tish":"Перейти в портфолио","Batafsil":"Подробнее",
 "Hozircha loyihalar mavjud emas.":"Пока нет проектов.","Yangi loyihalarga ariza yuborishingiz mumkin.":"Вы можете откликнуться на новые проекты."
});
Object.assign(uiText.en,{
 "TALABA ISH MAYDONI":"STUDENT WORKSPACE",
 "O‘zingizga mos amaliyot loyihalarini toping, ariza yuboring va tajribangizni portfolio orqali namoyish eting.":"Find internship projects that suit you, apply, and showcase your experience through your portfolio.",
 "Loyihalarni ko‘rish":"Explore projects",
 "Mavjud loyihalar":"Available projects","Katalogdagi topshiriqlar":"Tasks in catalog",
 "Yuborilgan arizalar":"Applications sent","Siz yuborgan murojaatlar":"Your submitted applications",
 "Ish boshlash mumkin":"Ready to start","Yakunlangan loyihalar":"Completed projects","Portfolio natijalari":"Portfolio results",
 "Tavsiya etilgan loyihalar":"Recommended projects","Yangi imkoniyatlarni ko‘rib chiqing":"Explore new opportunities",
 "Katalog":"Catalog","Mening arizalarim":"My applications","Arizalaringiz holatini kuzating":"Track your applications",
 "Barchasi":"View all","Portfolioingizni shakllantiring":"Build your portfolio",
 "Yakunlangan loyihalaringizni bir joyda jamlang.":"Collect your completed projects in one place.",
 "Portfolioga o‘tish":"Go to portfolio","Batafsil":"Details",
 "Hozircha loyihalar mavjud emas.":"No projects yet.","Yangi loyihalarga ariza yuborishingiz mumkin.":"You can apply to new projects."
});

/* Expanded localization coverage for dashboard labels and project cards. */
Object.assign(uiText.ru,{"Jami foydalanuvchilar": "Всего пользователей", "Ro‘yxatdan o‘tganlar": "Зарегистрированные пользователи", "Talaba hisoblari": "Аккаунты студентов", "Kompaniya hisoblari": "Аккаунты компаний", "Platformadagi loyihalar": "Проекты на платформе", "Platforma boshqaruvi": "Управление платформой", "Foydalanuvchilar, kompaniyalar va amaliyot loyihalarini yagona panel orqali nazorat qiling.": "Управляйте пользователями, компаниями и практическими проектами на одной панели.", "Platformadagi so‘nggi hisoblar": "Последние аккаунты на платформе", "Barchasi": "Все", "Platforma ko‘rsatkichlari": "Показатели платформы", "Umumiy faollik": "Общая активность", "Talabalar ulushi": "Доля студентов", "Kompaniyalar ulushi": "Доля компаний", "Oxirgi joylashtirilgan topshiriqlar": "Последние опубликованные задания", "Platformadagi yangi loyihalar": "Новые проекты платформы", "Katalogni ochish": "Открыть каталог", "Oxirgi topshiriqlar": "Последние задания", "Joylashtirilgan loyihalar": "Опубликованные проекты", "Kelgan arizalar": "Полученные заявки", "Ko‘rib chiqilmagan": "Не рассмотрено", "Javob kutayotgan arizalar": "Заявки, ожидающие ответа", "Talabalardan kelib tushgan": "Получено от студентов", "Yangi loyiha yaratish": "Создать новый проект", "Loyihalarim": "Мои проекты", "Joylashtirgan topshiriqlaringiz holati": "Статус опубликованных вами заданий", "Arizalar holati": "Статус заявок", "Talabalar murojaatlari": "Обращения студентов", "So‘nggi arizalar": "Последние заявки", "Ko‘rish": "Посмотреть", "Talaba ish maydoni": "Рабочая область студента", "Kompaniya ish maydoni": "Рабочая область компании", "Xush kelibsiz,": "Добро пожаловать,", "Loyihalaringizni boshqaring, talabalar arizalarini ko‘rib chiqing va yangi iste’dodlarni kashf eting.": "Управляйте проектами, просматривайте заявки студентов и находите новые таланты.", "Foydalanuvchilar": "Пользователи", "Topshiriqlar": "Задания", "Kompaniyalar": "Компании", "Talabalar": "Студенты", "Kompaniya": "Компания", "Administrator": "Администратор", "IT va dasturlash": "IT и программирование", "Dizayn va kreativ": "Дизайн и творчество", "Marketing va biznes": "Маркетинг и бизнес", "Iqtisodiyot va tahlil": "Экономика и аналитика", "Muhandislik va texnika": "Инженерия и техника", "Talabalar uchun veb-sayt yaratish": "Создание веб-сайта для студентов", "Mobil ilova UX/UI dizayni": "UX/UI-дизайн мобильного приложения", "Marketing strategiyasi tahlili": "Анализ маркетинговой стратегии", "Ma’lumotlar tahlili va vizualizatsiya": "Анализ и визуализация данных", "Elektron qurilma prototipi": "Прототип электронного устройства", "Yuqori": "Высокий", "O‘rta": "Средний", "Boshlang‘ich": "Начальный"});
Object.assign(uiText.en,{"Jami foydalanuvchilar": "Total users", "Ro‘yxatdan o‘tganlar": "Registered users", "Talaba hisoblari": "Student accounts", "Kompaniya hisoblari": "Company accounts", "Platformadagi loyihalar": "Projects on platform", "Platforma boshqaruvi": "Platform management", "Foydalanuvchilar, kompaniyalar va amaliyot loyihalarini yagona panel orqali nazorat qiling.": "Manage users, companies and practical projects from one dashboard.", "Platformadagi so‘nggi hisoblar": "Latest platform accounts", "Barchasi": "View all", "Platforma ko‘rsatkichlari": "Platform metrics", "Umumiy faollik": "Overall activity", "Talabalar ulushi": "Student share", "Kompaniyalar ulushi": "Company share", "Oxirgi joylashtirilgan topshiriqlar": "Recently posted tasks", "Platformadagi yangi loyihalar": "New projects on the platform", "Katalogni ochish": "Open catalog", "Oxirgi topshiriqlar": "Recent tasks", "Joylashtirilgan loyihalar": "Posted projects", "Kelgan arizalar": "Incoming applications", "Ko‘rib chiqilmagan": "Unreviewed", "Javob kutayotgan arizalar": "Applications awaiting a response", "Talabalardan kelib tushgan": "Received from students", "Yangi loyiha yaratish": "Create a new project", "Loyihalarim": "My projects", "Joylashtirgan topshiriqlaringiz holati": "Status of your posted tasks", "Arizalar holati": "Application status", "Talabalar murojaatlari": "Student applications", "So‘nggi arizalar": "Recent applications", "Ko‘rish": "View", "Talaba ish maydoni": "Student workspace", "Kompaniya ish maydoni": "Company workspace", "Xush kelibsiz,": "Welcome,", "Loyihalaringizni boshqaring, talabalar arizalarini ko‘rib chiqing va yangi iste’dodlarni kashf eting.": "Manage your projects, review student applications and discover new talent.", "Foydalanuvchilar": "Users", "Topshiriqlar": "Tasks", "Kompaniyalar": "Companies", "Talabalar": "Students", "Kompaniya": "Company", "Administrator": "Administrator", "IT va dasturlash": "IT and programming", "Dizayn va kreativ": "Design and creative", "Marketing va biznes": "Marketing and business", "Iqtisodiyot va tahlil": "Economics and analytics", "Muhandislik va texnika": "Engineering and technology", "Talabalar uchun veb-sayt yaratish": "Create a website for students", "Mobil ilova UX/UI dizayni": "Mobile app UX/UI design", "Marketing strategiyasi tahlili": "Marketing strategy analysis", "Ma’lumotlar tahlili va vizualizatsiya": "Data analysis and visualization", "Elektron qurilma prototipi": "Electronic device prototype", "Yuqori": "Advanced", "O‘rta": "Intermediate", "Boshlang‘ich": "Beginner"});

Object.assign(uiText.ru,{"Qanday ishlaydi": "Как это работает", "Yo‘nalishlar": "Направления", "Biz haqimizda": "О нас", "Aloqa": "Контакты", "Kirish": "Войти", "Boshlash": "Начать", "TALENT MEETS OPPORTUNITY": "ТАЛАНТ ВСТРЕЧАЕТ ВОЗМОЖНОСТИ", "Bilimingizni": "Превратите знания", "haqiqiy tajribaga": "в реальный опыт", "aylantiring.": "уже сегодня.", "EduBridge — talabalar real kompaniya loyihalarida ishlaydigan, mentor fikrini oladigan va professional portfolio yaratadigan amaliy tajriba ekotizimi.": "EduBridge — экосистема практического опыта, где студенты работают над реальными проектами компаний, получают отзывы наставников и создают профессиональное портфолио.", "Platformaga qo‘shilish": "Присоединиться к платформе", "Qanday ishlashini ko‘ring": "Посмотреть, как это работает", "So‘rovnomada qatnashgan dastlabki auditoriya": "Первые участники опроса", "nafar respondent": "респондентов", "AMALIY KO‘NIKMALAR": "ПРАКТИЧЕСКИЕ НАВЫКИ", "SODDA. AMALIY. NATIJALI.": "ПРОСТО. ПРАКТИЧНО. РЕЗУЛЬТАТИВНО.", "Imkoniyatdan": "От возможности", "natijagacha": "к результату", "Ta’lim va real ish tajribasi orasidagi masofani qisqartiramiz.": "Мы сокращаем разрыв между обучением и реальным опытом работы.", "Profil yarating": "Создайте профиль", "Ko‘nikmalaringiz, qiziqishlaringiz va maqsadlaringizni kiriting.": "Укажите свои навыки, интересы и цели.", "Mos loyihani toping": "Найдите подходящий проект", "Yo‘nalish va darajangizga mos amaliy topshiriqlarni kashf eting.": "Находите практические задания по своему направлению и уровню.", "Amalda bajaring": "Выполняйте на практике", "Kompaniya bilan ishlang, bosqichlarni bajaring va fikr oling.": "Работайте с компанией, выполняйте этапы и получайте обратную связь.", "Portfolio yarating": "Создайте портфолио", "Natijalaringizni jamlang va ko‘nikmalaringizni namoyish qiling.": "Собирайте результаты и демонстрируйте свои навыки.", "O‘Z YO‘LINGIZNI TANLANG": "ВЫБЕРИТЕ СВОЙ ПУТЬ", "Qaysi sohada": "В какой области", "o‘smoqchisiz?": "вы хотите развиваться?", "Turli yo‘nalishlardagi amaliy loyihalar sizni kutmoqda.": "Вас ждут практические проекты в разных направлениях.", "Web, mobile, backend va boshqa texnologiyalar.": "Web, mobile, backend и другие технологии.", "UX/UI, grafik dizayn va kreativ yechimlar.": "UX/UI, графический дизайн и креативные решения.", "Strategiya, kontent va bozor tahlili.": "Стратегия, контент и анализ рынка.", "Ma’lumotlar, vizualizatsiya va tadqiqot.": "Данные, визуализация и исследования.", "Faqat o‘rganmang.": "Не только учитесь.", "Yaratib ko‘ring.": "Попробуйте создавать.", "EduBridge talabalar, kompaniyalar va mentorlarni bitta ekotizimda birlashtiradi. Maqsadimiz — nazariy bilimni amaliy natijaga aylantirish.": "EduBridge объединяет студентов, компании и наставников в одной экосистеме. Наша цель — превратить теоретические знания в практический результат.", "Haqiqiy amaliy topshiriqlar": "Реальные практические задания", "Mutaxassis fikr-mulohazasi": "Обратная связь специалистов", "Natijaga asoslangan portfolio": "Портфолио на основе результатов", "Biz bilan boshlang": "Начните с нами", "Keyingi qadamingiz": "Ваш следующий шаг", "shu yerdan boshlanadi.": "начинается здесь.", "Hamkorlik, kompaniya loyihalari yoki savollar bo‘yicha biz bilan bog‘laning.": "Свяжитесь с нами по вопросам сотрудничества, проектов компаний или другим вопросам.", "EduBridge jamoasi": "Команда EduBridge", "Toshkent, O‘zbekiston": "Ташкент, Узбекистан", "Maxfiylik siyosati · Foydalanish shartlari": "Политика конфиденциальности · Условия использования", "Maxfiylik": "Конфиденциальность", "Barcha huquqlar himoyalangan.": "Все права защищены.", "Talabalar real kompaniya loyihalarida ishlaydigan, mentor fikrini oladigan va professional portfolio yaratadigan amaliy tajriba ekotizimi.": "Экосистема практического опыта, где студенты работают над проектами компаний, получают отзывы наставников и создают портфолио."});
Object.assign(uiText.en,{"Qanday ishlaydi": "How it works", "Yo‘nalishlar": "Categories", "Biz haqimizda": "About us", "Aloqa": "Contact", "Kirish": "Log in", "Boshlash": "Get started", "TALENT MEETS OPPORTUNITY": "TALENT MEETS OPPORTUNITY", "Bilimingizni": "Turn your knowledge", "haqiqiy tajribaga": "into real experience", "aylantiring.": "today.", "EduBridge — talabalar real kompaniya loyihalarida ishlaydigan, mentor fikrini oladigan va professional portfolio yaratadigan amaliy tajriba ekotizimi.": "EduBridge is a practical experience ecosystem where students work on real company projects, receive mentor feedback and build a professional portfolio.", "Platformaga qo‘shilish": "Join the platform", "Qanday ishlashini ko‘ring": "See how it works", "So‘rovnomada qatnashgan dastlabki auditoriya": "Early survey audience", "nafar respondent": "respondents", "AMALIY KO‘NIKMALAR": "PRACTICAL SKILLS", "SODDA. AMALIY. NATIJALI.": "SIMPLE. PRACTICAL. EFFECTIVE.", "Imkoniyatdan": "From opportunity", "natijagacha": "to outcome", "Ta’lim va real ish tajribasi orasidagi masofani qisqartiramiz.": "We bridge the gap between education and real work experience.", "Profil yarating": "Create a profile", "Ko‘nikmalaringiz, qiziqishlaringiz va maqsadlaringizni kiriting.": "Add your skills, interests and goals.", "Mos loyihani toping": "Find a matching project", "Yo‘nalish va darajangizga mos amaliy topshiriqlarni kashf eting.": "Discover practical tasks that match your field and level.", "Amalda bajaring": "Put it into practice", "Kompaniya bilan ishlang, bosqichlarni bajaring va fikr oling.": "Work with a company, complete milestones and get feedback.", "Portfolio yarating": "Build a portfolio", "Natijalaringizni jamlang va ko‘nikmalaringizni namoyish qiling.": "Collect your results and showcase your skills.", "O‘Z YO‘LINGIZNI TANLANG": "CHOOSE YOUR PATH", "Qaysi sohada": "Which field", "o‘smoqchisiz?": "do you want to grow in?", "Turli yo‘nalishlardagi amaliy loyihalar sizni kutmoqda.": "Practical projects across different fields are waiting for you.", "Web, mobile, backend va boshqa texnologiyalar.": "Web, mobile, backend and other technologies.", "UX/UI, grafik dizayn va kreativ yechimlar.": "UX/UI, graphic design and creative solutions.", "Strategiya, kontent va bozor tahlili.": "Strategy, content and market research.", "Ma’lumotlar, vizualizatsiya va tadqiqot.": "Data, visualization and research.", "Faqat o‘rganmang.": "Don't just learn.", "Yaratib ko‘ring.": "Try creating.", "EduBridge talabalar, kompaniyalar va mentorlarni bitta ekotizimda birlashtiradi. Maqsadimiz — nazariy bilimni amaliy natijaga aylantirish.": "EduBridge brings students, companies and mentors together in one ecosystem. Our goal is to turn theoretical knowledge into practical outcomes.", "Haqiqiy amaliy topshiriqlar": "Real practical tasks", "Mutaxassis fikr-mulohazasi": "Expert feedback", "Natijaga asoslangan portfolio": "Results-based portfolio", "Biz bilan boshlang": "Get started with us", "Keyingi qadamingiz": "Your next step", "shu yerdan boshlanadi.": "starts here.", "Hamkorlik, kompaniya loyihalari yoki savollar bo‘yicha biz bilan bog‘laning.": "Contact us about partnerships, company projects or questions.", "EduBridge jamoasi": "EduBridge team", "Toshkent, O‘zbekiston": "Tashkent, Uzbekistan", "Maxfiylik siyosati · Foydalanish shartlari": "Privacy policy · Terms of use", "Maxfiylik": "Privacy", "Barcha huquqlar himoyalangan.": "All rights reserved."});

Object.assign(uiText.ru,{"AI Assistant": "AI-помощник", "Jamoaviy ish": "Командная работа", "Ko‘nikma testi": "Оценка навыков", "Talent Radar": "Поиск талантов", "Mentor bron qilish": "Бронирование ментора", "Career Passport": "Карьерный паспорт", "Bugun nimada yordam beray?": "Чем могу помочь сегодня?", "Quyidagi savollardan birini tanlang yoki o‘zingiz yozing.": "Выберите один из вопросов ниже или напишите свой.", "Portfolio g‘oyasi": "Идея для портфолио", "Loyiha rejasi": "План проекта", "O‘rganish rejasi": "План обучения", "Yuborish": "Отправить", "Savolingizni yozing...": "Введите ваш вопрос...", "Jamoa yaratish": "Создать команду", "Jamoa nomi": "Название команды", "Jamoa maqsadi": "Цель команды", "Yangi vazifa": "Новая задача", "Vazifa qo‘shish": "Добавить задачу", "A’zo qo‘shish": "Добавить участника", "Ko‘nikmalar": "Навыки", "Uchrashuv so‘rash": "Запросить встречу", "Mening uchrashuvlarim": "Мои встречи", "Uchrashuv vaqti": "Время встречи", "Tasdiqlash": "Подтвердить", "Rad etish": "Отклонить", "Profilni yangilash": "Обновить профиль", "Qisqacha bio": "Краткая биография", "Ko‘nikmalar (vergul bilan ajrating)": "Навыки (через запятую)", "Qiziqishlar (vergul bilan)": "Интересы (через запятую)", "Saqlash": "Сохранить", "PDF sifatida saqlash / Chop etish": "Сохранить как PDF / Печать", "Oldingi natijalar": "Предыдущие результаты", "Test natijalari hali yo‘q.": "Результатов тестов пока нет.", "Ko‘nikmalar va yakunlangan loyihalar asosida talabalarni kashf eting. Nomzodlar reytingi profil ma’lumotlariga asoslangan.": "Находите студентов по навыкам и завершённым проектам. Рейтинг кандидатов основан на данных профиля.", "Ism yoki ko‘nikma bo‘yicha qidirish": "Поиск по имени или навыкам", "Barcha ko‘nikmalar": "Все навыки", "Mentor profillari demo ma’lumotlar bilan berilgan.": "Профили наставников представлены как демонстрационные данные.", "Yakunlangan loyiha": "Завершённый проект", "Test": "Тест", "Hali kiritilmagan": "Пока не указано"});
Object.assign(uiText.en,{"AI Assistant": "AI Assistant", "Jamoaviy ish": "Team Collaboration", "Ko‘nikma testi": "Skill Assessment", "Talent Radar": "Talent Radar", "Mentor bron qilish": "Mentor Booking", "Career Passport": "Career Passport", "Bugun nimada yordam beray?": "How can I help today?", "Quyidagi savollardan birini tanlang yoki o‘zingiz yozing.": "Choose a prompt below or write your own.", "Portfolio g‘oyasi": "Portfolio idea", "Loyiha rejasi": "Project plan", "O‘rganish rejasi": "Learning plan", "Yuborish": "Send", "Savolingizni yozing...": "Write your question...", "Jamoa yaratish": "Create team", "Jamoa nomi": "Team name", "Jamoa maqsadi": "Team goal", "Yangi vazifa": "New task", "Vazifa qo‘shish": "Add task", "A’zo qo‘shish": "Add member", "Ko‘nikmalar": "Skills", "Uchrashuv so‘rash": "Request a meeting", "Mening uchrashuvlarim": "My meetings", "Uchrashuv vaqti": "Meeting time", "Tasdiqlash": "Confirm", "Rad etish": "Reject", "Profilni yangilash": "Update profile", "Qisqacha bio": "Short bio", "Ko‘nikmalar (vergul bilan ajrating)": "Skills (comma-separated)", "Qiziqishlar (vergul bilan)": "Interests (comma-separated)", "Saqlash": "Save", "PDF sifatida saqlash / Chop etish": "Save as PDF / Print", "Oldingi natijalar": "Previous results", "Test natijalari hali yo‘q.": "No test results yet.", "Ko‘nikmalar va yakunlangan loyihalar asosida talabalarni kashf eting. Nomzodlar reytingi profil ma’lumotlariga asoslangan.": "Discover students based on skills and completed projects. Candidate ranking is based on profile information.", "Ism yoki ko‘nikma bo‘yicha qidirish": "Search by name or skill", "Barcha ko‘nikmalar": "All skills", "Mentor profillari demo ma’lumotlar bilan berilgan.": "Mentor profiles are demo data.", "Yakunlangan loyiha": "Completed projects", "Test": "Test", "Hali kiritilmagan": "Not added yet"});
