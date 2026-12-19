import {initializeApp,getApps,getApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,doc,onSnapshot,setDoc} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const OWNER="mohitink22@gmail.com";
const app=getApps().length?getApp():initializeApp({apiKey:"AIzaSyBHGQnHp-sAiYbmIHJgBztiY66BX4Q_eck",authDomain:"ink-and-emotions.firebaseapp.com",projectId:"ink-and-emotions",storageBucket:"ink-and-emotions.firebasestorage.app",messagingSenderId:"769269134720",appId:"1:769269134720:web:7e51337ca0c83053a73d65"});
const auth=getAuth(app),db=getFirestore(app);

const st=document.createElement("style");
st.textContent=".dpw{display:flex;flex-direction:column;align-items:center;gap:10px;margin-bottom:20px}.dp{width:128px;height:128px;border-radius:50%;background:var(--soft) center/cover no-repeat;border:4px solid var(--card);box-shadow:0 10px 28px -10px rgba(0,0,0,.45);display:grid;place-items:center;font-size:46px}";
document.head.appendChild(st);

const hero=document.querySelector(".hero");
const w=document.createElement("div");
w.className="dpw";
w.innerHTML='<div class="dp" id="dpimg">✍️</div><label class="btn ghost" id="dpbtn" style="cursor:pointer;display:none">📷 फोटो बदलें<input type="file" accept="image/*" id="dpf" style="display:none"></label>';
hero.insertBefore(w,hero.firstChild);

const img=document.getElementById("dpimg"),btn=document.getElementById("dpbtn"),inp=document.getElementById("dpf");
const say=m=>{if(window.toast)window.toast(m)};

function shrink(file){
  return new Promise((ok,no)=>{
    const r=new FileReader();
    r.onload=()=>{
      const i=new Image();
      i.onload=()=>{
        const s=360,c=document.createElement("canvas");
        c.width=c.height=s;
        const m=Math.min(i.width,i.height);
        c.getContext("2d").drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,s,s);
        ok(c.toDataURL("image/jpeg",0.85));
      };
      i.onerror=no;
      i.src=r.result;
    };
    r.onerror=no;
    r.readAsDataURL(file);
  });
}

inp.onchange=async()=>{
  const f=inp.files[0];
  if(!f)return;
  try{
    const url=await shrink(f);
    await setDoc(doc(db,"settings","profile"),{photo:url});
    say("फोटो बदल गई ✅");
  }catch(e){
    say("फोटो नहीं बदली: "+(e.code||e.message));
  }
  inp.value="";
};

onSnapshot(doc(db,"settings","profile"),s=>{
  const p=s.exists()?s.data().photo:null;
  if(p){img.style.backgroundImage="url("+p+")";img.textContent="";}
},()=>{});

onAuthStateChanged(auth,u=>{
  btn.style.display=(u&&u.email===OWNER)?"inline-block":"none";
});
