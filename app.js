
const sectionMeta = {
 morning:{title:"أذكار الصباح",subtitle:"ابدأ يومك بذكر الله",eyebrow:"ورد الصباح"},
 evening:{title:"أذكار المساء",subtitle:"اختم يومك بذكر الله",eyebrow:"ورد المساء"},
 prayer:{title:"أذكار الصلاة",subtitle:"أذكار ما بعد الصلاة",eyebrow:"بعد الصلاة"},
 ramadan:{title:"أدعية رمضان",subtitle:"أدعية جامعة في أيام الشهر المبارك",eyebrow:"نفحات رمضانية"}
};
const homeView=document.getElementById("homeView"),listView=document.getElementById("listView");
const listEl=document.getElementById("adhkarList");
let currentSection="morning", state={};
const storageKey="zekri-progress-v1";
try{state=JSON.parse(localStorage.getItem(storageKey)||"{}")||{}}catch(e){state={}}
function save(){localStorage.setItem(storageKey,JSON.stringify(state))}
function keyFor(section,index){return section+"-"+index}
function itemsFor(section){return window.ADHKAR_DATA[section]||[]}
function openSection(section){
 currentSection=section;homeView.classList.remove("active");listView.classList.add("active");
 const meta=sectionMeta[section];document.getElementById("sectionTitle").textContent=meta.title;
 document.getElementById("sectionSubtitle").textContent=meta.subtitle;document.getElementById("sectionEyebrow").textContent=meta.eyebrow;
 renderList();window.scrollTo({top:0,behavior:"smooth"});
}
function renderList(){
 const items=itemsFor(currentSection);listEl.innerHTML="";
 document.getElementById("itemsCount").textContent=items.length+" ذكر / دعاء";
 items.forEach(([title,text,count],i)=>{
  const key=keyFor(currentSection,i);const remaining=count>0?(state[key]??count):0;const completed=count>0&&remaining===0;
  const card=document.createElement("article");card.className="dhikr-card"+(completed?" completed":"");card.dataset.index=i;
  const top=document.createElement("div");top.className="dhikr-top";
  const name=document.createElement("span");name.className="dhikr-name";name.textContent=title;
  const number=document.createElement("span");number.className="dhikr-number";number.textContent=count>0?("التكرار المطلوب: "+count):"دعاء";
  top.append(name,number);
  const body=document.createElement("div");body.className="dhikr-text";body.textContent=text;
  card.append(top,body);
  if(count>0){
   const controls=document.createElement("div");controls.className="dhikr-controls";
   const label=document.createElement("span");label.className="repeat-label";label.textContent="المتبقي من التكرار";
   const area=document.createElement("div");area.className="counter-area";
   const value=document.createElement("span");value.className="counter-value";value.textContent=remaining;
   const btn=document.createElement("button");btn.className="counter-btn";btn.textContent=completed?"تم الإكمال ✓":"اضغط للتسبيح";
   btn.disabled=completed;
   btn.addEventListener("click",()=>{const next=Math.max(0,(state[key]??count)-1);state[key]=next;save();renderList()});
   area.append(value,btn);controls.append(label,area);card.append(controls);
  }else{
   const controls=document.createElement("div");controls.className="dhikr-controls";
   const label=document.createElement("span");label.className="repeat-label";label.textContent="اقرأ الدعاء بتدبر";
   const copy=document.createElement("button");copy.className="reset-btn";copy.textContent="نسخ الدعاء";
   copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(text);copy.textContent="تم النسخ ✓"}catch(e){copy.textContent="تعذر النسخ"}});
   controls.append(label,copy);card.append(controls);
  }
  listEl.append(card);
 });
 updateProgress();
}
function updateProgress(){
 const items=itemsFor(currentSection);const counted=items.filter(x=>x[2]>0);
 const done=counted.filter((x,i)=>(state[keyFor(currentSection,items.indexOf(x))]??x[2])===0).length;
 const pct=counted.length?Math.round(done/counted.length*100):0;
 document.getElementById("progressText").textContent=pct+"%";
 document.getElementById("progressBar").style.width=pct+"%";
 document.getElementById("progressCount").textContent=done+" من "+counted.length+" ذكر مكتمل";
 document.getElementById("finishPanel").classList.toggle("hidden",counted.length===0||done!==counted.length);
}
function resetSection(){
 if(!confirm("هل تريد إعادة عدادات هذا القسم إلى البداية؟"))return;
 itemsFor(currentSection).forEach((x,i)=>{delete state[keyFor(currentSection,i)]});save();renderList();
}
function goHome(){listView.classList.remove("active");homeView.classList.add("active");window.scrollTo({top:0,behavior:"smooth"})}
document.querySelectorAll("[data-section]").forEach(btn=>btn.addEventListener("click",()=>openSection(btn.dataset.section)));
document.getElementById("backBtn").addEventListener("click",goHome);
document.getElementById("homeBtn").addEventListener("click",goHome);
document.getElementById("homeBrand").addEventListener("click",e=>{e.preventDefault();goHome()});
document.getElementById("resetBtn").addEventListener("click",resetSection);
document.getElementById("againBtn").addEventListener("click",resetSection);


// PWA installation and offline support
let deferredInstallPrompt = null;
const installButton = document.getElementById("installBtn");
const isIOSDevice = /iphone|ipad|ipod/i.test(window.navigator.userAgent) && !window.MSStream;
const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
if (isStandalone) installButton.hidden = true;
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installButton.hidden = false;
});
window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  installButton.hidden = true;
});
installButton.addEventListener("click", async () => {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
  } else if (isIOSDevice) {
    alert("لتثبيت التطبيق: افتحي الموقع في Safari، واضغطي مشاركة، ثم اختاري إضافة إلى الشاشة الرئيسية.");
  } else {
    alert("لتثبيت ذكري على الكمبيوتر: افتحي الموقع في Google Chrome أو Microsoft Edge بعد رفعه على HTTPS، ثم افتحي قائمة المتصفح ⋮ واختاري (تثبيت ذكري) أو (Apps > Install this site as an app). إذا لم يظهر الخيار، افتحي DevTools > Application > Manifest لمعرفة سبب عدم أهلية الموقع للتثبيت.");
  }
});
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(error => console.error("Service worker registration failed:", error));
  });
}
