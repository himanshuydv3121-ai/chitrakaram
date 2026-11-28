// Owner-only inline text editing. Every element marked data-cms="key" becomes editable for the admin.
// Saved text is stored in the site_content table and shown to all visitors.
(function(){
const PW=window.PW=window.PW||{};
if(!PW.backend||!PW.backend.on)return;
const sb=PW.backend.client;
let editing=false,changes={},bar=null;
const nodes=()=>[...document.querySelectorAll('[data-cms]')];

async function apply(){
  nodes().forEach(n=>{if(n.dataset.cmsDef==null)n.dataset.cmsDef=n.textContent;});
  const r=await sb.from('site_content').select('key,value').limit(2000);
  if(r.error||!r.data)return;
  const m={};r.data.forEach(x=>{m[x.key]=x.value;});
  nodes().forEach(n=>{const v=m[n.dataset.cms];if(v!=null&&v!=='')n.textContent=v;});
}
function count(){return Object.keys(changes).length;}
function paint(){if(!bar)return;bar.querySelector('#cmsN').textContent=count()?count()+' change'+(count()>1?'s':''):'No changes yet';}
function onInput(e){const n=e.target.closest&&e.target.closest('[data-cms]');if(!editing||!n)return;changes[n.dataset.cms]=n.textContent;paint();}
function onKey(e){const n=e.target.closest&&e.target.closest('[data-cms]');if(editing&&n&&e.key==='Enter'){e.preventDefault();n.blur();}}
function onClick(e){if(!editing||e.target.closest('#cmsBar'))return;if(e.target.closest('a,label,button,summary'))e.preventDefault();}
function setEdit(on){
  editing=on;
  nodes().forEach(n=>{
    if(on){n.setAttribute('contenteditable',('plaintextOnly' in n)||CSS.supports('-webkit-user-modify','read-write-plaintext-only')?'plaintext-only':'true');n.classList.add('cms-edit');n.spellcheck=false;}
    else{n.removeAttribute('contenteditable');n.classList.remove('cms-edit');}
  });
  bar.querySelector('#cmsOn').hidden=on;bar.querySelector('#cmsTools').hidden=!on;paint();
}
async function save(){
  const keys=Object.keys(changes);if(!keys.length){setEdit(false);return;}
  const up=[],del=[];
  keys.forEach(k=>{const n=document.querySelector('[data-cms="'+k+'"]'),def=n?n.dataset.cmsDef:null,v=changes[k].trim();if(!v||v===def)del.push(k);else up.push({key:k,value:v,updated_at:new Date().toISOString()});});
  if(up.length){const r=await sb.from('site_content').upsert(up,{onConflict:'key'});if(r.error)return PW.toast('Could not save: '+r.error.message,4500);}
  if(del.length){const r=await sb.from('site_content').delete().in('key',del);if(r.error)return PW.toast('Could not save: '+r.error.message,4500);}
  del.forEach(k=>{const n=document.querySelector('[data-cms="'+k+'"]');if(n&&n.dataset.cmsDef!=null)n.textContent=n.dataset.cmsDef;});
  changes={};setEdit(false);PW.toast('Saved. Everyone now sees the new text.');
}
function discard(){
  Object.keys(changes).forEach(k=>{const n=document.querySelector('[data-cms="'+k+'"]');if(n)n.textContent=n.dataset.cmsCur!=null?n.dataset.cmsCur:n.dataset.cmsDef;});
  changes={};setEdit(false);apply();
}
function revertFocused(){
  const n=document.activeElement&&document.activeElement.closest?document.activeElement.closest('[data-cms]'):null;
  if(!n)return PW.toast('Click inside a text first, then press this.');
  n.textContent=n.dataset.cmsDef;changes[n.dataset.cms]=n.dataset.cmsDef;paint();
}
function build(){
  bar=document.createElement('div');bar.id='cmsBar';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Owner tools');
  bar.innerHTML='<button id="cmsOn" class="go" type="button">✏️ Edit page text</button><span id="cmsTools" hidden style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span id="cmsN"></span><button id="cmsRev" type="button">Reset this text</button><button id="cmsSave" class="go" type="button">Save</button><button id="cmsCancel" type="button">Cancel</button></span>';
  document.body.appendChild(bar);
  bar.querySelector('#cmsTools').hidden=true;
  bar.querySelector('#cmsOn').onclick=()=>setEdit(true);
  bar.querySelector('#cmsSave').onclick=save;bar.querySelector('#cmsCancel').onclick=discard;bar.querySelector('#cmsRev').onclick=revertFocused;
  document.addEventListener('input',onInput);document.addEventListener('keydown',onKey);document.addEventListener('click',onClick,true);
  window.addEventListener('beforeunload',e=>{if(editing&&count()){e.preventDefault();e.returnValue='';}});
}
document.addEventListener('DOMContentLoaded',async()=>{
  await apply();
  const u=PW.auth&&PW.auth.current();
  if(u&&u.admin&&nodes().length)build();
});
})();
