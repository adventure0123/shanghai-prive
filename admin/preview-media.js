/* Resolve CMS-selected media from repository storage before relying on deployed Pages. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.StudioMedia=api;})(typeof window!=='undefined'?window:this,function(){
 function localPath(value,root){
   if(typeof value!=='string'||!value)return '';
   try{
     const u=new URL(value,root);
     const prefix=root.pathname+'images/uploads/';
     if(u.origin!==root.origin||!u.pathname.startsWith(prefix))return '';
     const name=decodeURIComponent(u.pathname.slice(prefix.length));
     return name&&!/[\/\\?#\u0000-\u001f\u007f]/.test(name)&&/\.(?:jpe?g|png|webp|gif|avif)$/i.test(name)?'images/uploads/'+name:'';
   }catch{return ''}
 }
 function resolve(value,getAsset,root){
   const path=localPath(value,root);
   if(!path)return '';
   try{
     // Relative repository path lets Decap obtain uploaded/draft assets from GitHub.
     const a=typeof getAsset==='function'?getAsset(path):null;
     const resolved=a&&String(a);
     if(resolved){
       const u=new URL(resolved,root);
       if(u.protocol==='blob:'&&u.origin===root.origin)return u.href;
       if(/^data:image\/(?:png|jpeg|webp|gif|avif);base64,/i.test(resolved))return resolved;
       const valid=localPath(resolved,root);if(valid)return new URL(valid,root).href;
     }
   }catch{}
   return new URL(path,root).href;
 }
 return {localPath,resolve};
});