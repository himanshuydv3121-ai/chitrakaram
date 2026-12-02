/* Magic Resize: turn one design into many sizes. Resize in place, save copies, or download all as a .zip. */
(function(){
const PW=window.PW,$=PW.$;
const FORMATS=[
 ['Instagram post (4:5)',1080,1350],['Instagram square',1080,1080],['Instagram / WhatsApp story',1080,1920],['Facebook post',1200,630],['Facebook cover',1640,624],
 ['YouTube thumbnail',1280,720],['YouTube banner',2560,1440],['X (Twitter) post',1600,900],['LinkedIn banner',1584,396],['Pinterest pin',1000,1500],
 ['Website banner',1920,600],['A4 print',1240,1754],['A5 flyer',1480,2100],['Invitation 5×7',1500,2100],['Business card',1050,600],['Logo square',1000,1000]
];
/* Pure layout conversion. spread keeps relative positions; centre keeps the design as one block. */
function convert(src,nw,nh,mode,E){
  const d=E.clone(src);delete d.guides;const ow=d.w,oh=d.h,fx=nw/ow,fy=nh/oh,s=Math.min(fx,fy),cov=Math.max(fx,fy);
  d.layers.forEach(L=>{
    const f=L.fx;
    if(f){if(f.blur)f.blur*=s;if(f.dshadow){f.dshadow.blur*=s;f.dshadow.x*=s;f.dshadow.y*=s;}}
    if(L.stroke&&L.stroke.width)L.stroke.width*=s;
    if(L.shadow){L.shadow.blur*=s;L.shadow.x*=s;L.shadow.y*=s;}
    if(L.type==='text'){
      L.size*=s;if(L.spacing)L.spacing*=s;
      L.w=Math.min(L.w*(mode==='centre'?s:fx),nw*.96);
      let x=mode==='centre'?nw/2+(L.x-ow/2)*s:L.x*fx,y=mode==='centre'?nh/2+(L.y-oh/2)*s:L.y*fy;
      L.x=Math.max(L.w/2,Math.min(nw-L.w/2,x));L.y=y;return;
    }
    const full=L.w>=ow*.95&&L.h>=oh*.95&&!L.rot;
    if(full){
      if(L.type==='image'||L.type==='slot'){L.w*=cov;L.h*=cov;}else{L.w*=fx;L.h*=fy;}
      L.x=nw/2;L.y=nh/2;if(L.radius)L.radius*=s;return;
    }
    L.w*=s;L.h*=s;if(L.radius)L.radius*=s;
    L.x=mode==='centre'?nw/2+(L.x-ow/2)*s:L.x*fx;L.y=mode==='centre'?nh/2+(L.y-oh/2)*s:L.y*fy;
  });
  d.w=nw;d.h=nh;return d;
}
/* minimal ZIP writer (stored, no compression: PNG/JPG are already compressed) */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
const crc32=u=>{let c=~0;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return(~c)>>>0;};
function zip(files){
  const enc=new TextEncoder(),parts=[],cen=[];let off=0;
  const now=new Date(),dt=((now.getFullYear()-1980)<<9|(now.getMonth()+1)<<5|now.getDate())&0xFFFF,tm=(now.getHours()<<11|now.getMinutes()<<5|now.getSeconds()>>1)&0xFFFF;
  files.forEach(f=>{
    const nm=enc.encode(f.name),c=crc32(f.data),h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,tm,true);h.setUint16(12,dt,true);h.setUint32(14,c,true);h.setUint32(18,f.data.length,true);h.setUint32(22,f.data.length,true);h.setUint16(26,nm.length,true);h.setUint16(28,0,true);
    parts.push(h.buffer,nm,f.data);
    const e=new DataView(new ArrayBuffer(46));
    e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x0800,true);e.setUint16(10,0,true);e.setUint16(12,tm,true);e.setUint16(14,dt,true);e.setUint32(16,c,true);e.setUint32(20,f.data.length,true);e.setUint32(24,f.data.length,true);e.setUint16(28,nm.length,true);e.setUint32(42,off,true);
    cen.push(e.buffer,nm);off+=30+nm.length+f.data.length;
  });
  let cs=0;cen.forEach(p=>cs+=p.byteLength);const end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,cs,true);end.setUint32(16,off,true);
  return new Blob(parts.concat(cen,[end.buffer]),{type:'application/zip'});
}
PW.zip=zip;PW.magicConvert=convert;

