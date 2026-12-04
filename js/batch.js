/* Batch photo editor: same edit for many photos, all in the browser, downloaded as one zip. */
(function(){
const $=id=>document.getElementById(id);const items=[];let busy=false,uid=0;
const MAX=100,EXT={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
const pre=$('pre');PW.FILTERS.forEach(f=>{const o=document.createElement('option');o.value=f[0];o.textContent=f[1];pre.appendChild(o);});
['pstr','bri','con','sat','shp','qual'].forEach(id=>{const i=$(id),v=$(id+'v');i.addEventListener('input',()=>v.textContent=i.value);});
$('fmt').addEventListener('change',()=>$('qwrap').style.display=$('fmt').value==='image/png'?'none':'');
const err=m=>{const e=$('bErr');e.textContent=m||'';e.hidden=!m;};
function draw(){
  const g=$('bth');g.innerHTML='';
  items.forEach(it=>{const d=document.createElement('div');d.className='bth'+(it.state==='ok'?' ok':it.state==='err'?' err':'');
    d.innerHTML='<img alt=""><button class="x" type="button" aria-label="Remove '+it.name.replace(/[<>&"]/g,'')+'">×</button><div class="st"></div>';
    d.querySelector('img').src=it.url;d.querySelector('.st').textContent=it.state==='ok'?'Done':it.state==='err'?(it.msg||'Failed'):it.name;
    d.querySelector('.x').onclick=()=>{if(busy)return;URL.revokeObjectURL(it.url);items.splice(items.indexOf(it),1);draw();};g.appendChild(d);});
  $('go').disabled=busy||!items.length;$('clr').disabled=busy||!items.length;
}
function add(fs){
  err('');const bad=[];
  fs.forEach(f=>{
    if(items.length>=MAX){bad.push('Only '+MAX+' photos at a time.');return;}
    if(!(PW.IMG_TYPES.test(f.type)||/\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(f.name))){bad.push(f.name+' is not a supported picture.');return;}
    if(f.size>40*1024*1024){bad.push(f.name+' is larger than 40 MB.');return;}
    items.push({id:++uid,file:f,name:f.name.replace(/\.[^.]+$/,''),url:URL.createObjectURL(f)});});
  if(bad.length)err([...new Set(bad)].slice(0,3).join(' '));draw();
}
PW.dropZone($('dz'),$('fi'),add,true);
$('clr').onclick=()=>{if(busy)return;items.forEach(i=>URL.revokeObjectURL(i.url));items.length=0;$('bbar').hidden=true;$('bmsg').textContent='';draw();};
const ready=src=>new Promise((res,rej)=>{const t0=Date.now();(function w(){const i=PW.getImage(src);if(i)return res(i);if(Date.now()-t0>15000)return rej(new Error('Could not load'));setTimeout(w,30);})();});
function fxFor(auto,lv){
  const s=+$('pstr').value/100,f=PW.FILTERS.find(x=>x[0]===pre.value),fx={};
  if(f)Object.entries(f[2]).forEach(([k,v])=>{fx[k]=typeof v==='number'?Math.round(v*s*100)/100:v;});
  const add=(k,v)=>{if(+v)fx[k]=(fx[k]||0)+(+v);};
  add('brightness',$('bri').value);add('contrast',$('con').value);add('saturation',$('sat').value);add('sharpen',$('shp').value);
  if(auto){if(lv)fx.levels=lv;fx.saturation=(fx.saturation||0)+8;}
  return fx;
}
async function one(it,i){
  const bm=await createImageBitmap(it.file),W=bm.width,H=bm.height;let lv=null;
  if($('auto').checked)lv=PW.autoLevels(bm);
  const cap=+$('rs').value||Math.max(W,H),k=Math.min(1,cap/Math.max(W,H),8000/Math.max(W,H)),w=Math.max(1,Math.round(W*k)),h=Math.max(1,Math.round(H*k));
  if(bm.close)bm.close();
  const fmt=$('fmt').value,c=document.createElement('canvas');c.width=w;c.height=h;
  const d={v:1,id:'b',name:'b',w:w,h:h,bg:{c1:'#fff',c2:'#fff',angle:180,pattern:{kind:'none',color:'#fff',alpha:.1,scale:1},none:fmt!=='image/jpeg'},guides:[],
    layers:[{id:'i',type:'image',name:'p',src:it.url,x:w/2,y:h/2,w:w,h:h,rot:0,opacity:1,radius:0,fx:fxFor($('auto').checked,lv)}]};
  await ready(it.url);PW.renderDesign(c,d,{exp:true});
  const wm=$('wm').value.trim();
  if(wm){const g=c.getContext('2d'),fs=Math.max(14,Math.round(Math.max(w,h)/45));g.font='600 '+fs+'px Poppins,Arial,sans-serif';g.textAlign='right';g.textBaseline='bottom';g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=fs/4;g.fillStyle='rgba(255,255,255,.88)';g.fillText(wm,w-fs,h-fs*.8);}
  const blob=await new Promise(r=>c.toBlob(r,fmt,+$('qual').value/100));
  if(!blob)throw new Error('Could not save');
  const base=($('nm').value||'{name}-edited').replace(/\{name\}/g,it.name).replace(/\{n\}/g,String(i+1).padStart(2,'0')).replace(/[\\/:*?"<>|]/g,'_');
  c.width=c.height=1;return{base:base,ext:EXT[fmt]||'jpg',data:new Uint8Array(await blob.arrayBuffer()),blob:blob};
}
$('go').onclick=async()=>{
  if(busy||!items.length)return;busy=true;err('');items.forEach(i=>{i.state='';});draw();
  const bar=$('bbar'),fill=bar.querySelector('i'),out=[],used={};bar.hidden=false;fill.style.width='0';let fail=0;
  for(let i=0;i<items.length;i++){
    $('bmsg').textContent='Processing '+(i+1)+' of '+items.length+'…';
    try{const r=await one(items[i],i);let n=r.base,j=1;while(used[(n+'.'+r.ext).toLowerCase()])n=r.base+'-'+(++j);used[(n+'.'+r.ext).toLowerCase()]=1;out.push({name:n+'.'+r.ext,data:r.data,blob:r.blob});items[i].state='ok';}
    catch(e){fail++;items[i].state='err';items[i].msg=e.message||'Failed';}
    fill.style.width=Math.round((i+1)/items.length*100)+'%';
    await new Promise(r=>setTimeout(r,0));
  }
  busy=false;draw();
  if(!out.length){$('bmsg').textContent='';err('No photo could be processed.');return;}
  let blob;try{blob=out.length===1?out[0].blob:PW.zip(out);}catch(e){err('Could not build the zip file.');return;}
  const nm=out.length===1?out[0].name:'chitrakaram-batch.zip';
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nm;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  $('bmsg').textContent='Done: '+out.length+' photo'+(out.length>1?'s':'')+' saved'+(fail?', '+fail+' failed':'')+'. Your originals were not changed.';
};
draw();
})();
