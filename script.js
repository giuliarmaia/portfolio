let categories = [];
let allProjects = [];
let contactEmail = "giuliarmaia@gmail.com";
const slug = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");

async function loadContent(){
  try{
    const [siteRes,categoriesRes,projectsRes]=await Promise.all([
      fetch("content/site.json"),fetch("content/categories.json"),fetch("content/projects.json")
    ]);
    if(siteRes.ok){
      const s=await siteRes.json();
      document.title="Portfolio - Giulia Maia";
      setText("eyebrow",s.eyebrow);setText("headline",s.headline);setText("intro",s.intro);setText("about-copy",s.about);
      if(s.linkedin)document.getElementById("linkedin-link").href=s.linkedin;
      if(s.email){contactEmail=s.email;document.getElementById("email-link").href=`mailto:${s.email}`;}
      setPhoto("about-photo-1",s.photo1,"Foto de Giulia");
      setPhoto("about-photo-2",s.photo2,"Foto de Giulia");
      renderFolders(s.facts||[]);
    }
    if(categoriesRes.ok){categories=await categoriesRes.json();renderCategories();}
    if(projectsRes.ok){allProjects=await projectsRes.json();renderProjects();}
  }catch(e){console.info("Não foi possível carregar o conteúdo JSON.",e)}
}
function setText(id,value){const el=document.getElementById(id);if(el&&value)el.textContent=value}
function setPhoto(id,src,alt){
  const slot=document.getElementById(id);if(!slot||!src)return;
  const img=document.createElement("img");img.src=src;img.alt=alt;img.loading="lazy";slot.innerHTML="";slot.append(img);
}

let activeCategory=null;
const projectCats=p=>(Array.isArray(p.category)?p.category:[p.category]).filter(Boolean);
const inCategory=(p,name)=>projectCats(p).some(c=>slug(String(c))===slug(name));
function renderCategories(){
 const grid=document.getElementById("category-grid");if(!grid)return;grid.innerHTML="";
 categories.forEach((c,i)=>{
  const card=document.createElement("a");card.className=`category-card ${i%3===0?"card-dark":"card-sand"}`;
  card.href=`#categoria-${slug(c.name)}`;card.dataset.category=c.name;
  card.setAttribute("aria-controls","project-area");card.setAttribute("aria-expanded","false");
  const arrow=document.createElement("span");arrow.className="card-arrow";arrow.textContent="↗︎";arrow.setAttribute("aria-hidden","true");
  if(c.cover){
   card.classList.add("has-cover");
   const frame=document.createElement("div");frame.className="category-frame";
   const img=document.createElement("img");img.className="category-cover";img.src=c.cover;img.alt="";frame.append(img);
   const foot=document.createElement("div");foot.className="category-foot";
   const title=document.createElement("span");title.className="category-title";title.textContent=c.name||c.title;
   foot.append(title,arrow);card.append(frame,foot);
  }else{
   const num=document.createElement("span");num.className="number";num.textContent=c.number;
   const title=document.createElement("span");title.className="category-title";title.textContent=c.title;
   card.append(num,title,arrow);
  }
  card.addEventListener("click",e=>{e.preventDefault();toggleCategory(c.name)});
  grid.append(card);
 });
}
function toggleCategory(name){
 activeCategory=activeCategory===name?null:name;
 document.querySelectorAll(".category-card").forEach(el=>{const on=el.dataset.category===activeCategory;el.classList.toggle("is-active",on);el.setAttribute("aria-expanded",String(on))});
 renderProjects();
 if(activeCategory)document.getElementById("project-area").scrollIntoView({behavior:"smooth",block:"start"});
}
function renderProjects(){
 const root=document.getElementById("project-area");root.innerHTML="";
 if(!activeCategory){const hint=document.createElement("p");hint.className="project-hint";hint.textContent="Clique em uma área para ver os projetos ✦";root.append(hint);return}
 const category=categories.find(c=>c.name===activeCategory);if(!category)return;
 const items=allProjects.filter(p=>p.published&&inCategory(p,category.name));
 const section=document.createElement("section");section.className="project-category";section.id=`categoria-${slug(category.name)}`;
 const head=document.createElement("div");head.className="project-category-head";
 const title=document.createElement("h3");title.textContent=category.name;head.append(title);
 if(category.description){const d=document.createElement("p");d.textContent=category.description;head.append(d)}
 const collapse=document.createElement("button");collapse.type="button";collapse.className="project-collapse";collapse.setAttribute("aria-controls","project-area");collapse.textContent="Recolher projetos ↑︎";
 collapse.addEventListener("click",()=>{const card=document.querySelector(`.category-card[data-category="${CSS.escape(category.name)}"]`);toggleCategory(category.name);document.getElementById("trabalhos").scrollIntoView({behavior:"smooth",block:"start"});if(card)card.focus({preventScroll:true})});
 head.append(collapse);
 section.append(head);
 if(items.length){const row=document.createElement("div");row.className="project-grid";items.forEach(p=>row.append(projectCard(p,category.name,items)));section.append(row)}
 else{const empty=document.createElement("p");empty.className="project-hint";empty.textContent="Em breve, projetos por aqui.";section.append(empty)}
 root.append(section);
}
function projectCard(p,categoryName,group){
 const card=document.createElement("a");card.className="project-card";card.href=`#projeto-${encodeURIComponent(p.id)}`;
 const cover=document.createElement("div");cover.className="project-cover";
 if(p.cover){const img=document.createElement("img");img.src=p.cover;img.alt="";img.loading="lazy";cover.append(img)}else{cover.textContent=categoryName}
 const h=document.createElement("h4");h.textContent=p.title;
 const desc=document.createElement("p");desc.textContent=p.summary||"Conheça este projeto.";
 card.append(cover,h,desc);
 card.addEventListener("click",e=>{e.preventDefault();openProject(p,group,categoryName)});
 return card;
}