function boot(){
const E=PW.E;if(!E||!E.D){setTimeout(boot,60);return;}
const dlg=$('#mrDlg');if(!dlg)return;
const grid=$('#mrGrid');
grid.innerHTML=FORMATS.map((f,i)=>{const r=f[1]/f[2],w=r>=1?34:Math.round(34*r),h=r>=1?Math.round(34/r):34;
  return`<label class="mrc"><input type="checkbox" data-i="${i}"><span class="mrb" style="width:${w}px;height:${Math.max(8,h)}px"></span><span class="mrn">${f[0]}<small>${f[1]}×${f[2]}</small></span></label>`;}).join('');
const chosen=()=>[...grid.querySelectorAll('input:checked')].map(i=>FORMATS[+i.dataset.i]).concat($('#mrCW').value&&$('#mrCH').value&&+$('#mrCW').value>=50&&+$('#mrCH').value>=50?[['Custom',Math.min(6000,Math.round(+$('#mrCW').value)),Math.min(6000,Math.round(+$('#mrCH').value))]]:[]);
const sync=()=>{const n=chosen().length;$('#mrApply').disabled=n!==1;$('#mrSave').disabled=!n;$('#mrZip').disabled=!n;$('#mrNote').textContent=n?n+' size'+(n>1?'s':'')+' selected.'+(n===1?'':' “Resize this design” works with exactly one.'):'Pick one or more sizes.';};
grid.addEventListener('change',sync);['#mrCW','#mrCH'].forEach(s=>$(s).addEventListener('input',sync));
function open(){grid.querySelectorAll('input').forEach(i=>i.checked=false);$('#mrCW').value='';$('#mrCH').value='';$('#mrSrc').textContent='Current design: '+E.D.w+' × '+E.D.h+' px · '+E.D.layers.length+' layers';sync();dlg.showModal();}
const mode=()=>$('#mrMode').value;
$('#mrCancel').onclick=()=>dlg.close();
$('#mrApply').onclick=()=>{const t=chosen()[0];if(!t)return;const d=convert(E.D,t[1],t[2],mode(),E);const D=E.D;D.layers=d.layers;D.w=d.w;D.h=d.h;dlg.close();E.setSizeSel();E.commit();E.fit();E.refresh();PW.toast('Resized to '+t[1]+' × '+t[2]+'. Undo brings it back.');};
async function renders(list,prog){
  const out=[];for(let i=0;i<list.length;i++){const t=list[i],d=convert(E.D,t[1],t[2],mode(),E);d.name=(E.D.name||'Design')+' · '+t[0];d.id=PW.uid();prog(i+1,list.length);
    await PW.ensureFonts(d);const c=document.createElement('canvas');c.width=d.w;c.height=d.h;PW.renderDesign(c,d,{exp:true});out.push({t,d,c});await new Promise(r=>setTimeout(r,0));}
  return out;
}
const busy=(b,m)=>{[$('#mrApply'),$('#mrSave'),$('#mrZip')].forEach(x=>x.disabled=b);$('#mrNote').textContent=m;};
$('#mrZip').onclick=async()=>{
  if(E.needLogin('download'))return;const list=chosen();if(!list.length)return;
  try{busy(true,'Preparing…');const r=await renders(list,(a,b)=>$('#mrNote').textContent='Rendering '+a+' of '+b+'…'),files=[],used={};
    for(const x of r){const blob=await E.blobOf(x.c,'image/png'),buf=new Uint8Array(await blob.arrayBuffer());let n=(E.D.name||'design').replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-')+'-'+x.t[1]+'x'+x.t[2];used[n]=(used[n]||0)+1;if(used[n]>1)n+='-'+used[n];files.push({name:n+'.png',data:buf});x.c.width=0;}
    E.dl(zip(files),(E.D.name||'design').replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-')+'-sizes.zip');PW.toast('Downloaded '+files.length+' sizes ✓');dlg.close();
  }catch(e){PW.toast('Could not create the zip: '+(e.message||'try fewer sizes'),4500);}
  sync();
};
$('#mrSave').onclick=async()=>{
  if(E.needLogin('save'))return;const list=chosen();if(!list.length)return;const u=PW.auth.current();
  try{busy(true,'Saving…');const r=await renders(list,(a,b)=>$('#mrNote').textContent='Saving '+a+' of '+b+'…');
    for(const x of r){const t=document.createElement('canvas');t.width=360;t.height=Math.max(1,Math.round(360*x.d.h/x.d.w));t.getContext('2d').drawImage(x.c,0,0,t.width,t.height);
      await PW.db.put({id:x.d.id,owner:u.email,name:x.d.name,design:x.d,thumb:t.toDataURL('image/jpeg',.75),updated:Date.now()});x.c.width=0;}
    PW.toast(r.length+' designs saved to My designs ✓');dlg.close();
  }catch(e){PW.toast('Could not save: '+(e.message||'please try again'),4500);}
  sync();
};
E.openMagicResize=open;
const im=E.menus.find(m=>m[0]==='Image')[1],ci=im.findIndex(x=>x[0]==='Canvas size…');im.splice(ci+1,0,['Magic Resize…',open]);
E.renderMenus();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
