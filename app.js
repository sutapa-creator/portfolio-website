(function(){
var S=window.SITE,SPA=S.mode==='spa',PAGES=S.pages,CUR=S.page;
function $(id){return document.getElementById(id);}
function slugOf(p){return p.slug;}
function fileOf(slug){return slug==='home'?'index.html':slug+'.html';}
function pageMeta(slug){return PAGES.filter(function(p){return p.slug===slug;})[0];}

/* ---------- motion: pause control, rotating word ---------- */
var rotTimer=null;
function setMotion(off){
  document.documentElement.setAttribute('data-motion',off?'off':'on');
  var pb=$('pause');if(pb){pb.setAttribute('aria-pressed',off?'true':'false');pb.textContent=off?'Play motion':'Pause motion';}
  try{sessionStorage.setItem('motionOff',off?'1':'0');}catch(e){}
  if(off)stopRot();else maybeStartRot();
  kick();
}
var rot=$('rot'),rotw=$('rotw');
var words=["teaches","guides","inspires","coaches","empowers","remains"],wi=0;
function fit(){
  if(!rot||!rotw)return;
  var m=rotw.cloneNode(true);m.removeAttribute('id');m.className='g';m.style.cssText='position:absolute;visibility:hidden;left:-9999px';
  rot.appendChild(m);var w=0;
  words.forEach(function(t){m.textContent=t;w=Math.max(w,m.getBoundingClientRect().width);});
  rot.removeChild(m);
  var cm=rot.querySelector('.cm');
  rot.style.width=Math.ceil(w+(cm?cm.getBoundingClientRect().width:0)+2)+'px';
}
function nextWord(){
  rotw.className='g out';
  setTimeout(function(){wi=(wi+1)%words.length;rotw.textContent=words[wi];rotw.className='g in';},350);
}
function motionOff(){return document.documentElement.getAttribute('data-motion')==='off';}
function maybeStartRot(){
  if(!rot||rotTimer||motionOff())return;
  if(SPA&&CUR!=='home')return;
  rotTimer=setInterval(nextWord,2600);
}
function stopRot(){clearInterval(rotTimer);rotTimer=null;}
if(rot){
  if(document.fonts&&document.fonts.ready){document.fonts.ready.then(fit);}else{fit();}
  window.addEventListener('resize',fit);
}
var pb=$('pause');
if(pb){pb.addEventListener('click',function(){setMotion(!motionOff());});}
try{if(sessionStorage.getItem('motionOff')==='1'){document.documentElement.setAttribute('data-motion','off');if(pb){pb.setAttribute('aria-pressed','true');pb.textContent='Play motion';}}}catch(e){}
maybeStartRot();

/* ---------- marquee: eased start and stop, never jumps back ---------- */
var track=$('track'),mHalf=0,mX=0,mV=0,mLast=0,mRaf=null;
function mMeasure(){if(!track)return;var r=mHalf?mX/mHalf:0;mHalf=track.scrollWidth/2;mX=r*mHalf;}
function mFrame(t){
  var dt=Math.min(.05,Math.max(0,(t-mLast)/1000));mLast=t;
  var target=motionOff()?0:mHalf/38;
  mV+=(target-mV)*(1-Math.exp(-dt/.5));
  if(mHalf>0){mX=(mX+mV*dt)%mHalf;track.style.transform='translate3d('+(-mX).toFixed(2)+'px,0,0)';}
  if(motionOff()&&mV<.4){mV=0;mRaf=null;return;}
  mRaf=requestAnimationFrame(mFrame);
}
function kick(){if(!track||mRaf)return;mMeasure();mLast=performance.now();mRaf=requestAnimationFrame(mFrame);}
if(track){
  mMeasure();
  if(document.fonts&&document.fonts.ready){document.fonts.ready.then(mMeasure);}
  window.addEventListener('resize',mMeasure);
  if(!motionOff())kick();
}

/* ---------- formats tabs ---------- */
var fcards=$('fcards');
var fNarrow=window.matchMedia('(max-width:900px)');
function fPlace(p,b){if(fNarrow.matches){b.after(p);}else{fcards.after(p);}}
function fClose(p){
  p.classList.remove('open');
  var b=document.getElementById('tab-'+p.dataset.k);if(b)b.setAttribute('aria-expanded','false');
  setTimeout(function(){if(!p.classList.contains('open'))p.hidden=true;},300);
}
function fOpen(k){
  document.querySelectorAll('.detail').forEach(function(d){if(d.dataset.k!==k&&!d.hidden)fClose(d);});
  var p=document.getElementById('detail-'+k),b=document.getElementById('tab-'+k);if(!p||!b)return;
  fPlace(p,b);p.hidden=false;void p.offsetWidth;p.classList.add('open');b.setAttribute('aria-expanded','true');
  setTimeout(function(){p.scrollIntoView({behavior:'smooth',block:'nearest'});},60);
}
function showFormat(k){fOpen(k);}
if(fcards){
  fcards.querySelectorAll('.fcard').forEach(function(b){
    b.addEventListener('click',function(){
      var p=document.getElementById('detail-'+b.dataset.k);
      if(p&&p.classList.contains('open'))fClose(p);else fOpen(b.dataset.k);
    });
  });
  fNarrow.addEventListener&&fNarrow.addEventListener('change',function(){
    var p=document.querySelector('.detail.open');if(p)fPlace(p,document.getElementById('tab-'+p.dataset.k));
  });
}

/* ---------- contact form (Web3Forms) ---------- */
var form=$('cform');
if(form){
  var st=$('fstatus'),btn=$('fsend');
  var say=function(t,s){st.hidden=false;st.setAttribute('data-s',s);st.textContent=t;};
  var bad=function(id,eid,msg){var el=$(id);el.setAttribute('aria-invalid','true');$(eid).textContent=msg;return el;};
  var clear=function(){form.querySelectorAll('[aria-invalid]').forEach(function(e){e.removeAttribute('aria-invalid');});form.querySelectorAll('.err').forEach(function(e){e.textContent='';});};
  form.addEventListener('submit',function(e){
    e.preventDefault();clear();st.hidden=true;
    var first=null,x,n=form.name.value.trim(),m=form.email.value.trim(),g=form.message.value.trim();
    if(!n){x=bad('f-name','e-name','Please enter your name.');first=first||x;}
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)){x=bad('f-email','e-email','Please enter a valid email address.');first=first||x;}
    if(!g){x=bad('f-msg','e-msg','Please write a short message.');first=first||x;}
    if(first){first.focus();return;}
    var key=$('akey').value;
    if(!key||key.indexOf('YOUR_')===0){say('This form is not connected yet. Please message me on LinkedIn instead.','bad');return;}
    btn.disabled=true;btn.textContent='Sending...';
    var data={};new FormData(form).forEach(function(v,k){data[k]=v;});
    fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)})
    .then(function(r){return r.json();})
    .then(function(j){if(j.success){say('Thank you. Your message is on its way and I will reply soon.','ok');form.reset();}else{throw new Error(j.message);}})
    .catch(function(){say('Sorry, the message could not be sent from here. Please message me on LinkedIn instead.','bad');})
    .then(function(){btn.disabled=false;btn.textContent='Send message';});
  });
}
/* ---------- menu drawer (opens from the right) ---------- */
var mbtn=$('mbtn'),drawer=$('drawer'),back=$('backdrop'),dclose=$('dclose');
function openMenu(){closeSearch();drawer.classList.add('open');back.classList.add('show');mbtn.setAttribute('aria-expanded','true');mbtn.setAttribute('aria-label','Close menu');drawer.setAttribute('aria-hidden','false');document.body.classList.add('lock');setTimeout(function(){dclose.focus();},60);}
function closeMenu(ret){drawer.classList.remove('open');back.classList.remove('show');mbtn.setAttribute('aria-expanded','false');mbtn.setAttribute('aria-label','Open menu');drawer.setAttribute('aria-hidden','true');document.body.classList.remove('lock');if(ret)mbtn.focus();}
mbtn.addEventListener('click',function(){drawer.classList.contains('open')?closeMenu(true):openMenu();});
dclose.addEventListener('click',function(){closeMenu(true);});
back.addEventListener('click',function(){closeMenu(true);});
$('dlinks').addEventListener('click',function(e){if(e.target.closest('a'))closeMenu(false);});
drawer.addEventListener('keydown',function(e){
  if(e.key==='Escape'){closeMenu(true);return;}
  if(e.key==='Tab'){var f=drawer.querySelectorAll('button,a');var a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}
});
matchMedia('(min-width:1101px)').addEventListener('change',function(m){if(m.matches)closeMenu(false);});

