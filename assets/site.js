let stopSite=()=>{};
function site(options={}){
stopSite();
const categories=window.SHANGHAI_IMAGES.originals.map(c=>c.slice());
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rawContent=window.SHANGHAI_CONTENT||{};
const C=k=>rawContent[k]||{};
const T=(k,f)=>esc(C(k)[f]??'');
const list=k=>Array.isArray(C(k).items)?C(k).items:[];
const originals=categories.map(c=>c.slice());
categories.forEach((c,i)=>{const s=C('category_'+i);if(s.title)c[1]=s.title;if(s.intro)c[2]=s.intro;if(s.image)c[3]=s.image;});
const visionReference="https://images.openai.com/static-rsc-4/2x3WwRjV8bHe6XkJSYDA4k6G-VGwq6JHRCAsz1INt1n-IjBx6qZafOZ51MK280CNZe-2ZCBvkx6A88Y0VOcBq1mz5-7gyjau90bcztTDF0xxdtNzpJbcLHEKfN2Tk8pETEo45ijR77z7JhjQ_DJ-eM4UTdHHjgVwiovAB5b_fpk?purpose=inline";
const fallback=Object.fromEntries(originals.map(c=>[c[3],`images/${c[4]}.svg`]));
fallback[visionReference]='images/shanghai-skyline.svg';
const imageError=e=>{const t=e.target;if(t.tagName==='IMG'&&t.closest?.('.hospital-photo')){t.closest('.hospital-photo').classList.add('photo-unavailable');return}if(t.tagName==='IMG'&&fallback[t.getAttribute('src')]){t.removeAttribute('srcset');t.removeAttribute('sizes');t.src=fallback[t.getAttribute('src')];}};
document.addEventListener('error',imageError,true);
const data={health:['01 / HEALTH','Healthcare Experience','Appointment coordination, professional interpretation and assistance navigating Shanghai’s healthcare system.',0,['Appointment coordination','Qualified medical interpretation','Health checkup coordination','Non-clinical visit accompaniment','Document organization']],travel:['02 / DISCOVERY','Shanghai Experience','Discover iconic landmarks, authentic cuisine, historic neighborhoods and cultural experiences.',2,['The historic Bund','Traditional gardens and heritage','Culinary discovery','Personalized city itineraries']],concierge:['03 / COMFORT','Premium Concierge','Thoughtful assistance with accommodation, transportation and bilingual support.',3,['Hotel coordination','Airport transfer coordination','Personalized itineraries','Bilingual assistance']]};
for(const [k,d] of Object.entries(data)){const s=C('service_'+k);if(s.eyebrow)d[0]=s.eyebrow;if(s.title)d[1]=s.title;if(s.intro)d[2]=s.intro;}
const serviceImage=k=>window.SHANGHAI_IMAGES.section('service_'+k,C('service_'+k).image).src;
const guides=(window.SHANGHAI_ARTICLES||[]).map(g=>({...g,body:String(g.body||'').split(/\n\s*\n/).filter(Boolean),content_blocks:Array.isArray(g.content_blocks)?g.content_blocks:[],image:window.SHANGHAI_IMAGES.article(g.image,g.category,rawContent).src,gallery:g.gallery||[]}));
const btn=(s,h)=>`<a class="btn" href="${h}">${esc(s)}</a>`;
const banner=(t,d)=>`<div class="banner"><a href="#home">Home</a><h1>${t}</h1><p>${d}</p></div>`;
const cta=()=>`<section class="cta" id="studio-cta"><div class="eyebrow">${T("global_cta","eyebrow")}</div><h2>${T("global_cta","title")}</h2><p>${T("global_cta","intro")}</p>${btn(C("global_cta").button,"#contact")}</section>`;
const image=(src,alt)=>{const isUnsplash=src.startsWith("https://images.unsplash.com/");const variants=isUnsplash?[400,640,1000].map(w=>esc(src.replace(/([?&])w=\d+/,`$1w=${w}`))+` ${w}w`).join(", "):"";return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async"${isUnsplash?` srcset="${variants}" sizes="(max-width:599px) 90vw, (max-width:899px) 45vw, 30vw"`:""}>`;};
const categoryCards=()=>`<div class="category-grid">${categories.map((c,i)=>`<a id="studio-category-${i}" class="category-card" href="#insider/${i}"><div class="category-photo">${image(c[3],c[1])}${C("category_"+i).image?"":"<span>REFERENCE IMAGE</span>"}</div><div class="copy"><h3>${esc(c[1])}</h3><p>${esc(c[2])}</p><span class="textlink">${T("category_"+i,"button")}</span></div></a>`).join('')}</div>`;
const editorialCards=a=>a.length?a.map(g=>`<article class="editorial-card" data-story-id="${esc(g.id)}"><a href="#story/${encodeURIComponent(g.id)}">${image(g.image,g.title)}<div class="copy"><div class="eyebrow">${esc(g.category)}${g.sample?' · SAMPLE GUIDE':''}</div><h3>${esc(g.title)}</h3><p>${esc(g.intro)}</p><span class="textlink">READ GUIDE →</span></div></a></article>`).join(''):'<p>New stories coming soon.</p>';
const heroSlides=()=>{
 const a=C('home_hero'),custom=Array.isArray(a.slides)?a.slides.map(s=>s?.image).filter(s=>typeof s==='string'&&s):[];
 const defaults=[originals[2][3],visionReference,"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Blue_hour_view_of_the_Bund_from_the_Shanghai_World_Financial_Center_dllu.jpg/1280px-Blue_hour_view_of_the_Bund_from_the_Shanghai_World_Financial_Center_dllu.jpg","https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Lujiazui_skyline_across_the_Huangpu_River_at_night_Shanghai_dllu.jpg/3840px-Lujiazui_skyline_across_the_Huangpu_River_at_night_Shanghai_dllu.jpg"];
 return [...new Set(custom.length?[a.image,...custom].filter(Boolean):[a.image||defaults[0],...defaults.slice(1)])].slice(0,8);
};
const heroCarousel=()=>{
 const slides=heroSlides();
 return '<div class="hero-images" aria-hidden="true">'+slides.map((src,i)=>'<img class="hero-slide'+(i===0?' is-active':'')+'" src="'+esc(src)+'" alt="" '+(i===0?'fetchpriority="high"':'loading="eager"')+' decoding="async">').join('')+'</div><div class="hero-shade" aria-hidden="true"></div>';
};
const heroControls=()=>{
 const n=heroSlides().length;if(n<2)return '';
 return '<div class="hero-controls" role="group" aria-label="Homepage photo carousel"><button type="button" data-hero-prev aria-label="Previous photo">‹</button>'+Array.from({length:n},(_,i)=>'<button type="button" class="hero-dot" data-hero-dot="'+i+'" aria-label="Photo '+(i+1)+'" aria-pressed="'+(i===0)+'"></button>').join('')+'<button type="button" data-hero-next aria-label="Next photo">›</button><button type="button" data-hero-pause aria-label="Pause slideshow">Ⅱ</button></div>';
};
let stopHero=()=>{};
function setupHero(hero){
 if(!hero||!hero.querySelectorAll)return;
 const slides=[...hero.querySelectorAll('.hero-slide')],dots=[...hero.querySelectorAll('[data-hero-dot]')];if(slides.length<2)return;
 const controls=hero.querySelector('.hero-controls'),pause=hero.querySelector('[data-hero-pause]'),motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 let current=0,timer=null,paused=motion.matches,hover=false,focus=false;
 const show=i=>{current=(i+slides.length)%slides.length;slides.forEach((s,j)=>s.classList.toggle('is-active',j===current));dots.forEach((d,j)=>d.setAttribute('aria-pressed',String(j===current)))};
 const clear=()=>{if(timer!==null){window.clearInterval(timer);timer=null}};
 const update=()=>{clear();if(!paused&&!hover&&!focus&&!document.hidden&&!motion.matches)timer=window.setInterval(()=>show(current+1),6000)};
 const syncPause=()=>{pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow')};
 const select=i=>{show(i);update()};
 const enter=()=>{hover=true;update()},leave=()=>{hover=false;update()},focusIn=()=>{focus=true;update()},focusOut=e=>{if(!controls.contains(e.relatedTarget)){focus=false;update()}};
 const reduced=()=>{paused=motion.matches;syncPause();update()};
 hero.querySelector('[data-hero-prev]').onclick=()=>select(current-1);
 hero.querySelector('[data-hero-next]').onclick=()=>select(current+1);
 dots.forEach((d,i)=>d.onclick=()=>select(i));
 pause.onclick=()=>{paused=!paused;syncPause();update()};
 controls.addEventListener('mouseenter',enter);controls.addEventListener('mouseleave',leave);controls.addEventListener('focusin',focusIn);controls.addEventListener('focusout',focusOut);
 document.addEventListener('visibilitychange',update);motion.addEventListener?.('change',reduced);
 stopHero=()=>{clear();document.removeEventListener('visibilitychange',update);motion.removeEventListener?.('change',reduced)};
 syncPause();update();
}
const home=()=>`<div class="hero" id="studio-hero">${heroCarousel()}<div class="hero-copy"><div class="eyebrow">${T("home_hero","eyebrow")}</div><h1>${T("home_hero","title_line1")}<br>${T("home_hero","title_line2")}<br><em style="color:#dfc89f">${T("home_hero","title_accent")}</em></h1><p>${T("home_hero","intro")}</p>${btn(C("home_hero").primary_button,"#contact")} <button id="explore">${T("home_hero","secondary_button")}</button></div>${heroControls()}</div><div class="strip" id="studio-highlights">${["one","two","three"].map(k=>`<span>${T("home_strip",k)}</span>`).join("")}</div><section id="experiences"><div class="center"><div class="eyebrow">${T("home_services","eyebrow")}</div><h2>${T("home_services","title")}</h2></div><div class="grid">${Object.entries(data).map(([k,d])=>`<article id="studio-service-${k}">${image(serviceImage(k),d[1])}<div class="copy"><div class="eyebrow">${esc(d[0])}</div><h3>${esc(d[1])}</h3><p>${esc(d[2])}</p><a class="textlink" href="#${k}">${T("service_"+k,"card_button")}</a></div></article>`).join('')}</div></section><section class="insider-intro" id="studio-insider"><div class="eyebrow">${T("home_insider","eyebrow")}</div><h2>${T("home_insider","title")}</h2><p>${T("home_insider","intro")}</p>${categoryCards()}<h2 class="story-heading" id="studio-featured">${T("home_insider","featured_title")}</h2><div class="grid">${editorialCards(guides.filter(g=>g.featured).slice(0,3))}</div><h2 class="story-heading" id="studio-latest">${T("home_insider","latest_title")}</h2><div class="grid">${editorialCards(guides.slice(0,6))}</div><p>${btn(C('home_insider').button,'#insider')}</p></section><section class="center" id="studio-packages"><div class="eyebrow">${T("home_packages","eyebrow")}</div><h2>${T("home_packages","title")}</h2><p>${T("home_packages","intro")}</p>${btn(C("home_packages").button,"#packages")}</section><section class="dark" id="studio-steps"><div class="eyebrow">${T("home_steps","eyebrow")}</div><h2>${T("home_steps","title")}</h2><div class="steps">${list("home_steps").map((s,i)=>`<div><div class="num">${String(i+1).padStart(2,"0")}</div><h3>${esc(s.title)}</h3><p>${esc(s.description)}</p></div>`).join("")}</div></section>${cta()}`;
const relatedCards=ids=>{
  const selected=Array.isArray(ids)?ids:[];
  const found=[...new Set(selected)].map(id=>guides.find(g=>g.id===id)).filter(Boolean);
  return found.length?`<div class="service-related"><h3>Related Guides</h3><div class="service-guide-list">${found.map(g=>`<a class="service-guide" href="#story/${encodeURIComponent(g.id)}">${image(g.image,g.title)}<div class="service-guide-copy"><div class="eyebrow">${esc(g.category)}${g.sample?" · SAMPLE GUIDE":""}</div><h4>${esc(g.title)}</h4><p>${esc(g.intro)}</p><span class="textlink">READ ARTICLE →</span></div></a>`).join("")}</div></div>`:"";
};
const safeExternal=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}};
const healthSource=(url,label)=>{const href=safeExternal(url);return href?'<a class="health-source" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>':''};
const healthPriceIcon=category=>{
 const icons={
  "Consultations & health checkups":'<path d="M4 3v6a5 5 0 0 0 10 0V3M2 3h4m6 0h4m-7 11v2a5 5 0 0 0 10 0v-3"/><circle cx="19" cy="10" r="2"/>',
  "Imaging & ultrasound":'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="12" cy="12" r="5"/><path d="M8 12h8m-4-4v8"/>',
  "Heart & laboratory tests":'<path d="M20.8 8.6c0 5.1-8.8 10.3-8.8 10.3S3.2 13.7 3.2 8.6a4.5 4.5 0 0 1 8.8-1.3 4.5 4.5 0 0 1 8.8 1.3Z"/><path d="M4 12h4l2-3 3 6 2-3h5"/>',
  "Digestive health & other tests":'<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  "Dental services":'<circle cx="12" cy="12" r="9"/><path d="M8 14a4 4 0 0 0 8 0M8 9h.01M16 9h.01"/>'
 };
 return '<svg class="price-category-icon" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(Object.hasOwn(icons,category)?icons[category]:'<path d="M12 3v18M3 12h18"/>')+'</svg>';
};
const healthPriceCards=prices=>{
 const groups=new Map(),sources=new Map();
 for(const p of prices){
  const cat=String(p.category||'Other services');
  if(!groups.has(cat))groups.set(cat,[]);
  groups.get(cat).push(p);
  if(p.source){const key=safeExternal(p.source_url)||String(p.source);if(!sources.has(key))sources.set(key,{label:p.source,url:p.source_url});}
 }
 const cards=[...groups].map(([cat,rows])=>'<article class="health-price-card"><header class="health-price-card-heading">'+healthPriceIcon(cat)+'<h3>'+esc(cat)+'</h3></header><dl class="health-price-list">'+rows.map(p=>'<div class="health-price-row"><dt>'+esc(p.title)+(p.unit?'<small>'+esc(p.unit)+'</small>':'')+'</dt><dd>'+esc(p.price)+'</dd></div>').join('')+'</dl></article>').join('');
 const refs=sources.size?'<div class="health-price-sources"><h3>Official price sources</h3><div>'+[...sources.values()].map(s=>healthSource(s.url,s.label)||'<span>'+esc(s.label)+'</span>').join(' <span class="price-source-separator" aria-hidden="true">·</span> ')+'</div></div>':'';
 return '<div class="health-price-catalog">'+cards+'</div>'+refs;
};
const hospitalPhoto=h=>{
 const reference=safeExternal(h.reference_image),photo=h.image||reference;
 return photo?'<figure class="hospital-photo">'+image(photo,h.photo_caption||h.title)+'<a class="hospital-photo-fallback health-source" href="'+esc(safeExternal(h.photo_page)||safeExternal(h.photo_source)||safeExternal(h.url)||'#health')+'" target="_blank" rel="noopener noreferrer">View hospital photo ↗</a></figure>':'<div class="hospital-photo-pending"><svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M3 21h18M5 21V7l7-4 7 4v14M10 21v-5h4v5M8 10h2m4 0h2m-8 3h2m4 0h2"/></svg><span>'+esc(h.title)+'</span>'+healthSource(h.photo_page,'View hospital photos')+'</div>';
};
const hospitalCard=h=>'<article class="health-hospital-card">'+hospitalPhoto(h)+'<div class="health-hospital-copy"><div class="eyebrow">'+esc(h.type)+'</div><h3>'+esc(h.title)+'</h3>'+(h.affiliation?'<p class="hospital-affiliation">'+esc(h.affiliation)+'</p>':'')+'<p class="hospital-description">'+esc(h.description)+'</p><dl class="hospital-facts">'+(h.specialties?'<div><dt>Selected departments</dt><dd>'+esc(h.specialties)+'</dd></div>':'')+(h.languages?'<div><dt>Published language support</dt><dd>'+esc(h.languages)+'</dd></div>':'')+'</dl><div class="hospital-profile-link">'+healthSource(h.url,'Visit official website')+'</div></div></article>';
const hospitalCredits=()=>{
 const rows=(Array.isArray(C('service_health').hospitals)?C('service_health').hospitals:[]).filter(h=>!h.image&&safeExternal(h.reference_image)&&h.photo_source);
 return rows.length?'<h3>Hospital photographs</h3><ul class="hospital-credit-list">'+rows.map(h=>'<li><strong>'+esc(h.title)+'</strong> — '+esc(h.photo_caption||'Hospital photograph')+'; '+esc(h.photo_author||'')+'; '+healthSource(h.photo_source,'Original photograph')+'; '+(h.photo_license?healthSource(h.photo_license,'License'):'Official-site external reference; reuse permission not independently confirmed')+'. Display cropped to fit card.</li>').join('')+'</ul>':'';
};
const healthcareFAQ=()=>{
 const a=C('service_health'),rows=Array.isArray(a.health_faq)?a.health_faq:[];
 if(!rows.length)return '';
 const categories=[['planning','Planning Your Visit'],['costs','Costs & Insurance'],['support','Language & Concierge Support'],['records','Medical Records & Follow-up']];
 const grouped=categories.map(([id,title],i)=>({id,title,rows:rows.filter(q=>q.category===id||(i===0&&!categories.some(c=>c[0]===q.category)))}));
 const inputs=grouped.map((g,i)=>'<input class="health-faq-choice" type="radio" name="health-faq-category" id="health-faq-tab-'+g.id+'"'+(i===0?' checked':'')+' aria-controls="health-faq-panel-'+g.id+'">').join('');
 const labels=grouped.map(g=>'<label class="health-faq-tab" for="health-faq-tab-'+g.id+'">'+esc(g.title)+'</label>').join('');
 const panels=grouped.map(g=>'<div class="health-faq-panel" id="health-faq-panel-'+g.id+'"><div class="health-faq-list">'+(g.rows.length?g.rows.map(q=>'<details class="health-faq-item"><summary><span>'+esc(q.question)+'</span><span class="health-faq-toggle" aria-hidden="true"></span></summary><div class="health-faq-answer"><p>'+esc(q.answer)+'</p>'+healthSource(q.source,q.source_label||'Reference')+'</div></details>').join(''):'<p class="health-faq-empty">No questions in this category yet.</p>')+'</div></div>').join('');
 return '<section class="health-information healthcare-faq" id="health-faq"><div class="health-faq-heading"><div class="eyebrow">YOUR QUESTIONS, ANSWERED</div><h2>'+T('service_health','faq_title')+'</h2><p>'+T('service_health','faq_intro')+'</p></div><fieldset class="health-faq-categories"><legend class="health-faq-visually-hidden">Choose a question category</legend>'+inputs+'<div class="health-faq-tabs">'+labels+'</div>'+panels+'</fieldset></section>';
};
const healthcareInfo=()=>{
 const a=C('service_health'),prices=Array.isArray(a.prices)?a.prices:[],hospitals=Array.isArray(a.hospitals)?a.hospitals:[];
 return '<section class="health-information" id="health-costs"><div class="price-directory-heading"><div class="eyebrow">CLARITY · QUALITY · VALUE</div><h2>'+T('service_health','price_title')+'</h2><p>'+T('service_health','price_intro')+'</p><span class="price-directory-rule" aria-hidden="true"></span><div class="price-currency">ALL PRICES IN US DOLLARS</div></div>'+healthPriceCards(prices)+'</section><section class="health-information health-directory" id="health-hospitals"><div class="eyebrow">MEDICAL INSTITUTIONS</div><h2>'+T('service_health','hospitals_title')+'</h2><p>'+T('service_health','hospitals_intro')+'</p><div class="health-hospital-grid">'+hospitals.map(hospitalCard).join('')+'</div><p class="health-note">'+T('service_health','hospitals_note')+'</p>'+healthSource(a.hospitals_source,'Shanghai official international medical directory')+' <span class="hospital-credit-separator" aria-hidden="true">·</span> <a class="health-source" href="#privacy">Photo credits</a></section>';
};
const conciergeIcons={
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5 2 2 5-5"/>',
 languages:'<path d="M3 5h12M9 3v2m4 0c0 5-4 9-10 12m2-7c2 4 5 6 8 8m1 3 4-10 4 10m-7-3h6"/>',
 heart:'<path d="M20.8 8.6c0 5.1-8.8 10.3-8.8 10.3S3.2 13.7 3.2 8.6a4.5 4.5 0 0 1 8.8-1.3 4.5 4.5 0 0 1 8.8 1.3Z"/><path d="M4 12h4l2-3 3 6 2-3h5"/>',
 people:'<circle cx="9" cy="7" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 21v-3a6 6 0 0 1 12 0v3m1-7a5 5 0 0 1 5 5v2"/>',
 documents:'<path d="M7 3h10l4 4v14H7zM17 3v5h4M3 6v12m8-6h6m-6 4h6"/>',
 car:'<path d="m5 11 2-6h10l2 6M4 11h16a1 1 0 0 1 1 1v5H3v-5a1 1 0 0 1 1-1Zm1 6v3m14-3v3M6 14h2m8 0h2"/>'
};
const conciergeIcon=key=>'<svg class="concierge-icon" viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(Object.hasOwn(conciergeIcons,key)?conciergeIcons[key]:conciergeIcons.heart)+'</svg>';
const conciergeGuides=ids=>{const found=[...new Set(Array.isArray(ids)?ids:[])].map(id=>guides.find(g=>g.id===id)).filter(Boolean);return found.length?'<div class="concierge-guides">'+found.map(g=>'<a href="#story/'+encodeURIComponent(g.id)+'">'+esc(g.title)+' →</a>').join('')+'</div>':''};
const healthConcierge=()=>{
 const a=C('service_health'),items=Array.isArray(a.items)?a.items:[];
 const photo=a.concierge_image||serviceImage('health');
 return '<section class="health-concierge" id="health-concierge"><figure class="concierge-banner">'+image(photo,'Healthcare experience in Shanghai')+'</figure><div class="concierge-heading"><div class="eyebrow">'+T('service_health','concierge_eyebrow')+'</div><h2>'+T('service_health','section_title')+'</h2><p>'+T('service_health','concierge_intro')+'</p></div><div class="concierge-grid">'+items.map(s=>'<article class="concierge-card">'+conciergeIcon(s.icon)+'<h3>'+esc(s.title)+'</h3><p>'+esc(s.description)+'</p>'+(s.image?'<figure class="concierge-card-photo">'+image(s.image,s.title)+'</figure>':'')+conciergeGuides(s.related_articles)+'</article>').join('')+'</div><div class="concierge-action">'+btn(a.button,'#contact/health')+'</div></section>';
};
const service=k=>{let d=data[k];if(k==='health')return banner(esc(d[1]),esc(d[2]))+healthConcierge()+healthcareInfo()+healthcareFAQ()+cta();return banner(esc(d[1]),esc(d[2]))+`<section><div class="split">${image(serviceImage(k),d[1])}<div><div class="eyebrow">${esc(d[0])}</div><h2>${T("service_"+k,"section_title")}</h2>${list("service_"+k).map(s=>`<details class="service-detail"><summary>${esc(s.title)}</summary><div class="service-detail-body">${String(s.description||"").split(/\n\s*\n/).filter(Boolean).map(p=>`<p class="service-description">${esc(p)}</p>`).join("")}${s.image?`<figure class="service-photo">${image(s.image,s.title)}</figure>`:""}${relatedCards(s.related_articles)}</div></details>`).join("")}<p>${k==='health'?'Medical advice, diagnosis and treatment remain the responsibility of licensed clinicians.':'Travel services would be fulfilled by appropriate independent providers.'}</p>${btn(C('service_'+k).button,'#contact/'+k)}</div></div></section>`+cta()};
const packages=()=>banner(T('packages','title'),T('packages','intro'))+`<section><div class="grid">${list('packages').map(p=>`<article class="copy"><h3>${esc(p.title)}</h3><div class="price">${esc(p.price)}</div><p>${esc(p.description)}</p>${btn(C('packages').button,'#contact/'+encodeURIComponent(p.title))}</article>`).join('')}</div><p class="notice">Illustrative pricing only. No bookings or payments. Medical fees, hotels, flights and third-party services are separate.</p></section>`;
const contact=()=>banner(T('contact','title'),T('contact','intro'))+`<section class="split"><div><h2>${T('contact','section_title')}</h2><p>${T('contact','location')}</p><div class="contact-lines"><div><small>UNITED STATES</small>Contact preview only</div><div><small>SHANGHAI, CHINA</small>Contact preview only</div><div><small>EMAIL</small>Business email pending</div></div></div><form id="inquiry"><h3>${T('contact','form_title')}</h3><label>Full name<input required placeholder="Demo name"></label><label>Email address<input type="email" required placeholder="demo@example.com"></label><label>Experience<select id="interest">${['Combined Experience',...Object.values(data).map(d=>d[1]),...list('packages').map(p=>p.title)].map(x=>`<option>${esc(x)}</option>`).join('')}</select></label><label>Preferred travel month<input type="month"></label><label>Travelers<select><option>1</option><option>2</option><option>3–4</option><option>5+</option></select></label><p class="notice">Use fictional information only. No sensitive information.</p><button>${T('contact','button')}</button><p id="result" role="status"></p></form></section>`;
const insider=i=>{const c=i!==undefined&&categories[Number(i)];return banner(c?esc(c[1]):T('home_insider','title'),c?esc(c[2]):T('home_insider','page_intro'))+`<section><div class="eyebrow">EXPLORE THE COLLECTION</div><h2>${T('home_insider','collection_title')}</h2>${c?'<p><a href="#insider">← All categories</a></p>':categoryCards()}<div class="insider-tools"><input id="guide-search" type="search" placeholder="Search guides…" aria-label="Search guides"><select id="guide-category" aria-label="Filter category"><option value="">All categories</option>${categories.map(c=>`<option>${esc(c[0])}</option>`).join('')}</select></div><p id="guide-count" aria-live="polite"></p><div class="grid" id="guide-results"></div></section>`+cta()};
const articleParagraphs=value=>String(value||'').split(/\n\s*\n/).filter(t=>t.trim()).map(t=>'<p class="article-paragraph">'+esc(t)+'</p>').join('');
const articleBody=g=>g.body.map(articleParagraphs).join('')+g.content_blocks.map(block=>'<div class="article-content-block">'+(block.heading?'<h3>'+esc(block.heading)+'</h3>':'')+articleParagraphs(block.text)+(block.image?'<figure class="article-inline-image">'+image(block.image,block.caption||block.heading||g.title)+(block.caption?'<figcaption>'+esc(block.caption)+'</figcaption>':'')+'</figure>':'')+'</div>').join('');
const story=id=>{const g=guides.find(x=>x.id===id);if(!g)return insider();return banner(esc(g.title),esc(g.intro))+`<section class="reading"><a href="#insider">← All Shanghai Insider guides</a><p class="eyebrow">${esc(g.category)} · ${esc(g.date)}${g.sample?' · SAMPLE EDITORIAL':''}</p><div style="max-width:100%">${image(g.image,g.title)}</div><h2>What to know</h2>${articleBody(g)}<div class="story-gallery">${g.gallery.map(m=>`<figure>${image(m.image,m.caption||g.title)}<figcaption>${esc(m.caption)}</figcaption></figure>`).join('')}</div>${g.sample?'<p class="notice">Illustrative editorial content, not a verified first-hand review. Confirm current details independently.</p>':''}<h3>More to explore</h3>${guides.filter(x=>x.id!==g.id).slice(0,3).map(x=>`<p><a href="#story/${encodeURIComponent(x.id)}">${esc(x.title)} →</a></p>`).join('')}</section>`+cta()};
const aboutParagraphs=value=>String(value||'').split(/\n\s*\n/).map(s=>s.trim()).filter(Boolean).map(p=>'<p>'+esc(p)+'</p>').join('');
const aboutPage=()=>{
 const a=C('about');
 const portrait=typeof a.image==='string'&&a.image?'<figure class="about-portrait">'+image(a.image,a.image_caption||'About Shanghai Privé')+(a.image_caption?'<figcaption>'+esc(a.image_caption)+'</figcaption>':'')+'</figure>':'<figure class="about-portrait about-portrait-placeholder" aria-label="Founder portrait coming soon"><div><svg viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><rect x="7" y="7" width="34" height="34" rx="4"/><circle cx="18" cy="18" r="4"/><path d="M8 34l10-10 8 8 6-6 9 9"/></svg><span>Founder portrait</span><small>Coming soon</small></div></figure>';
 const story=a.founder_story?'<section class="about-story has-portrait">'+portrait+'<div class="about-copy"><div class="eyebrow">OUR STORY</div><h2>'+T('about','founder_title')+'</h2>'+aboutParagraphs(a.founder_story)+'</div></section>':'';
 const visionPhoto=typeof a.vision_image==='string'&&a.vision_image?a.vision_image:visionReference;
 return banner(T('about','title'),T('about','intro'))+story+'<section class="about-vision"><div class="about-copy"><div class="eyebrow">LOOKING AHEAD</div><h2>'+T('about','section_title')+'</h2>'+aboutParagraphs(a.body)+'</div><figure class="about-vision-photo">'+image(visionPhoto,'Shanghai skyline across the Huangpu River')+'</figure></section>';
};
function render(preserve=false){stopHero();stopHero=()=>{};const keep=preserve===true;const oldY=window.scrollY||0;const open=[...document.querySelectorAll('details')].map(d=>d.open);let [page,arg]=location.hash.slice(1).split('/');page=page||'home';try{arg=arg===undefined?arg:decodeURIComponent(arg)}catch{arg=undefined}let html=page==='home'?home():page==='insider'?insider(arg):page==='story'?story(arg):Object.hasOwn(data,page)?service(page):page==='packages'?packages():page==='contact'?contact():page==='about'?aboutPage():page==='faq'?banner(T('faq','title'),'')+`<section>${list('faq').map(x=>`<details><summary>${esc(x.title)}</summary><p>${esc(x.description)}</p></details>`).join('')}</section>`:page==='privacy'?banner('Privacy & Service Terms','')+'<section><p>This preview does not transmit form information or accept payments. Final policies require review. External reference photos may load from third-party servers.</p><h2>Service scope</h2><p>Business credentials and provider partnerships have not yet been verified. Inclusion in the hospital directory does not imply a partnership, ranking or recommendation for individual care. Shanghai Privé does not provide medical advice or treatment.</p><p>'+T('service_health','concierge_note')+'</p><h2>Image sources</h2><p>The default Shanghai skyline on the About page is a third-party reference image, not an original Shanghai Privé photograph.</p><p>Homepage carousel: <a href="https://commons.wikimedia.org/wiki/File:Blue_hour_view_of_the_Bund_from_the_Shanghai_World_Financial_Center_dllu.jpg">Blue hour view of the Bund</a> by Dllu, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> (display cropped); <a href="https://commons.wikimedia.org/wiki/File:Lujiazui_skyline_across_the_Huangpu_River_at_night_Shanghai_dllu.jpg">Lujiazui skyline across the Huangpu River at night</a> by Daniel Lu (Dllu), <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> (display cropped). Both are third-party reference photographs.</p>'+hospitalCredits()+'</section>':home();document.getElementById('main').innerHTML=html;const slogan=document.getElementById('studio-footer-slogan');if(slogan)slogan.textContent=C('footer').slogan||'Exceptional Care. Extraordinary Journeys.';const hero=document.getElementById('studio-hero');if(hero)setupHero(hero);const explore=document.getElementById('explore');if(explore)explore.onclick=()=>document.getElementById('experiences').scrollIntoView({behavior:'smooth'});const search=document.getElementById('guide-search');if(search){const select=document.getElementById('guide-category');if(arg!==undefined&&categories[Number(arg)])select.value=categories[Number(arg)][0];const filter=()=>{const q=search.value.toLowerCase().trim(),c=select.value;const matches=guides.filter(g=>(!c||g.category===c)&&[g.title,g.intro,g.category,...g.body,...g.content_blocks.flatMap(b=>[b.heading,b.text,b.caption])].join(' ').toLowerCase().includes(q));document.getElementById('guide-results').innerHTML=editorialCards(matches);document.getElementById('guide-count').textContent=matches.length+' guides'};search.oninput=filter;select.onchange=filter;filter()}const form=document.getElementById('inquiry');if(form){let s=document.getElementById('interest');if(arg){let v=data[arg]?.[1]||arg;if([...s.options].some(o=>o.value===v))s.value=v}form.onsubmit=e=>{e.preventDefault();document.getElementById('result').textContent='Inquiry preview ready. Nothing has been sent.'}}if(keep){document.querySelectorAll('details').forEach((d,i)=>{if(i<open.length)d.open=open[i]});window.scrollTo(0,oldY)}else{window.scrollTo(0,0)}if(!keep&&page==='home'&&arg){const targets={hero:'studio-hero',highlights:'studio-highlights',services:'experiences',insider:'studio-insider',featured:'studio-featured',latest:'studio-latest',packages:'studio-packages',steps:'studio-steps',cta:'studio-cta',footer:'studio-footer','service-health':'studio-service-health','service-travel':'studio-service-travel','service-concierge':'studio-service-concierge',...Object.fromEntries(Array.from({length:6},(_,i)=>['category-'+i,'studio-category-'+i]))};if(Object.hasOwn(targets,arg))requestAnimationFrame(()=>document.getElementById(targets[arg])?.scrollIntoView({block:'start'}))}updateMobileNav()}
const onRoute=()=>render(false);window.addEventListener('hashchange',onRoute);stopSite=()=>{stopHero();window.removeEventListener('hashchange',onRoute);document.removeEventListener('error',imageError,true)};render(options.preserveScroll===true);
}

