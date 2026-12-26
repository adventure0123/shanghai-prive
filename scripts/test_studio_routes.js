const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const R=require('../admin/studio-router.js');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync('admin/sections.js','utf8'),ctx);
const sections=ctx.window.STUDIO_SECTIONS;
assert.equal(sections.length,21);
for(const s of sections){
 const target='/collections/'+s.group+'/entries/'+s.name;
 assert.equal(R.entry(s.group,s.name),target);
 assert.equal(R.normalize('#/edit/'+s.group+'/'+s.name),target);
 assert.equal(R.normalize('#'+target),target);
 const u=new URL(R.cmsURL(target),'https://example.test/admin/');
 assert.equal(u.pathname,'/admin/cms.html');
 assert.equal(u.searchParams.get('target'),target);
 assert.equal(u.hash,'#'+target);
}
for(const v of ['','#map','#/','https://evil.test/','#/collections/nope','#/edit/homepage/..','#/edit/homepage/%2Fetc','#/collections/articles/new/extra'])assert.equal(R.normalize(v),null);
assert.equal(R.normalize('#/collections/articles/new'),'/collections/articles/new');
assert.equal(R.normalize('#/workflow'),'/workflow');
const t=R.entry('services','service_health');
assert.equal(R.shouldRestore(t,'/collections/homepage',true,false,false),true);
assert.equal(R.shouldRestore(t,t,true,false,false),false);
assert.equal(R.shouldRestore(t,'/collections/homepage',false,false,false),false);
assert.equal(R.shouldRestore(t,'/collections/homepage',true,true,false),false);
assert.equal(R.shouldRestore(t,'/collections/homepage',true,false,true),false);
const html=fs.readFileSync('dist/admin/index.html','utf8');
for(const p of ['dist/admin/editor.html','dist/admin/map.html'])assert.equal(fs.readFileSync(p,'utf8'),html);
assert.ok(html.includes('id="cms-frame"')&&html.includes('id="map-view"')&&html.includes('id="nav-map"'));
assert.ok(!html.includes('window.CMS.init()'));
const cms=fs.readFileSync('dist/admin/cms.html','utf8');const match=cms.match(/href="(config-[a-f0-9]+\.yml)"/);
assert.ok(match&&fs.existsSync('dist/admin/'+match[1]));
assert.ok(cms.includes('window.CMS.init()'));
console.log('All 21 page links, legacy route aliases, one-time login fallback and unified deployment entry checks passed');

const T=require('../admin/topic-catalog.js');
for(let i=0;i<6;i++){
 assert.equal(R.normalize('#'+R.topic(i)),R.topic(i));
 assert.equal(R.cmsURL(R.topic(i)),null);
 const route=R.newArticle(i),u=new URL(R.cmsURL(route),'https://example.test/admin/');
 assert.equal(R.normalize('#'+route),route);
 assert.equal(u.searchParams.get('target'),route);
 assert.equal(new URLSearchParams(route.split('?')[1]).get('category'),R.topics[i][1]);
}
assert.equal(R.normalize('/collections/articles/new?category=invalid'),null);
assert.equal(R.topic(6),null);
const items=[{id:'a',category:'Food & Dining',date:'2026-01-01'},{id:'b',category:'Food & Dining',date:'2026-02-01'},{id:'c',category:'Attractions',date:'2026-03-01'}];
assert.deepEqual(T.list(items,'Food & Dining').map(x=>x.id),['b','a']);
assert.equal(T.indexForArticle(items,'a',R.topics),1);
assert.ok(html.includes('id="topic-panel"')&&html.includes('topic-catalog.js'));
console.log('Six topic dashboards, category-prefilled new article routes and published article filtering passed');

const account=require('../admin/account.js');
const removed=[];
account.clear({removeItem(key){removed.push(key)}});
assert.deepEqual(removed,['decap-cms-user']);
assert.ok(html.includes('id="account-dialog"')&&html.includes('id="mobile-sections"')&&html.includes('account.js?v=331'));
assert.ok(cms.includes('id="studio-phone-tools"')&&cms.includes('cms-mobile.css?v=334')&&cms.includes('cms-mobile.js?v=334'));
const phoneCss=fs.readFileSync('dist/admin/cms-mobile.css','utf8');
assert.ok(phoneCss.includes('.Pane2{display:none')&&phoneCss.includes('.Pane1{display:none'));
console.log('Account controls, scoped sign-out and mobile editor wiring passed');

assert.ok(html.includes('id="header-login"')&&html.includes('id="account-login"'));
assert.equal(account.loginTarget(null),'/collections/articles');
assert.equal(account.loginTarget('/topics/1'),'/collections/articles');
assert.equal(account.loginTarget('/collections/articles/new?category=Food%20%26%20Dining'),'/collections/articles/new?category=Food%20%26%20Dining');
assert.equal(account.loginTarget('/workflow'),'/workflow');
console.log('Explicit login entries and current-editor preservation passed');

