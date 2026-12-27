/* Decap editor preview: use the deployed public page and its original renderer.
   Changes are passed to a same-origin preview frame only, never saved by preview. */
window.registerStudioPreviews=function(){
 const cms=window.CMS,H=window.h,make=window.createClass;
 if(!cms||!H||!make)return;
 const specs=window.STUDIO_SECTIONS||[],published=window.SHANGHAI_CONTENT||{},articles=window.SHANGHAI_ARTICLES||[];
 const root=new URL('../',location.href);
 cms.registerPreviewStyle(new URL('preview.css?v=326',location.href).href);
 const obj=v=>v&&typeof v.toJS==='function'?v.toJS():v;
 const str=v=>typeof v==='string'?v:'';
 const arr=v=>Array.isArray(v)?v:[];
 function read(entry,key){try{return typeof entry?.get==='function'?entry.get(key):entry?.[key]}catch{return undefined}}
 function fields(entry){return obj(read(entry,'data'))||{}}
 function photo(value,getAsset){return window.StudioMedia.resolve(value,getAsset,root)}
 function entryId(entry){
   const path=str(read(entry,'path')),slug=str(read(entry,'slug'));
   const id=(path.match(/(?:^|\/)articles\/([^/]+)\.json$/)?.[1]||slug||'studio-draft');
   return id&&id.length<=240&&!/[\/\\?#\u0000-\u001f\u007f]/.test(id)&&id!=='.'&&id!=='..'?id:'studio-draft';
 }
 function sectionDraft(name,data,asset){
   const original=published[name]||{},out={};
   // Only fields already supported by the public section schema are passed through.
   const keys=name==='about'?new Set([...Object.keys(original),'founder_title','founder_story','image','image_caption','section_title','body','vision_image']):Object.keys(original);
   for(const key of keys){
     if(!Object.hasOwn(data,key))continue;
     const v=data[key];
     if(key==='image'||(name==='about'&&key==='vision_image')||(name==='service_health'&&key==='concierge_image'))out[key]=photo(v,asset);
     else if(name==='home_hero'&&key==='slides')out.slides=arr(v).map(item=>({image:photo(item?.image,asset)})).filter(item=>item.image);
     else if(name==='service_health'&&key==='prices')out.prices=arr(v).map(x=>({category:str(x?.category),title:str(x?.title),unit:str(x?.unit),price:str(x?.price),source:str(x?.source),source_url:str(x?.source_url)}));
     else if(name==='service_health'&&key==='health_faq')out.health_faq=arr(v).map(x=>({category:str(x?.category),question:str(x?.question),answer:str(x?.answer),source:str(x?.source),source_label:str(x?.source_label)}));
     else if(name==='service_health'&&key==='hospitals')out.hospitals=arr(v).map(x=>({...Object.fromEntries(['title','type','description','url','profile_url','photo_page','affiliation','languages','specialties','reference_image','photo_caption','photo_author','photo_source','photo_license'].map(k=>[k,str(x?.[k])])),image:photo(x?.image,asset)}));
     else if(key==='items')out.items=arr(v).map(item=>{const x={title:str(item?.title),description:str(item?.description)};if(name==='packages')x.price=str(item?.price);if(name==='service_health')x.icon=str(item?.icon);if(name.startsWith('service_')){x.image=photo(item?.image,asset);x.related_articles=arr(item?.related_articles).filter(i=>typeof i==='string');}return x});
     else if(typeof original[key]==='string'||(name==='about'&&['founder_title','founder_story','image_caption','section_title','body'].includes(key)))out[key]=str(v);
   }
   return {kind:'section',name,fields:out};
 }
 const cats=['Healthcare','Food & Dining','Attractions','Hotels & Stays','Travel Essentials','Local Experiences'];
 function articleDraft(entry,data,asset){
   const cat=cats.includes(data.category)?data.category:'Healthcare';
   return {kind:'article',id:entryId(entry),fields:{title:str(data.title),intro:str(data.intro),category:cat,date:str(data.date)||'2026-12-25',body:str(data.body),featured:data.featured===true,sample:data.sample===true,image:photo(data.image,asset),gallery:arr(data.gallery).filter(m=>m?.image).map(m=>({image:photo(m.image,asset),caption:str(m.caption)})).filter(m=>m.image),content_blocks:arr(data.content_blocks).map(m=>({heading:str(m?.heading),text:str(m?.text),image:photo(m?.image,asset),caption:str(m?.caption)}))}};
 }
 function places(spec,draft){
   if(spec.kind==='article'){
     const id=draft.id,i=cats.indexOf(draft.fields.category);
     return [{label:'文章详情页',route:'#story/'+encodeURIComponent(id)},{label:'栏目文章卡片',route:'#insider/'+Math.max(0,i),focus:id},{label:'首页精选 / 最新文章',route:'#home/featured',focus:id}];
   }
   if(spec.kind==='service')return [{label:'服务独立页',route:spec.route},{label:'首页服务卡片',route:'#home/service-'+spec.name.slice(8)}];
   if(spec.kind==='category')return [{label:'首页栏目卡片',route:'#home/category-'+spec.name.slice(9)},{label:'栏目独立页',route:spec.route}];
   if(spec.name==='home_insider')return [{label:'首页 Insider',route:spec.route},{label:'精选文章',route:'#home/featured'},{label:'最新文章',route:'#home/latest'},{label:'Insider 独立页',route:'#insider'}];
   return [{label:'官网对应位置',route:spec.route}];
 }
 const makePreview=spec=>make({
   getInitialState(){return {mode:'draft',view:0,device:'auto',error:false}},
   componentDidMount(){this.sync()},
   componentDidUpdate(){this.sync()},
   sync(){
     if(!this.frame)return;
     try{
       const data=fields(this.props?.entry);
       const draft=spec.kind==='article'?articleDraft(this.props?.entry,data,this.props?.getAsset):sectionDraft(spec.name,data,this.props?.getAsset);
       const views=places(spec,draft),v=views[this.state.view]||views[0];
       const originalArticle=spec.kind==='article'&&articles.find(a=>a.id===draft.id);
       let route=v.route,focus=v.focus||'';
       if(this.state.mode==='published'&&originalArticle&&this.state.view===1)route='#insider/'+Math.max(0,cats.indexOf(originalArticle.category));
       if(this.state.mode==='published'&&spec.kind==='article'&&!originalArticle){route='#insider';focus='';}
       const api=this.frame.contentWindow?.SHANGHAI_PREVIEW;
       if(!api)return;
       api.apply({mode:this.state.mode,route,focus,draft});
     }catch(e){if(!this.state.error)this.setState({error:true});}
   },
   render(){
     const data=fields(this.props?.entry);
     const draft=spec.kind==='article'?articleDraft(this.props?.entry,data,this.props?.getAsset):sectionDraft(spec.name,data,this.props?.getAsset);
     const views=places(spec,draft),view=views[this.state.view]||views[0];
     const button=(label,selected,action)=>H('button',{type:'button',className:selected?'active':'',onClick:action},label);
     const publishedExists=spec.kind!=='article'||articles.some(a=>a.id===draft.id);
     const frameWidth=this.state.device==='phone'?'390px':this.state.device==='desktop'?'1200px':'100%';
     return H('div',{className:'live-preview'},
       H('div',{className:'live-tools'},
         H('strong',{},spec.location),
         H('div',{className:'live-controls'},button('当前已发布官网',this.state.mode==='published',()=>this.setState({mode:'published',error:false})),button('编辑后实时预览',this.state.mode==='draft',()=>this.setState({mode:'draft',error:false}))),
         H('div',{className:'live-controls'},...views.map((v,i)=>button(v.label,this.state.view===i,()=>this.setState({view:i,error:false})))),
         H('div',{className:'live-controls'},...['auto','phone','desktop'].map((d,i)=>button(['自适应','手机','电脑'][i],this.state.device===d,()=>this.setState({device:d}))),publishedExists?H('a',{href:new URL('./'+view.route,root).href,target:'_blank',rel:'noopener noreferrer'},'新窗口查看官网 ↗'):null),
         this.state.mode==='published'&&!publishedExists?H('p',{},'此文章尚未发布，官网目前没有这篇文章。下方显示现有栏目。'):null,
         this.state.error?H('p',{role:'alert'},'预览暂时无法同步；请使用下方重新加载按钮。'):null,
         H('p',{},'与官网共用页面代码、样式、图片和数据。当前已发布模式不显示未发布的修改。')),
       H('div',{className:'live-viewport'},H('iframe',{title:'与官网同源的实时页面预览',src:new URL('preview-site.html?v=342',root).href,style:{width:frameWidth},ref:el=>{this.frame=el},onLoad:()=>this.sync()})),
       button('重新加载预览',false,()=>{if(this.frame)this.frame.src=new URL('preview-site.html?v=342',root).href+'&reload='+Date.now();this.setState({error:false})}));
   }
 });
 specs.forEach(s=>cms.registerPreviewTemplate(s.name,makePreview(s)));
 cms.registerPreviewTemplate('articles',makePreview({kind:'article',location:'Shanghai Insider · 文章及列表卡片'}));
};