// Mobile navigation uses the existing hash routes; no changes to article data.
function updateMobileNav(){
  const page=location.hash.slice(1).split('/')[0]||'home';
  const active=page==='home'?'#home':page==='insider'||page==='story'?'#insider':page==='contact'?'#contact':['health','travel','concierge','packages'].includes(page)?'#travel':'';
  const primary=page==='story'?'#insider':'#'+page;
  document.querySelectorAll('#primary-nav a').forEach(a=>{if(a.getAttribute('href')===primary)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  document.querySelectorAll('.mobile-tabbar a').forEach(a=>{if(a.getAttribute('href')===active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
}
(function setupMobileMenu(){
  const toggle=document.getElementById('menu-toggle'),menu=document.getElementById('primary-nav');
  if(!toggle||!menu)return;
  const setOpen=(open)=>{toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');menu.classList.toggle('is-open',open)};
  toggle.addEventListener('click',()=>setOpen(toggle.getAttribute('aria-expanded')!=='true'));
  menu.addEventListener('click',e=>{if(e.target.closest('a'))setOpen(false)});
  window.addEventListener('hashchange',()=>setOpen(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){setOpen(false);toggle.focus()}});
  const desktop=window.matchMedia('(min-width:900px)');desktop.addEventListener('change',()=>setOpen(false));
})();

window.SHANGHAI_RENDER=site;
site();
