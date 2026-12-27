const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const index=fs.readFileSync('dist/index.html','utf8'),preview=fs.readFileSync('dist/preview-site.html','utf8');
assert.equal(preview.replace('<script src="assets/preview-site.js?v=326"></script>',''),index);
assert.ok(fs.readFileSync('dist/admin/config.yml','utf8').includes('show_preview_links: false'));
const main={innerHTML:''},footer={textContent:''};const elements={main,'studio-footer-slogan':footer};
const document={addEventListener(){},removeEventListener(){},querySelectorAll(){return []},getElementById(id){return elements[id]||null}};
const location={hash:'#home'},window={document,location,scrollY:0,scrollTo(){},addEventListener(){},removeEventListener(){}};
const context=vm.createContext({window,document,location,history:{replaceState(a,b,h){location.hash=h}},requestAnimationFrame:fn=>fn(),URL});
for(const file of ['assets/image-defaults.js','assets/site-content.generated.js','assets/articles.generated.js','assets/site.js','assets/preview-site.js'])vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),context);
const specs={window:{}};vm.runInNewContext(fs.readFileSync('admin/sections.js','utf8'),specs);
for(const spec of specs.window.STUDIO_SECTIONS){
 location.hash=spec.route;window.SHANGHAI_RENDER();const expected=main.innerHTML;
 assert.ok(expected.length>100,spec.name);
 assert.ok(window.SHANGHAI_PREVIEW.apply({mode:'published',route:spec.route}));
 assert.equal(main.innerHTML,expected,spec.name+' published preview must match public renderer');
}
window.SHANGHAI_PREVIEW.apply({mode:'draft',route:'#health',draft:{kind:'section',name:'service_health',fields:{title:'New draft healthcare title',image:'images/uploads/new.webp'}}});
assert.ok(main.innerHTML.includes('New draft healthcare title')&&main.innerHTML.includes('images/uploads/new.webp'));
window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#health'});
assert.ok(!main.innerHTML.includes('New draft healthcare title'));
window.SHANGHAI_PREVIEW.apply({mode:'draft',route:'#story/studio-draft',draft:{kind:'article',id:'studio-draft',fields:{title:'Draft story',category:'Attractions',intro:'Intro',body:'Before image',date:'2026-12-25',image:'',content_blocks:[{image:'images/uploads/new.webp',text:'Inline image text'}],gallery:[]}}});
assert.ok(main.innerHTML.includes('Draft story')&&main.innerHTML.includes('Inline image text')&&main.innerHTML.includes('images/uploads/new.webp'));
assert.equal(window.SHANGHAI_PREVIEW.apply({route:'https://example.com'}),false);
console.log('All 21 public sections use identical deployed HTML/rendering; draft overlay, published reset and inline image passed');
const crypto=require('node:crypto');
const snapshot=JSON.parse(fs.readFileSync('dist/assets/published-content.json','utf8'));
for(const asset of ['articles.generated.js','site-content.generated.js']){
 const hash=crypto.createHash('sha256').update(fs.readFileSync('dist/assets/'+asset)).digest('hex').slice(0,16);
 for(const file of ['dist/index.html','dist/preview-site.html','dist/admin/index.html','dist/admin/cms.html'])assert.ok(fs.readFileSync(file,'utf8').includes(asset+'?v='+hash),file+' must load content-addressed data');
}
assert.equal(snapshot.articles.length,window.SHANGHAI_ARTICLES.filter(a=>a.id!=='studio-draft').length);
const unicode='2026-12-25-测试';
window.SHANGHAI_PREVIEW.apply({mode:'draft',route:'#story/'+encodeURIComponent(unicode),draft:{kind:'article',id:unicode,fields:{title:'Unicode title',category:'Food & Dining',intro:'Example',body:'Example body',date:'2026-12-25',image:'',gallery:[]}}});
assert.ok(main.innerHTML.includes('Unicode title'));
console.log('Versioned published assets and Unicode article routes passed');
for(const file of ['dist/index.html','dist/preview-site.html'])assert.ok(!fs.readFileSync(file,'utf8').includes('Non-commercial editorial prototype · Sample content only · No bookings or payments'),file+' must not display the global prototype banner');

