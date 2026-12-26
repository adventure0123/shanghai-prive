/* The outer Studio owns navigation. Keep Decap's actual collection entries,
 search, media, user settings, workflow, and editors mounted and functional. */
(function(factory){
 const api=factory();
 if(typeof module==='object'&&module.exports){module.exports=api;return}
 if(window.parent===window)return;
 document.documentElement.classList.add('studio-unified-nav');
 let scheduled=false;
 const sync=()=>{scheduled=false;const root=document.getElementById('nc-root');if(root)api.apply(root)};
 const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(sync)}};
 new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
 window.addEventListener('hashchange',schedule);
 schedule();
})(function(){
 const groups=new Set(['homepage','services','categories','articles','pages','shared']);
 function collection(href){const m=String(href||'').match(/^#\/collections\/([^/?#]+)\/?$/);return m&&groups.has(m[1])?m[1]:null}
 function duplicateHeader(href){return ['#/','#','#/workflow','/','/workflow'].includes(href)}
 function quickNew(label){return /^(快速新建|Quick add|Quick create|Quick new)$/i.test(String(label||'').trim())}
 function apply(root){
   // The native Collection component renders an aside immediately followed by main.
   // Only collapse this exact collection-navigation shape, not arbitrary asides.
   for(const aside of root.querySelectorAll('aside')){
     const main=aside.nextElementSibling;
     if(!main||main.tagName!=='MAIN')continue;
     const nav=[...aside.children].find(x=>x.tagName==='UL'&&new Set([...x.querySelectorAll('a[href]')].map(a=>collection(a.getAttribute('href'))).filter(Boolean)).size>=2);
     if(!nav)continue;
     aside.setAttribute('data-studio-collection-search','');
     nav.setAttribute('data-studio-duplicate','');
     for(const child of aside.children)if(child.tagName==='H2')child.setAttribute('data-studio-duplicate','');
     main.setAttribute('data-studio-collection-main','');
     aside.parentElement.setAttribute('data-studio-collection-layout','');
     if(!aside.querySelector('input'))aside.setAttribute('data-studio-duplicate','');
   }
   // Remove the old CMS content/workflow tabs and quick-create shortcut only.
   // Media and account controls must remain available, including on phones.
   for(const header of root.querySelectorAll('header')){
     const nav=header.querySelector('nav');
     if(!nav)continue;
     const links=[...nav.querySelectorAll('a[href]')];
     if(!links.some(a=>duplicateHeader(a.getAttribute('href'))))continue;
     header.setAttribute('data-studio-native-header','');
     for(const a of links)if(duplicateHeader(a.getAttribute('href')))(a.closest('li')||a).setAttribute('data-studio-duplicate','');
     for(const li of nav.querySelectorAll('li'))if(li.querySelector('img[alt="Logo"]')&&!li.querySelector('a,button'))li.setAttribute('data-studio-duplicate','');
     for(const b of header.querySelectorAll('button,[role="button"]')){
       if(quickNew(b.textContent)){
         // Hide only the shortcut button; no event handler or state is removed.
         b.setAttribute('data-studio-duplicate','');
       }
     }
   }
 }
 return {collection,duplicateHeader,quickNew,apply};
});