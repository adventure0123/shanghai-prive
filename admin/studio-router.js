(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.StudioRouter=api;})(typeof window!=='undefined'?window:this,function(){
 const topics=[['医疗健康','Healthcare'],['美食餐厅','Food & Dining'],['旅游景点','Attractions'],['酒店住宿','Hotels & Stays'],['旅行指南','Travel Essentials'],['本地体验','Local Experiences']];
 const topic=i=>Number.isInteger(i)&&i>=0&&i<topics.length?'/topics/'+i:null;
 const newArticle=i=>topic(i)?'/collections/articles/new?category='+encodeURIComponent(topics[i][1]):null;
 const groups=['homepage','services','categories','articles','pages','shared'];
 function segment(s){try{const v=decodeURIComponent(s);return v&&v.length<=240&&!/[\/\\?#\u0000-\u001f\u007f]/.test(v)&&v!=='.'&&v!=='..'?encodeURIComponent(v):null}catch{return null}}
 function normalize(raw){
   if(typeof raw!=='string')return null;
   const value=raw.replace(/^#/,'');
   if(value===''||value==='/'||value==='map'||value==='/map')return null;
   if(value==='/workflow')return value;
   if(/^\/topics\/[0-5]$/.test(value))return value;
   if(value.startsWith('/collections/articles/new?')){
     const p=new URLSearchParams(value.slice(value.indexOf('?')+1));
     const i=topics.findIndex(t=>t[1]===p.get('category'));
     return i>=0?newArticle(i):null;
   }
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
 const cmsURL=route=>{const r=normalize(route);return r&&!r.startsWith('/topics/')?'cms.html?v=336&target='+encodeURIComponent(r)+'#'+r:null};
 const shouldRestore=(target,current,ready,interacted,finished)=>Boolean(target&&ready&&!interacted&&!finished&&target!==current&&(current===null||current==='/collections/homepage'));
 const isEntryRoute=route=>typeof route==='string'&&(/^\/collections\/[^/]+\/entries\/[^/]+$/.test(route)||/^\/collections\/articles\/new(?:\?|$)/.test(route));
 const isCMSRoute=route=>Boolean(normalize(route)&&!normalize(route).startsWith('/topics/'));
 function navigationState(target,current,editorReady,collectionReady){
   if(!isCMSRoute(target))return 'invalid';
   if(target===current)return (isEntryRoute(target)?editorReady:collectionReady&&!editorReady)?'ready':'wait';
   if(collectionReady&&!editorReady)return 'restore';
   return 'wait';
 }
 return {groups,topics,topic,newArticle,normalize,entry,collection,cmsURL,shouldRestore,isEntryRoute,isCMSRoute,navigationState};
});