/* Preserve an explicitly chosen entry during the initial authentication handoff.
 No credentials are read, stored or transmitted by this script. */
(function(){
 const R=window.StudioRouter;
 const requested=R.normalize(new URL(location.href).searchParams.get('target')||location.hash);
 let completed=false,interacted=false,observer;
 if(requested&&R.normalize(location.hash)!==requested)location.hash=requested;
 function inspect(){
   if(completed||!requested)return;
   const current=R.normalize(location.hash);
   const collectionNav=!!document.querySelector('a[href^="#/collections/"]');
   const editForm=!!document.querySelector('textarea,input:not([type=hidden]):not([type=search]):not([type=button])');
   if(R.shouldRestore(requested,current,collectionNav,interacted,completed)){
      completed=true;observer.disconnect();location.hash=requested;return;
   }
   if(interacted||(current===requested&&(collectionNav||editForm))){completed=true;observer.disconnect();}
 }
 document.addEventListener('click',function(e){
   const a=e.target.closest&&e.target.closest('a[href^="#/collections/"],a[href^="#/workflow"],a[href^="#/edit/"]');
   if(a){interacted=true;if(observer)observer.disconnect();}
 },true);
 observer=new MutationObserver(inspect);
 observer.observe(document.body,{childList:true,subtree:true});
 window.addEventListener('hashchange',inspect);
 window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
 inspect();
})();