window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#about'});
const about=window.SHANGHAI_CONTENT.about;
assert.ok(main.innerHTML.includes('about-vision'));
if(about.founder_story)assert.ok(main.innerHTML.includes('about-story'));
if(!about.image)assert.ok(main.innerHTML.includes('about-portrait-placeholder'));
assert.ok(main.innerHTML.includes('about-vision-photo'));
window.SHANGHAI_PREVIEW.apply({mode:'draft',route:'#about',draft:{kind:'section',name:'about',fields:{founder_title:'Founder draft title',founder_story:'First paragraph\n\nSecond paragraph <test>',image:'images/uploads/draft.webp',image_caption:'Photo caption',section_title:'Vision draft'}}});
assert.ok(main.innerHTML.includes('Founder draft title')&&main.innerHTML.includes('First paragraph</p><p>Second paragraph &lt;test&gt;')&&main.innerHTML.includes('images/uploads/draft.webp')&&main.innerHTML.includes('Vision draft'));
window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#about'});
assert.ok(!main.innerHTML.includes('Founder draft title'));
console.log('About founder story, optional portrait, escaped paragraphs and live preview passed');

window.SHANGHAI_PREVIEW.apply({mode:'draft',route:'#about',draft:{kind:'section',name:'about',fields:{image:'images/uploads/portrait.webp',vision_image:'images/uploads/skyline.webp'}}});
assert.ok(main.innerHTML.includes('images/uploads/portrait.webp')&&main.innerHTML.includes('images/uploads/skyline.webp')&&!main.innerHTML.includes('about-portrait-placeholder'));
window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#about'});
assert.ok(main.innerHTML.includes('about-vision-photo'));
console.log('Persistent portrait slot, editable wide vision photo and shared preview passed');

window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#about'});
assert.ok(main.innerHTML.includes('about-vision-photo'));
assert.ok(!main.innerHTML.includes('Shanghai skyline · Reference image'));
assert.ok(!main.innerHTML.includes('Business credentials and provider partnerships have not yet been verified.'));
location.hash='#privacy';window.SHANGHAI_RENDER();
assert.ok(main.innerHTML.includes('Shanghai Privé does not provide medical advice or treatment.'));
assert.ok(main.innerHTML.includes('third-party reference image'));
console.log('Clean About layout and retained service scope in Privacy & Terms passed');

