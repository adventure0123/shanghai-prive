/* Adapt Decap's native 800px minimum editor layout without remounting inputs.
   Locate the editor container by its toolbar/preview control and split-pane structure. */
(function(){
 const mq=window.matchMedia('(max-width: 799px)'),bar=document.getElementById('studio-phone-tools'),edit=document.getElementById('phone-edit'),preview=document.getElementById('phone-preview');
 let mode='edit',scheduled=false,lastRoute='',pendingPreview=false;
 document.documentElement.classList.toggle('studio-embedded',window.parent!==window);
 const root=()=>document.getElementById('nc-root');
 const toggle=()=>root()?.querySelector('[title="打开/关闭预览"],[title="Toggle preview"],[title="Toggle Preview"]');
 function container(){
   const marked=root()?.querySelector('[data-studio-editor]');if(marked)return marked;
   const t=toggle();
   for(let e=t?.parentElement;e&&e!==root();e=e.parentElement){
     const st=getComputedStyle(e);
     if(e.hasAttribute('data-studio-editor')||(st.position==='absolute'&&parseFloat(st.minWidth)>=800&&parseFloat(st.paddingTop)>=60&&e.children.length>=2))return e;
   }
   // Split pane is a stable structural marker when preview is open.
   const pane=root()?.querySelector('.SplitPane');
   for(let e=pane?.parentElement;e&&e!==root();e=e.parentElement){
     const st=getComputedStyle(e);
     if(st.position==='absolute'&&parseFloat(st.minWidth)>=800&&e.children.length>=2)return e;
   }
   return null;
 }
 function refresh(){
   scheduled=false;
   const route=location.hash;if(route!==lastRoute){mode='edit';pendingPreview=false;lastRoute=route}
   const c=container();
   if(c){
     c.setAttribute('data-studio-editor','');
     c.children[0]?.setAttribute('data-studio-toolbar','');
     c.children[1]?.setAttribute('data-studio-content','');
     const controls=toggle()?.parentElement;if(controls&&c.contains(controls))controls.setAttribute('data-studio-view-controls','');
   }
   const mobile=Boolean(c&&mq.matches);
   document.documentElement.classList.toggle('studio-phone',mobile);
   if(bar.hidden===mobile)bar.hidden=!mobile;
   const hasPane=Boolean(c?.querySelector('.SplitPane .Pane2'));
   if(pendingPreview&&hasPane){mode='preview';pendingPreview=false;}
   if(mode==='preview'&&!hasPane)mode='edit';
   document.documentElement.classList.toggle('studio-phone-preview',mobile&&mode==='preview');
   edit.setAttribute('aria-pressed',String(mode==='edit'));preview.setAttribute('aria-pressed',String(mode==='preview'));
 }
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(refresh)}}
 edit.onclick=()=>{pendingPreview=false;mode='edit';schedule()};
 preview.onclick=()=>{
   const c=container();if(!c)return;
   if(!c.querySelector('.SplitPane .Pane2')){
     const t=toggle();if(t){pendingPreview=true;t.click();}
     // React opens the native preview in response; wait for that DOM update.
     requestAnimationFrame(()=>{if(c.querySelector('.SplitPane .Pane2')){mode='preview';schedule()}});
   }else{mode='preview';schedule()}
 };
 new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true});
 window.addEventListener('hashchange',schedule);mq.addEventListener('change',schedule);schedule();
})();