/* ===== Popup do projeto ===== */
function driveEmbed(url){
 if(!url)return null;const u=String(url).trim();
 const m=u.match(/drive\.google\.com\/file\/d\/([\w-]+)/)||u.match(/drive\.google\.com\/(?:open|uc)\?(?:.*&)?id=([\w-]+)/);
 return m?`https://drive.google.com/file/d/${m[1]}/preview`:null;
}

let modal,modalBox,lastFocus;
function buildModal(){
 modal=document.createElement("div");modal.className="pmodal";modal.hidden=true;
 modal.innerHTML='<div class="pm-backdrop" data-close></div><article class="pm-box" role="dialog" aria-modal="true" aria-labelledby="pm-title"><button type="button" class="pm-close" aria-label="Fechar projeto" data-close>✕</button><div class="pm-content"></div></article>';
 document.body.append(modal);modalBox=modal.querySelector(".pm-box");
 modal.addEventListener("click",e=>{if(e.target.closest("[data-close]"))closeProject()});
 addEventListener("keydown",e=>{if(e.key==="Escape"&&!modal.hidden&&!(lightbox&&!lightbox.hidden))closeProject()});
}
function openProject(p,group,categoryName){
 if(!modal)buildModal();
 if(modal.hidden)lastFocus=document.activeElement;
 const c=modal.querySelector(".pm-content");c.innerHTML="";
 const eyebrow=document.createElement("p");eyebrow.className="eyebrow";eyebrow.textContent=projectCats(p).join(" • ").toUpperCase();
 const h=document.createElement("h3");h.id="pm-title";h.textContent=p.title;c.append(eyebrow,h);
 const zoomList=[p.cover,...(p.images||[])].filter((src,i,a)=>src&&a.indexOf(src)===i);
 if(p.cover){const img=document.createElement("img");img.className="pm-hero";img.src=p.cover;img.alt=p.title;c.append(zoomable(img,zoomList,p.title))}
 if(p.summary){const lead=document.createElement("p");lead.className="pm-lead";lead.textContent=p.summary;c.append(lead)}
 [["Sobre o projeto",p.context],["Minha participação",p.role],["Estratégia e execução",p.strategy],["Resultados",p.results]].forEach(([label,value])=>{if(value){const sub=document.createElement("h4");sub.textContent=label;const para=document.createElement("p");para.textContent=value;c.append(sub,para)}});
 const vids=(p.videos||[]).map(v=>typeof v==="string"?{link:v}:v).filter(v=>v&&driveEmbed(v.link));
 if(vids.length){const vw=document.createElement("div");vw.className="pm-videos";vids.forEach((v,i)=>{
  const box=document.createElement("div");box.className="pm-video"+(String(v.format||"").toLowerCase().startsWith("vert")?" vertical":"");
  const f=document.createElement("iframe");f.src=driveEmbed(v.link);f.title=`${p.title} (vídeo ${i+1})`;f.loading="lazy";f.allow="autoplay; fullscreen";f.allowFullscreen=true;
  box.append(f);vw.append(box)});c.append(vw)}
 const extra=(p.images||[]).filter(src=>src&&src!==p.cover);
 if(extra.length){const gal=document.createElement("div");gal.className="pm-gallery";extra.forEach(src=>{const img=document.createElement("img");img.src=src;img.alt=p.title;img.loading="lazy";gal.append(zoomable(img,zoomList,p.title))});c.append(gal)}
 const others=(group||[]).filter(x=>x.id!==p.id);
 if(others.length){
  const t=document.createElement("h4");t.className="pm-more-title";t.textContent=`Mais em ${categoryName||projectCats(p)[0]||"projetos"}`;
  const row=document.createElement("div");row.className="project-grid pm-more";
  others.forEach(o=>row.append(projectCard(o,categoryName,group)));
  c.append(t,row);
 }
 modal.hidden=false;document.body.classList.add("modal-open");
 modalBox.scrollTop=0;modal.querySelector(".pm-close").focus();
}
function closeProject(){
 modal.hidden=true;document.body.classList.remove("modal-open");
 if(lastFocus&&lastFocus.focus)lastFocus.focus();
}


