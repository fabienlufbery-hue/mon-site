/* Scroll-driven, reversible camera. No scroll interception and no external dependency. */
(function(){
  'use strict';
  function init(){
    var tour=document.querySelector('.az-tour');
    if(!tour)return;
    var media=window.matchMedia('(prefers-reduced-motion: reduce)');
    var track=tour.querySelector('.az-track'), sticky=tour.querySelector('.az-sticky'), win=tour.querySelector('.az-window'), image=tour.querySelector('.az-screenshot');
    var steps=Array.from(tour.querySelectorAll('.az-step')), meters=Array.from(tour.querySelectorAll('.az-meter span'));
    if(!track||!sticky||!win||!image||steps.length!==6)return;
    var shots=[[1,.5,.5],[1.68,.88,.12],[1.95,.25,.08],[1.88,.12,.33],[1.65,.60,.56],[1.38,.60,.48]];
    var scheduled=false,last=-1,enabled=false;
    function clamp(v){return Math.max(0,Math.min(1,v));}
    function mix(a,b,t){return a+(b-a)*t;}
    function setStep(n){if(n===last)return;last=n;win.dataset.step=String(n);steps.forEach(function(el,i){el.classList.toggle('is-current',i===n);});meters.forEach(function(el,i){el.classList.toggle('is-current',i===n);});}
    function update(){
      scheduled=false;if(!enabled)return;
      var r=track.getBoundingClientRect(), top=parseFloat(getComputedStyle(sticky).top)||0, span=track.offsetHeight-sticky.offsetHeight;
      var p=span>0?clamp((top-r.top)/span):0;
      var q=p*(shots.length-1), i=Math.min(shots.length-2,Math.floor(q)), f=q-i;
      var t=clamp((f-.18)/.58);t=t*t*(3-2*t);
      var a=shots[i],b=shots[i+1],s=mix(a[0],b[0],t), x=mix(a[1],b[1],t),y=mix(a[2],b[2],t);
      image.style.setProperty('--az-scale',s.toFixed(4));
      image.style.setProperty('--az-x',(Math.min(0,Math.max(1-s,.5-x*s))*100).toFixed(3)+'%');
      image.style.setProperty('--az-y',(Math.min(0,Math.max(1-s,.5-y*s))*100).toFixed(3)+'%');
      setStep(Math.min(5,Math.round(q)));
    }
    function request(){if(!scheduled){scheduled=true;requestAnimationFrame(update);}}
    function configure(){
      enabled=!media.matches && window.innerHeight>=550 && CSS.supports('position','sticky') && CSS.supports('overflow','clip');
      tour.classList.toggle('az-motion',enabled);
      if(!enabled){setStep(0);image.style.removeProperty('--az-scale');image.style.removeProperty('--az-x');image.style.removeProperty('--az-y');}
      else request();
    }
    window.addEventListener('scroll',request,{passive:true});
    window.addEventListener('resize',configure,{passive:true});
    if(media.addEventListener)media.addEventListener('change',configure);else if(media.addListener)media.addListener(configure);
    configure();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();