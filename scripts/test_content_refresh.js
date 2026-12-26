const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 let renders=0,events=0,requests=0;
 const next={sections:{home_hero:{title:'updated'}},articles:[{id:'2026-12-25-测试',title:'测试',category:'Food & Dining'}]};
 const window={SHANGHAI_CONTENT:{},SHANGHAI_ARTICLES:[],SHANGHAI_RENDER(){renders++},addEventListener(){},dispatchEvent(){events++}};
 const document={currentScript:{src:'https://example.test/assets/content-refresh.js'},hidden:false,addEventListener(){}};
 const context={window,document,location:{pathname:'/',hash:'#home'},URL,Event:class{},setInterval(){},fetch:async(url,options)=>{requests++;assert.equal(options.cache,'no-store');assert.ok(url.includes('published-content.json?fresh='));return {ok:true,json:async()=>next}}};
 vm.runInNewContext(fs.readFileSync('assets/content-refresh.js','utf8'),context);
 await window.SHANGHAI_REFRESH();
 assert.equal(window.SHANGHAI_ARTICLES[0].title,'测试');assert.equal(renders,1);assert.equal(events,1);
 await window.SHANGHAI_REFRESH();assert.equal(renders,1);assert.equal(requests,2);
 const draftWindow={};vm.runInNewContext(fs.readFileSync('assets/content-refresh.js','utf8'),{window:draftWindow,location:{pathname:'/preview-site.html'}});
 assert.equal(draftWindow.SHANGHAI_REFRESH,undefined);
 console.log('Published refresh, deduplication and draft isolation passed');
})().catch(e=>{console.error(e);process.exitCode=1});