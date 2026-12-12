/* Soft UI sounds for the Difficult Conversations Guide. Click sound on every button or link; flip sound on the hub cards. */
(function(){
var s=document.currentScript,dir=s&&s.src?s.src.slice(0,s.src.lastIndexOf('/')+1):'';
function on(){try{return localStorage.getItem('dcgsound')!=='off'}catch(e){return true}}
function mk(f,v){var a=new Audio(dir+f);a.preload='auto';a.volume=v;return a}
var C=mk('click-mouse.mp3',.55),F=mk('flip-soft.mp3',.7);
function p(a){if(!on())return;try{var b=a.cloneNode();b.volume=a.volume;var r=b.play();if(r&&r.catch)r.catch(function(){})}catch(e){}}
window.dcgSound={click:function(){p(C)},flip:function(){p(F)},isOn:on,set:function(v){try{localStorage.setItem('dcgsound',v?'on':'off')}catch(e){}}};
if(!s||s.getAttribute('data-auto')!=='0'){
document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;if(t.closest('[data-nosound]'))return;if(t.closest('button,a[href],[role="button"],[role="tab"],[role="radio"],[role="option"],label,summary,input,select,[tabindex="0"]'))p(C)},true);
}
})();