const M=require('../admin/preview-media.js'),siteRoot=new URL('https://example.test/shanghai-prive/');
const pic='images/uploads/img_6930.webp';
let requested='';
const blob='blob:https://example.test/draft-image';
assert.equal(M.resolve('/shanghai-prive/'+pic,path=>{requested=path;return {toString:()=>blob}},siteRoot),blob);
assert.equal(requested,pic);
assert.equal(M.resolve(pic,()=>'',siteRoot),new URL(pic,siteRoot).href);
assert.equal(M.resolve('/shanghai-prive/'+pic,()=>{throw Error('not ready')},siteRoot),new URL(pic,siteRoot).href);
assert.equal(M.resolve('https://untrusted.example/img.webp',()=>blob,siteRoot),'');
assert.ok(cms.includes('preview-media.js?v=332'));
assert.ok(fs.readFileSync('dist/admin/config.yml','utf8').includes('public_folder: images/uploads'));
console.log('Legacy/new media paths, draft asset resolution and fallback passed');

assert.equal((html.match(/class="nav-icon"/g)||[]).length,5);assert.ok(html.includes('id="drawer-overlay"')&&html.includes('id="drawer-close"')&&html.includes('id="home-outline"'));const studioCss=fs.readFileSync('dist/admin/studio.css','utf8');assert.ok(studioCss.includes('grid-template-columns:repeat(5,minmax(0,1fr))')&&studioCss.includes('@media(min-width:1000px)'));console.log('Mobile-first navigation and drawer layout wiring passed');

assert.ok(phoneCss.includes('grid-template-rows:auto auto!important')&&phoneCss.includes('[data-studio-toolbar]>*')&&phoneCss.includes('height:auto!important;min-height:0!important')&&phoneCss.includes('[data-studio-view-controls]'));assert.ok(html.includes('id="editor-more"'));console.log('Mobile toolbar resets and compact action menu passed');

const strip=R.entry('homepage','home_strip');
assert.equal(R.navigationState(strip,strip,false,true),'wait');
assert.equal(R.navigationState(strip,'/collections/homepage',false,true),'restore');
assert.equal(R.navigationState(strip,strip,true,true),'ready');
assert.equal(R.navigationState(strip,null,false,false),'wait');
assert.equal(R.navigationState('/collections/articles','/collections/articles',false,true),'ready');
assert.equal(R.isCMSRoute('/topics/1'),false);
assert.ok(cms.includes('cms-bridge.js?v=336')&&html.includes('workspace.js?v=336'));
console.log('Direct entry navigation, authentication fallback and single-selection sync passed');

const embedded=require('../admin/cms-embedded.js');
for(const group of R.groups)assert.equal(embedded.collection('#/collections/'+group),group);
assert.equal(embedded.collection('#/collections/articles/entries/test'),null);
assert.equal(embedded.collection('#/collections/articles/new'),null);
assert.equal(embedded.duplicateHeader('#/workflow'),true);
assert.equal(embedded.duplicateHeader('#/deploys'),false);
assert.equal(embedded.quickNew(' 快速新建 '),true);
assert.equal(embedded.quickNew('媒体'),false);
// Exercise the marker selection with the native Collection DOM structure.
function element(tag,children=[],href=null){return {tagName:tag,children,attrs:{},parentElement:null,nextElementSibling:null,setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return k==='href'?href:this.attrs[k]},querySelectorAll(q){const all=this.children.flatMap(c=>[c,...c.querySelectorAll(q)]);return all.filter(c=>q==='a[href]'?c.tagName==='A'&&c.getAttribute('href'):q==='input'?c.tagName==='INPUT':false)},querySelector(q){return this.querySelectorAll(q)[0]||null}}}
const nav=element('UL',R.groups.map(g=>element('LI',[element('A',[],'#/collections/'+g)]))),heading=element('H2'),input=element('INPUT'),search=element('DIV',[input]),aside=element('ASIDE',[heading,search,nav]),main=element('MAIN'),layout=element('DIV',[aside,main]);
aside.nextElementSibling=main;aside.parentElement=layout;
const fake={querySelectorAll(q){return q==='aside'?[aside]:[]}};
embedded.apply(fake);
assert.ok(Object.hasOwn(nav.attrs,'data-studio-duplicate')&&Object.hasOwn(heading.attrs,'data-studio-duplicate'));
assert.ok(!Object.hasOwn(aside.attrs,'data-studio-duplicate')&&!Object.hasOwn(search.attrs,'data-studio-duplicate')&&!Object.hasOwn(main.attrs,'data-studio-duplicate'));
assert.ok(Object.hasOwn(main.attrs,'data-studio-collection-main'));
assert.ok(cms.includes('cms-embedded.css?v=337')&&cms.includes('cms-embedded.js?v=337'));
const unified=fs.readFileSync('dist/admin/cms-embedded.css','utf8');assert.ok(unified.includes('html.studio-unified-nav [data-studio-duplicate]')&&unified.includes('padding-left:0!important'));
console.log('Unified embedded navigation, preserved native search and full-width entry list passed');
