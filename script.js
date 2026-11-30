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

function renderCategories(){
 const grid=document.getElementById("category-grid");if(!grid)return;grid.innerHTML="";
 categories.forEach((c,i)=>{
  const card=document.createElement("a");card.className=`category-card ${i%3===0?"card-dark":"card-sand"}`;
  card.href=`#categoria-${slug(c.name)}`;card.dataset.category=c.name;
  if(c.cover){const img=document.createElement("img");img.className="category-cover";img.src=c.cover;img.alt="";card.append(img)}
  const num=document.createElement("span");num.className="number";num.textContent=c.number;
  const title=document.createElement("span");title.className="category-title";title.textContent=c.title;
  const arrow=document.createElement("span");arrow.className="card-arrow";arrow.textContent="↗";
  card.append(num,title,arrow);card.addEventListener("click",e=>{e.preventDefault();const target=document.getElementById(`categoria-${slug(c.name)}`);if(target)target.scrollIntoView({behavior:"smooth"});else document.getElementById("project-area").scrollIntoView({behavior:"smooth"})});
  grid.append(card);
 });
}
function renderProjects(){
 const root=document.getElementById("project-area");root.innerHTML="";
 categories.forEach(category=>{
  const items=allProjects.filter(p=>p.category===category.name&&p.published);
  if(!items.length)return;
  const section=document.createElement("section");section.className="project-category";section.id=`categoria-${slug(category.name)}`;
  const title=document.createElement("h3");title.textContent=category.name;section.append(title);
  const grid=document.createElement("div");grid.className="project-grid";
  items.forEach(p=>{
   const card=document.createElement("a");card.className="project-card";card.href=`#projeto-${encodeURIComponent(p.id)}`;
   const cover=document.createElement("div");cover.className="project-cover";
   if(p.cover){const img=document.createElement("img");img.src=p.cover;img.alt=p.title;cover.append(img)}else{cover.textContent=category.name}
   const h=document.createElement("h4");h.textContent=p.title;const desc=document.createElement("p");desc.textContent=p.summary||"Conheça este projeto.";
   card.append(cover,h,desc);card.addEventListener("click",e=>{e.preventDefault();showProject(p)});grid.append(card);
  });
  section.append(grid);root.append(section);
 });
}
function showProject(p){
 const root=document.getElementById("project-area");root.innerHTML="";
 const detail=document.createElement("article");detail.className="project-detail";
 const back=document.createElement("a");back.className="back-link";back.href="#trabalhos";back.textContent="← VOLTAR AOS PROJETOS";back.onclick=e=>{e.preventDefault();renderProjects();root.scrollIntoView({behavior:"smooth"})};detail.append(back);
 const h=document.createElement("h3");h.textContent=p.title;detail.append(h);
 [["Sobre o projeto",p.context],["Minha participação",p.role],["Estratégia e execução",p.strategy],["Resultados",p.results]].forEach(([label,value])=>{if(value){const sub=document.createElement("h4");sub.textContent=label;const para=document.createElement("p");para.textContent=value;detail.append(sub,para)}});
 (p.images||[]).forEach(src=>{const img=document.createElement("img");img.src=src;img.alt=p.title;img.className="project-detail-image";detail.append(img)});
 root.append(detail);root.scrollIntoView({behavior:"smooth"});
}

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
  const label=document.createElement("span");label.textContent=f.folder||slug(f.title).replace(/-/g,"_");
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
