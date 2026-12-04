/* ASYT full-screen scroll camera — reversible, no scroll hijacking. */
(function(){
  'use strict';
  function init(){
    var tour=document.querySelector('.az-tour');
    if(!tour)return;
    var media=window.matchMedia('(prefers-reduced-motion: reduce)');
    var track=tour.querySelector('.az-track'),sticky=tour.querySelector('.az-sticky'),win=tour.querySelector('.az-window'),viewport=tour.querySelector('.az-viewport'),image=tour.querySelector('.az-screenshot'),header=document.querySelector('.site-header');
    var steps=Array.from(tour.querySelectorAll('.az-step')),meters=Array.from(tour.querySelectorAll('.az-meter span'));
    if(!track||!sticky||!win||!viewport||!image||steps.length!==6)return;
    var shots=[[1,.5,.5],[1.82,.88,.12],[2.25,.25,.08],[2.35,.12,.33],[2.05,.60,.56],[1.85,.60,.48]];
    var scheduled=false,last=-1,enabled=false,headerHeight=-1;
    function clamp(v){return Math.max(0,Math.min(1,v));}
    function mix(a,b,t){return a+(b-a)*t;}
    function setStep(n){if(n===last)return;last=n;win.dataset.step=String(n);steps.forEach(function(el,i){el.classList.toggle('is-current',i===n);});meters.forEach(function(el,i){el.classList.toggle('is-current',i===n);});}
    function syncHeader(){var h=header?Math.ceil(header.getBoundingClientRect().height):0;if(h!==headerHeight){headerHeight=h;tour.style.setProperty('--az-header',h+'px');}}
    function position(size,view,focus){return size<=view?(view-size)/2:Math.min(0,Math.max(view-size,view*.5-focus*size));}
    function update(){
      scheduled=false;if(!enabled)return;
      syncHeader();
      var r=track.getBoundingClientRect(),span=track.offsetHeight-sticky.offsetHeight;
      var p=span>0?clamp((headerHeight-r.top)/span):0;
      var q=clamp((p-.045)/.91)*(shots.length-1),i=Math.min(shots.length-2,Math.floor(q)),f=q-i;
      var t=clamp((f-.16)/.68);t=t*t*(3-2*t);
      var a=shots[i],b=shots[i+1],s=mix(a[0],b[0],t),x=mix(a[1],b[1],t),y=mix(a[2],b[2],t);
      var vw=viewport.clientWidth,vh=viewport.clientHeight;
      if(vw&&vh){
        var aspect=(image.naturalWidth&&image.naturalHeight)?image.naturalWidth/image.naturalHeight:1000/540;
        var bw=Math.min(vw,vh*aspect),bh=bw/aspect;
        if(vw<760)s=1+(s-1)*1.55;
        image.style.setProperty('--az-w',bw.toFixed(2)+'px');image.style.setProperty('--az-h',bh.toFixed(2)+'px');
        image.style.setProperty('--az-scale',s.toFixed(4));
        image.style.setProperty('--az-x',position(bw*s,vw,x).toFixed(2)+'px');image.style.setProperty('--az-y',position(bh*s,vh,y).toFixed(2)+'px');
      }
      setStep(Math.min(5,Math.round(q)));
    }
    function request(){if(!scheduled){scheduled=true;requestAnimationFrame(update);}}
    function configure(){
      enabled=!media.matches && window.innerHeight>=450 && CSS.supports('position','sticky') && CSS.supports('overflow','clip');
      tour.classList.toggle('az-motion',enabled);
      if(!enabled){setStep(0);['--az-scale','--az-x','--az-y','--az-w','--az-h'].forEach(function(k){image.style.removeProperty(k);});}
      else {syncHeader();request();}
    }
    window.addEventListener('scroll',request,{passive:true});window.addEventListener('resize',configure,{passive:true});image.addEventListener('load',request);
    if(header&&typeof ResizeObserver==='function'){new ResizeObserver(request).observe(header);}
    if(media.addEventListener)media.addEventListener('change',configure);else if(media.addListener)media.addListener(configure);
    configure();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();