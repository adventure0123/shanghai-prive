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