/* ===== Ampliar imagens dos projetos ===== */
let lightbox,lbImg,lbCount,lbList=[],lbIndex=0,lbAlt="",lbReturn;
function zoomable(img,list,alt){
 const b=document.createElement("button");b.type="button";b.className="zoomable";b.setAttribute("aria-label","Ampliar imagem");
 b.append(img);b.addEventListener("click",()=>openLightbox(list,list.indexOf(img.getAttribute("src")),alt,b));
 return b;
}
function buildLightbox(){
 lightbox=document.createElement("div");lightbox.className="lightbox";lightbox.hidden=true;
 lightbox.setAttribute("role","dialog");lightbox.setAttribute("aria-modal","true");lightbox.setAttribute("aria-label","Imagem ampliada");
 lightbox.innerHTML='<button type="button" class="lb-close" aria-label="Fechar imagem">✕</button><button type="button" class="lb-nav lb-prev" aria-label="Imagem anterior">‹</button><figure class="lb-stage"><img alt=""><figcaption class="lb-count"></figcaption></figure><button type="button" class="lb-nav lb-next" aria-label="Próxima imagem">›</button>';
 document.body.append(lightbox);lbImg=lightbox.querySelector("img");lbCount=lightbox.querySelector(".lb-count");
 lightbox.querySelector(".lb-close").onclick=closeLightbox;
 lightbox.querySelector(".lb-prev").onclick=()=>stepLightbox(-1);
 lightbox.querySelector(".lb-next").onclick=()=>stepLightbox(1);
 lightbox.addEventListener("click",e=>{if(e.target===lightbox||e.target.classList.contains("lb-stage"))closeLightbox()});
 addEventListener("keydown",e=>{if(lightbox.hidden)return;if(e.key==="Escape")closeLightbox();else if(e.key==="ArrowLeft")stepLightbox(-1);else if(e.key==="ArrowRight")stepLightbox(1)});
 let x0=null;lightbox.addEventListener("touchstart",e=>{x0=e.touches[0].clientX},{passive:true});
 lightbox.addEventListener("touchend",e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)stepLightbox(dx<0?1:-1);x0=null});
}
function openLightbox(list,index,alt,from){
 if(!lightbox)buildLightbox();
 lbList=list;lbIndex=Math.max(0,index);lbAlt=alt;lbReturn=from;showLightbox();
 lightbox.hidden=false;lightbox.querySelector(".lb-close").focus();
}
function showLightbox(){
 lbImg.src=lbList[lbIndex];lbImg.alt=`${lbAlt} (imagem ${lbIndex+1} de ${lbList.length})`;
 lbCount.textContent=lbList.length>1?`${lbIndex+1} / ${lbList.length}`:"";
 lightbox.classList.toggle("single",lbList.length<2);
}
function stepLightbox(d){if(lbList.length<2)return;lbIndex=(lbIndex+d+lbList.length)%lbList.length;showLightbox()}
function closeLightbox(){lightbox.hidden=true;if(lbReturn&&lbReturn.focus)lbReturn.focus()}

