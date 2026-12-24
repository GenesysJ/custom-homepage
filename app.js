(() => {
"use strict";
const cfg = window.ORBIT_CONFIG || {}, services = Array.isArray(cfg.services) ? cfg.services : [], seasonal = window.ORBIT_SEASONAL;
const SENSITIVE_QUERY_KEYS = new Set([
  "token", "accesstoken", "refreshtoken", "apikey", "xapikey",
  "password", "passwd", "secret", "authorization", "auth",
  "clientsecret", "signature", "sig"
]);
const $ = s => document.querySelector(s), queryAll = s => [...document.querySelectorAll(s)];
const storage = {
  get(k,d){try{return localStorage.getItem(k) ?? d}catch{return d}},
  set(k,v){try{localStorage.setItem(k,v)}catch{}}
};
const lex = {
fr:{workspace:"ESPACE",management:"GESTION",navHome:"Accueil",navFavorites:"Favoris",navMedia:"Média & photos",navProductivity:"Productivité",navAutomation:"Automatisation",navSecurity:"Sécurité",navAdmin:"Zone admin",navInfrastructure:"Infrastructure",privateSpace:"Espace privé",privateSpaceDesc:"Accès selon vos droits",portalReady:"Portail prêt",breadcrumbHome:"Accueil",heroEyebrow:"VOTRE UNIVERS NUMÉRIQUE",heroLine1:"Tout votre monde.",heroLine2:"Un seul portail.",heroDescription:"Un aperçu élégant de vos espaces numériques, avec des cartes fictives sans service connecté.",heroMeta:"Catalogue de démonstration — aucune intégration externe.",welcomeBack:"BON RETOUR",morning:"Bonjour",afternoon:"Bon après-midi",evening:"Bonsoir",welcomeSubtitle:"Explorez les espaces de démonstration ci-dessous.",availableServices:"Services accessibles",yourFavorites:"Vos favoris",searchPlaceholder:"Rechercher un service…",filterBy:"TRIER PAR",sortRecommended:"Recommandés",sortAZ:"A → Z",curated:"VOTRE SÉLECTION",pinnedTitle:"Vos favoris",catalogEyebrow:"VOTRE ÉCOSYSTÈME",serviceSubtitle:"Cartes fictives — aucun service externe n’est connecté.",emptyTitle:"Aucun service trouvé",emptyText:"Essayez un autre mot-clé ou changez de catégorie.",emptyFavoritesTitle:"Pas encore de favoris",emptyFavoritesText:"Utilisez l'étoile sur une carte pour l'ajouter ici.",adminCalloutTitle:"Espace réservé aux administrateurs",adminCalloutText:"Les outils de gestion sont masqués pour cette session.",footerText:"Interface de démonstration, sans services connectés.",footerSecure:"Aucune intégration externe",categoryAll:"Tout",categoryMedia:"Média",categoryProductivity:"Productivité",categoryAutomation:"Automatisation",categorySecurity:"Sécurité",categoryInfrastructure:"Infrastructure",categoryAdmin:"Administration",demoLabel:"DÉMO",demoUnavailable:"Aperçu uniquement",open:"Ouvrir",favoriteAdd:"Ajouter aux favoris",favoriteRemove:"Retirer des favoris",allCrumb:"Tous les services",favCrumb:"Favoris",mediaCrumb:"Média & photos",automationCrumb:"Automatisation",productivityCrumb:"Productivité",securityCrumb:"Sécurité",adminCrumb:"Zone admin",infraCrumb:"Infrastructure",restricted:"Accès administrateur requis",noUrl:"URL à configurer"},
en:{workspace:"WORKSPACE",management:"MANAGEMENT",navHome:"Home",navFavorites:"Favorites",navMedia:"Media & photos",navProductivity:"Productivity",navAutomation:"Automation",navSecurity:"Security",navAdmin:"Admin area",navInfrastructure:"Infrastructure",privateSpace:"Private space",privateSpaceDesc:"Access based on your role",portalReady:"Portal ready",breadcrumbHome:"Home",heroEyebrow:"YOUR DIGITAL UNIVERSE",heroLine1:"Your whole world.",heroLine2:"One portal.",heroDescription:"A polished preview of your digital spaces, with fictional cards and no connected services.",heroMeta:"Demo catalogue — no external integrations.",welcomeBack:"WELCOME BACK",morning:"Good morning",afternoon:"Good afternoon",evening:"Good evening",welcomeSubtitle:"Explore the demo spaces below.",availableServices:"Available services",yourFavorites:"Your favorites",searchPlaceholder:"Search a service…",filterBy:"SORT BY",sortRecommended:"Recommended",sortAZ:"A → Z",curated:"YOUR COLLECTION",pinnedTitle:"Your favorites",catalogEyebrow:"YOUR ECOSYSTEM",serviceSubtitle:"Fictional cards — no external service is connected.",emptyTitle:"No service found",emptyText:"Try another keyword or choose another category.",emptyFavoritesTitle:"No favorites yet",emptyFavoritesText:"Use the star on a card to save it here.",adminCalloutTitle:"Administrator area",adminCalloutText:"Management tools are hidden for this session.",footerText:"Demo interface with no connected services.",footerSecure:"No external integrations",categoryAll:"All",categoryMedia:"Media",categoryProductivity:"Productivity",categoryAutomation:"Automation",categorySecurity:"Security",categoryInfrastructure:"Infrastructure",categoryAdmin:"Administration",demoLabel:"DEMO",demoUnavailable:"Preview only",open:"Open",favoriteAdd:"Add to favorites",favoriteRemove:"Remove from favorites",allCrumb:"All services",favCrumb:"Favorites",mediaCrumb:"Media & photos",automationCrumb:"Automation",productivityCrumb:"Productivity",securityCrumb:"Security",adminCrumb:"Admin area",infraCrumb:"Infrastructure",restricted:"Administrator access required",noUrl:"Configure URL"}
};
let lang = storage.get("orbit-language","fr")==="en"?"en":"fr";
let theme = storage.get("orbit-theme","dark")==="light"?"light":"dark";
let view="all", category="all", session={role:"user",name:"Utilisateur"};
let favorites=new Set();
try{const v=JSON.parse(storage.get("orbit-favorites","[]"));if(Array.isArray(v))favorites=new Set(v.filter(x=>typeof x==="string"))}catch{}
const t=k=>lex[lang][k]||k;
const categoryIds=["all","media","productivity","automation","security","infrastructure"];
const viewCategories={media:"media",productivity:"productivity",automation:"automation",security:"security",infrastructure:"infrastructure"};
const crumbs={all:"allCrumb",favorites:"favCrumb",media:"mediaCrumb",productivity:"productivityCrumb",automation:"automationCrumb",security:"securityCrumb",admin:"adminCrumb",infrastructure:"infraCrumb"};
function text(selector,value){const n=$(selector);if(n)n.textContent=value}
function translate(){
 document.documentElement.lang=lang;
 queryAll("[data-i18n]").forEach(n=>n.textContent=t(n.dataset.i18n));
 queryAll("[data-i18n-placeholder]").forEach(n=>n.placeholder=t(n.dataset.i18nPlaceholder));
 text("#languageFlag",lang==="fr"?"🇫🇷":"🇬🇧");text("#languageCode",lang.toUpperCase());
 $("#sortSelect").setAttribute("aria-label",lang==="fr"?"Trier les services":"Sort services");
 $("#languageToggle").setAttribute("aria-label",lang==="fr"?"Switch to English":"Passer en français");
 $("#themeToggle").setAttribute("aria-label",lang==="fr"?"Changer de thème":"Change theme");
 $("#sceneToolbar").setAttribute("aria-label",lang==="fr"?"Contrôle du décor":"Scene controls");
 $("#mobileMenu").setAttribute("aria-label",lang==="fr"?"Ouvrir le menu":"Open navigation");
 renderCategories();render();refreshScene();greeting();
}
function setTheme(){
 document.documentElement.dataset.theme=theme;
 text("#themeGlyph",theme==="dark"?"☼":"☾");
 $("#themeToggle").title=lang==="fr"
  ?(theme==="dark"?"Passer au thème clair":"Passer au thème sombre")
  :(theme==="dark"?"Switch to light theme":"Switch to dark theme");
 storage.set("orbit-theme",theme);
}
function urlFor(raw){
 if(typeof raw!=="string"||!raw.trim())return "";
 try{
  const u=new URL(raw.replaceAll("{NAS_HOST}",String(cfg.nasHost||"nas.local")));
  if(!["http:","https:"].includes(u.protocol)||u.username||u.password)return "";
  if([...u.searchParams.keys()].some(key=>SENSITIVE_QUERY_KEYS.has(key.toLowerCase().replace(/[-_]/g, ""))))return "";
  return u.href;
 }catch{return ""}
}
function allowed(s){return (Array.isArray(s.roles)?s.roles:["user"]).includes(session.role)||(session.role==="admin"&&(s.roles||[]).includes("user"))}
function listServices(){
 let list=services.filter(allowed);
 if(view==="favorites")list=list.filter(s=>favorites.has(s.id));
 else if(view==="admin"&&session.role!=="admin")list=[];
 else if(viewCategories[view])list=list.filter(s=>s.category===viewCategories[view]);
 else if(view==="all"&&category!=="all")list=list.filter(s=>s.category===category);
 const q=$("#serviceSearch").value.trim().toLocaleLowerCase(lang);
 if(q)list=list.filter(s=>[s.name,s.id,s.description&&s.description[lang],s.category].filter(Boolean).join(" ").toLocaleLowerCase(lang).includes(q));
 if($("#sortSelect").value==="az")list=[...list].sort((a,b)=>a.name.localeCompare(b.name,lang));
 return list;
}
function card(s){
 const el=document.createElement("article");el.className="service-card";
 el.style.setProperty("--service-accent",/^#[0-9a-f]{6}$/i.test(s.accent||"")?s.accent:"#9b8cff");
 const top=document.createElement("div");top.className="card-top";
 const icon=document.createElement("span");icon.className="service-icon";icon.textContent=s.icon||"✦";icon.setAttribute("aria-hidden","true");
 const cat=document.createElement("small");cat.className="service-category";cat.textContent=t("category"+(s.category||"all").charAt(0).toUpperCase()+(s.category||"all").slice(1));top.append(icon,cat);
 if(s.demo){const demo=document.createElement("small");demo.className="demo-badge";demo.textContent=t("demoLabel");top.append(demo)}
 const title=document.createElement("h4");title.textContent=s.name;
 const desc=document.createElement("p");desc.textContent=(s.description&&s.description[lang])||"";
 const actions=document.createElement("div");actions.className="service-actions";
 const href=s.demo?"":urlFor(s.url),open=document.createElement(href?"a":"span");open.className="open-service";open.textContent=s.demo?t("demoUnavailable"):href?t("open")+" ↗":t("noUrl");
 if(href){open.href=href;open.target="_blank";open.rel="noopener noreferrer";open.setAttribute("aria-label",t("open")+" "+s.name)}else open.classList.add("disabled");
 const fav=document.createElement("button");fav.className="favorite-button"+(favorites.has(s.id)?" is-favorite":"");fav.type="button";fav.textContent=favorites.has(s.id)?"★":"☆";fav.title=favorites.has(s.id)?t("favoriteRemove"):t("favoriteAdd");fav.setAttribute("aria-label",(favorites.has(s.id)?t("favoriteRemove"):t("favoriteAdd"))+": "+s.name);fav.setAttribute("aria-pressed",String(favorites.has(s.id)));fav.addEventListener("click",()=>toggleFavorite(s.id));
 actions.append(open,fav);el.append(top,title,desc,actions);return el;
}
function renderCategories(){
 const strip=$("#categoryStrip");strip.replaceChildren();strip.hidden=view!=="all";if(strip.hidden)return;
 categoryIds.forEach(id=>{const b=document.createElement("button");b.className="category-chip"+(category===id?" active":"");b.type="button";b.textContent=t("category"+id.charAt(0).toUpperCase()+id.slice(1));b.setAttribute("aria-pressed",String(category===id));b.addEventListener("click",()=>{category=id;renderCategories();render()});strip.append(b)});
}
function render(){
 const list=listServices(),isFav=view==="favorites";
 $("#favoritesSection").hidden=!isFav;$("#servicesSection").hidden=isFav;
 const restrictedView=["admin","infrastructure"].includes(view)&&session.role!=="admin";
 $("#adminCallout").hidden=!restrictedView;
 text("#servicesHeading",t(crumbs[view]||"allCrumb"));text("#servicesSubtitle",view==="all"?t("serviceSubtitle"):"");
 text("#currentCrumb",t(crumbs[view]||"allCrumb"));
 $("#serviceGrid").replaceChildren(...list.map(card));$("#emptyState").hidden=list.length>0||isFav||restrictedView;
 text("#servicesCount",String(list.length));
 const shown=services.filter(allowed),saved=shown.filter(s=>favorites.has(s.id));
 text("#availableCount",String(shown.length));text("#favoriteStat",String(saved.length));text("#favCount",String(saved.length));text("#pinnedCount",String(saved.length));
 $("#pinnedGrid").replaceChildren(...saved.map(card));$("#favoritesEmpty").hidden=saved.length>0;
 queryAll(".nav-link").forEach(n=>{
  const active=n.dataset.view===view;
  n.classList.toggle("active",active);
  if(active)n.setAttribute("aria-current","page");else n.removeAttribute("aria-current");
 });
}
function toggleFavorite(id){if(favorites.has(id))favorites.delete(id);else favorites.add(id);storage.set("orbit-favorites",JSON.stringify([...favorites]));render();notify(lang==="fr"?"Favoris mis à jour":"Favorites updated")}
let toastTimer;
function notify(s){const el=$("#toast");el.textContent=s;el.classList.add("visible");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("visible"),2200)}
function greeting(){
 const h=new Date().getHours();
 text("#greeting",t(h<12?"morning":h<18?"afternoon":"evening"));
 text("#welcomeName",session.name);
 text("#userAvatar",(session.name.trim()[0]||"U").toUpperCase());
 text("#roleName",session.role.toUpperCase());
 $("#adminLock").hidden=session.role==="admin";
 queryAll("[data-admin-only]").forEach(node=>{node.hidden=session.role!=="admin"});
}
async function loadSession(){
 try{const r=await fetch("/api/session",{headers:{Accept:"application/json"},cache:"no-store"});if(r.ok){const d=await r.json();session={role:d.role==="admin"?"admin":"user",name:typeof d.name==="string"&&d.name.trim()?d.name.trim().slice(0,40):"Utilisateur"}}}catch{}
 greeting();render();
}
const seasons=["spring","summer","autumn","winter"],periods=["sunrise","day","sunset","night"];
const labels={fr:{spring:"Printemps",summer:"Été",autumn:"Automne",winter:"Hiver",sunrise:"Aube",day:"Journée",sunset:"Coucher du soleil",night:"Nuit"},en:{spring:"Spring",summer:"Summer",autumn:"Autumn",winter:"Winter",sunrise:"Sunrise",day:"Daytime",sunset:"Sunset",night:"Night"}};
const emoji={sunrise:"🌅",day:"🧺",sunset:"🌇",night:"🌌"};
let autoScene=true,sceneIndex=0,manualScene=null,currentSceneKey="",currentSceneVariant=-1;
function applyScene(s,p,variant){
  const hero=$("#heroImage"),panel=$("#heroPanel"),key=s+"-"+p,sceneKey=key+"-"+variant;
  if(hero.dataset.scene!==sceneKey){
    hero.onerror=()=>panel.classList.add("scene-image-failed");
    hero.onload=()=>panel.classList.remove("scene-image-failed");
    hero.src=seasonal.sceneUrl(s,p,variant);
    hero.dataset.scene=sceneKey;
    hero.classList.remove("scene-arrive");
    requestAnimationFrame(()=>hero.classList.add("scene-arrive"));
  }
  panel.style.setProperty("--scene-tint",seasonal.sceneTint(s,p));
  const source=seasonal.sceneSource(variant);
  text("#sceneCredit",(lang==="fr"?"Photo locale : ":"Local photo: ")+source.title+" — "+source.author+" · Pexels");
  text("#sceneIcon",emoji[p]);text("#scenePeriod",labels[lang][p]);text("#sceneSeason",labels[lang][s]);
  text("#sceneClock",new Intl.DateTimeFormat(lang==="fr"?"fr-FR":"en-GB",{hour:"2-digit",minute:"2-digit"}).format(new Date()));
  text("#sceneAuto",autoScene?"AUTO":(lang==="fr"?"MANUEL":"MANUAL"));
  $("#sceneAuto").setAttribute("aria-pressed",String(autoScene));
  $("#sceneAuto").title=autoScene
   ?(lang==="fr"?"Changement automatique activé":"Automatic scene changes enabled")
   :(lang==="fr"?"Revenir au décor automatique":"Return to automatic scenes");
}
function refreshScene(forceRandom=false){
 if(cfg.seasonalBackgrounds&&cfg.seasonalBackgrounds.enabled===false)return;
 const d=new Date(),s=seasonal.seasonAt(d,cfg.seasonalBackgrounds&&cfg.seasonalBackgrounds.hemisphere||"north"),p=seasonal.periodAt(d);
 if(autoScene){manualScene={season:s,period:p};sceneIndex=seasons.indexOf(s)*4+periods.indexOf(p)}
 const chosen=manualScene||{season:s,period:p},key=chosen.season+"-"+chosen.period;
 if(forceRandom||key!==currentSceneKey){
  currentSceneVariant=seasonal.chooseSceneVariant(Math.random,key===currentSceneKey?currentSceneVariant:-1);
  currentSceneKey=key;
 }
 applyScene(chosen.season,chosen.period,currentSceneVariant);
}
function stepScene(n){autoScene=false;sceneIndex=(sceneIndex+n+16)%16;manualScene={season:seasons[Math.floor(sceneIndex/4)],period:periods[sceneIndex%4]};refreshScene()}
function bind(){
 queryAll(".nav-link").forEach(b=>b.addEventListener("click",()=>{
  view=b.dataset.view;category="all";$("#serviceSearch").value="";
  $("#sidebar").classList.remove("open");$("#mobileMenu").setAttribute("aria-expanded","false");
  renderCategories();render();
  if(["admin","infrastructure"].includes(view)&&session.role!=="admin")notify(t("restricted"));
 }));
 $("#serviceSearch").addEventListener("input",render);$("#sortSelect").addEventListener("change",render);
 $("#languageToggle").addEventListener("click",()=>{lang=lang==="fr"?"en":"fr";storage.set("orbit-language",lang);translate();setTheme()});
 $("#themeToggle").addEventListener("click",()=>{theme=theme==="dark"?"light":"dark";setTheme()});
 $("#mobileMenu").addEventListener("click",()=>{
  const open=$("#sidebar").classList.toggle("open");
  $("#mobileMenu").setAttribute("aria-expanded",String(open));
 });
 document.addEventListener("click",event=>{
  if($("#sidebar").classList.contains("open")&&!$("#sidebar").contains(event.target)&&!$("#mobileMenu").contains(event.target)){
   $("#sidebar").classList.remove("open");$("#mobileMenu").setAttribute("aria-expanded","false");
  }
 });
 $("#sceneAuto").addEventListener("click",()=>{autoScene=!autoScene;if(autoScene)manualScene=null;refreshScene(autoScene)});
 $("#scenePrev").addEventListener("click",()=>stepScene(-1));$("#sceneNext").addEventListener("click",()=>stepScene(1));
 document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("#serviceSearch").focus()}if(e.key==="/"&&!["INPUT","TEXTAREA"].includes(document.activeElement.tagName)){e.preventDefault();$("#serviceSearch").focus()}if(e.key==="Escape"){$("#sidebar").classList.remove("open");$("#mobileMenu").setAttribute("aria-expanded","false")}});
}
function init(){setTheme();translate();bind();loadSession();refreshScene();greeting();setInterval(()=>{refreshScene();greeting()},60000);render()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();