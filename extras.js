import {initializeApp,getApps,getApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,doc,onSnapshot,setDoc} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const OWNER="mohitink22@gmail.com";
const SITE="thakurmohit2800-lab.github.io/Ink-and-emotions-";
const app=getApps().length?getApp():initializeApp({apiKey:"AIzaSyBHGQnHp-sAiYbmIHJgBztiY66BX4Q_eck",authDomain:"ink-and-emotions.firebaseapp.com",projectId:"ink-and-emotions",storageBucket:"ink-and-emotions.firebasestorage.app",messagingSenderId:"769269134720",appId:"1:769269134720:web:7e51337ca0c83053a73d65"});
const auth=getAuth(app),db=getFirestore(app);
const say=m=>{if(window.toast)window.toast(m)};
let isOwner=false;

/* ---------- 1) SEARCH ---------- */
const posts=document.getElementById("posts"),chips=document.getElementById("chips"),grid=document.getElementById("grid");
const box=document.createElement("input");
box.type="search";box.id="srch";box.placeholder="🔍 शायरी या शीर्षक खोजें…";box.style.margin="0 0 14px";
posts.insertBefore(box,chips);
const none=document.createElement("p");
none.style.cssText="display:none;text-align:center;color:var(--mute);padding:24px 0";
none.textContent="कुछ नहीं मिला 🔍";
posts.appendChild(none);
function applySearch(){
  const q=box.value.trim().toLowerCase();
  let n=0;
  grid.querySelectorAll(".card").forEach(c=>{
    const ok=!q||c.textContent.toLowerCase().includes(q);
    c.style.display=ok?"":"none";
    if(ok)n++;
  });
  none.style.display=(q&&!n)?"block":"none";
}
box.addEventListener("input",applySearch);
new MutationObserver(applySearch).observe(grid,{childList:true});

/* ---------- 2) BIO ---------- */
const sub=document.querySelector(".hero > p");
const bioWrap=document.createElement("div");
bioWrap.innerHTML='<p id="bioTxt" style="display:none;font-family:\'Tiro Devanagari Hindi\',Georgia,serif;font-size:19px;line-height:1.8;white-space:pre-wrap;color:var(--ink);max-width:520px;margin:0 auto 18px"></p><button class="btn ghost" id="bioBtn" style="display:none;margin:0 auto 18px">✎ Bio बदलें</button>';
sub.insertAdjacentElement("afterend",bioWrap);
const bioTxt=document.getElementById("bioTxt"),bioBtn=document.getElementById("bioBtn");

const bm=document.createElement("div");
bm.className="modal";bm.id="bioM";
bm.innerHTML='<div class="sheet"><button class="x" onclick="closeAll()">×</button><h2>मेरे बारे में</h2><textarea id="bioIn" style="min-height:130px" placeholder="2-3 लाइन में अपने बारे में लिखें"></textarea><button class="btn" id="bioSave">Save करें</button></div>';
document.body.appendChild(bm);
bm.onclick=e=>{if(e.target===bm&&window.closeAll)window.closeAll()};

let bioVal="";
onSnapshot(doc(db,"settings","bio"),s=>{
  bioVal=s.exists()?(s.data().text||""):"";
  bioTxt.textContent=bioVal;
  bioTxt.style.display=bioVal?"block":"none";
  bioBtn.textContent=bioVal?"✎ Bio बदलें":"✎ Bio जोड़ें";
},()=>{});
bioBtn.onclick=()=>{
  document.getElementById("bioIn").value=bioVal;
  document.querySelectorAll(".modal").forEach(m=>m.classList.remove("on"));
  bm.classList.add("on");
};
document.getElementById("bioSave").onclick=async()=>{
  try{
    await setDoc(doc(db,"settings","bio"),{text:document.getElementById("bioIn").value.trim()});
    if(window.closeAll)window.closeAll();
    say("Bio save हो गई ✅");
  }catch(e){say("Bio save नहीं हुई: "+(e.code||e.message))}
};
onAuthStateChanged(auth,u=>{
  isOwner=!!u&&u.email===OWNER;
  bioBtn.style.display=isOwner?"inline-block":"none";
});

