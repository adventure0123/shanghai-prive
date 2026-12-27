/* A local preview of the actual public page, not an independent template.
   Loaded only in the generated preview-site.html. */
(function(){
 const publishedSections=window.SHANGHAI_CONTENT||{},publishedArticles=window.SHANGHAI_ARTICLES||[];
 let lastRoute='',lastFocus='';
 const allowedRoute=/^#(?:home(?:\/(?:hero|highlights|services|insider|featured|latest|packages|steps|cta|footer|service-(?:health|travel|concierge)|category-[0-5]))?|health|travel|concierge|packages|about|contact|faq|privacy|insider(?:\/[0-5])?|story\/[a-zA-Z0-9_%.-]+)$/;
 function apply(payload){
   if(!payload||!allowedRoute.test(payload.route))return false;
   const route=payload.route,focus=typeof payload.focus==='string'?payload.focus:'';
   const same=route===lastRoute&&focus===lastFocus&&location.hash===route;
   const draft=payload.mode==='draft'?payload.draft:null;
   window.SHANGHAI_CONTENT={...publishedSections};
   window.SHANGHAI_ARTICLES=publishedArticles.slice();
   if(draft&&draft.kind==='section'&&Object.hasOwn(publishedSections,draft.name)){
     window.SHANGHAI_CONTENT[draft.name]={...publishedSections[draft.name],...draft.fields};
   }else if(draft&&draft.kind==='article'){
     const next={...draft.fields,id:draft.id};
     window.SHANGHAI_ARTICLES=publishedArticles.filter(a=>a.id!==draft.id).concat(next)
       .sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(b.id).localeCompare(String(a.id)));
   }
   if(location.hash!==route)history.replaceState(null,'',route);
   window.SHANGHAI_RENDER({preserveScroll:same});
   if(!same&&focus)requestAnimationFrame(()=>{const el=[...document.querySelectorAll('[data-story-id]')].find(a=>a.dataset.storyId===focus);if(el)el.scrollIntoView({block:'start'});});
   lastRoute=route;lastFocus=focus;
   return true;
 }
 window.SHANGHAI_PREVIEW={apply};
 // The editor and all preview data stay in this browser; no form submissions.
 document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a');if(a&&!a.getAttribute('href')?.startsWith('#'))e.preventDefault();},true);
 document.addEventListener('submit',e=>e.preventDefault(),true);
})();