// TAG Software Group — shared shell: rail menu, logo ticker, hero mark.
(function(){
  var menu=document.getElementById('menu');
  var openers=document.querySelectorAll('[data-menu-open]');
  var closers=document.querySelectorAll('[data-menu-close]');
  var lastFocus=null;
  function setOpen(open){
    if(!menu)return;
    menu.classList.toggle('open',open);
    menu.setAttribute('aria-hidden',String(!open));
    document.body.classList.toggle('menu-open',open);
    openers.forEach(function(b){b.setAttribute('aria-expanded',String(open))});
    if(open){lastFocus=document.activeElement;var f=menu.querySelector('.menu-links a');if(f)f.focus();}
    else if(lastFocus){lastFocus.focus();}
  }
  openers.forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();setOpen(!menu.classList.contains('open'))})});
  // the whole rail opens the menu, except the Valsoft link
  document.querySelectorAll('[data-rail]').forEach(function(r){r.addEventListener('click',function(e){if(!e.target.closest('a,button'))setOpen(true)})});
  document.querySelectorAll('[data-rail-close]').forEach(function(r){r.addEventListener('click',function(e){if(!e.target.closest('a,button'))setOpen(false)})});
  closers.forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();setOpen(false)})});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu&&menu.classList.contains('open'))setOpen(false)});
  if(menu){
    menu.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){setOpen(false)})});
    // keep focus inside the open menu
    menu.addEventListener('keydown',function(e){
      if(e.key!=='Tab')return;
      var f=[].slice.call(menu.querySelectorAll('a,button')).filter(function(el){return el.offsetParent!==null});
      if(!f.length)return;
      var first=f[0],last=f[f.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    });
    // mark the current page
    var here=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'')||'index';
    menu.querySelectorAll('a[href]').forEach(function(a){
      var h=a.getAttribute('href').replace(/\.html$/,'').replace(/^\.?\//,'')||'index';
      if(h===here)a.setAttribute('aria-current','page');
    });
  }

  // fluid gradient: the amber bloom drifts on its own and leans toward the pointer.
  // Used by the menu (while open) and by any [data-glow] section (always).
  function glow(el,isOn,maxX){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    var x=0.08,y=0.6,px=null,py=null,raf=null,t0=performance.now();
    el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();px=(e.clientX-r.left)/r.width;py=(e.clientY-r.top)/r.height;});
    el.addEventListener('pointerleave',function(){px=py=null});
    function frame(now){
      var t=(now-t0)/1000;
      var dx=0.10+0.08*Math.sin(t*0.35), dy=0.58+0.14*Math.sin(t*0.27+1);
      // keep the bloom on the left so text on the right stays readable
      var tx=px==null?dx:Math.min(maxX,px*0.6+0.02), ty=py==null?dy:py;
      x+=(tx-x)*0.06; y+=(ty-y)*0.06;
      var s=62+6*Math.sin(t*0.5)+(px==null?0:8);
      el.style.setProperty('--gx',(x*100).toFixed(2)+'%');
      el.style.setProperty('--gy',(y*100).toFixed(2)+'%');
      el.style.setProperty('--gs',s.toFixed(1)+'%');
      raf=isOn()?requestAnimationFrame(frame):null;
    }
    if(el===menu){
      new MutationObserver(function(){if(isOn()&&!raf)raf=requestAnimationFrame(frame)}).observe(el,{attributes:true,attributeFilter:['class']});
    }else{raf=requestAnimationFrame(frame);}
  }
  if(menu)glow(menu,function(){return menu.classList.contains('open')},0.42);
  document.querySelectorAll('[data-glow]').forEach(function(el){glow(el,function(){return true},0.6)});

  // the floating CTA steps aside when the page's own closing CTA is on screen
  var cta=document.querySelector('.top-cta'),closing=document.querySelector('.closing');
  if(cta&&closing&&'IntersectionObserver' in window){
    new IntersectionObserver(function(es){cta.classList.toggle('away',es[0].isIntersecting)},{threshold:.35}).observe(closing);
  }

  // stacking blocks: clip each block at the top of the next one, so glass never sits on glass
  var stack=[].slice.call(document.querySelectorAll('.svc-stack .svc'));
  if(stack.length>1){
    var ticking=false;
    function clipStack(){
      ticking=false;
      if(innerWidth<=1080){stack.forEach(function(b){b.style.clipPath=''});return;}
      for(var i=0;i<stack.length-1;i++){
        var a=stack[i].getBoundingClientRect(),n=stack[i+1].getBoundingClientRect();
        var keep=Math.max(0,Math.min(a.height,n.top-a.top));
        stack[i].style.clipPath=keep>=a.height?'':'inset(0 0 '+(a.height-keep)+'px 0)';
      }
    }
    addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(clipStack)}},{passive:true});
    addEventListener('resize',clipStack);clipStack();
  }

  // platform: when the colour stack arrives, the globe glides to the right and the text takes the left
  var gsec=document.querySelector('.globe-sec'),gstage=document.querySelector('.globe-stage');
  if(gsec&&gstage&&stack.length){
    function shift(){
      var box=gstage.parentElement,cs=getComputedStyle(box);
      var inner=box.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
      gsec.style.setProperty('--globe-shift',Math.max(0,inner-gstage.offsetWidth)+'px');
      gsec.style.setProperty('--globe-center',Math.max(0,(inner-gstage.offsetWidth)/2)+'px');
      // centre of the last block once it's stuck under the title strips
      var stripH=parseFloat(getComputedStyle(stack[0].parentElement).getPropertyValue('--strip'))||84;
      var top=(stack.length-1)*stripH, room=innerHeight-top, h=gstage.offsetHeight||1;
      gsec.style.setProperty('--globe-drop',Math.round(top/2)+'px');
      gsec.style.setProperty('--globe-scale',Math.min(1,(room-48)/h).toFixed(3));
    }
    function mode(){
      if(innerWidth<=1080){gsec.classList.remove('stack-mode','final');return;}
      var first=stack[0].getBoundingClientRect(),last=stack[stack.length-1].getBoundingClientRect();
      gsec.classList.toggle('stack-mode',first.top<innerHeight*0.6&&last.bottom>innerHeight*0.2);
      // last block: the glass goes, the dots turn white and drift to the centre
      gsec.classList.toggle('final',last.top<innerHeight*0.6&&last.bottom>innerHeight*0.2);
    }
    addEventListener('resize',function(){shift();mode()});
    addEventListener('scroll',mode,{passive:true});
    shift();mode();
  }

  // logo ticker pause control
  var ticker=document.getElementById('ticker'),tp=document.getElementById('ticker-pause');
  if(ticker&&tp){tp.addEventListener('click',function(){
    var p=ticker.classList.toggle('paused');
    tp.setAttribute('aria-pressed',String(p));
    tp.setAttribute('aria-label',p?'Resume logo scroll':'Pause logo scroll');
    tp.textContent=p?'\u25B6':'\u275A\u275A';
  });}

  // hero mark: a ripple of flips from the triangle under the pointer
  var tris=[].slice.call(document.querySelectorAll('.hero-mark .tri'));
  if(tris.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    var c=tris.map(function(t){var b=t.getBBox();return{x:b.x+b.width/2,y:b.y+b.height/2}});
    tris.forEach(function(t,i){t.addEventListener('mouseenter',function(){
      tris.forEach(function(u,j){
        var d=Math.hypot(c[j].x-c[i].x,c[j].y-c[i].y);
        setTimeout(function(){u.style.transform='rotateY(180deg)';setTimeout(function(){u.style.transform=''},450)},d*1.4);
      });
    })});
  }
})();
