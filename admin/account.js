/* Only remove the specific Decap auth cache after explicit user confirmation.
   No credential values are read, transmitted, or exposed. */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports){module.exports=api;return;}
 const dialog=document.getElementById('account-dialog'),status=document.getElementById('account-status');
 if(!dialog)return;
 document.getElementById('account-open').onclick=()=>{status.textContent='';dialog.showModal()};
 document.getElementById('account-close').onclick=()=>dialog.close();
 document.getElementById('account-logout').onclick=()=>{
   if(!window.confirm('确认已保存当前编辑内容？退出后需要重新登录。'))return;
   try{
     const frame=document.getElementById('cms-frame');if(frame)frame.remove();
     api.clear(window.localStorage);
     location.replace(new URL('./?signedout=1#/collections/articles',location.href).href);
   }catch(e){status.textContent='无法清除后台登录状态，请使用编辑器头像菜单中的「注销」。'}
 };
 if(new URL(location.href).searchParams.has('signedout')){
   const note=document.getElementById('edit-help');
   if(note)note.textContent='已请求退出后台。请先在 GitHub 切换到目标账号，再点击下方 GitHub 登录。';
 }
})(typeof window!=='undefined'?window:this,function(){
 function clear(storage){storage.removeItem('decap-cms-user');}
 return {clear};
});