let categories = [];
let allProjects = [];
const slug = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
async function loadContent(){
  try{
    const [siteRes,categoriesRes,projectsRes]=await Promise.all([
      fetch("content/site.json"),fetch("content/categories.json"),fetch("content/projects.json")
    ]);
    if(siteRes.ok){
      const s=await siteRes.json();
      document.title=`${s.name} — ${s.subtitle}`;
      setText("eyebrow",s.eyebrow);setText("headline",s.headline);setText("intro",s.intro);setText("about-copy",s.about);
      document.getElementById("linkedin-link").href=s.linkedin;
      document.getElementById("email-link").href=`mailto:${s.email}`;
    }
    if(categoriesRes.ok){categories=await categoriesRes.json();renderCategories();}
    if(projectsRes.ok){allProjects=await projectsRes.json();renderProjects();}
  }catch(e){console.info("Não foi possível carregar o conteúdo JSON.",e)}
}
function setText(id,value){const el=document.getElementById(id);if(el&&value)el.textContent=value}
function renderCategories(){
 const grid=document.getElementById("category-grid");grid.innerHTML="";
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
const toggle=document.querySelector(".menu-toggle"),nav=document.querySelector(".nav");
toggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open))});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));
document.getElementById("year").textContent=new Date().getFullYear();
loadContent();
