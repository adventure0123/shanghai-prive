(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.StudioRouter=api;})(typeof window!=='undefined'?window:this,function(){
 const groups=['homepage','services','categories','articles','pages','shared'];
 function segment(s){try{const v=decodeURIComponent(s);return v&&v.length<=240&&!/[\/\\?#\u0000-\u001f\u007f]/.test(v)&&v!=='.'&&v!=='..'?encodeURIComponent(v):null}catch{return null}}
 function normalize(raw){
   if(typeof raw!=='string')return null;
   const value=raw.replace(/^#/,'');
   if(value===''||value==='/'||value==='map'||value==='/map')return null;
   if(value==='/workflow')return value;
   const a=value.split('/');
   if(a[0]!==''||!groups.includes(a[2]))return null;
   if(a[1]==='edit'&&a.length===4){const id=segment(a[3]);return id?'/collections/'+a[2]+'/entries/'+id:null}
   if(a[1]!=='collections')return null;
   if(a.length===3)return value;
   if(a.length===4&&a[3]==='new'&&a[2]==='articles')return value;
   if(a.length===5&&a[3]==='entries'){const id=segment(a[4]);return id?'/collections/'+a[2]+'/entries/'+id:null}
   return null;
 }
 const entry=(group,name)=>normalize('/collections/'+group+'/entries/'+encodeURIComponent(name));
 const collection=group=>normalize('/collections/'+group);
 const cmsURL=route=>{const r=normalize(route);return r?'cms.html?v=326&target='+encodeURIComponent(r)+'#'+r:null};
 const shouldRestore=(target,current,ready,interacted,finished)=>Boolean(target&&ready&&!interacted&&!finished&&target!==current&&(current===null||current==='/collections/homepage'));
 return {groups,normalize,entry,collection,cmsURL,shouldRestore};
});