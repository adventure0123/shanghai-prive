(function(){
 const R=window.StudioRouter,specs=window.STUDIO_SECTIONS||[],I=window.SHANGHAI_IMAGES,T=window.StudioTopics;
 const map=document.getElementById('map-view'),edit=document.getElementById('edit-view'),frame=document.getElementById('cms-frame'),label=document.getElementById('edit-label'),resume=document.getElementById('nav-resume'),panel=document.getElementById('topic-panel'),help=document.getElementById('edit-help'),standalone=document.getElementById('standalone'),reopen=document.getElementById('reopen');
 const groupLabels={homepage:'01 首页区域',services:'02 三大服务',categories:'03 Insider 专题栏目',pages:'05 独立页面',shared:'06 全站内容'};
 let last=null,loaded=false,activeTopic=-1,articles=window.SHANGHAI_ARTICLES||[],sections=window.SHANGHAI_CONTENT||{};
 const sidebar=document.getElementById('edit-links');
 const drawer=document.getElementById('edit-sidebar'),menu=document.getElementById('mobile-sections');
 const overlay=document.getElementById('drawer-overlay'),close=document.getElementById('drawer-close');
 function setMenu(open){drawer.classList.toggle('phone-open',open);menu.setAttribute('aria-expanded',String(open));overlay.hidden=!open;if(open)close.focus()}
 function closeMenu(){setMenu(false)}
 menu.onclick=()=>setMenu(!drawer.classList.contains('phone-open'));
 overlay.onclick=close.onclick=()=>{closeMenu();menu.focus()};
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawer.classList.contains('phone-open')){closeMenu();menu.focus()}});
 sidebar.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
 window.addEventListener('resize',()=>{if(window.innerWidth>=1000)closeMenu()});
 const makeLink=(title,route)=>{const a=document.createElement('a');a.textContent=title;a.href='#'+route;a.dataset.route=route;return a};
 const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
 const external=(title,url)=>{const a=node('a',title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
 const buttonLink=(title,route,primary=false)=>{const a=makeLink(title,route);if(primary)a.className='primary';return a};
 function currentTopic(route){
   if(/^\/topics\/[0-5]$/.test(route))return Number(route.slice(-1));
   const m=route.match(/^\/collections\/categories\/entries\/category_([0-5])$/);if(m)return Number(m[1]);
   if(route.startsWith('/collections/articles/new?'))return R.topics.findIndex(t=>t[1]===new URLSearchParams(route.split('?')[1]).get('category'));
   const a=route.match(/^\/collections\/articles\/entries\/(.+)$/);if(a)return T.indexForArticle(articles,decodeURIComponent(a[1]),R.topics);
   return -1;
 }
 function sidebarContent(){
   sidebar.replaceChildren();
   for(const [group,title] of Object.entries(groupLabels)){
     const d=node('details'),s=node('summary',title);d.append(s);
     if(group==='categories'){
       R.topics.forEach(([cn,en],i)=>{
         const sub=node('details',null,'topic-tree'),head=node('summary',cn+' ('+en+')');
         sub.dataset.topic=String(i);sub.append(head,makeLink('专题管理 · 文章列表',R.topic(i)),makeLink('首页卡片 / 专题标题与简介',R.entry('categories','category_'+i)),makeLink('＋ 新增'+cn+'文章',R.newArticle(i)));
         const list=T.list(articles,en);
         list.slice(0,8).forEach(a=>sub.append(makeLink(a.title,R.entry('articles',a.id))));
         if(list.length>8)sub.append(makeLink('查看全部 '+list.length+' 篇',R.topic(i)));
         d.append(sub);
       });
     }else specs.filter(x=>x.group===group).forEach(x=>d.append(makeLink(x.label,R.entry(x.group,x.name))));
     sidebar.append(d);
   }
   sidebar.append(node('div','04 原创文章','edit-side-heading'),makeLink('全部文章（含各栏目）',R.collection('articles')),makeLink('＋ 新建文章','/collections/articles/new'),makeLink('审核发布','/workflow'));
 }
 function describe(route){
   const i=currentTopic(route);
   if(route.startsWith('/topics/'))return 'Shanghai Insider / '+R.topics[i][0]+' · 专题页面及文章';
   const s=specs.find(x=>R.entry(x.group,x.name)===route);if(s)return s.label+' · '+s.location;
   if(route.startsWith('/collections/articles/new'))return i>=0?'Shanghai Insider / '+R.topics[i][0]+' / 新建文章':'新建原创图文文章';
   if(route==='/workflow')return '草稿、审核与发布';
   if(route.startsWith('/collections/articles/entries/')){const a=articles.find(x=>R.entry('articles',x.id)===route);return a?(i>=0?R.topics[i][0]+' / ':'')+a.title:'原创图文文章';}
   if(route.startsWith('/collections/articles'))return 'Shanghai Insider · 原创文章';
   return groupLabels[route.split('/')[2]]||'内容管理';
 }
 function pic(a){const d=I.article(a.image,a.category,sections),img=node('img');img.src=new URL(d.src,new URL('../',location.href)).href;img.alt='';img.loading='lazy';img.onerror=()=>{const fallback=new URL(d.fallback,new URL('../',location.href)).href;if(img.src!==fallback)img.src=fallback;};return img}
 function renderTopic(i){
   const [cn,en]=R.topics[i],data=sections['category_'+i]||{},list=T.list(articles,en),title=data.title||en;
   panel.replaceChildren();
   const switcher=node('nav',null,'topic-switcher actions');
   R.topics.forEach(([name],n)=>{const a=buttonLink(name,R.topic(n),n===i);switcher.append(a)});panel.append(switcher);
   const head=node('div',null,'topic-head'),desc=node('div');desc.append(node('small','SHANGHAI INSIDER / '+cn),node('h2',title),node('p',data.intro||''));head.append(desc);
   const acts=node('div',null,'actions');acts.append(buttonLink('＋ 新增'+cn+'文章',R.newArticle(i),true),buttonLink('编辑栏目卡片及专题标题',R.entry('categories','category_'+i)),external('查看真实专题页面 ↗','../#insider/'+i));const reload=node('button','刷新已发布内容','topic-refresh');reload.type='button';reload.onclick=async()=>{reload.disabled=true;reload.textContent='正在刷新…';if(window.SHANGHAI_REFRESH)await window.SHANGHAI_REFRESH();if(reload.isConnected){reload.disabled=false;reload.textContent='刷新已发布内容';}};acts.append(reload);head.append(acts);panel.append(head);
   const cols=node('div',null,'topic-columns'),left=node('section',null,'topic-list'),right=node('details',null,'topic-live');
   const listHeading=node('div',null,'topic-list-head');listHeading.append(node('h3','已发布文章 · '+list.length+' 篇'),node('p','下列顺序与官网专题默认排序一致。未发布草稿请在审核发布中查看。'));
   const search=node('input');search.type='search';search.placeholder='搜索本栏目文章';search.setAttribute('aria-label','搜索本栏目文章');listHeading.append(search);left.append(listHeading);
   const rows=node('div',null,'topic-rows');left.append(rows);
   function renderRows(){const q=search.value.trim().toLowerCase(),filtered=list.filter(a=>[a.title,a.intro].join(' ').toLowerCase().includes(q));rows.replaceChildren();if(!filtered.length)rows.append(node('p',q?'没有匹配文章。':'本栏目还没有已发布文章，可点击新增。','topic-empty'));for(const a of filtered){const row=node('article',null,'topic-article'),copy=node('div');row.append(pic(a));copy.append(node('h4',a.title),node('p',a.intro),node('small',String(a.date||'')+(a.sample?' · 示例文章':'')));const actions=node('div',null,'actions');actions.append(buttonLink('编辑文章',R.entry('articles',a.id),true),external('官网详情 ↗','../#story/'+encodeURIComponent(a.id)));copy.append(actions);row.append(copy);rows.append(row)}}
   search.oninput=renderRows;renderRows();
   right.open=window.matchMedia('(min-width:1200px)').matches;right.append(node('summary','查看官网专题预览'),node('p','此处直接加载已发布的官网原页面。'));
   const live=node('iframe');live.title=title+' 官网预览';live.loading='lazy';const loadLive=()=>{if(right.open&&!live.hasAttribute('src'))live.src='../?studio_preview=333#insider/'+i};right.addEventListener('toggle',loadLive);right.append(live);loadLive();
   cols.append(left,right);panel.append(cols);
   const bottom=node('div',null,'actions');bottom.append(buttonLink('查看审核与草稿','/workflow'),buttonLink('全部原创文章',R.collection('articles')));panel.append(bottom);
 }
 const defaultHelp=help.textContent;
 function position(route,force){
   if(!R.isCMSRoute(route))return;
   help.textContent=defaultHelp;
   if(!loaded){frame.src=R.cmsURL(route);loaded=true;return;}
   try{
     const w=frame.contentWindow;
     if(typeof w.STUDIO_NAVIGATE==='function')w.STUDIO_NAVIGATE(route);
     else if(R.normalize(w.location.hash)!==route)w.location.hash=route;
     if(force)frame.focus();
   }catch{frame.src=R.cmsURL(route);}
 }
 frame.addEventListener('load',()=>{if(last&&R.isCMSRoute(last)&&!frame.hidden){try{frame.contentWindow.STUDIO_NAVIGATE?.(last)}catch{}}});
 window.addEventListener('message',e=>{
   if(e.origin!==location.origin||e.source!==frame.contentWindow||e.data?.source!=='shanghai-cms'||frame.hidden||edit.hidden)return;
   const route=R.normalize(e.data.route);if(!R.isCMSRoute(route))return;
   if(e.data.type==='ready'&&route===last){
     help.textContent='已打开对应编辑区域。切换项目之前请保存草稿。';
     const u=new URL(location.href);if(u.searchParams.has('signedout')){u.searchParams.delete('signedout');history.replaceState(null,'',u.href)}
   }else if(e.data.type==='unresolved'&&route===last){
     help.textContent='未能自动打开所选区域，请点击「重新定位」或在编辑器内选择一次。';
   }else if(e.data.type==='navigate'&&route!==last){
     // A deliberate native link or a new-entry save changed the actual editor route.
     // Reflect it without reloading the iframe or fighting the editor's own history.
     last=route;history.replaceState(null,'','#'+route);render();
   }
 });
 document.addEventListener('click',e=>{
   const a=e.target.closest?.('a[data-route]');
   if(!a)return;const route=R.normalize(a.dataset.route);
   if(R.isCMSRoute(route)&&route===R.normalize(location.hash))position(route,true);
 });
 function updateSelection(route){
   sidebar.querySelectorAll('a[data-route]').forEach(a=>{const selected=a.dataset.route===route;a.toggleAttribute('aria-current',selected);if(selected)for(let p=a.parentElement;p&&p!==sidebar;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;});
   if(activeTopic>=0){const d=sidebar.querySelector('[data-topic="'+activeTopic+'"]');if(d){d.open=true;d.parentElement.open=true;}}
 }
 const tools=document.querySelector('.edit-toolbar-actions'),back=buttonLink('返回专题','/topics/0');back.id='back-topic';tools.prepend(back);
 const more=document.getElementById('editor-more'),wide=window.matchMedia('(min-width:1000px)');
 function syncMore(){more.open=wide.matches}syncMore();wide.addEventListener('change',syncMore);
 more.addEventListener('click',e=>{if(!wide.matches&&e.target.closest('a,button'))more.open=false});
 function render(){
   const route=R.normalize(location.hash),isTopic=!!route&&route.startsWith('/topics/');
   map.hidden=!!route;edit.hidden=!route;resume.hidden=!last||!!route;document.body.classList.toggle('studio-editing',!!route);closeMenu();
   document.getElementById('nav-map').toggleAttribute('aria-current',!route);
   document.getElementById('nav-topics').toggleAttribute('aria-current',isTopic);
   document.getElementById('nav-articles').toggleAttribute('aria-current',route==='/collections/articles');
   document.getElementById('nav-new').toggleAttribute('aria-current',!!route&&route.startsWith('/collections/articles/new'));
   document.getElementById('nav-workflow').toggleAttribute('aria-current',route==='/workflow');
   if(!route)return;
   const previous=last;last=route;activeTopic=currentTopic(route);label.textContent=describe(route);
   panel.hidden=!isTopic;frame.hidden=isTopic;help.hidden=isTopic;standalone.hidden=isTopic;reopen.hidden=isTopic;more.hidden=isTopic;if(!wide.matches)more.open=false;
   back.hidden=activeTopic<0||isTopic;if(activeTopic>=0)back.href='#'+R.topic(activeTopic);
   if(isTopic){renderTopic(activeTopic);updateSelection(route);return;}
   standalone.href=R.cmsURL(route);
   updateSelection(route);
   if(previous!==route||!loaded)position(route,false);
 }
 reopen.onclick=()=>{if(last&&!last.startsWith('/topics/'))position(last,true)};
 resume.onclick=()=>{if(last)location.hash=last};
 window.addEventListener('shanghai:published',()=>{
   articles=window.SHANGHAI_ARTICLES||[];
   sections=window.SHANGHAI_CONTENT||{};
   sidebarContent();
   const route=R.normalize(location.hash);
   if(route){activeTopic=currentTopic(route);updateSelection(route);if(route.startsWith('/topics/'))renderTopic(activeTopic);}
 });
 sidebarContent();
 window.addEventListener('hashchange',render);
 render();
})();