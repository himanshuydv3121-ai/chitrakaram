// Connects Chitrakaram to Supabase when js/config.js has a URL and key. Otherwise the browser-only versions in app.js stay active.
(function(){
const PW=window.PW=window.PW||{},S=PW.SUPABASE||{};
PW.backend={on:false};
if(!S.url||!S.key||!window.supabase)return;
const sb=window.supabase.createClient(S.url,S.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
PW.backend={on:true,client:sb};
const CK='pw_cur';
function cache(u,prof){try{if(!u)localStorage.removeItem(CK);else localStorage.setItem(CK,JSON.stringify({id:u.id,email:u.email,name:(prof&&prof.name)||(u.user_metadata&&u.user_metadata.name)||u.email.split('@')[0],admin:!!(prof&&prof.is_admin)}));}catch(e){}}
async function profile(u){const r=await sb.from('profiles').select('name,is_admin').eq('id',u.id).maybeSingle();return r.data||null;}
function nice(e){const m=(e&&e.message)||'Something went wrong. Please try again.';
  if(/Invalid login/i.test(m))return 'Email or password is incorrect.';
  if(/already registered|already been registered/i.test(m))return 'An account with this email already exists. Log in instead.';
  if(/Password should be/i.test(m))return 'Password must be at least 6 characters.';
  if(/Too many messages|limit reached|Share storage limit|Storage limit/i.test(m))return m;
  if(/rate limit|too many/i.test(m))return 'Too many attempts. Please wait a minute and try again.';
  if(/fetch|network/i.test(m))return 'Cannot reach the server. Check your internet connection.';
  return m;}

PW.auth={
  current(){try{const v=localStorage.getItem(CK);return v?JSON.parse(v):null;}catch(e){return null;}},
  async signup(name,email,pw){
    email=email.trim().toLowerCase();name=name.trim();
    if(name.length<2)throw new Error('Please enter your name.');
    if(name.length>80)throw new Error('Please use a name of 80 characters or fewer.');
    if(!/^\S+@\S+\.\S+$/.test(email))throw new Error('Enter a valid email address.');
    if(pw.length<6)throw new Error('Password must be at least 6 characters.');
    const r=await sb.auth.signUp({email,password:pw,options:{data:{name},emailRedirectTo:location.origin+location.pathname.replace(/[^/]*$/,'')+'login.html'}});
    if(r.error)throw new Error(nice(r.error));
    if(!r.data.session)throw new Error('Account created. Check your email and click the confirmation link, then log in.');
    cache(r.data.user,{name});return{email,name};
  },
  async login(email,pw){
    const r=await sb.auth.signInWithPassword({email:email.trim().toLowerCase(),password:pw});
    if(r.error)throw new Error(nice(r.error));
    const p=await profile(r.data.user);cache(r.data.user,p);return{email:r.data.user.email,name:(p&&p.name)||''};
  },
  async logout(){try{await sb.auth.signOut();}catch(e){}cache(null);}
};
// keep the cached session fresh (token refresh, sign-out in another tab)
sb.auth.onAuthStateChange(async(ev,session)=>{
  if(!session||ev==='SIGNED_OUT'){if(PW.auth.current())cache(null);return;}
  if(!PW.auth.current()||PW.auth.current().id!==session.user.id){const p=await profile(session.user);cache(session.user,p);}
});
// original logout link is synchronous; make it wait for the real sign-out
PW.auth.logoutThen=async cb=>{await PW.auth.logout();cb();};

// Every design call is limited to the signed-in member's own rows. Row-level security already blocks other
// people's data; the explicit owner filter matters for the owner/admin account, which may read all rows.
async function uid(){
  const u=PW.auth.current();if(u&&u.id)return u.id;
  try{const r=await sb.auth.getUser();return r.data&&r.data.user?r.data.user.id:null;}catch(e){return null;}
}
const shareUrl=t=>location.origin+location.pathname.replace(/[^/]*$/,'')+'share.html?s='+t;
PW.db={
  async put(o){
    const r=await sb.from('designs').upsert({id:o.id,name:o.name,design:o.design,thumb:o.thumb,updated_at:new Date().toISOString()},{onConflict:'owner,id'});
    if(r.error)throw new Error(nice(r.error));
  },
  async get(id){
    const me=await uid();if(!me)return undefined;
    const r=await sb.from('designs').select('id,name,design,thumb,updated_at').eq('owner',me).eq('id',id).maybeSingle();
    if(r.error||!r.data)return undefined;const u=PW.auth.current();
    return{id:r.data.id,owner:u&&u.email,name:r.data.name,design:r.data.design,thumb:r.data.thumb,updated:Date.parse(r.data.updated_at)};
  },
  async del(id){
    const me=await uid();if(!me)throw new Error('Please log in again.');
    const r=await sb.from('designs').delete().eq('owner',me).eq('id',id);if(r.error)throw new Error(nice(r.error));
    // the database also removes this design's share links; this keeps older rows tidy too
    await sb.from('design_shares').delete().eq('owner',me).eq('design_id',id);
  },
  async share(o){
    const r=await sb.from('design_shares').insert({design_id:o.id,name:o.name,design:o.design,thumb:o.thumb}).select('token').single();
    if(r.error)throw new Error(nice(r.error));return r.data.token;
  },
  async getShared(t){
    const r=await sb.rpc('get_shared_design',{t:String(t||'').slice(0,64)});
    if(r.error)throw new Error(nice(r.error));return r.data&&r.data[0]?r.data[0]:null;
  },
  async listShares(){
    const me=await uid();if(!me)return[];
    const r=await sb.from('design_shares').select('token,design_id,name,thumb,created_at').eq('owner',me).order('created_at',{ascending:false});
    if(r.error)throw new Error(nice(r.error));
    return r.data.map(x=>({token:x.token,designId:x.design_id,name:x.name,thumb:x.thumb,created:Date.parse(x.created_at),url:shareUrl(x.token)}));
  },
  async revokeShare(token){
    const me=await uid();if(!me)throw new Error('Please log in again.');
    const r=await sb.from('design_shares').delete().eq('owner',me).eq('token',token);if(r.error)throw new Error(nice(r.error));
  },
  async byOwner(){
    const me=await uid();if(!me)return[];
    const r=await sb.from('designs').select('id,name,thumb,updated_at').eq('owner',me).order('updated_at',{ascending:false});
    if(r.error)throw new Error(nice(r.error));const u=PW.auth.current();
    return r.data.map(x=>({id:x.id,owner:u&&u.email,name:x.name,thumb:x.thumb,updated:Date.parse(x.updated_at)}));
  }
};

PW.backend.sendMessage=async function(d){
  const u=PW.auth.current();
  const r=await sb.from('messages').insert({name:d.name,email:d.email,topic:d.topic,message:d.message,rating:d.rating,user_id:u?u.id:null});
  if(r.error)throw new Error(nice(r.error));
};
})();
