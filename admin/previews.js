window.registerStudioPreviews=function(){
 const cms=window.CMS,H=window.h;
 if(!cms||!H||!window.createClass)return;
 const specs=window.STUDIO_SECTIONS||[];
 cms.registerPreviewStyle(new URL('preview.css?v=325',location.href).href);
 const make=(s)=>window.createClass({render:function(){
   const entry=this.props.entry, get=k=>entry.getIn(['data',k]), obj=k=>{const x=get(k);return x&&typeof x.toJS==='function'?x.toJS():x}, arr=k=>Array.isArray(obj(k))?obj(k):[];
   const images=window.SHANGHAI_IMAGES,published=window.SHANGHAI_CONTENT||{};
   const siteRoot=new URL('../',location.href);
   const absolute=value=>{if(!value)return '';try{return new URL(String(value),siteRoot).href}catch{return ''}};
   const asset=value=>{if(!value)return '';try{const resolved=this.props.getAsset(value);return absolute(resolved?resolved.toString():value)}catch{return absolute(value)}};
   const pic=(value,caption,defaultImage=null,cls='')=>{
      const src=value?asset(value):absolute(defaultImage?.src);
      const fallback=absolute(defaultImage?.fallback);
      if(!src)return null;
      return H('figure',{className:cls},H('img',{src,alt:caption||'',onError:e=>{const img=e.currentTarget;if(fallback&&img.src!==fallback){img.src=fallback;}else{img.alt='图片暂时无法加载';}}}),caption?H('figcaption',{},caption):null);
   };
   const sectionDefault=images.section(s.name,'');
   const articleDefault=images.article('',get('category'),published);
   const cover=()=>pic(get('image'),'',s.kind==='article'?articleDefault:sectionDefault,'pv-cover');
   const heroBackground=()=>{const value=get('image'),d=images.section('home_hero','');const main=value?asset(value):absolute(d.src);const fallback=absolute(d.fallback);return {backgroundImage:'linear-gradient(90deg,#081c2df2,#081c2d40),url('+JSON.stringify(main)+'),url('+JSON.stringify(fallback)+')'};};
   const p=(tag,k,cls)=>get(k)?H(tag,{className:cls||''},String(get(k))):null;
   const btn=k=>p('span',k,'pv-button');
   const items=arr('items').map((x,i)=>H('div',{className:'pv-item',key:i},H('h3',{},x.title||''),x.price?H('strong',{},x.price):null,H('p',{},x.description||'')));
   const serviceItems=arr('items').map((x,i)=>H('details',{className:'pv-item',key:i,open:true},H('summary',{},x.title||''),H('p',{className:'pv-body'},x.description||''),x.image?pic(x.image,x.title):null,Array.isArray(x.related_articles)&&x.related_articles.length?H('div',{className:'pv-related'},H('h3',{},'Related Guides'),x.related_articles.map((id,j)=>{const a=(window.SHANGHAI_ARTICLES||[]).find(g=>g.id===id);return H('div',{className:'pv-related-item',key:j},a?pic(null,'',images.article(a.image,a.category,published),'pv-related-photo'):null,H('strong',{},a?a.title:String(id)),a?H('p',{},a.intro):null,H('span',{className:'pv-eyebrow'},'READ ARTICLE →'))})):null));
   const articleBlocks=arr('content_blocks').map((x,i)=>H('div',{className:'pv-content-block',key:i},x.heading?H('h3',{},x.heading):null,x.text?H('p',{className:'pv-body'},x.text):null,x.image?pic(x.image,x.caption||''):null));
   let visual;
   if(s.kind==='hero')visual=H('div',{className:'pv-hero pv-hero-photo',style:heroBackground()},p('div','eyebrow','pv-eyebrow'),H('h1',{},get('title_line1'),H('br'),get('title_line2'),H('br'),H('em',{},get('title_accent'))),p('p','intro'),btn('primary_button'),btn('secondary_button'));
   else if(s.kind==='strip')visual=H('div',{className:'pv-row'},['one','two','three'].map(k=>H('div',{key:k},get(k))));
   else if(s.kind==='category')visual=H('div',{className:'pv-card'},cover(),p('h2','title'),p('p','intro'),btn('button'));
   else if(s.kind==='article')visual=H('div',{},H('div',{className:'pv-location'},'文章列表卡片'),H('div',{className:'pv-card'},cover(),p('div','category','pv-eyebrow'),p('h2','title'),p('p','intro')),H('div',{className:'pv-location'},'文章详情页'),H('div',{className:'pv-banner'},p('h1','title'),p('p','intro')),cover(),p('p','body','pv-body'),articleBlocks,H('div',{className:'pv-gallery'},arr('gallery').map((m,i)=>H('div',{key:i},pic(m.image,m.caption)))),H('p',{className:'pv-location'},get('featured')?'已开启首页精选（最多显示三篇，按日期排序）':'未开启首页精选'));
   else if(s.kind==='service')visual=H('div',{},H('div',{className:'pv-location'},'首页服务卡片'),H('div',{className:'pv-card'},cover(),p('div','eyebrow','pv-eyebrow'),p('h2','title'),p('p','intro'),btn('card_button')),H('div',{className:'pv-location'},'服务独立页面'),H('div',{className:'pv-banner'},p('h1','title'),p('p','intro')),cover(),p('h2','section_title'),serviceItems,btn('button'));
   else if(s.kind==='footer')visual=H('div',{className:'pv-banner'},H('h2',{},'SHANGHAI PRIVÉ'),p('p','slogan'));
   else visual=H('div',{className:s.kind==='steps'?'pv-hero':'pv-card'},p('div','eyebrow','pv-eyebrow'),p('h1','title'),p('p','intro'),p('h2','section_title'),p('p','body','pv-body'),p('p','location'),p('h3','form_title'),p('h3','featured_title'),p('h3','latest_title'),p('p','page_intro'),p('h3','collection_title'),items,btn('button'));
   return H('div',{className:'pv-wrap'},H('div',{className:'pv-location'},s.location),visual,s.route?H('a',{className:'pv-live-link',href:new URL('../'+s.route,location.href).href,target:'_blank',rel:'noopener'},'查看当前已发布官网位置 ↗'):null,H('p',{className:'pv-note'},'预览使用当前编辑内容和官网默认图片；发布前修改仅在此预览。'));
 }});
 specs.forEach(s=>cms.registerPreviewTemplate(s.name,make(s)));
 cms.registerPreviewTemplate('articles',make({kind:'article',location:'Shanghai Insider · 列表卡片及文章详情页'}));
};