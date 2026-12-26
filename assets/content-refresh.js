/* Refresh published content without replacing local editor drafts. */
(function(){
 if(location.pathname.endsWith('/preview-site.html'))return;
 const script=document.currentScript;
 if(!script)return;
 const endpoint=new URL('published-content.json',script.src);
 let pending=null;
 const snapshot=()=>JSON.stringify({sections:window.SHANGHAI_CONTENT||{},articles:window.SHANGHAI_ARTICLES||[]});
 function refresh(){
   if(pending)return pending;
   const url=new URL(endpoint.href);url.searchParams.set('fresh',String(Date.now()));
   pending=fetch(url.href,{cache:'no-store',credentials:'same-origin'}).then(r=>{
     if(!r.ok)throw Error('Published snapshot unavailable');
     return r.json();
   }).then(data=>{
     if(!data||!data.sections||typeof data.sections!=='object'||Array.isArray(data.sections)||!Array.isArray(data.articles))return false;
     const next=JSON.stringify({sections:data.sections,articles:data.articles});
     if(next===snapshot())return false;
     window.SHANGHAI_CONTENT=data.sections;
     window.SHANGHAI_ARTICLES=data.articles;
     if(typeof window.SHANGHAI_RENDER==='function')window.SHANGHAI_RENDER({preserveScroll:true});
     window.dispatchEvent(new Event('shanghai:published'));
     return true;
   }).catch(()=>false).finally(()=>{pending=null});
   return pending;
 }
 window.SHANGHAI_REFRESH=refresh;
 const visible=()=>{if(!document.hidden)refresh()};
 window.addEventListener('focus',visible);
 window.addEventListener('hashchange',visible);
 document.addEventListener('visibilitychange',visible);
 // Only poll public content; never interfere with CMS editing or inquiry form input.
 if(typeof window.SHANGHAI_RENDER==='function')setInterval(()=>{
   if(!document.hidden&&(!location.hash||/^#(?:home|insider|story)(?:\/|$)/.test(location.hash)))refresh();
 },60000);
 visible();
})();