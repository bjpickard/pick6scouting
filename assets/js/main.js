(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

// mobile menu + tools dropdown
var mb=$('.menu-btn'),nav=$('#site-nav');
if(mb){mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)});}
var tools=$('.tools'),tb=$('.tools-btn');
if(tb){tb.addEventListener('click',function(e){e.stopPropagation();var o=tools.classList.toggle('open');tb.setAttribute('aria-expanded',o)});
document.addEventListener('click',function(e){if(!tools.contains(e.target)){tools.classList.remove('open');tb.setAttribute('aria-expanded','false')}});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){tools.classList.remove('open');tb.setAttribute('aria-expanded','false')}});}
$$('#site-nav a[href^="/#"]').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');mb&&mb.setAttribute('aria-expanded','false')})});

// hero carousel
var hero=$('[data-carousel]');
if(hero){
  var slides=$$('[data-slide]',hero),dots=$$('.dots button',hero),i=0,timer=null,paused=reduce;
  var show=function(n){i=(n+slides.length)%slides.length;slides.forEach(function(s,k){s.classList.toggle('on',k===i)});dots.forEach(function(d,k){d.classList.toggle('on',k===i);d.setAttribute('aria-selected',k===i)})};
  var stop=function(){clearInterval(timer);timer=null};
  var start=function(){stop();if(!paused)timer=setInterval(function(){show(i+1)},7000)};
  $('.next',hero).addEventListener('click',function(){show(i+1);start()});
  $('.prev',hero).addEventListener('click',function(){show(i-1);start()});
  dots.forEach(function(d,k){d.addEventListener('click',function(){show(k);start()})});
  var pb=$('.pause',hero);
  if(paused)pb.innerHTML='&#9654;';
  pb.addEventListener('click',function(){paused=!paused;pb.innerHTML=paused?'&#9654;':'&#10074;&#10074;';pb.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow');start()});
  hero.addEventListener('mouseenter',stop);hero.addEventListener('mouseleave',start);hero.addEventListener('focusin',stop);hero.addEventListener('focusout',start);
  var x0=null;hero.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
  hero.addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50){show(i+(d<0?1:-1));start()}x0=null});
  start();
}

// notebook filter
var cards=$('#cards');
if(cards&&$('#q')){
  var items=$$('.card',cards),cat='all',q=$('#q'),cnt=$('#count'),emp=$('#empty'),chips=$$('.chip-btn');
  var apply=function(){var t=q.value.trim().toLowerCase(),n=0;items.forEach(function(c){var ok=(cat==='all'||c.dataset.cat===cat)&&(!t||c.dataset.text.indexOf(t)>-1);c.hidden=!ok;c.style.display=ok?'':'none';if(ok)n++});cnt.textContent=n+(n===1?' post':' posts');emp.hidden=n>0};
  var setCat=function(c){cat=c;chips.forEach(function(b){b.classList.toggle('on',b.dataset.cat===c)});apply()};
  chips.forEach(function(b){b.addEventListener('click',function(){setCat(b.dataset.cat);history.replaceState(null,'',b.dataset.cat==='all'?location.pathname:'#'+b.dataset.cat)})});
  q.addEventListener('input',apply);
  var h=location.hash.slice(1);if(h&&chips.some(function(b){return b.dataset.cat===h}))setCat(h);
}

// reading progress
var bar=$('.progress i');
if(bar&&document.body.classList.contains('is-post')){
  var upd=function(){var d=document.documentElement,max=d.scrollHeight-d.clientHeight;bar.style.width=(max>0?Math.min(100,d.scrollTop/max*100):0)+'%'};
  addEventListener('scroll',upd,{passive:true});upd();
}

// gallery: album tabs, show-all, lightbox
$$('.album-tabs button').forEach(function(t){t.addEventListener('click',function(){
  $$('.album-tabs button').forEach(function(x){x.classList.toggle('on',x===t);x.setAttribute('aria-selected',x===t)});
  $$('.album').forEach(function(al){al.hidden=al.id!=='album-'+t.dataset.album});
})});
$$('.show-all').forEach(function(b){b.addEventListener('click',function(){var al=b.closest('.album');var o=al.classList.toggle('open');b.setAttribute('aria-expanded',o);b.textContent=o?'Show fewer photos':'Show all '+al.querySelectorAll('.gallery li').length+' photos'})});
if($('.gallery button')){
  var lb=document.createElement('div');lb.className='lightbox';lb.hidden=true;lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Photo viewer');
  lb.innerHTML='<button class="lb-btn lb-close" aria-label="Close">&#10005;</button><button class="lb-btn lb-prev" aria-label="Previous photo">&#8592;</button><img alt=""><p></p><p class="count"></p><button class="lb-btn lb-next" aria-label="Next photo">&#8594;</button>';
  document.body.appendChild(lb);
  var im=$('img',lb),ps=$$('p',lb),cur=0,opener=null,gb=[];
  var go=function(n){cur=(n+gb.length)%gb.length;var b=gb[cur];im.src=b.dataset.full;im.alt=b.dataset.cap;ps[0].textContent=b.dataset.cap;ps[1].textContent=(cur+1)+' / '+gb.length};
  var open=function(list,n){gb=list;opener=document.activeElement;go(n);lb.hidden=false;document.body.style.overflow='hidden';$('.lb-close',lb).focus()};
  var close=function(){lb.hidden=true;document.body.style.overflow='';opener&&opener.focus()};
  $$('.album').forEach(function(al){var list=$$('.gallery button',al);list.forEach(function(b,k){b.addEventListener('click',function(){open(list,k)})})});
  $('.lb-close',lb).addEventListener('click',close);$('.lb-prev',lb).addEventListener('click',function(){go(cur-1)});$('.lb-next',lb).addEventListener('click',function(){go(cur+1)});
  lb.addEventListener('click',function(e){if(e.target===lb)close()});
  document.addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')go(cur-1);if(e.key==='ArrowRight')go(cur+1)});
  var lx=null;lb.addEventListener('touchstart',function(e){lx=e.touches[0].clientX},{passive:true});
  lb.addEventListener('touchend',function(e){if(lx===null)return;var d=e.changedTouches[0].clientX-lx;if(Math.abs(d)>50)go(cur+(d<0?1:-1));lx=null});
}

// reveal on scroll
if('IntersectionObserver' in window&&!reduce){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
  $$('.block .cards .card,.shelf li,.book-feature,.about,.gallery li,.tool-row a').forEach(function(el){el.classList.add('reveal');io.observe(el)});
}
})();
