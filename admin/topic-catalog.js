(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.StudioTopics=api;})(typeof window!=='undefined'?window:this,function(){
 function list(articles,category){return (Array.isArray(articles)?articles:[]).filter(a=>a&&a.category===category&&typeof a.id==='string').sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(b.id).localeCompare(String(a.id)))}
 function indexForArticle(articles,id,topics){const a=articles.find(x=>x.id===id);return a?topics.findIndex(t=>t[1]===a.category):-1}
 return {list,indexForArticle};
});