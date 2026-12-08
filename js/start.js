/* Start screen: nothing is pre-made. Pick own background / photo, a template from the site, or a blank canvas. */
(function(){
const E=PW.E,$=s=>document.querySelector(s);
const SZ=[['Instagram post',1080,1350],['Square',1080,1080],['Story',1080,1920],['Landscape',1920,1080],['A4 print',1240,1754],['YouTube thumb',1280,720]];
let dlg=null,size=SZ[0];
function blank(w,h,name){return{v:1,id:PW.uid(),name:name||'Untitled',w,h,bg:{c1:'#ffffff',c2:'#ffffff',angle:160,pattern:{kind:'none',color:'#000000',alpha:.15,scale:1}},layers:[]};}
function close(){E.needStart=false;if(dlg&&dlg.open)dlg.close();}
function build(){
  dlg=document.createElement('dialog');dlg.className='dlg';dlg.id='startDlg';dlg.setAttribute('aria-labelledby','stT');
  dlg.innerHTML='<h2 id="stT" style="font-size:1.25rem;margin:0 0 4px">Start your design</h2><p style="color:var(--muted);margin:0 0 12px">Nothing is pre-made. Choose how you want to begin.</p>'+
  '<div style="margin-bottom:10px"><b style="font-size:.85rem">Canvas size</b><div id="stSz" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px"></div></div>'+
  '<div style="display:grid;gap:8px">'+
  '<button class="btn pri" id="stUp" type="button">Use my own photo / background from my device</button>'+
  '<button class="btn sec" id="stTpl" type="button">Choose a template from the site</button>'+
  '<button class="btn sec" id="stBl" type="button">Start with a blank canvas</button></div>'+
  '<p id="stErr" role="alert" style="color:#c0392b;margin:8px 0 0;min-height:1em;font-size:.85rem"></p>'+
  '<input type="file" id="stFi" accept="image/*" hidden>';
  document.body.appendChild(dlg);
  const box=dlg.querySelector('#stSz');
  SZ.forEach((z,i)=>{const b=document.createElement('button');b.type='button';b.className='btn sec';b.style.cssText='padding:4px 10px;font-size:.8rem';b.textContent=z[0]+' '+z[1]+'×'+z[2];b.dataset.i=i;
    b.onclick=()=>{size=z;box.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));box.querySelectorAll('button').forEach(x=>x.style.outline=x===b?'2px solid var(--accent,#7c3aed)':'');};box.appendChild(b);});
  box.firstChild.click();
  dlg.querySelector('#stBl').onclick=()=>{E.setDoc(blank(size[1],size[2]));close();};
  dlg.querySelector('#stTpl').onclick=()=>{E.setDoc(blank(size[1],size[2]));close();const t=document.querySelector('.ed-tabs button[data-tab="templates"]');t&&t.click();};
  const fi=dlg.querySelector('#stFi');
  dlg.querySelector('#stUp').onclick=()=>fi.click();
  fi.onchange=async()=>{const f=fi.files[0];fi.value='';if(!f)return;const er=dlg.querySelector('#stErr');er.textContent='';
    try{const p=await PW.readPhoto(f);
      /* canvas = the photo's own shape (long edge up to 1920) so nothing is cropped */
      const k=Math.min(1,1920/Math.max(p.w,p.h));E.setDoc(blank(Math.round(p.w*k),Math.round(p.h*k),(p.name||'Photo').replace(/\.[^.]+$/,'')));
      E.addImage(p.src,p.w,p.h,true);close();}
    catch(e){er.textContent=e.message||'Could not open that file.';}};
  dlg.addEventListener('cancel',()=>{E.needStart=false;});
}
PW.showStart=function(){if(!dlg)build();if(!dlg.open)dlg.showModal();};
/* File ▸ New also offers the start screen */
})();