window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#home'});
assert.ok(main.innerHTML.includes('hero-images')&&main.innerHTML.includes('data-hero-next'));
window.SHANGHAI_PREVIEW.apply({mode:'draft',route:'#home',draft:{kind:'section',name:'home_hero',fields:{image:'',slides:[{image:'images/uploads/one.webp'},{image:'images/uploads/two.webp'}]}}});
assert.ok(main.innerHTML.includes('images/uploads/one.webp')&&main.innerHTML.includes('images/uploads/two.webp'));
assert.equal((main.innerHTML.match(/class="hero-slide/g)||[]).length,2);
console.log('Homepage carousel and editable slide list passed');

window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#home'});
if(!window.SHANGHAI_CONTENT.home_hero.slides?.length){const hero=main.innerHTML.split('class="hero-shade"')[0];assert.ok(hero.includes('Blue_hour_view_of_the_Bund')&&hero.includes('Lujiazui_skyline_across_the_Huangpu_River_at_night_Shanghai_dllu'));assert.ok(!hero.includes('photo-1563245372-f21724e3856d'));}
console.log('Bund-only default carousel passed');

window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#health'});
assert.ok(main.innerHTML.includes('health-price-catalog')&&main.innerHTML.includes('ALL PRICES IN US DOLLARS')&&main.innerHTML.includes('health-hospital-grid'));
assert.ok(main.innerHTML.includes('$45–$149')&&main.innerHTML.includes('Ruijin Hospital'));
window.SHANGHAI_PREVIEW.apply({mode:'draft',route:'#health',draft:{kind:'section',name:'service_health',fields:{prices:[{title:'Draft exam',unit:'Per visit',price:'$90'}],hospitals:[{title:'Draft institution',type:'Public',description:'Draft detail',url:'javascript:alert(1)',image:'images/uploads/draft.webp'}]}}});
assert.ok(main.innerHTML.includes('Draft exam')&&main.innerHTML.includes('$90')&&main.innerHTML.includes('Draft institution')&&main.innerHTML.includes('images/uploads/draft.webp'));
assert.ok(!main.innerHTML.includes('javascript:alert(1)'));
window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#travel'});
assert.ok(!main.innerHTML.includes('health-price-catalog')&&!main.innerHTML.includes('health-hospital-grid'));
console.log('Healthcare USD pricing, independent directory, editable draft and safe link rendering passed');

window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#health'});
assert.ok(main.innerHTML.includes('Medical Concierge Services')&&main.innerHTML.includes('concierge-banner'));
assert.equal((main.innerHTML.match(/class="concierge-card"/g)||[]).length,6);
assert.ok(main.innerHTML.includes('Transportation')&&main.innerHTML.includes('#story/health-guide'));
assert.ok(!main.innerHTML.includes('class="service-detail"'));
assert.ok(main.innerHTML.indexOf('health-concierge')<main.innerHTML.indexOf('health-costs')&&main.innerHTML.indexOf('health-costs')<main.innerHTML.indexOf('health-hospitals'));
window.SHANGHAI_PREVIEW.apply({mode:'draft',route:'#health',draft:{kind:'section',name:'service_health',fields:{concierge_image:'images/uploads/draft-wide.webp',concierge_intro:'Draft section intro',items:[{title:'Draft service card',description:'Draft text',icon:'car',image:'',related_articles:[]}]}}});
assert.ok(main.innerHTML.includes('images/uploads/draft-wide.webp')&&main.innerHTML.includes('Draft section intro')&&main.innerHTML.includes('Draft service card'));
window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#travel'});
assert.ok(main.innerHTML.includes('class="service-detail"')&&!main.innerHTML.includes('concierge-grid'));
console.log('Healthcare wide image, six visible cards, preserved guide links, independent draft preview and other service pages passed');

window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#health'});
const costs=main.innerHTML.split('id="health-costs"')[1].split('id="health-hospitals"')[0];
assert.ok(costs.includes('Shanghai International Medical Center')&&costs.includes('Ruijin Hospital')&&costs.includes('Xinhua Hospital'));
assert.ok(costs.includes('MRI without contrast')&&costs.includes('health-price-card-heading'));
assert.ok(!costs.includes('WakaChina')&&!costs.includes('wakachina.com')&&!costs.includes('Price reference (2026)'));
assert.equal(window.SHANGHAI_CONTENT.service_health.prices.length,25);
assert.ok(costs.includes('Single-tooth dental implant')&&costs.includes('Up to $766')&&costs.includes('implant, crown materials and additional treatment excluded'));
console.log('Expanded official hospital price catalogue with consolidated sources passed');

const priceCards=costs.split('class="health-price-sources"')[0];
assert.equal((priceCards.match(/class="health-price-card"/g)||[]).length,5);
assert.equal((priceCards.match(/class="health-price-row"/g)||[]).length,25);
assert.ok(!priceCards.includes('https://simc.aioclinic.com/'));
assert.equal((costs.match(/https:\/\/simc\.aioclinic\.com\/zh-CN\/serviceGuide\/price/g)||[]).length,1);
assert.ok(costs.includes('Official price sources'));
console.log('Five price cards, 25 original prices and deduplicated footer sources passed');

window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#health'});
assert.ok(!main.innerHTML.includes('Non-clinical support is subject to availability and confirmation.'));
window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#privacy'});
assert.ok(main.innerHTML.includes('Non-clinical support is subject to availability and confirmation.'));
assert.ok(main.innerHTML.includes('Medical advice, diagnosis and treatment remain the responsibility of licensed clinicians.'));
console.log('Medical scope notice centralized in Privacy & Terms passed');

assert.ok(!index.includes('href="#insider" class="textlink"'));
assert.ok(index.includes('id="primary-nav"')&&index.includes('class="btn desktop-inquire"'));
assert.ok(fs.readFileSync('dist/assets/site.js','utf8').includes("document.querySelectorAll('#primary-nav a')"));
assert.ok(fs.readFileSync('dist/assets/style.css','utf8').includes('.site-header nav a[aria-current="page"]'));
assert.equal(window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#privacy'}),true);
console.log('Refined public navigation and Privacy & Terms preview route passed');

window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#health'});
const hospitalPart=main.innerHTML.split('id="health-hospitals"')[1];
assert.equal((hospitalPart.match(/class="health-hospital-card"/g)||[]).length,7);
assert.equal((hospitalPart.match(/class="hospital-photo"/g)||[]).length,7);
assert.equal((hospitalPart.match(/class="hospital-photo-pending"/g)||[]).length,0);
assert.ok(!hospitalPart.includes('Legolas1024')&&!hospitalPart.includes('CC BY-SA 3.0')&&hospitalPart.includes('Published language support'));
assert.ok(hospitalPart.includes('Implant dentistry')&&hospitalPart.includes('Visit official website'));
window.SHANGHAI_PREVIEW.apply({mode:'draft',route:'#health',draft:{kind:'section',name:'service_health',fields:{hospitals:[{title:'Draft Hospital',type:'Public',description:'Draft text',image:'images/uploads/hospital.webp',reference_image:'https://example.org/unused.jpg',languages:'English',specialties:'General practice',url:'https://example.org/'}]}}});
assert.ok(main.innerHTML.includes('images/uploads/hospital.webp')&&main.innerHTML.includes('General practice')&&!main.innerHTML.includes('example.org/unused.jpg'));
console.log('Seven editorial profiles and editable photo references passed');

window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#health'});
const directoryV2=main.innerHTML.split('id="health-hospitals"')[1];
assert.ok(directoryV2.includes('Renji_East_Hospital.jpg')&&!directoryV2.includes('Renji_Hospital_Shanghai.JPG'));
assert.equal((directoryV2.match(/Visit official website/g)||[]).length,7);
assert.equal((directoryV2.match(/class="hospital-photo"/g)||[]).length,7);
assert.ok(directoryV2.includes('27815fd29e4c479b990d7a595c84e3ce')&&directoryV2.includes('rwwxnLrDMn1oFnsMnJ.png')&&directoryV2.includes('a21346db034a40a18f19a1ddec743fb8'));
assert.ok(directoryV2.includes('https://www.renji.com/en/')&&directoryV2.includes('https://www.jiahui.com/en'));
assert.ok(directoryV2.includes('Photo credits')&&!directoryV2.includes('display cropped'));
window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#privacy'});
assert.ok(main.innerHTML.includes('Hospital photographs')&&main.innerHTML.includes('Legolas1024')&&main.innerHTML.includes('Baycrest - Wikipedia user - CC-BY-SA-2.5'));
assert.ok(main.innerHTML.includes('https://creativecommons.org/licenses/by-sa/2.5/'));
console.log('Direct hospital websites, clean images, licensed photo credits and three official external photo references passed');

window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#health'});
assert.ok(main.innerHTML.indexOf('id="health-hospitals"')<main.innerHTML.indexOf('id="health-faq"'));
assert.equal((main.innerHTML.match(/class="health-faq-item"/g)||[]).length,15);
assert.equal((main.innerHTML.match(/class="health-faq-choice"/g)||[]).length,4);
assert.equal((main.innerHTML.match(/class="health-faq-panel"/g)||[]).length,4);
assert.ok(main.innerHTML.includes('Planning Your Visit')&&main.innerHTML.includes('Costs &amp; Insurance')&&main.innerHTML.includes('Medical Records &amp; Follow-up'));
assert.ok(main.innerHTML.includes('Can I receive an itemized cost estimate?')&&main.innerHTML.includes('Can a family member accompany me?'));
assert.ok(!main.innerHTML.includes('Are the hospitals listed here Shanghai Privé partners?'));
assert.ok(main.innerHTML.includes('implant, crown materials and additional treatment excluded'));
window.SHANGHAI_PREVIEW.apply({mode:'draft',route:'#health',draft:{kind:'section',name:'service_health',fields:{faq_title:'Draft FAQ',health_faq:[{question:'Draft question <script>',answer:'Draft answer',source:'javascript:alert(1)'}]}}});
assert.ok(main.innerHTML.includes('Draft FAQ')&&main.innerHTML.includes('Draft question &lt;script&gt;')&&main.innerHTML.includes('Draft answer')&&!main.innerHTML.includes('javascript:alert(1)'));
window.SHANGHAI_PREVIEW.apply({mode:'published',route:'#travel'});
assert.ok(!main.innerHTML.includes('id="health-faq"'));
console.log('Independent editable Healthcare FAQ, escaped draft text and safe links passed');
