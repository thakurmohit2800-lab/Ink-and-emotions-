const $=s=>document.querySelector(s);
const getPosts=()=>(typeof POSTS!=="undefined"?POSTS:[]);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

function groups(){
  const m={};
  getPosts().forEach(p=>{if(p.series){(m[p.series]=m[p.series]||[]).push(p)}});
  Object.values(m).forEach(a=>a.sort((x,y)=>(x.part||0)-(y.part||0)));
  return m;
}

/* ---------- writer form: series + part fields ---------- */
const pub=$("#pub");
pub.insertAdjacentHTML("beforebegin",
  '<label>Series का नाम (अगर यह किसी सीरीज़ का हिस्सा है)</label><input id="sr" list="srl" placeholder="जैसे: रात की कहानी">'+
  '<label>भाग नंबर</label><input id="pt" type="number" min="1" placeholder="1">');
document.body.insertAdjacentHTML("beforeend",'<datalist id="srl"></datalist>');

pub.addEventListener("click",()=>{
  const s=$("#sr").value.trim(),n=parseInt($("#pt").value,10)||0;
  window.__ser=s?{series:s,part:n}:{series:"",part:0};
  if(window.fb&&!window.fb.__w){
    const o=window.fb.save;
    window.fb.save=(d,id)=>o({...d,...(window.__ser||{})},id);
    window.fb.__w=1;
  }
},true);

const ow=window.openWriter;
if(typeof ow==="function"){
  window.openWriter=p=>{
    ow(p);
    $("#sr").value=(p&&p.series)||"";
    $("#pt").value=(p&&p.part)||"";
  };
}
$("#sr").addEventListener("change",()=>{
  const l=groups()[$("#sr").value.trim()];
  if(l&&!$("#pt").value)$("#pt").value=Math.max(...l.map(x=>x.part||0))+1;
});

/* ---------- home: series row ---------- */
const box=document.createElement("div");
box.id="serBox";
const posts=$("#posts");
posts.insertBefore(box,posts.firstChild);

function renderSeries(){
  const m=groups(),names=Object.keys(m);
  $("#srl").innerHTML=names.map(n=>'<option value="'+esc(n)+'">').join("");
  if(!names.length){box.innerHTML="";return}
  box.innerHTML='<div style="font-weight:600;margin:4px 0 10px">📚 सीरीज़</div>'+
    '<div style="display:flex;gap:12px;overflow-x:auto;padding-bottom:16px;scrollbar-width:none">'+
    names.map(n=>'<div class="card" style="flex:none;width:230px" data-s="'+esc(n)+'"><span class="tag">सीरीज़</span><h3 style="font-size:20px">'+esc(n)+'</h3><div class="meta"><span>'+m[n].length+' भाग</span><span>पढ़ना शुरू →</span></div></div>').join("")+
    '</div>';
}
box.onclick=e=>{
  const c=e.target.closest("[data-s]");
  if(!c)return;
  const l=groups()[c.dataset.s];
  if(l&&l.length)location.hash=l[0].id;
};

/* ---------- badge on post cards ---------- */
function badges(){
  const P=getPosts();
  document.querySelectorAll("#grid .card").forEach(c=>{
    if(c.querySelector(".sb"))return;
    const p=P.find(x=>x.id===c.dataset.id);
    if(!p||!p.series)return;
    const d=document.createElement("div");
    d.className="sb";
    d.style.cssText="color:var(--acc);font-size:13px;font-weight:500";
    d.textContent="📚 "+p.series+(p.part?" · भाग "+p.part:"");
    const h=c.querySelector("h3");
    if(h)h.insertAdjacentElement("beforebegin",d);
  });
}
function refresh(){badges();renderSeries()}
new MutationObserver(refresh).observe($("#grid"),{childList:true});
refresh();

/* ---------- reader: parts list + next/prev ---------- */
function readerNav(){
  const sh=$("#sheet"),acts=sh.querySelector(".acts");
  if(!acts||sh.querySelector("#serNav"))return;
  const id=location.hash.slice(1);
  const p=getPosts().find(x=>x.id===id);
  if(!p||!p.series)return;
  const list=groups()[p.series]||[];
  const i=list.findIndex(x=>x.id===id);
  const prev=list[i-1],next=list[i+1];
  const d=document.createElement("div");
  d.id="serNav";
  d.style.cssText="margin-top:26px;padding:16px;border:1px solid var(--line);border-radius:16px;background:var(--soft)";
  d.innerHTML='<div style="font-weight:600;margin-bottom:10px">📚 '+esc(p.series)+'</div>'+
    '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">'+
    list.map(x=>'<button class="chip '+(x.id===id?"on":"")+'" data-g="'+x.id+'">भाग '+(x.part||"?")+'</button>').join("")+
    '</div><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">'+
    (prev?'<button class="btn ghost" data-g="'+prev.id+'">← पिछला भाग</button>':"")+
    (next?'<button class="btn" data-g="'+next.id+'">अगला भाग →</button>':'<span style="color:var(--mute);font-size:14px">अगला भाग जल्द आएगा ✍️</span>')+
    '</div>';
  d.onclick=e=>{
    const b=e.target.closest("[data-g]");
    if(b){location.hash=b.dataset.g;sh.scrollTop=0}
  };
  acts.insertAdjacentElement("beforebegin",d);
}
new MutationObserver(readerNav).observe($("#sheet"),{childList:true});
readerNav();
