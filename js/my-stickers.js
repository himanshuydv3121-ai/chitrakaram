/* My stickers: upload your own pictures (PNG with a clear background works best) from your device and reuse them. */
(function(){
const PW=window.PW;
function boot(){
  const E=PW.E,panel=document.querySelector('[data-panel=stickers]');if(!E||!E.D||!panel){setTimeout(boot,100);return;}
  const KEY='ck_mine',MAX=20;let list=[];
  try{list=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(list))list=[];}catch(e){list=[];}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(list));return true;}catch(e){return false;}};
  const box=document.createElement('div');box.style.cssText='margin-bottom:12px';
  box.innerHTML='<div class="panel-h">My stickers</div><button class="btn pri sm" id="msUp" type="button" style="width:100%">Upload my own sticker from my device</button>'+
   '<p style="color:var(--muted);font-size:.8rem;margin:4px 0 6px">PNG with a transparent background works best. Click a sticker to add it. Stickers are saved on this device only.</p>'+
   '<div class="assetg" id="msGrid"></div><p id="msMsg" role="status" style="color:var(--muted);font-size:.8rem;margin:4px 0 0"></p><input type="file" id="msFi" accept="image/*" multiple hidden>';
  panel.insertBefore(box,panel.firstChild);
  const grid=box.querySelector('#msGrid'),msg=box.querySelector('#msMsg'),fi=box.querySelector('#msFi');
  function render(){grid.innerHTML='';list.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.title='Add my sticker';b.style.position='relative';
    const im=new Image();im.src=s.src;im.alt='My sticker';im.style.cssText='width:86%;height:70%;object-fit:contain;pointer-events:none';b.appendChild(im);
    const x=document.createElement('span');x.textContent='×';x.setAttribute('role','button');x.setAttribute('aria-label','Delete this sticker');x.title='Delete';x.style.cssText='position:absolute;top:1px;right:4px;font-size:1rem;line-height:1;color:#c0392b';x.onclick=ev=>{ev.stopPropagation();list.splice(i,1);save();render();};b.appendChild(x);
    b.onclick=()=>{E.addImage(s.src,s.w,s.h,false);const L=E.getSel&&E.getSel();if(L){L.name='My sticker';E.commit&&E.commit();}};grid.appendChild(b);});
    grid.hidden=!list.length;}
  async function addFile(f){
    const p=await PW.readPhoto(f,600);/* scaled so it stays small; transparency is kept */
    const c=document.createElement('canvas');c.width=p.w;c.height=p.h;const im=await PW.getImageFromSrc?PW.getImageFromSrc(p.src):await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=p.src;});
    c.getContext('2d').drawImage(im,0,0,p.w,p.h);return{src:c.toDataURL('image/png'),w:p.w,h:p.h};}
  box.querySelector('#msUp').onclick=()=>fi.click();
  fi.onchange=async()=>{const fs=[...fi.files];fi.value='';msg.textContent='';let bad=0,full=false,unsaved=false;
    for(const f of fs){if(list.length>=MAX){full=true;break;}
      try{const s=await addFile(f);list.unshift(s);if(!save())unsaved=true;E.addImage(s.src,s.w,s.h,false);const L=E.getSel&&E.getSel();if(L)L.name='My sticker';}
      catch(e){bad++;msg.textContent=e.message||'Could not open that file.';}}
    E.commit&&E.commit();render();
    if(full)msg.textContent='You can keep up to '+MAX+' stickers. Delete one first.';
    else if(unsaved)msg.textContent='Added to the design, but this device has no room to remember it for next time.';
    else if(!bad&&fs.length)msg.textContent='Added.';};
  render();
}
boot();
})();