/* ---------- 3) POST AS IMAGE ---------- */
function wrapText(g,t,maxW){
  const out=[];
  t.split("\n").forEach(p=>{
    if(!p.trim()){out.push("");return}
    let l="";
    p.split(" ").forEach(w=>{
      const n=l?l+" "+w:w;
      if(g.measureText(n).width>maxW&&l){out.push(l);l=w}else l=n;
    });
    out.push(l);
  });
  return out;
}
async function makeCard(title,text,kind){
  try{await document.fonts.load('48px "Tiro Devanagari Hindi"')}catch(e){}
  const W=1080,H=1350,c=document.createElement("canvas");
  c.width=W;c.height=H;
  const g=c.getContext("2d");
  g.fillStyle="#f7f3ec";g.fillRect(0,0,W,H);
  g.strokeStyle="#b4532a";g.lineWidth=4;g.strokeRect(50,50,W-100,H-100);
  g.textAlign="center";g.textBaseline="alphabetic";
  g.fillStyle="#b4532a";g.font='600 30px Poppins,Arial,sans-serif';
  g.fillText((kind||"").toUpperCase(),W/2,150);
  g.fillStyle="#1f1a17";g.font='54px "Tiro Devanagari Hindi",Georgia,serif';
  g.fillText(title,W/2,235,W-200);
  g.fillStyle="#b4532a";g.fillRect(W/2-40,270,80,4);
  const top=350,bottom=H-250,availH=bottom-top,maxW=W-240;
  let size=58,lines=[],lh=0;
  for(;size>=26;size-=2){
    g.font=size+'px "Tiro Devanagari Hindi",Georgia,serif';
    lines=wrapText(g,text,maxW);lh=size*1.7;
    if(lines.length*lh<=availH)break;
  }
  const maxLines=Math.floor(availH/lh);
  if(lines.length>maxLines){lines=lines.slice(0,maxLines);lines[maxLines-1]+=" …"}
  g.fillStyle="#1f1a17";
  const startY=top+(availH-lines.length*lh)/2+size;
  lines.forEach((l,i)=>g.fillText(l,W/2,startY+i*lh));
  g.fillStyle="#b4532a";g.font='44px "Tiro Devanagari Hindi",Georgia,serif';
  g.fillText("— Mohit Thakur",W/2,H-175);
  g.fillStyle="#7a6f66";g.font='28px Poppins,Arial,sans-serif';
  g.fillText("Ink & Emotions",W/2,H-125);
  g.font='22px Poppins,Arial,sans-serif';
  g.fillText(SITE,W/2,H-90);
  return c;
}
async function shareCard(){
  const sheet=document.getElementById("sheet");
  const title=sheet.querySelector("h2").textContent;
  const text=sheet.querySelector(".body").textContent;
  const kind=(sheet.querySelector(".tag").textContent.split("·")[0]||"").trim();
  say("Image बन रही है…");
  const c=await makeCard(title,text,kind);
  c.toBlob(async b=>{
    const f=new File([b],"ink-and-emotions.png",{type:"image/png"});
    if(navigator.canShare&&navigator.canShare({files:[f]})){
      try{await navigator.share({files:[f],title});return}catch(e){if(e.name==="AbortError")return}
    }
    const a=document.createElement("a");
    a.href=URL.createObjectURL(b);a.download="ink-and-emotions.png";
    document.body.appendChild(a);a.click();a.remove();
    say("Image save हो गई ✅");
  },"image/png");
}
const sheetEl=document.getElementById("sheet");
function addImgBtn(){
  const acts=sheetEl.querySelector(".acts");
  if(!acts||acts.querySelector("#imgBtn"))return;
  const b=document.createElement("button");
  b.className="btn ghost";b.id="imgBtn";b.textContent="🖼 Image बनाएँ";
  b.onclick=shareCard;
  acts.appendChild(b);
}
new MutationObserver(addImgBtn).observe(sheetEl,{childList:true});
addImgBtn();
