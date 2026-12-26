(function(){
 const R=window.StudioRouter,specs=window.STUDIO_SECTIONS||[];
 const map=document.getElementById('map-view'),edit=document.getElementById('edit-view'),frame=document.getElementById('cms-frame'),label=document.getElementById('edit-label'),resume=document.getElementById('nav-resume');
 const groupLabels={homepage:'01 首页区域',services:'02 三大服务',categories:'03 Insider 栏目',pages:'05 独立页面',shared:'06 全站内容'};
 let last=null,loaded=false;
 const sidebar=document.getElementById('edit-links');
 const makeLink=(title,route)=>{const a=document.createElement('a');a.textContent=title;a.href='#'+route;a.dataset.route=route;return a};
 for(const [group,title] of Object.entries(groupLabels)){
   const d=document.createElement('details'),s=document.createElement('summary');s.textContent=title;d.append(s);
   specs.filter(x=>x.group===group).forEach(x=>d.append(makeLink(x.label,R.entry(x.group,x.name))));sidebar.append(d);
 }
 const articleHeading=document.createElement('div');articleHeading.className='edit-side-heading';articleHeading.textContent='04 原创文章';sidebar.append(articleHeading,makeLink('全部文章',R.collection('articles')),makeLink('＋ 新建文章','/collections/articles/new'),makeLink('审核发布','/workflow'));
 function describe(route){const s=specs.find(x=>R.entry(x.group,x.name)===route);if(s)return s.label+' · '+s.location;if(route==='/collections/articles/new')return '新建原创图文文章';if(route==='/workflow')return '草稿、审核与发布';if(route.startsWith('/collections/articles'))return 'Shanghai Insider · 原创文章';return groupLabels[route.split('/')[2]]||'内容管理';}
 function position(route,force){
   if(!loaded){frame.src=R.cmsURL(route);loaded=true;return;}
   try{const w=frame.contentWindow;if(R.normalize(w.location.hash)!==route)w.location.hash=route;else if(force){frame.focus();}}catch{frame.src=R.cmsURL(route);}
 }
 function render(){
   const route=R.normalize(location.hash);
   map.hidden=!!route;edit.hidden=!route;resume.hidden=!last||!!route;
   document.getElementById('nav-map').toggleAttribute('aria-current',!route);
   document.getElementById('nav-articles').toggleAttribute('aria-current',route==='/collections/articles');
   document.getElementById('nav-new').toggleAttribute('aria-current',route==='/collections/articles/new');
   document.getElementById('nav-workflow').toggleAttribute('aria-current',route==='/workflow');
   if(!route)return;
   const previous=last;last=route;label.textContent=describe(route);document.getElementById('standalone').href=R.cmsURL(route);
   sidebar.querySelectorAll('a[data-route]').forEach(a=>{const selected=a.dataset.route===route;a.toggleAttribute('aria-current',selected);if(selected&&a.parentElement.tagName==='DETAILS')a.parentElement.open=true;});
   if(previous!==route||!loaded)position(route,false);
 }
 document.getElementById('reopen').onclick=()=>{if(last)position(last,true)};
 resume.onclick=()=>{if(last)location.hash=last};
 window.addEventListener('hashchange',render);
 render();
})();