/* Photo helpers shared by the photo start page, collage maker, batch editor and the editor itself.
   Photos stay on this device: they are read in the browser and handed to the editor through IndexedDB. */
(function(){
const PW=window.PW=window.PW||{};
const DB='chitrakaram',ST='kv',KEY='handoff';
const idb=()=>new Promise((res,rej)=>{if(!window.indexedDB)return rej(new Error('no idb'));const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
PW.stash=async function(design,action){
  const db=await idb();return new Promise((res,rej)=>{const t=db.transaction(ST,'readwrite');t.objectStore(ST).put({design:design,action:action||'',at:Date.now()},KEY);t.oncomplete=()=>res(true);t.onerror=()=>rej(t.error);});
};
PW.takeStash=async function(){
  try{const db=await idb();return await new Promise(res=>{const t=db.transaction(ST,'readwrite'),s=t.objectStore(ST),g=s.get(KEY);g.onsuccess=()=>{const v=g.result;s.delete(KEY);res(v&&Date.now()-v.at<10*60*1000?v:null);};g.onerror=()=>res(null);});}catch(e){return null;}
};
PW.IMG_TYPES=/^image\/(jpeg|png|webp|gif|bmp|avif)$/i;
/* Read a photo file. Large photos are scaled so the editor stays fast (long edge 3200 px). */
PW.readPhoto=async function(file,maxEdge){
  if(!file||!(PW.IMG_TYPES.test(file.type)||/\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(file.name||'')))throw new Error('This file is not a supported picture. Use JPG, PNG or WebP.');
  if(file.size>40*1024*1024)throw new Error('This picture is larger than 40 MB. Please choose a smaller one.');
  let bm;try{bm=await createImageBitmap(file);}catch(e){throw new Error('Could not open this picture. It may be damaged.');}
  const ow=bm.width,oh=bm.height,m=maxEdge||3200,k=Math.min(1,m/Math.max(bm.width,bm.height)),w=Math.max(1,Math.round(bm.width*k)),h=Math.max(1,Math.round(bm.height*k)),c=document.createElement('canvas');c.width=w;c.height=h;
  c.getContext('2d').drawImage(bm,0,0,w,h);if(bm.close)bm.close();
  const png=/png|webp|gif/i.test(file.type);
  return{src:c.toDataURL(png?'image/png':'image/jpeg',.92),w:w,h:h,name:(file.name||'Photo').replace(/\.[^.]+$/,''),ow:ow,oh:oh};
};
PW.photoDesign=function(p){
  return{v:1,id:PW.uid(),name:p.name||'Photo',w:p.w,h:p.h,bg:{c1:'#ffffff',c2:'#ffffff',angle:180,pattern:{kind:'none',color:'#ffffff',alpha:.1,scale:1},none:true},guides:[],
    layers:[{id:PW.uid(),type:'image',name:'Original photo',src:p.src,x:p.w/2,y:p.h/2,w:p.w,h:p.h,rot:0,opacity:1,radius:0}]};
};
PW.openPhoto=async function(file,action){
  const p=await PW.readPhoto(file);await PW.stash(PW.photoDesign(p),action);location.href='editor.html?open=1';
};
/* Wire a drop zone: click, drag and drop, paste. cb(files[]) */
PW.dropZone=function(el,input,cb,multi){
  const go=fs=>{fs=[...fs].filter(f=>f);if(!fs.length)return;cb(multi?fs:[fs[0]]);};
  el.addEventListener('click',e=>{if(e.target.closest('a,button.keep'))return;input.click();});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();input.click();}});
  input.addEventListener('change',()=>{go(input.files);input.value='';});
  ['dragenter','dragover'].forEach(t=>el.addEventListener(t,e=>{e.preventDefault();el.classList.add('over');}));
  ['dragleave','drop'].forEach(t=>el.addEventListener(t,e=>{e.preventDefault();el.classList.remove('over');}));
  el.addEventListener('drop',e=>go(e.dataTransfer.files));
  document.addEventListener('paste',e=>{const fs=[...(e.clipboardData&&e.clipboardData.files||[])].filter(f=>/^image\//.test(f.type));if(fs.length)go(fs);});
};
/* Histogram based levels for one picture (used by Batch edit; the editor has its own copy for the selected layer) */
PW.autoLevels=function(bm){
  const k=Math.min(1,256/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(bm.width*k));c.height=Math.max(1,Math.round(bm.height*k));
  const g=c.getContext('2d');g.drawImage(bm,0,0,c.width,c.height);const d=g.getImageData(0,0,c.width,c.height).data,h=new Array(256).fill(0);let n=0,sum=0;
  for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;const l=Math.round(.299*d[i]+.587*d[i+1]+.114*d[i+2]);h[l]++;n++;sum+=l;}
  if(n<50)return null;let a=0,lo=0,hi=255;for(let i=0;i<256;i++){a+=h[i];if(a>=n*.005){lo=i;break;}}a=0;for(let i=255;i>=0;i--){a+=h[i];if(a>=n*.005){hi=i;break;}}
  if(hi-lo<20){lo=0;hi=255;}
  const mean=(sum/n-lo)/Math.max(1,hi-lo),gm=Math.max(.75,Math.min(1.6,Math.log(Math.max(.05,Math.min(.95,mean)))/Math.log(.5)));
  return{b:Math.min(80,lo),w:Math.max(175,hi),g:Math.round(gm*100)/100};
};
})();
