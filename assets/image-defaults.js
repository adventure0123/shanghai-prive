(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SHANGHAI_IMAGES=api;})(typeof window!=='undefined'?window:this,function(){
 const originals=[["Healthcare","Healthcare","Explore Shanghai’s healthcare landscape.","https://images.openai.com/static-rsc-4/0Lf0jBmUD9zfDsVcZey--_3JpQD3RIbTcMU7_99Pt3XCwyc5q0nTyYy_IroVW_AtqvLjSR4ZABdNDIdOI3g5AFr_r1QW5BbxFaRUxr6cwvftg97DWVp8FbWlt9py_VfRCkzU6sa4VRocz6_DTLPc2-7ygG0FvoGgG8VRiVHwZto?purpose=inline","healthcare"],["Food & Dining","Food & Dining","A taste of authentic Shanghai.","https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=1000&q=85","food-dining"],["Attractions","Discover Shanghai","Iconic landmarks and hidden gems.","https://images.openai.com/static-rsc-4/uL19FuFc2O_MtydR92muRdST1WCkLQmVlarQ--d39BVoEJtgCapZZl7_UvRw0qiisBiiGRnV5sEu_xDXlsPTTreU1S5SLKZ0SEQiI5xoEFB4c8Oj4ZC3Q0vQIBE77QbCmGajspbkmLVuZQuIb3kGZdQAJ0xxfW6yBzJnVIB62c0?purpose=inline","shanghai-skyline"],["Hotels & Stays","Hotels & Stays","Exceptional places to stay.","https://images.openai.com/static-rsc-4/M-TD8ZNJ-9xVeSeodC8d7bqmVyE6pkOlCTi6NHCkz3xQs3XYpwkB3ttVta9IgouUg7ya2KeawrOB0ZwoFgsEfeW6bKOaAZWT7YJwG5og-ogzjGCiDzCfyCHPRotWj_vLWcxkAj_pOLFgOPUCo9ohAMXG3eIowTmRtmsjwKZhB6w?purpose=inline","luxury-hotel"],["Travel Essentials","Travel Essentials","Everything you need before arrival.","https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1000&q=85","travel"],["Local Experiences","Local Experiences","Experience Shanghai like a local.","https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1000&q=85","local-experiences"]];
 const serviceIndex={service_health:0,service_travel:2,service_concierge:3};
 const fallbackFor=index=>'images/'+originals[index][4]+'.svg';
 const original=index=>({src:originals[index][3],fallback:fallbackFor(index)});
 const withImage=(value,index)=>value?{src:value,fallback:fallbackFor(index)}:original(index);
 function category(index,content){return withImage((content['category_'+index]||{}).image,index);}
 function section(name,value){
   if(name==='home_hero')return withImage(value,2);
   if(Object.hasOwn(serviceIndex,name))return withImage(value,serviceIndex[name]);
   const m=/^category_([0-5])$/.exec(name);
   return m?withImage(value,Number(m[1])):null;
 }
 function article(value,categoryName,content){const i=originals.findIndex(c=>c[0]===categoryName);return value?withImage(value,i<0?2:i):category(i<0?2:i,content||{});}
 function fallbackMap(){return Object.fromEntries(originals.map((c,i)=>[c[3],fallbackFor(i)]));}
 return {originals,original,category,section,article,fallbackMap};
});
