"use strict";
(function(){
const el=id=>document.getElementById(id);

/* ---- images: a photo at assets/img/NAME.jpg replaces the illustration ---- */
const pic=(n,alt)=>{const i=new Image();i.className="lk-img";i.alt=alt;i.onerror=()=>{i.onerror=null;i.src="/assets/img/"+n+".svg"};i.src="/assets/img/"+n+".jpg";return i};
const baseResults=window.renderResults;
window.renderResults=function(){
  baseResults();
  const o=el("overview");o.querySelector(".lk-img")?.remove();
  const top=getResults(currentQuery,currentFilter)[0];
  const cat=currentFilter!=="All"?currentFilter:(currentQuery&&top?top.item.category:"All");
  o.prepend(pic("cat-"+cat.toLowerCase().replace(/ /g,"-"),cat));
};
const baseDetail=window.openDetail;
window.openDetail=function(item){baseDetail(item);el("detail-content").prepend(pic(item.id,item.title))};

/* ---- FAQs in the search bar ---- */
const open=new Date()<new Date("2026-12-26T00:00:00+02:00");
const FAQ=[
["What is LINK?","LINK connects local businesses, freelancers, community projects and audiences in Mbombela through services, media and partnerships."],
["How can I register as a freelancer?",'Visit <a href="https://flam.getlinked.co.za" target="_blank" rel="noopener"><u>LINK F.L.A.M</u></a> or send us a message with the Contact button.'],
["Are the Christmas packages still available?",open?"Yes. Christmas Boost is R1,500 once-off and ends on 25 December.":"The 2026 Christmas Boost has ended. Contact us about current packages."]];
["home","results"].forEach(k=>{
  const input=el(k+"-search"),box=el(k+"-suggestions");
  const show=()=>{
    if(input.value.trim())return;
    box.innerHTML='<div class="faq-title">Frequently asked</div>'+FAQ.map(f=>'<button type="button" class="suggestion-item"><img class="lk-sym" src="/assets/link-symbol.svg" alt="">'+f[0]+'</button><div class="faq-answer hidden">'+f[1]+'</div>').join("");
    box.querySelectorAll("button").forEach(b=>b.onclick=e=>{e.stopPropagation();b.nextElementSibling.classList.toggle("hidden")});
    box.classList.add("show");
  };
  ["focus","click","input"].forEach(ev=>input.addEventListener(ev,show));
});

/* ---- contact form ---- */
document.body.insertAdjacentHTML("beforeend",'<div class="lx-overlay" id="lk-contact"><div class="lx-panel lx-modal"><button class="lx-close" type="button">&times;</button><h2>Contact LINK</h2><form class="lx-form" id="lk-form"><label>Name *<input name="name" required></label><label>Email *<input name="email" type="email" required></label><label>Phone / WhatsApp<input name="phone" type="tel"></label><label>Your query *<textarea name="query" rows="5" maxlength="2000" required></textarea></label><input name="website" tabindex="-1" autocomplete="off" style="display:none"><label class="lx-check"><input type="checkbox" required> I agree that LINK may store my details and contact me (POPIA).</label><button class="cta cta-call" style="margin-top:14px">Submit</button><div class="lx-err" role="status"></div></form></div></div>');
const modal=el("lk-contact"),form=el("lk-form"),msg=form.querySelector(".lx-err"),btn=form.querySelector(".cta");
const close=()=>modal.classList.remove("show");
modal.querySelector(".lx-close").onclick=close;
modal.onclick=e=>{if(e.target===modal)close()};
window.contactLINK=()=>{msg.textContent="";modal.classList.add("show")};
form.onsubmit=async e=>{
  e.preventDefault();btn.disabled=true;msg.textContent="Sending...";
  try{
    const r=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
    const d=await r.json();if(!d.ok)throw new Error(d.error);
    form.reset();msg.textContent="Sent. Check your email for a copy.";
  }catch(x){msg.textContent="Not sent. Please try again or email office@getlinked.co.za."}
  btn.disabled=false;
};

/* ---- payment logos: add the official files to assets/pay/ ---- */
const row=document.createElement("div");row.className="pay-logos";
[["apple-pay","Apple Pay"],["google-pay","Google Pay"],["mastercard","Mastercard"],["snapscan","SnapScan"]].forEach(([f,n])=>{
  const i=new Image();i.alt=n;i.onerror=()=>i.replaceWith(n);i.src="/assets/pay/"+f+".svg";row.append(i)});
el("lx-pay").after(row);

/* ---- terms and conditions ---- */
const BASE="https://www.getlinked.co.za/terms-and-conditions/";
const h=(t,p)=>"<h3>"+t+"</h3><p>"+p+"</p>";
const TERMS=[
["Privacy Policy","privacy-policy",
"<p>LINK Protecting Your Information</p>"+
h("Introduction","At LINK, we value your trust and privacy. This Privacy Policy outlines how we handle the information we gather, ensuring compliance with the relevant laws, including the POPI Act. By engaging with our services, you consent to the practices described here.")+
h("Information Collection","We collect information necessary for record-keeping and enhancing our services. This includes information provided by service seekers and service providers during transactions.")+
h("Purpose of Information Use","Record Keeping: All information received will be stored responsibly for administrative and reference purposes.<br>Returning Clients: Information may be referenced to streamline processes for returning clients.<br>Service Improvement: Data will assist in improving our policies and providing better services.")+
h("Compliance","LINK ensures that all gathered information is compliant with the Protection of Personal Information Act (POPI Act). This guarantees that your data is handled in a lawful, transparent, and secure manner.")+
h("Privacy Commitment","Private information will remain confidential and will not be shared, sold, or disclosed to third parties under any circumstances.<br>Personal information about service providers and service seekers will be used only when necessary for future transactions or service improvements.")+
h("Data Retention","The information will be securely stored and used strictly for reference purposes to fulfill the intents outlined in this policy.")+
h("Security Measures","LINK employs advanced security measures to protect your data from unauthorized access, breaches, or misuse.")+
h("Policy Updates","This privacy policy may be updated periodically to reflect changes in our practices or legal requirements. All updates will be communicated appropriately.")+
h("Contact Us","For any concerns or inquiries regarding this Privacy Policy, please reach out to us.<br>Thank you for trusting LINK with your information. We are committed to safeguarding your privacy and delivering exceptional service.")],
["General T&Cs","general-terms-conditions"],
["Project Green Fever","project-green-fever-terms-and-conditions"],
["Freelancer Joining","general-terms-and-conditions-of-joining"],
["Image Stamper","more-about-links-image-stamper"],
["Linkage Magazine","linkage-terms-conditions"]];
window.showTerms=function(){
  hideAllViews();el("home-header").classList.remove("hidden");el("terms-view").classList.remove("hidden");
  const c=el("terms-content");
  c.innerHTML='<h1>Terms and Conditions</h1><div class="tc-buttons">'+TERMS.map(t=>"<button>"+t[0]+"</button>").join("")+'</div><div id="tc-text"><p>Choose which terms you would like to read.</p></div>';
  c.querySelectorAll("button").forEach((b,n)=>b.onclick=()=>{
    c.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));
    const [name,slug,text]=TERMS[n],old=el("tc-text"),box=old.cloneNode(false);
    box.innerHTML="<h2>"+name+"</h2>"+(text||'<p style="margin-top:12px"><a class="cta cta-call" target="_blank" rel="noopener" href="'+BASE+slug+'">Read these terms</a></p>');
    old.replaceWith(box);
  });
  window.scrollTo({top:0});
};
})();
