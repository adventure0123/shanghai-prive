(function(factory){const api=factory();if(typeof module==='object'&&module.exports){module.exports=api;return}api.init()})(function(){
 const repo='adventure0123/shanghai-prive',base='https://api.github.com/repos/'+repo,web='https://github.com/'+repo;
 const validSha=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
 function runIndex(runs){const m=new Map();for(const r of runs){if(!validSha(r.head_sha)||r.head_branch!=='main'||!r.id)continue;const old=m.get(r.head_sha);if(!old||Number(r.id)>Number(old.id))m.set(r.head_sha,r)}return m}
 function successful(runs){return runs.filter(r=>r.head_branch==='main'&&validSha(r.head_sha)&&r.status==='completed'&&r.conclusion==='success').sort((a,b)=>String(b.updated_at).localeCompare(String(a.updated_at)))}
 function type(c){const m=String(c?.commit?.message||'');return /图片|media|image|photo/i.test(m)?'media':/Merge pull request|新增文章|更新文章|恢复内容/i.test(m)?'content':'code'}
 function init(){
 const $=id=>document.getElementById(id),el=(tag,txt,cls)=>{const x=document.createElement(tag);if(txt)x.textContent=txt;if(cls)x.className=cls;return x};
 let commits=[],runs=[],head='',page=0,filter='all',busy=false,chosen='',complete=false;
 const link=(label,url)=>{const a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
 const btn=(label,fn)=>{const b=el('button',label);b.type='button';b.onclick=fn;return b};
 const date=s=>{const d=new Date(s);return Number.isNaN(+d)?'时间未知':d.toLocaleString('zh-CN',{hour12:false})};
 async function get(path){const r=await fetch(base+path,{cache:'no-store',headers:{Accept:'application/vnd.github+json'}});if(!r.ok)throw Error('GitHub API '+r.status);return r.json()}
 async function copy(id){try{await navigator.clipboard.writeText($(id).textContent);$('status').textContent='已复制 SHA'}catch{$('status').textContent='无法自动复制，请长按 SHA 手动复制'}}
 $('copy-target').onclick=()=>copy('target-sha');$('copy-head').onclick=()=>copy('head-sha');
 function select(sha){if(!validSha(sha)||!validSha(head)||!successful(runs).some(r=>r.head_sha===sha))return;chosen=sha;$('target-sha').textContent=sha;$('head-sha').textContent=head;$('selection').hidden=false;$('selection').scrollIntoView({block:'start',behavior:'smooth'})}
 function render(){
 const by=runIndex(runs),good=successful(runs),safe=new Set(good.map(r=>r.head_sha));const live=$('live');live.replaceChildren();
 if(good.length){const r=good[0];live.append(el('strong',r.head_sha.slice(0,10)),el('p',date(r.updated_at)+' · 部署成功','success'),link('查看部署日志 ↗',web+'/actions/runs/'+Number(r.id)));if(validSha(head)&&r.head_sha!==head)live.append(el('p','主分支与最近成功部署不一致。','muted'))}
 else live.append(el('p','当前无法确认成功部署的版本，请查看 GitHub Actions。','muted'));
 const list=$('timeline');list.replaceChildren();
 for(const c of commits){if(!validSha(c.sha))continue;const r=by.get(c.sha),failed=r?.status==='completed'&&r.conclusion!=='success',isGood=safe.has(c.sha);if(filter==='deployed'&&!isGood||filter==='failed'&&!failed||filter==='media'&&type(c)!=='media')continue;
 const row=el('article',null,'history-row'),state=r?.status==='completed'?(r.conclusion==='success'?'部署成功':'部署未成功'):r?'部署进行中':'无已加载部署记录';
 row.append(el('span',state,'state '+(r?.conclusion==='success'?'success':failed?'failed':'pending')),el('h3',String(c.commit?.message||'未命名提交').split('\n')[0]),el('p',date(c.commit?.committer?.date)+' · '+(c.author?.login||'未知账号')+' · '+c.sha.slice(0,10),'row-meta'));
 const actions=el('div',null,'row-actions');actions.append(link('查看改动 ↗',web+'/commit/'+c.sha));if(r?.id)actions.append(link('部署日志 ↗',web+'/actions/runs/'+Number(r.id)));if(isGood&&validSha(head))actions.append(btn('选择此版本恢复内容',()=>select(c.sha)));row.append(actions);list.append(row)}
 if(!list.children.length)list.append(el('p','当前筛选没有记录。','muted'));$('more').hidden=complete||busy;
 if(chosen){$('selection').hidden=!safe.has(chosen)||!validSha(head);$('head-sha').textContent=head}
 }
 async function load(reset){if(busy)return;busy=true;$('refresh').disabled=true;$('more').disabled=true;$('status').textContent='读取 GitHub 历史…';try{
 const next=reset?1:page+1;const [cs,rs]=await Promise.all([get('/commits?sha=main&per_page=30&page='+next),get('/actions/workflows/pages.yml/runs?branch=main&per_page=100&page='+next)]);
 if(!Array.isArray(cs)||!Array.isArray(rs.workflow_runs))throw Error('返回格式错误');
 if(reset){commits=[];runs=[];head=cs[0]?.sha||'';chosen='';$('selection').hidden=true}
 commits=commits.concat(cs.filter(c=>!commits.some(x=>x.sha===c.sha)));runs=runs.concat(rs.workflow_runs.filter(r=>!runs.some(x=>x.id===r.id)));page=next;complete=cs.length<30&&rs.workflow_runs.length<100;
 $('status').textContent='已加载 '+commits.length+' 条主分支提交；时间按设备时区显示。';
 }catch(e){$('status').textContent='暂时无法读取完整历史（'+e.message+'）。请使用下方 GitHub 链接查看。'}finally{busy=false;$('refresh').disabled=false;$('more').disabled=false;render()}}
 $('refresh').onclick=()=>load(true);$('more').onclick=()=>load(false);document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render()});load(true);
 }
 return {validSha,runIndex,successful,type,init};
});