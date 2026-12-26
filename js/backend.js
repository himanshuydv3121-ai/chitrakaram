// Connects Chitrakaram to Supabase when js/config.js has a URL and key. Otherwise the browser-only versions in app.js stay active.
(function(){
const PW=window.PW=window.PW||{},S=PW.SUPABASE||{};
PW.backend={on:false};
if(!S.url||!S.key||!window.supabase)return;
const sb=window.supabase.createClient(S.url,S.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
PW.backend={on:true,client:sb};
const CK='pw_cur';
function origin(){return location.origin+location.pathname.replace(/[^/]*$/,'');}
function cache(u,prof){try{if(!u)localStorage.removeItem(CK);else localStorage.setItem(CK,JSON.stringify({id:u.id,email:u.email,name:(prof&&prof.name)||(u.user_metadata&&u.user_metadata.name)||u.email.split('@')[0],admin:!!(prof&&prof.is_admin)}));}catch(e){}}
async function profile(u){const r=await sb.from('profiles').select('name,is_admin').eq('id',u.id).maybeSingle();return r.data||null;}
function nice(e){const m=(e&&e.message)||'Something went wrong. Please try again.';
  if(/Invalid login/i.test(m))return 'Email or password is incorrect.';
  if(/already registered|already been registered/i.test(m))return 'An account with this email already exists. Log in instead.';
  if(/Password should be|weak password|password.*(characters|requirements)/i.test(m))return (PW.pwError||'Password is too weak.');
  if(/same.*password|different from the old/i.test(m))return 'Choose a password you have not used before.';
  if(/not confirmed/i.test(m))return 'Please confirm your email first. Use Resend confirmation email below.';
  if(/rate limit|too many/i.test(m))return 'Too many attempts. Please wait a minute and try again.';
  if(/fetch|network/i.test(m))return 'Cannot reach the server. Check your internet connection.';
  return m;}

PW.auth={
  current(){try{const v=localStorage.getItem(CK);return v?JSON.parse(v):null;}catch(e){return null;}},
  async signup(name,email,pw){
    email=email.trim().toLowerCase();name=name.trim();
    if(name.length<2)throw new Error('Please enter your name.');
    if(!/^\S+@\S+\.\S+$/.test(email))throw new Error('Enter a valid email address.');
    if(!PW.pwOk(pw))throw new Error(PW.pwError);
    const r=await sb.auth.signUp({email,password:pw,options:{data:{name},emailRedirectTo:origin()+'login.html'}});
    if(r.error)throw new Error(nice(r.error));
    // an email that already has an account comes back with no identities and no error (Supabase hides it on purpose)
    if(r.data.user&&r.data.user.identities&&r.data.user.identities.length===0)throw new Error('An account with this email already exists. Log in instead, or use Forgot password.');
    if(!r.data.session)return{pending:true,email,name};
    cache(r.data.user,{name});return{email,name};
  },
  async resend(email){
    email=String(email||'').trim().toLowerCase();
    if(!/^\S+@\S+\.\S+$/.test(email))throw new Error('Enter your email address first.');
    const r=await sb.auth.resend({type:'signup',email,options:{emailRedirectTo:origin()+'login.html'}});
    if(r.error)throw new Error(nice(r.error));return true;
  },
  /* confirm sign-up with the 6-digit code from the email (same email also has a link) */
  async verifyCode(email,code){
    email=String(email||'').trim().toLowerCase();code=String(code||'').replace(/\s+/g,'');
    if(!/^\S+@\S+\.\S+$/.test(email))throw new Error('Enter your email address first.');
    if(!/^\d{6,10}$/.test(code))throw new Error('Type the code from the email (digits only).');
    const r=await sb.auth.verifyOtp({email,token:code,type:'signup'});
    if(r.error)throw new Error(/expired|invalid/i.test(r.error.message||'')?'That code is wrong or has expired. Press Resend confirmation email to get a new one.':nice(r.error));
    const u=(r.data&&r.data.user)||(r.data&&r.data.session&&r.data.session.user);
    if(u)cache(u,await profile(u));return true;
  },
  async forgot(email){
    email=String(email||'').trim().toLowerCase();
    if(!/^\S+@\S+\.\S+$/.test(email))throw new Error('Enter your email address first.');
    const r=await sb.auth.resetPasswordForEmail(email,{redirectTo:origin()+'reset.html'});
    if(r.error)throw new Error(nice(r.error));return true;
  },
  /* true when this account has an email+password login (Google-only accounts have none yet) */
  async hasPassword(){const r=await sb.auth.getUser();const u=r.data&&r.data.user;
    return !!(u&&(u.identities||[]).some(i=>i.provider==='email'));},
  /* current is needed only if the account already has a password */
  async setPassword(pw,current){
    if(!PW.pwOk(pw))throw new Error(PW.pwError);
    const g=await sb.auth.getUser();const u=g.data&&g.data.user;if(!u)throw new Error('Please log in again.');
    if((u.identities||[]).some(i=>i.provider==='email')){
      if(!current)throw new Error('Enter your current password.');
      const c=await sb.auth.signInWithPassword({email:u.email,password:current});
      if(c.error)throw new Error('Your current password is not correct.');
    }
    const r=await sb.auth.updateUser({password:pw});
    if(r.error)throw new Error(nice(r.error));return true;
  },
  async login(email,pw){
    const r=await sb.auth.signInWithPassword({email:email.trim().toLowerCase(),password:pw});
    if(r.error)throw new Error(nice(r.error));
    const p=await profile(r.data.user);cache(r.data.user,p);return{email:r.data.user.email,name:(p&&p.name)||''};
  },
  async google(next){
    try{sessionStorage.setItem('pw_next',next||'dashboard.html');}catch(e){}
    const r=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname.replace(/[^/]*$/,'')+'login.html',queryParams:{prompt:'select_account'}}});
    if(r.error)throw new Error(nice(r.error));
  },
  // call on the login page after Google sends the person back; resolves true when a session is ready
  async finishOAuth(){
    const r=await sb.auth.getSession();
    if(!r.data||!r.data.session)return false;
    const u=r.data.session.user;cache(u,await profile(u));return true;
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

PW.db={
  async put(o){
    const r=await sb.from('designs').upsert({id:o.id,name:o.name,design:o.design,thumb:o.thumb,updated_at:new Date().toISOString()},{onConflict:'owner,id'});
    if(r.error)throw new Error(nice(r.error));
  },
  async get(id){
    const r=await sb.from('designs').select('id,name,design,thumb,updated_at').eq('id',id).maybeSingle();
    if(r.error||!r.data)return undefined;const u=PW.auth.current();
    return{id:r.data.id,owner:u&&u.email,name:r.data.name,design:r.data.design,thumb:r.data.thumb,updated:Date.parse(r.data.updated_at)};
  },
  async del(id){const r=await sb.from('designs').delete().eq('id',id);if(r.error)throw new Error(nice(r.error));},
  async share(o){
    const r=await sb.from('design_shares').insert({design_id:o.id,name:o.name,design:o.design,thumb:o.thumb}).select('token').single();
    if(r.error)throw new Error(nice(r.error));return r.data.token;
  },
  async getShared(t){
    const r=await sb.rpc('get_shared_design',{t:String(t||'').slice(0,64)});
    if(r.error)throw new Error(nice(r.error));return r.data&&r.data[0]?r.data[0]:null;
  },
  async byOwner(){
    const r=await sb.from('designs').select('id,name,thumb,updated_at').order('updated_at',{ascending:false});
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
