/* Photo start page: choose a photo, pick a quick action, open the editor with it ready. */
(function(){
const $=id=>document.getElementById(id);let cur=null;
const err=m=>{const e=$('phErr');e.textContent=m||'';e.hidden=!m;};
async function take(f){
  err('');
  try{const p=await PW.readPhoto(f);cur={file:f,p:p};
    $('prev').src=p.src;$('pname').textContent=p.name;$('pmeta').textContent=p.ow+' × '+p.oh+' px'+(p.ow>p.w?' · opened at '+p.w+' × '+p.h+' for speed':'');
    $('phStart').hidden=true;$('phReady').hidden=false;
  }catch(e){err(e.message);}
}
PW.dropZone($('dz'),$('fi'),fs=>take(fs[0]),false);
$('pick').addEventListener('click',e=>{e.stopPropagation();$('fi').click();});
$('other').addEventListener('click',()=>{cur=null;$('phReady').hidden=true;$('phStart').hidden=false;$('fi').click();});
document.querySelectorAll('.qa').forEach(b=>b.addEventListener('click',async()=>{
  if(!cur)return;b.disabled=true;
  try{await PW.stash(PW.photoDesign(cur.p),b.dataset.a);location.href='editor.html?open=1';}
  catch(e){b.disabled=false;err('Could not open the editor. Please try again.');}
}));
})();
