"use strict";
(function(){
const el=id=>document.getElementById(id);

/* ---- cards: magazine products, venue, FLAM search words ---- */
const mag=(id,name,price,text)=>({id,title:"Linkage Magazine – "+name,category:"Magazine",price,description:text+" in The Linkage Magazine range.",breadcrumb:"linkage-magazine/"+id,keywords:"the linkage magazine adverts advertising "+name,deliverables:[name],promo:""});
DATABASE.splice(DATABASE.findIndex(i=>i.id==="magazine"),1,
 mag("mag-quarter","Quarter-page advert","R280","A quarter-page advert"),
 mag("mag-quarter-bundle","Quarter-page bundles","From R295","Quarter-page advert bundles"),
 mag("mag-a4","Full-page A4 advert","R650","A full-page A4 advert"),
 mag("mag-a4-bundle","Full-page A4 bundles","From R685","Full-page A4 advert bundles"),
 mag("mag-pdf","Digital 24-page PDF edition","R750","The digital 24-page PDF edition"),
 mag("mag-print","Printed copy incl. delivery","R850","A printed copy, delivered,"),
 mag("mag-bulk10","Bulk 10 printed copies","R2,500","A bulk order of 10 printed copies"));
DATABASE.find(i=>i.id==="flam").keywords+=" flam f.l.a.m platform register freelancer";
DATABASE.push({id:"venue",title:"Haven – Our Venue",category:"Venue",price:"Enquire",description:"Discover Haven, the LINK venue.",breadcrumb:"venue/haven",keywords:"venue haven cafe café events bookings hire",deliverables:["Venue information on the Haven site","Enquiries through LINK"],promo:"",link:"https://haven.getlinked.co.za"});
FILTERS.Venue=["Venue"];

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
window.openDetail=function(item){baseDetail(item);el("detail-content").prepend(pic(item.id,item.title));
  const row=document.querySelector("#detail-content .detail-cta");
  const actionLabels={
    venue:"Make a booking",
    flam:"Explore F.L.A.M",
    "creative-minds":"Call Creative Minds",
    dshe:"Visit D-SHE",
    zoelife:"Visit Zoe Life"
  };
  const actionUrl=item.id==="creative-minds"?"tel:0137415235":item.link;
  const actionLabel=actionLabels[item.id]||(item.link?"Visit website":"Contact provider");
  row.innerHTML=(actionUrl?'<a class="cta cta-whatsapp" href="'+escapeHTML(actionUrl)+'"'+(actionUrl.startsWith("http")?' target="_blank" rel="noopener noreferrer"':"")+'>'+escapeHTML(actionLabel)+'</a>':"")+'<button type="button" class="cta cta-call">Questions about this? Contact LINK</button>';
  row.querySelector("button").onclick=()=>contactLINK(item.title);
  row.previousElementSibling.textContent="Send us your details and any questions or comments.";
};

/* ---- FAQs in the search bar ---- */
const open=new Date()<new Date("2026-12-26T00:00:00+02:00");
const FAQ=[
["What is LINK?","LINK connects local businesses, freelancers, community projects and audiences in Mbombela through services, media and partnerships."],
["How can I register as a freelancer?",'Visit <a href="https://flam.getlinked.co.za" ><u>LINK F.L.A.M</u></a> or send us a message with the Contact button.'],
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
window.contactLINK=about=>{msg.textContent="";form.elements.query.value=about?"I have a question about "+about+".\n":"";modal.classList.add("show")};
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

/* ---- partner logos: upload to assets/partners/ ---- */
const strip=document.createElement("section");strip.className="partners hidden";strip.setAttribute("aria-label","Our partners");
const track=document.createElement("div");strip.append(track);el("home-view").append(strip);
Promise.all([["d-she","D-SHE"],["haven","Haven Café"],["calvary","Calvary Christian School"],["raaia","House of Raaia"],["creative-minds","Creative Minds"],["zoelife","Zoe Life"],["glenwood","Glenwood Speedway"]].map(([f,n])=>new Promise(ok=>{const i=new Image();i.alt=n;i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src="/assets/partners/"+f+".png"}))).then(all=>{
  const logos=all.filter(Boolean);if(!logos.length)return;
  const set=[];while(set.length<7)set.push(...logos);
  [...set,...set].forEach(i=>track.append(i.cloneNode()));strip.classList.remove("hidden");
});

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
["General T&Cs","general-terms-conditions",
h("Introduction","These Terms and Conditions govern the use of LINK, a System designed to connect individuals, communities, and businesses with professionals. By using LINK, you agree to comply and that you understand with these terms and conditions.")+
h("Definitions","Service Seeker: An individual, community, or business that uses LINK to find and connect with professionals.<br>Service Provider: A professional who offers their expertise, services, or products through LINK.<br>System: LINK's interface, including its website and mobile applications, which facilitates connections between Service Seekers and Service Providers.")+
h("Scope of Services","• Provision of a system to connect individuals, communities, and businesses with professionals at a set price from LINK.<br>• Facilitation of communication and transactions between users.<br>• Verification processes to ensure Service Providers meet basic professional standards.")+
h("User Responsibilities","For Service Seekers:<br>• Provide accurate and up-to-date information when submitting requests.<br>• Use the system responsibly and ethically to engage with Service Providers.<br>• Ensure payment for services received, as per agreements made directly with LINK.<br><br>For Service Providers:<br>• Maintain a professional standard in all interactions and services provided through LINK.<br>• Provide truthful information regarding qualifications and experience.<br>• Comply with any applicable laws and regulations governing their services.")+
h("Fees and Payments","• LINK may charge a fee for facilitating connections or transactions between users.<br>• Payment methods and fees will be clearly outlined during bookings.<br>• All financial transactions are subject to third-party payment processor terms.")+
h("Privacy and Data Protection","LINK prioritizes the security and confidentiality of user data. By using LINK, users agree to the collection, storage, and usage of personal data in accordance with our Privacy Policy.")+
h("Dispute Resolution","• LINK provides a mechanism for dispute resolution between Service Seekers and Service Providers.<br>• In cases where disputes cannot be resolved through the platform, external mediation may be required.")+
h("Limitation of Liability","• LINK is a middle-point platform and does not guarantee the quality or reliability of services provided by Service Providers.<br>• Users assume full responsibility for agreements made directly between Service Seekers and Service Providers.")+
h("Termination of Use","• LINK reserves the right to suspend or terminate user accounts in cases of misuse, fraud, or violation of Terms and Conditions.<br>• Users may terminate their account at any time by following the account deletion/ban process outlined on the platform.")+
h("Modification of Terms","LINK retains the right to amend or update these Terms and Conditions at any time. Users will be notified of significant changes, and continued use of the platform constitutes acceptance of such changes.")+
h("Contact Information","For questions or concerns regarding these Terms and Conditions, users may contact LINK’s support team via the platform or email provided.")+
h("Conclusion","By using LINK, users agree to abide by these Terms and Conditions, fostering a respectful and professional environment for all parties involved.")],
["Project Green Fever","project-green-fever-terms-and-conditions",
"<p>LINK’s Project Green Fever Supporter Packages</p>"+
h("1. Purpose","Project Green Fever is LINK’s community-driven initiative focused on environmental care, community development, and positive social impact. Supporter packages are designed to help fund and sustain these initiatives.")+
h("2. Supporter Contributions","All package payments are voluntary contributions made in support of Project Green Fever's mission and activities.<br>Supporter packages are available as once-off contributions and do not constitute a subscription, membership, investment, ownership stake, or employment agreement.")+
h("3. Package Benefits","Benefits associated with each package are provided as described at the time of purchase. LINK reserves the right to modify, improve, replace, or discontinue package benefits where necessary to support the long-term sustainability of the initiative.")+
h("4. Community Participation","Supporters may be invited to participate in community outreach activities, environmental projects, and related initiatives.<br>Participation in any outreach activity is entirely voluntary and subject to:<br>• Availability of opportunities<br>• Event capacity limitations<br>• Health and safety requirements<br>• Compliance with project guidelines and instructions<br>Project Green Fever does not guarantee participation in every outreach activity.")+
h("5. Recognition","Where recognition forms part of a package, supporters grant permission for their name, business name, or organisation name to be acknowledged by LINK through its communication channels unless otherwise requested in writing.")+
h("6. Refund Policy","As supporter contributions are used to fund community initiatives, environmental projects, operational costs, and programme development, payments are generally non-refundable.<br>Refund requests may be considered only where required by applicable law or in cases of duplicate or erroneous payments.")+
h("7. Project Implementation","LINK will make reasonable efforts to implement and support projects, initiatives, and outreach activities. However, specific projects, timelines, locations, and activities may change due to operational requirements, funding availability, weather conditions, safety considerations, or other unforeseen circumstances.")+
h("8. Supporter Conduct","Participants attending outreach activities are expected to:<br>• Treat others with respect and dignity<br>• Follow safety instructions and event guidelines<br>• Act responsibly and lawfully<br>• Protect community spaces and the environment<br>LINK reserves the right to remove or restrict participation where conduct is deemed harmful, unsafe, disruptive, discriminatory, or contrary to the values of the initiative.")+
h("9. Limitation of Liability","Participation in outreach activities is undertaken at the participant's own risk.<br>To the maximum extent permitted by law, Project Green Fever, LINK, its volunteers, partners, and representatives shall not be liable for any loss, damage, injury, or expense arising from participation in any project, outreach activity, event, or initiative.")+
h("10. Privacy","Personal information provided by supporters will be used solely for administration, communication, recognition (where applicable), and the operation of Project Green Fever activities.<br>Personal information will not be sold to third parties.")+
h("11. Amendments","LINK reserves the right to update these Terms and Conditions at any time. The most current version will be made available through official communication channels and/or the website.")+
h("12. Acceptance","By purchasing a supporter package or participating in a Project Green Fever activity, the supporter acknowledges that they have read, understood, and agreed to these Terms and Conditions.")],
["Freelancer Joining","general-terms-and-conditions-of-joining"],
["Image Stamper","more-about-links-image-stamper",
"<p>LINK's Image Stamper is a free, browser-based tool that automatically places your logo onto any number of images in one go - no software to install, no technical skills needed.</p>"+
h("How it works","Upload your PNG logo, drop in your images, choose where you want the logo positioned (any corner) and how large you'd like it, then hit Start. The tool processes everything directly on your device and gives you a single ZIP file to download when it's done.")+
h("Supported formats","Your logo must be a PNG file (ideally with a transparent background). Images can be JPG or PNG.")+
h("Recommended devices","• Laptop or desktop PC - the best experience. Any modern Windows, Mac, or Linux machine handles large batches quickly, typically 100 images in under 30 seconds.<br>• Tablet (iPad or Android) - works well for batches up to around 200 images. Processing may take 1–2 minutes depending on image size.<br>• Mobile phone (iOS & Android) - fully supported, though we recommend keeping batches under 100 images for the smoothest experience. Larger phones with more RAM (iPhone 12 and newer, or Android flagships with 6GB+ RAM) will handle more.")+
h("How many images can I stamp at once?","For most devices we recommend batches of no more than 500 images at a time. The tool can handle up to 2,000 images in a single session on a capable laptop or desktop, but if you're on a phone or older device, stick to 100–200 at a time for best results. There's no limit to how many batches you run.")+
h("File sizes","Very large image files (above 10MB each) will take longer to process and use more device memory. If you're stamping high-resolution photos straight from a camera, expect processing to be slower on mobile.")+
h("Privacy","Everything happens locally in your browser. Your images and logo are never uploaded to any server - what stays on your device, stays on your device.")+
h("Tips for best results","• Use a PNG logo with a transparent background for a clean, professional finish.<br>• If your images vary a lot in size, the Medium logo size setting tends to look the most balanced across the batch.<br>• On mobile, keep your screen on while processing to prevent the browser from pausing in the background.")],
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