/* ===== Fora do CLT: pastinhas ===== */
const FOLDER_COLORS=[["#285D63","#1d4448"],["#B9A58F","#9c8a75"],["#7fbcc3","#5f9ea5"],["#281818","#120a0a"]];
const FOLDER_SVG='<svg viewBox="0 0 80 62" aria-hidden="true"><path class="ft" d="M4 8a6 6 0 0 1 6-6h20l7 7h33a6 6 0 0 1 6 6v6H4z"/><path class="fb" d="M4 18h72v36a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6z"/><path class="fp" d="M10 14h60v10H10z"/></svg>';
function renderFolders(facts){
 const stage=document.getElementById("fstage"),section=document.getElementById("fora-do-clt");
 const list=facts.filter(f=>f&&f.title).slice(0,8);
 if(!list.length){section.hidden=true;return}
 const body=stage.querySelector(".fw-body"),ico=document.getElementById("fw-ico"),h=document.getElementById("fw-title"),t=document.getElementById("fw-text"),path=document.getElementById("fw-path");
 const defIco=ico.innerHTML,defH=h.textContent,defT=t.textContent;
 const btns=list.map((f,i)=>{
  const b=document.createElement("button");b.type="button";b.className=`fold f${i+1}`;b.setAttribute("aria-pressed","false");b.setAttribute("aria-controls","fwin");
  const [c,tab]=FOLDER_COLORS[i%FOLDER_COLORS.length];b.style.setProperty("--c",c);b.style.setProperty("--t",tab);
  const label=document.createElement("span");(f.folder||slug(f.title).replace(/-/g,"_")).split("_").forEach((part,k,a)=>{label.append(part+(k<a.length-1?"_":""));if(k<a.length-1)label.append(document.createElement("wbr"))});
  b.innerHTML=FOLDER_SVG;b.append(label);stage.append(b);
  b.addEventListener("click",()=>{
   const on=b.getAttribute("aria-pressed")==="true";btns.forEach(x=>x.setAttribute("aria-pressed","false"));body.classList.add("swap");
   setTimeout(()=>{
    if(on){ico.innerHTML=defIco;h.textContent=defH;t.textContent=defT;path.textContent="giulia_maia/"}
    else{b.setAttribute("aria-pressed","true");ico.textContent=f.emoji||"📁";h.textContent=f.title;t.textContent=f.text||"";path.textContent="giulia_maia/"+label.textContent}
    body.classList.remove("swap");
   },170);
  });
  return b;
 });
}

/* ===== Formulário de contato (FormSubmit) ===== */
const form=document.getElementById("contact-form"),statusEl=document.getElementById("form-status");
form.addEventListener("submit",async e=>{
 e.preventDefault();
 statusEl.className="form-status";
 if(!form.checkValidity()){statusEl.textContent="Preencha nome, e-mail válido e mensagem.";statusEl.classList.add("err");return}
 const data=Object.fromEntries(new FormData(form));
 if(data._honey)return;
 data._subject="Nova mensagem pelo portfólio";data._template="table";data._captcha="false";
 const btn=form.querySelector("button");btn.disabled=true;statusEl.textContent="Enviando…";
 try{
  const r=await fetch(`https://formsubmit.co/ajax/${contactEmail}`,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(data)});
  const j=await r.json().catch(()=>({}));
  if(r.ok&&String(j.success)==="true"){statusEl.textContent="Mensagem enviada! Obrigada, já já eu respondo ✦";statusEl.classList.add("ok");form.reset()}
  else throw new Error(j.message||"Falha no envio");
 }catch(err){
  statusEl.innerHTML="";statusEl.append("Não consegui enviar agora. Tenta pelo ");
  const a=document.createElement("a");a.href=`mailto:${contactEmail}`;a.textContent="e-mail";a.style.textDecoration="underline";statusEl.append(a,".");statusEl.classList.add("err");
  console.info(err);
 }finally{btn.disabled=false}
});

/* ===== Cursor com brilhinho ===== */
(function(){
 const glow=document.querySelector(".cursor-glow");
 const fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
 const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
 if(!glow||!fine||reduce)return;
 const STAR='<svg viewBox="0 0 24 24"><path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z"/></svg>';
 let mx=-100,my=-100,gx=-100,gy=-100,last=0;
 addEventListener("mousemove",e=>{
  mx=e.clientX;my=e.clientY;glow.classList.add("on");
  const now=performance.now();
  if(now-last>45){last=now;spark(mx,my)}
 });
 document.addEventListener("mouseleave",()=>glow.classList.remove("on"));
 document.addEventListener("mouseover",e=>glow.classList.toggle("big",!!e.target.closest("a,button,input,textarea,.fold,.polaroid")));
 function spark(x,y){
  const s=document.createElement("span");s.className="trail-spark";s.innerHTML=STAR;
  const size=6+Math.random()*8;s.style.width=s.style.height=size+"px";
  s.style.setProperty("--x",(x-size/2+(Math.random()*16-8))+"px");
  s.style.setProperty("--y",(y-size/2+(Math.random()*16-8))+"px");
  if(Math.random()>.5)s.style.color="#7fbcc3";
  document.body.append(s);s.addEventListener("animationend",()=>s.remove());
 }
 (function loop(){gx+=(mx-gx)*.22;gy+=(my-gy)*.22;glow.style.transform=`translate(${gx}px,${gy}px)`;requestAnimationFrame(loop)})();
})();

const toggle=document.querySelector(".menu-toggle"),nav=document.querySelector(".nav");
toggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open))});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));
document.getElementById("year").textContent=new Date().getFullYear();
loadContent();
