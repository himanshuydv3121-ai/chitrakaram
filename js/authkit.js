/* Password helpers shared by login, reset and settings: the rule, a show/hide eye and a live strength hint.
   The rule is checked here for a friendly message. The real limit is also set in Supabase (Authentication, Password requirements). */
(function(){
var PW=window.PW=window.PW||{};
var RULES=[
 ['len','At least 15 characters',function(p){return p.length>=15}],
 ['up','One capital letter (A-Z)',function(p){return /[A-Z]/.test(p)}],
 ['num','One number (0-9)',function(p){return /[0-9]/.test(p)}],
 ['us','One underscore ( _ )',function(p){return p.indexOf('_')>-1}],
 ['sl','One forward slash ( / )',function(p){return p.indexOf('/')>-1}]
];
PW.pwRules=function(p){p=String(p||'');return RULES.map(function(r){return{id:r[0],label:r[1],ok:r[2](p)}})};
PW.pwOk=function(p){return PW.pwRules(p).every(function(r){return r.ok})};
PW.pwError='Password needs at least 15 characters, with a capital letter, a number, an underscore ( _ ) and a forward slash ( / ).';
PW.pwStrength=function(p){p=String(p||'');var n=PW.pwRules(p).filter(function(r){return r.ok}).length;
 if(!p)return{n:0,lvl:0,txt:''};
 if(n<5)return{n:n,lvl:1,txt:'Weak'};
 return p.length>=20?{n:n,lvl:3,txt:'Strong'}:{n:n,lvl:2,txt:'Good'};};
var EYE='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 EYEOFF='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.9 10.9 0 0 1 12 19c-7 0-11-7-11-7a19.8 19.8 0 0 1 5.06-5.94M9.9 4.24A10.9 10.9 0 0 1 12 4c7 0 11 7 11 7a19.9 19.9 0 0 1-3.17 4.19M1 1l22 22"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/></svg>';
/* wraps a password input with an eye button. With opts.hint, adds the rule checklist and strength bar under it. Returns {update, setHintVisible} */
PW.pwField=function(input,opts){
 opts=opts||{};if(input._pwf)return input._pwf;
 var wrap=document.createElement('div');wrap.className='pwwrap';input.parentNode.insertBefore(wrap,input);wrap.appendChild(input);
 var b=document.createElement('button');b.type='button';b.className='pweye';b.setAttribute('aria-label','Show password');b.setAttribute('aria-pressed','false');b.innerHTML=EYE;wrap.appendChild(b);
 b.onclick=function(){var show=input.type==='password';input.type=show?'text':'password';b.innerHTML=show?EYEOFF:EYE;b.setAttribute('aria-pressed',show);b.setAttribute('aria-label',show?'Hide password':'Show password');input.focus()};
 var hint=null;
 if(opts.hint){
  hint=document.createElement('div');hint.className='pwhint';hint.setAttribute('aria-live','polite');
  hint.innerHTML='<div class="pwbar"><i></i><i></i><i></i></div><span class="pwtxt"></span><ul>'+RULES.map(function(r){return '<li data-r="'+r[0]+'">'+r[1]+'</li>'}).join('')+'</ul>';
  wrap.parentNode.insertBefore(hint,wrap.nextSibling);
 }
 function update(){if(!hint)return;var p=input.value,s=PW.pwStrength(p);
  PW.pwRules(p).forEach(function(r){var li=hint.querySelector('[data-r="'+r.id+'"]');li.className=r.ok?'ok':''});
  hint.dataset.lvl=s.lvl;hint.querySelector('.pwtxt').textContent=s.txt?('Strength: '+s.txt):''}
 input.addEventListener('input',update);update();
 var api={update:update,show:function(v){if(hint)hint.hidden=!v}};input._pwf=api;return api;
};
})();
