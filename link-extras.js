"use strict";
/* LINK add-on. Needs the main site script to load first. Prices live in api/catalogue.json */
(function(){
const R=n=>"R"+Number(n).toLocaleString("en-ZA");
const E=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let CAT={}, bag=[];
try{bag=JSON.parse(localStorage.getItem("link-bag")||"[]")}catch(e){}
const save=()=>{try{localStorage.setItem("link-bag",JSON.stringify(bag))}catch(e){}; paint();};

/* ---- favicon ---- */
document.querySelectorAll("link[rel*='icon']").forEach(l=>l.remove());
[["icon","image/x-icon","/favicon.ico"],["icon","image/png","/assets/favicon-32.png","32x32"],["apple-touch-icon","","/assets/favicon-180.png"]].forEach(a=>{
  const l=document.createElement("link");l.rel=a[0];if(a[1])l.type=a[1];l.href=a[2];if(a[3])l.sizes=a[3];document.head.appendChild(l);});

/* ---- logo in header ---- */
document.querySelectorAll(".brand-symbol").forEach(s=>{s.innerHTML='<img src="/assets/link-logo.png" alt="LINK logo">';});

/* ---- hero video ---- */
const hero=document.getElementById("link-doodle-hero");
if(hero) hero.innerHTML='<div class="hero-video"><video autoplay muted loop playsinline preload="auto" poster="/assets/link-intro-poster.jpg" aria-label="LINK brand film"><source src="/assets/link-intro.mp4" type="video/mp4"></video></div>';
const vid=document.querySelector(".hero-video video");
if(vid){vid.muted=true;const p=vid.play();if(p&&p.catch)p.catch(()=>document.addEventListener("touchstart",()=>vid.play(),{once:true}));}

/* ---- bag button + panels ---- */
document.body.insertAdjacentHTML("beforeend",
'<button class="bag-fab" id="lx-fab">Bag<b id="lx-count">0</b></button>'+
'<div class="lx-overlay" id="lx-bag"><div class="lx-panel"><button class="lx-close" data-close>&times;</button><h2>Your bag</h2><div id="lx-lines"></div></div></div>'+
'<div class="lx-overlay" id="lx-co"><div class="lx-panel lx-modal"><button class="lx-close" data-close>&times;</button><h2>Checkout</h2>'+
'<form class="lx-form" id="lx-form"><div class="lx-2"><label>First name *<input name="first" required></label><label>Last name *<input name="last" required></label></div>'+
'<label>Email *<input name="email" type="email" required></label><label>Phone / WhatsApp *<input name="phone" type="tel" required></label>'+
'<label>Business name (optional)<input name="business"></label><label>Notes (optional)<textarea name="notes" rows="3"></textarea></label>'+
'<label class="lx-check"><input type="checkbox" name="ok" required> I agree that LINK may contact me about this order and store my details (POPIA).</label>'+
'<div class="lx-total"><span>Total</span><span id="lx-co-total"></span></div><button class="cta cta-whatsapp" id="lx-pay">Pay securely with Paystack</button><div class="lx-err" id="lx-err"></div></form></div></div>'+
'<div class="lx-overlay" id="lx-done"><div class="lx-panel lx-modal"><button class="lx-close" data-close>&times;</button><h2>Thank you!</h2><p id="lx-done-msg" style="line-height:1.7;font-size:14px"></p></div></div>');
const $=id=>document.getElementById(id), open=id=>$(id).classList.add("show"), shut=()=>document.querySelectorAll(".lx-overlay").forEach(o=>o.classList.remove("show"));
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=shut);
document.querySelectorAll(".lx-overlay").forEach(o=>o.addEventListener("click",e=>{if(e.target===o)shut()}));
$("lx-fab").onclick=()=>{paint();open("lx-bag")};
const total=()=>bag.reduce((s,i)=>s+i.price*i.qty,0);

function paint(){
  $("lx-count").textContent=bag.reduce((s,i)=>s+i.qty,0);
  $("lx-lines").innerHTML=bag.length?bag.map((i,n)=>'<div class="lx-line"><div><strong>'+E(i.name)+'</strong><small>'+R(i.price)+' each</small><button class="lx-rm" data-rm="'+n+'">Remove</button></div><div class="lx-qty"><button data-q="'+n+'" data-d="-1">&minus;</button><span>'+i.qty+'</span><button data-q="'+n+'" data-d="1">+</button></div></div>').join("")+
   '<div class="lx-total"><span>Total</span><span>'+R(total())+'</span></div><button class="cta cta-call" id="lx-go" style="width:100%">Checkout</button>':'<div class="lx-empty">Your bag is empty.</div>';
  $("lx-lines").querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{bag.splice(+b.dataset.rm,1);save()});
  $("lx-lines").querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{const i=bag[+b.dataset.q];i.qty=Math.max(1,Math.min(50,i.qty+ +b.dataset.d));save()});
  const g=$("lx-go"); if(g)g.onclick=()=>{shut();$("lx-co-total").textContent=R(total());open("lx-co")};
}