/* ---------- search across every page ---------- */
var sbtn=$('sbtn'),sp=$('spanel'),si=$('sinput'),sres=$('sres'),slive=$('slive');
var BLOCKS='h1,h2,h3,p,li,.step,.fact,.fl,.tags';
function collect(root){
  var out=[];
  root.querySelectorAll(BLOCKS).forEach(function(el){
    if(el.closest('[aria-hidden="true"]')||el.closest('.stage')||el.closest('.band')||el.closest('nav')||el.closest('footer'))return;
    var t=el.textContent.replace(/\s+/g,' ').trim();
    out.push({el:el,t:t});
  });
  return out;
}
function pageRoot(slug){return SPA?document.querySelector('.page[data-page="'+slug+'"]'):document.querySelector('main');}
var INDEX=null,loading=false;
function buildIndex(cb){
  if(INDEX){cb();return;}
  if(loading)return;loading=true;INDEX=[];
  function add(slug,root){collect(root).forEach(function(b,i){if(b.t.length>=3)INDEX.push({t:b.t,slug:slug,idx:i,type:/^H/.test(b.el.tagName)?1:0});});}
  if(SPA){PAGES.forEach(function(p){add(p.slug,pageRoot(p.slug));});loading=false;cb();return;}
  add(CUR,document.querySelector('main'));
  var todo=PAGES.filter(function(p){return p.slug!==CUR;}),left=todo.length;
  if(!left){loading=false;cb();return;}
  todo.forEach(function(p){
    fetch(fileOf(p.slug)).then(function(r){return r.text();}).then(function(h){
      var d=new DOMParser().parseFromString(h,'text/html');add(p.slug,d.querySelector('main'));
    }).catch(function(){}).then(function(){if(--left===0){loading=false;cb();}});
  });
}
function esc(s){return s.replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function snippet(t,terms){
  var low=t.toLowerCase(),p=low.indexOf(terms[0]);if(p<0)p=0;
  var a=Math.max(0,p-40),b=Math.min(t.length,p+110);
  var s=esc((a>0?'...':'')+t.slice(a,b)+(b<t.length?'...':''));
  terms.forEach(function(w){if(!w)return;s=s.replace(new RegExp('('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>');});
  return s;
}
var cur=[],sel=-1;
function runSearch(){
  var q=si.value.trim().toLowerCase();sel=-1;
  if(q.length<2){sres.innerHTML='';cur=[];si.setAttribute('aria-expanded','false');slive.textContent='';return;}
  if(!INDEX||loading){sres.innerHTML='<li class="snone" role="presentation">Searching...</li>';buildIndex(runSearch);return;}
  var terms=q.split(/\s+/);
  var hits=INDEX.filter(function(r){var l=r.t.toLowerCase();return terms.every(function(w){return l.indexOf(w)>-1;});});
  hits.sort(function(a,b){return (b.type-a.type)||(a.t.length-b.t.length);});
  cur=hits.slice(0,8);
  if(!cur.length){sres.innerHTML='<li class="snone" role="presentation">No results for "'+esc(si.value.trim())+'". Try a tool, a framework or a service.</li>';slive.textContent='No results';si.setAttribute('aria-expanded','false');return;}
  sres.innerHTML=cur.map(function(r,i){var m=pageMeta(r.slug);return '<li role="presentation"><button type="button" role="option" id="sr'+i+'" data-i="'+i+'" aria-selected="false"><small>'+(m?m.label:'')+'</small><span>'+snippet(r.t,terms)+'</span></button></li>';}).join('');
  si.setAttribute('aria-expanded','true');slive.textContent=cur.length+' results';
}
function applyHit(slug,idx){
  var root=pageRoot(slug);if(!root)return;
  var b=collect(root)[idx];if(!b)return;
  var el=b.el,panel=el.closest('.detail');
  if(panel&&panel.hidden)showFormat(panel.dataset.k);
  el.scrollIntoView({behavior:'smooth',block:'center'});
  el.classList.remove('hit');void el.offsetWidth;el.classList.add('hit');
  setTimeout(function(){el.classList.remove('hit');},2600);
}
function pick(i){
  var r=cur[i];if(!r)return;closeSearch();
  if(r.slug===CUR){applyHit(r.slug,r.idx);return;}
  if(SPA){pendingHit={slug:r.slug,idx:r.idx};location.hash='#'+r.slug;}
  else{location.href=fileOf(r.slug)+'?hit='+r.idx;}
}
function placeSearch(){
  var h=sp.parentElement.getBoundingClientRect(),b=sbtn.getBoundingClientRect(),w=Math.min(420,window.innerWidth-16);
  sp.style.width=w+'px';
  var right=h.right-b.right;right=Math.max(8,Math.min(right,h.width-w-8));
  sp.style.right=right+'px';sp.style.top=(b.bottom-h.top+8)+'px';
}
function openSearch(){closeMenu(false);placeSearch();sp.classList.add('show');sbtn.setAttribute('aria-expanded','true');setTimeout(function(){si.focus();},30);buildIndex(function(){});}
function closeSearch(){sp.classList.remove('show');sbtn.setAttribute('aria-expanded','false');si.value='';sres.innerHTML='';cur=[];}
sbtn.addEventListener('click',function(e){e.stopPropagation();sp.classList.contains('show')?(closeSearch(),sbtn.focus()):openSearch();});
window.addEventListener('resize',function(){if(sp.classList.contains('show'))placeSearch();});
document.addEventListener('click',function(e){if(sp.classList.contains('show')&&!sp.contains(e.target))closeSearch();});
si.addEventListener('input',runSearch);
si.addEventListener('keydown',function(e){
  var bs=sres.querySelectorAll('button');
  if(e.key==='Escape'){closeSearch();sbtn.focus();}
  else if(e.key==='ArrowDown'&&bs.length){e.preventDefault();sel=(sel+1)%bs.length;}
  else if(e.key==='ArrowUp'&&bs.length){e.preventDefault();sel=(sel-1+bs.length)%bs.length;}
  else if(e.key==='Enter'){e.preventDefault();pick(sel>=0?sel:0);return;}
  else return;
  bs.forEach(function(b,i){b.setAttribute('aria-selected',i===sel?'true':'false');});
  if(sel>=0){si.setAttribute('aria-activedescendant','sr'+sel);bs[sel].scrollIntoView({block:'nearest'});}
});
sres.addEventListener('click',function(e){var b=e.target.closest('button');if(b)pick(+b.dataset.i);});
document.addEventListener('keydown',function(e){
  if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();openSearch();}
});

/* ---------- page-by-page preview (single file) ---------- */
var pendingHit=null;
if(SPA){
  var main=$('main');
  var show=function(slug){
    CUR=slug;
    document.querySelectorAll('.page').forEach(function(p){p.hidden=p.dataset.page!==slug;});
    document.querySelectorAll('.links a,#dlinks a').forEach(function(a){var on=a.dataset.slug===slug;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    var m=pageMeta(slug);if(m)document.title=m.title;
    closeMenu(false);closeSearch();
    window.scrollTo({top:0,behavior:'instant'});
    if(slug==='home')maybeStartRot();else stopRot();
    if(slug==='home')fit();
  };
  var route=function(){
    var h=location.hash.replace('#','')||'home';
    if(!pageMeta(h))return;
    show(h);
    if(pendingHit){var ph=pendingHit;pendingHit=null;setTimeout(function(){applyHit(ph.slug,ph.idx);},120);}
    else if(main){main.focus({preventScroll:true});}
  };
  window.addEventListener('hashchange',route);
  var skip=document.querySelector('.skip');
  if(skip)skip.addEventListener('click',function(e){e.preventDefault();main.focus();main.scrollIntoView();});
  route();
}else{
  var m=location.search.match(/[?&]hit=(\d+)/);
  if(m)setTimeout(function(){applyHit(CUR,+m[1]);},350);
}

/* ---------- services: equal-size boxes, aligned dividers ---------- */
(function(){
  var g=document.querySelector('.sgrid');if(!g)return;
  function eq(){
    ['--svc-h3','--svc-p','--svc-aud'].forEach(function(v){g.style.removeProperty(v);});
    var cards=g.querySelectorAll('.svc:not(.feat)'),a=0,b=0,d=0;
    cards.forEach(function(el){
      var h=el.querySelector('h3'),p=el.querySelector(':scope>p'),u=el.querySelector('.aud');
      if(h)a=Math.max(a,h.getBoundingClientRect().height);
      if(p)b=Math.max(b,p.getBoundingClientRect().height);
      if(u)d=Math.max(d,u.getBoundingClientRect().height);
    });
    g.style.setProperty('--svc-h3',Math.ceil(a)+'px');g.style.setProperty('--svc-p',Math.ceil(b)+'px');g.style.setProperty('--svc-aud',Math.ceil(d)+'px');
  }
  var t;function later(){clearTimeout(t);t=setTimeout(eq,80);}
  eq();window.addEventListener('resize',later);window.addEventListener('load',eq);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(eq);
})();

/* ---------- theme ---------- */
$('theme').addEventListener('click',function(){
  var r=document.documentElement,dark=r.getAttribute('data-theme')==='dark';
  r.setAttribute('data-theme',dark?'light':'dark');
});
})();
