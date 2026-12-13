/* Free stock photos (Pexels + Pixabay). Searches go through the stock-search Edge Function,
   so the API keys stay on the server. Chosen photos are copied into the design as local data,
   so exports are never blocked by cross-origin rules. */
(function(){
const PW=window.PW,$=PW.$;
function boot(){
  const E=PW.E;if(!E||!E.D||!$('#phGrid')){setTimeout(boot,80);return;}
  let src='pexels',page=1,q='',busy=false,items={};
  const grid=$('#phGrid'),msg=$('#phMsg'),more=$('#phMore');
  const url=()=>(PW.SUPABASE.url||'')+'/functions/v1/stock-search';
  /* The function only answers signed-in members, so every call carries the member's own session token
     (never the public anon key). Everything goes over HTTPS to the Supabase function. */
  async function hdr(){
    const h={'Content-Type':'application/json',apikey:PW.SUPABASE.key};
    try{const c=PW.backend&&PW.backend.client;const s=c&&(await c.auth.getSession()).data.session;if(s&&s.access_token)h.Authorization='Bearer '+s.access_token;}catch(e){}
    return h;
  }
  async function post(body){
    const h=await hdr();if(!h.Authorization)return null;
    return fetch(url(),{method:'POST',headers:h,body:JSON.stringify(body)});
  }
  async function call(){
    const r=await post({q,source:src,page});
    if(!r||r.status===401)return{error:'login_required'};
    if(r.status===429)return{error:'slow_down'};
    if(!r.ok)throw new Error('HTTP '+r.status);return r.json();
  }
  async function relay(u){
    const r=await post({img:u});
    if(!r)throw new Error('login required');
    if(!r.ok)throw new Error('relay '+r.status);return r.blob();
  }
  const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);const i=e.target;relay(i.dataset.u).then(b=>{i.src=URL.createObjectURL(b);}).catch(()=>{i.removeAttribute('data-u');i.alt='';i.parentNode&&i.parentNode.classList.add('nopv');});}}),{rootMargin:'200px'}):null;
  async function load(reset){
    if(busy)return;busy=true;if(reset){page=1;grid.innerHTML='';items={};}
    msg.textContent='Searching…';more.hidden=true;
    try{
      const d=await call();
      if(d.error==='login_required'){msg.textContent='Log in (it is free) to search and add stock photos.';return;}
      if(d.error==='slow_down'){msg.textContent='Too many searches. Please wait a minute and try again.';return;}
      if(d.error==='not_configured'){msg.textContent=(src==='pexels'?'Pexels':'Pixabay')+' search is not switched on yet. Try the other source, or upload your own photo.';return;}
      if(d.error){msg.textContent='Search is not working right now. Please try again in a moment.';return;}
      if(!d.items.length&&page===1){msg.textContent='No photos found. Try another word.';return;}
      d.items.forEach(it=>{items[it.id]=it;const b=document.createElement('button');b.type='button';b.draggable=true;b.title='Photo by '+it.by+' on '+it.source;b.setAttribute('aria-label','Add photo by '+it.by);
        const i=document.createElement('img');i.dataset.u=it.thumb;i.alt='';b.appendChild(i);if(io)io.observe(i);else relay(it.thumb).then(bl=>{i.src=URL.createObjectURL(bl);}).catch(()=>{});b.onclick=()=>add(it,b);b.ondragstart=ev=>ev.dataTransfer.setData('text/plain','ck:stock:'+it.id);grid.appendChild(b);});
      msg.textContent=(q?'Results for “'+q+'”':'Popular photos')+' from '+(src==='pexels'?'Pexels':'Pixabay');
      more.hidden=d.items.length<24;
    }catch(e){msg.textContent='Could not reach the photo service. Check your internet and try again.';}
    finally{busy=false;}
  }
  async function add(it,btn,pos){
    btn&&btn.classList.add('busy');PW.toast('Adding photo…');
    try{
      const bl=await relay(it.full),im=await createImageBitmap(bl),k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      const data=c.toDataURL('image/jpeg',.9);E.addImage(data,c.width,c.height,false);
      const L=E.getSel();if(L){L.credit=it.by+' / '+it.source;}
    }catch(e){PW.toast('Could not load that photo. Try another one.');}
    finally{btn&&btn.classList.remove('busy');}
  }
  E.stockAdd=id=>items[id]&&add(items[id]);
  $('#phGo').onclick=()=>{q=$('#phQ').value.trim();load(true);};
  $('#phQ').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#phGo').click();}});
  more.onclick=()=>{page++;load(false);};
  document.querySelectorAll('[data-panel=photos] [data-src]').forEach(b=>b.onclick=()=>{src=b.dataset.src;document.querySelectorAll('[data-panel=photos] [data-src]').forEach(x=>x.classList.toggle('on',x===b));q=$('#phQ').value.trim();load(true);});
  /* Hidden until at least one source is switched on (its key is set on the server). Nothing broken is ever shown. */
  const tab=document.querySelector('.ed-tabs [data-tab="photos"]');if(tab)tab.hidden=true;
  /* PW.STOCK_ON (config.js) turns the Photos tab on. Pexels is probed first; Pixabay only if PW.STOCK_PIXABAY is true
     (its previews were not loading). The tab shows only for signed-in members, and only for sources whose key is set. */
  if(!PW.STOCK_ON||!(PW.auth&&PW.auth.current()))return;
  (async()=>{try{const live=[];
    for(const s2 of PW.STOCK_PIXABAY?['pexels','pixabay']:['pexels']){try{const r=await post({q:'',source:s2,page:1});if(!r||!r.ok)continue;const d=await r.json();if(!d.error&&d.items)live.push(s2);}catch(e){}}
    if(!live.length)return;
    src=live[0];document.querySelectorAll('[data-panel=photos] [data-src]').forEach(b=>{b.hidden=live.indexOf(b.dataset.src)<0;b.classList.toggle('on',b.dataset.src===src);});
    if(tab)tab.hidden=false;}catch(e){}})();
  let first=true;document.querySelectorAll('.ed-tabs button').forEach(b=>{if(b.dataset.tab==='photos')b.addEventListener('click',()=>{if(first){first=false;load(true);}});});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