$("lx-form").onsubmit=async e=>{
  e.preventDefault(); const f=new FormData(e.target), btn=$("lx-pay"), err=$("lx-err"); err.textContent="";
  btn.disabled=true; btn.textContent="Please wait...";
  try{
    const r=await fetch("/api/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
      items:bag.map(i=>({sku:i.sku,qty:i.qty})),
      customer:{first:f.get("first"),last:f.get("last"),email:f.get("email"),phone:f.get("phone"),business:f.get("business"),notes:f.get("notes")}})});
    const d=await r.json(); if(!d.url) throw new Error(d.error||"Something went wrong.");
    location.href=d.url;
  }catch(x){err.textContent=x.message;btn.disabled=false;btn.textContent="Pay securely with Paystack";}
};

/* ---- "Add to bag" on each detail page ---- */
const baseOpen=window.openDetail;
window.openDetail=function(item){
  baseOpen(item);
  const p=CAT[item&&item.id]; if(!p) return;
  const body=document.querySelector("#detail-content .detail-body"); if(!body) return;
  const opts=p.options;
  body.insertAdjacentHTML("afterbegin",'<section class="detail-section buy-box"><h3>Add to your bag</h3><div class="buy-row">'+
   '<div><label>Option<select id="lx-opt">'+opts.map((o,n)=>'<option value="'+n+'">'+E(o.label)+" - "+R(o.price)+'</option>').join("")+'</select></label></div>'+
   '<div class="qty"><label>Qty<input id="lx-qty" type="number" min="1" max="50" value="1"></label></div></div>'+
   '<div class="buy-total" id="lx-sub"></div><button class="cta cta-call" id="lx-add" style="margin-top:8px">Add to bag</button></section>');
  const sub=()=>{const o=opts[+$("lx-opt").value];$("lx-sub").textContent=R(o.price*Math.max(1,+$("lx-qty").value||1))};
  $("lx-opt").onchange=sub; $("lx-qty").oninput=sub; sub();
  $("lx-add").onclick=()=>{
    const o=opts[+$("lx-opt").value], q=Math.max(1,Math.min(50,+$("lx-qty").value||1));
    const ex=bag.find(i=>i.sku===o.sku); ex?ex.qty=Math.min(50,ex.qty+q):bag.push({sku:o.sku,name:p.title+" - "+o.label,price:o.price,qty:q});
    save(); open("lx-bag");
  };
};

/* ---- return from Paystack ---- */
async function afterPay(){
  const u=new URLSearchParams(location.search), ref=u.get("reference")||u.get("trxref");
  if(u.get("checkout")!=="done"||!ref) return;
  history.replaceState({},"",location.pathname);
  let ok=false; try{ok=(await (await fetch("/api/verify?reference="+encodeURIComponent(ref))).json()).paid}catch(e){}
  if(ok){bag=[];save();$("lx-done-msg").innerHTML="Your payment was successful. A confirmation email is on its way, and the LINK team will be in touch shortly.<br><br>Reference: <strong>"+E(ref)+"</strong>"}
  else $("lx-done-msg").textContent="We could not confirm your payment yet. If you were charged, please contact LINK on +27 74 571 8332 and quote reference "+ref+".";
  open("lx-done");
}
fetch("/catalogue.json",{cache:"no-store"}).then(r=>r.json()).then(c=>{CAT=c;paint();afterPay()}).catch(()=>paint());
})();
