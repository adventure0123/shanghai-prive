/* Keep the workspace selection and actual Decap entry aligned across login.
   No credentials are read or transmitted. Standalone editor keeps native navigation. */
(function(){
 const R=window.StudioRouter,embedded=window.parent!==window,origin=location.origin;
 let pending=null,scheduled=false,observer=null,timer=null;
 const current=()=>R.normalize(location.hash);
 function notify(type,route){if(embedded)window.parent.postMessage({source:'shanghai-cms',type,route},origin)}
 function stopTimer(){if(timer!==null){clearTimeout(timer);timer=null}}
 function ready(){
   const root=document.getElementById('nc-root')||document.body;
   const editor=Boolean(root.querySelector('[data-studio-editor],.SplitPane')||
     [...root.querySelectorAll('a[href^="#/collections/"]')].some(a=>{
       const parent=a.parentElement;
       return parent&&parent.children.length>=3&&getComputedStyle(parent).position==='absolute'&&root.querySelector('textarea,input:not([type=hidden]):not([type=search]):not([type=button])');
     }));
   return {editor,collection:!!root.querySelector('a[href^="#/collections/"],a[href^="#/workflow"]')};
 }
 function navigate(route){
   const target=R.normalize(route);if(!R.isCMSRoute(target))return;
   if(pending?.target===target){schedule();return}
   stopTimer();pending={target,attempts:0,started:Date.now()};
   if(current()!==target)location.hash=target;
   schedule();
 }
 window.STUDIO_NAVIGATE=navigate;
 function inspect(){
   scheduled=false;if(!pending)return;
   const {editor,collection}=ready(),state=R.navigationState(pending.target,current(),editor,collection);
   if(state==='ready'){const target=pending.target;pending=null;stopTimer();notify('ready',target);return}
   if(state==='restore'&&pending.attempts<4){
     pending.attempts++;
     const target=pending.target;
     // Auth can redirect to the default collection after an earlier route request.
     // Prefer the native entry link if available; otherwise set its verified route.
     const exact=[...document.querySelectorAll('a[href^="#/collections/"],a[href^="#/edit/"]')].find(a=>R.normalize(a.getAttribute('href'))===target);
     if(exact){location.hash=target}else if(current()!==target){location.hash=target}
     stopTimer();timer=setTimeout(schedule,300);
   }else if(state==='restore'&&pending.attempts>=4){
     const target=pending.target;pending=null;stopTimer();notify('unresolved',target);
   }
 }
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(inspect)}}
 // Native back/collection links are intentional navigation; never fight them.
 document.addEventListener('click',e=>{
   const a=e.target.closest?.('a[href^="#/collections/"],a[href^="#/workflow"],a[href^="#/edit/"]');
   if(!a)return;const route=R.normalize(a.getAttribute('href'));
   if(!R.isCMSRoute(route))return;
   pending=null;stopTimer();
 },true);
 window.addEventListener('hashchange',()=>{
   if(pending){schedule();return}
   const route=current();if(R.isCMSRoute(route))notify('navigate',route);
 });
 observer=new MutationObserver(schedule);observer.observe(document.body,{childList:true,subtree:true});
 window.addEventListener('pagehide',()=>{observer.disconnect();stopTimer()},{once:true});
 const requested=R.normalize(new URL(location.href).searchParams.get('target')||location.hash);
 if(R.isCMSRoute(requested))navigate(requested);
})();