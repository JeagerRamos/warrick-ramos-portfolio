/* Warrick Ramos — Portfolio engine: greeting, WebGL, parallax, reveals, hash router */
(function(){
  "use strict";
  var REDUCED=matchMedia("(prefers-reduced-motion: reduce)").matches;
  var COARSE=matchMedia("(pointer: coarse)").matches;
  var MOBILE=innerWidth<820;
  var $=function(s,c){return (c||document).querySelector(s)};
  var $$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
  var lerp=function(a,b,t){return a+(b-a)*t};
  var clamp=function(v,a,b){return Math.min(b,Math.max(a,v))};
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
  var P=window.PROJECTS||[];
  var ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
  var BACK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>';

  /* ---------- greeting ---------- */
  function splitName(){
    $$(".name [data-split]").forEach(function(line){
      var t=line.textContent;line.textContent="";
      t.split("").forEach(function(c){var s=document.createElement("span");s.className="ch";s.textContent=c;line.appendChild(s);});
    });
  }
  var greeted=false;
  function greet(){
    if(greeted)return;greeted=true;
    var h=$(".hero");h&&h.classList.add("play");
    $$(".name .ch").forEach(function(c,i){setTimeout(function(){c.classList.add("in")},250+i*55)});
  }
  function loader(after){
    var el=$("#loader"),unlock=function(){document.body.classList.remove("is-locked")};
    if(!el||REDUCED){el&&el.remove();unlock();after();return;}
    var bar=$(".loader-bar span",el),p=0,done=false;
    function finish(){if(done)return;done=true;bar.style.width="100%";
      setTimeout(function(){el.classList.add("done");unlock();after();setTimeout(function(){el.remove()},900)},250);}
    var t=setInterval(function(){p=Math.min(100,p+Math.random()*18+8);bar.style.width=p+"%";if(p>=100){clearInterval(t);finish();}},110);
    setTimeout(finish,3200);
  }

  /* ---------- WebGL backdrop ---------- */
  var FRAG="precision mediump float;uniform vec2 r;uniform float t;uniform float s;uniform vec2 m;"+
    "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}"+
    "float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}"+
    "float fb(vec2 p){float v=0.,a=.5;mat2 R=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){v+=a*n(p);p=R*p*2.02;a*=.5;}return v;}"+
    "void main(){vec2 uv=(gl_FragCoord.xy-.5*r)/r.y;float T=t*.03;vec2 q=uv*1.3+m*.18;q.y+=s*.9;"+
    "float a=fb(q+vec2(T,-T*.5));float b=fb(q*1.6+a*.9-vec2(T*.7,0.));"+
    "vec3 c=vec3(.18,.9,.65)*pow(b,3.6)*.75+vec3(.36,.81,1.)*pow(a,4.2)*.5;"+
    "float d=length(uv*vec2(1.,1.2));c*=smoothstep(.1,1.2,d)*.85+.15;c*=1.-smoothstep(.9,1.7,d)*.7;"+
    "c+=(h(gl_FragCoord.xy+t)-.5)*.01;gl_FragColor=vec4(c,1.);}";
  function initGL(){
    var cv=$("#gl");if(!cv||REDUCED){cv&&cv.remove();return null;}
    var gl=cv.getContext("webgl",{antialias:false,alpha:false});if(!gl){cv.remove();return null;}
    function sh(ty,src){var x=gl.createShader(ty);gl.shaderSource(x,src);gl.compileShader(x);return gl.getShaderParameter(x,gl.COMPILE_STATUS)?x:null;}
    var vs=sh(gl.VERTEX_SHADER,"attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"),fs=sh(gl.FRAGMENT_SHADER,FRAG);
    if(!vs||!fs){cv.remove();return null;}
    var pr=gl.createProgram();gl.attachShader(pr,vs);gl.attachShader(pr,fs);gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){cv.remove();return null;}
    gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    var lp=gl.getAttribLocation(pr,"p");gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
    var U={r:gl.getUniformLocation(pr,"r"),t:gl.getUniformLocation(pr,"t"),s:gl.getUniformLocation(pr,"s"),m:gl.getUniformLocation(pr,"m")};
    var SC=MOBILE?.5:Math.min(devicePixelRatio||1,1.5);
    function rs(){var w=Math.floor(innerWidth*SC),h=Math.floor(innerHeight*SC);cv.width=w;cv.height=h;gl.viewport(0,0,w,h);gl.uniform2f(U.r,w,h);}
    rs();addEventListener("resize",rs,{passive:true});
    return function(t,s,mx,my){gl.uniform1f(U.t,t);gl.uniform1f(U.s,s);gl.uniform2f(U.m,mx,my);gl.drawArrays(gl.TRIANGLES,0,3);};
  }

  /* ---------- reveals / cards ---------- */
  var io=null;
  function observe(root){
    var els=$$(".rv,.stag",root);
    if(!("IntersectionObserver" in window)){els.forEach(function(e){e.classList.add("in")});return;}
    if(!io)io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}})},{threshold:.1,rootMargin:"0px 0px -40px 0px"});
    els.forEach(function(e){if(!e.classList.contains("in"))io.observe(e)});
  }
  function cards(root){
    if(COARSE)return;
    $$(".card",root).forEach(function(c){
      if(c._wired)return;c._wired=true;
      c.addEventListener("mousemove",function(e){var r=c.getBoundingClientRect();
        c.style.setProperty("--mx",(e.clientX-r.left)/r.width*100+"%");c.style.setProperty("--my",(e.clientY-r.top)/r.height*100+"%");});
    });
  }

  /* ---------- project tiles (home) ---------- */
  function img(name,sizes,cls,alt,eager){
    return '<img'+(cls?' class="'+cls+'"':'')+' src="assets/img/'+name+'.webp" srcset="assets/img/'+name+'-700.webp 700w, assets/img/'+name+'.webp 1400w" sizes="'+sizes+'" width="1400" height="933" '+(eager?'':'loading="lazy" ')+'decoding="async" alt="'+esc(alt)+'">';
  }
  function renderTiles(){
    var host=$("#tiles");if(!host)return;
    host.innerHTML=P.map(function(p,i){
      return '<a class="card tile'+(i<2?' wide':'')+'" href="#/projects/'+p.slug+'" data-filter="'+p.filter+'">'+
        '<div class="tile-media"><span class="badge '+p.statusClass+'">'+esc(p.status)+'</span>'+img(p.image,"(max-width:760px) 92vw, 40vw","",p.alt)+'</div>'+
        '<div class="tile-body"><span class="tile-cat">'+String(i+1).padStart(2,"0")+' · '+esc(p.category)+'</span>'+
        '<h3 class="h3">'+esc(p.title)+'</h3><p>'+esc(p.summary)+'</p>'+
        '<div class="tile-foot"><div class="chips">'+p.stack.slice(0,3).map(function(s){return '<span class="chip">'+esc(s)+'</span>'}).join("")+'</div>'+
        '<span class="open">View'+ARROW+'</span></div></div></a>';
    }).join("");
    $$(".filter").forEach(function(b){
      b.addEventListener("click",function(){
        $$(".filter").forEach(function(x){x.classList.remove("on");x.setAttribute("aria-pressed","false")});
        b.classList.add("on");b.setAttribute("aria-pressed","true");
        var f=b.getAttribute("data-f");
        $$(".tile",host).forEach(function(t){t.classList.toggle("is-hidden",f!=="all"&&t.getAttribute("data-filter")!==f)});
      });
    });
  }

  /* ---------- project page ---------- */
  function list(a){return '<ul class="ticks">'+a.map(function(x){return '<li>'+esc(x)+'</li>'}).join("")+'</ul>'}
  function renderProject(p){
    var i=P.indexOf(p),prev=P[(i-1+P.length)%P.length],next=P[(i+1)%P.length];
    var meta=Object.keys(p.meta).map(function(k){return '<div><dt>'+esc(k)+'</dt><dd>'+esc(p.meta[k])+'</dd></div>'}).join("")+
             '<div><dt>Status</dt><dd>'+esc(p.status)+'</dd></div><div><dt>Category</dt><dd>'+esc(p.category)+'</dd></div>';
    var secs=[["overview","Overview"],["problem","The problem"],["how","How it works"],["features","Key features"],["limits","Limitations"],["learned","What I learned"],["stack","Tools used"]];
    return '<article class="pp"><div class="shell">'+
      '<div class="pp-anim">'+
        '<nav class="crumbs" aria-label="Breadcrumb"><a class="back" href="#projects">'+BACK+'Back</a><a href="#top">Home</a><span>/</span><a href="#projects">Projects</a><span>/</span><span style="color:var(--ink)">'+esc(p.category)+'</span></nav>'+
        '<header class="pp-head"><div><span class="eyebrow">Project '+String(i+1).padStart(2,"0")+' of '+String(P.length).padStart(2,"0")+'</span>'+
          '<h1 class="pp-title">'+esc(p.title)+'</h1><p class="lede">'+esc(p.summary)+'</p></div>'+
          '<dl class="pp-meta">'+meta+'</dl></header>'+
        '<div class="pp-hero">'+img(p.image,"(max-width:1180px) 94vw, 1100px","",p.alt,true)+'</div>'+
      '</div>'+
      '<div class="pp-body">'+
        '<aside class="toc" aria-label="On this page"><small>On this page</small>'+secs.map(function(s){return '<a href="#/projects/'+p.slug+'/'+s[0]+'" data-sec="'+s[0]+'">'+s[1]+'</a>'}).join("")+'</aside>'+
        '<div>'+
          '<section class="pp-sec rv" id="sec-overview"><span class="eyebrow">Overview</span><h2>What this is</h2>'+p.overview.map(function(x){return '<p>'+esc(x)+'</p>'}).join("")+'</section>'+
          '<section class="pp-sec rv" id="sec-problem"><span class="eyebrow">The problem</span><h2>Why it was needed</h2>'+list(p.problem)+'</section>'+
          '<section class="pp-sec rv" id="sec-how"><span class="eyebrow">How it works</span><h2>Step by step</h2><ol class="flow">'+p.flow.map(function(f){return '<li><div><b>'+esc(f[0])+'</b><span>'+esc(f[1])+'</span></div></li>'}).join("")+'</ol></section>'+
          '<section class="pp-sec rv" id="sec-features"><span class="eyebrow">Key features</span><h2>What it does well</h2><div class="feature-grid stag">'+p.features.map(function(f){return '<div class="card feature"><b>'+esc(f[0])+'</b><span>'+esc(f[1])+'</span></div>'}).join("")+'</div></section>'+
          '<section class="pp-sec rv" id="sec-limits"><span class="eyebrow">Limitations</span><h2>Honest trade-offs</h2><div class="callout"><b>Worth knowing</b>'+esc(p.limits)+'</div></section>'+
          '<section class="pp-sec rv" id="sec-learned"><span class="eyebrow">Reflection</span><h2>What I learned</h2>'+list(p.learned)+'</section>'+
          '<section class="pp-sec rv" id="sec-stack"><span class="eyebrow">Tools used</span><h2>Stack</h2><div class="chips">'+p.stack.map(function(s){return '<span class="chip">'+esc(s)+'</span>'}).join("")+'</div></section>'+
          '<nav class="pager" aria-label="More projects">'+
            '<a class="card" href="#/projects/'+prev.slug+'"><small>← Previous</small><b>'+esc(prev.title)+'</b></a>'+
            '<a class="card next" href="#/projects/'+next.slug+'"><small>Next →</small><b>'+esc(next.title)+'</b></a>'+
          '</nav>'+
        '</div>'+
      '</div></div></article>';
  }

  /* ---------- hash router ----------
     #/projects/<slug>            → project page
     #/projects/<slug>/<section>  → project page, scrolled to section
     anything else (#about etc.)  → home, scrolled to that section       */
  var home,page,current="home",savedY=0;
  function swap(show,hide,cb){
    if(REDUCED){hide.hidden=true;show.hidden=false;cb();return;}
    hide.classList.add("leaving");
    setTimeout(function(){hide.hidden=true;hide.classList.remove("leaving");
      show.classList.add("entering");show.hidden=false;cb();
      setTimeout(function(){show.classList.remove("entering")},40);},300);
  }
  function top0(){scrollTo({top:0,behavior:"instant"});}
  function jump(id){var el=id&&document.getElementById(id);if(el)el.scrollIntoView({behavior:REDUCED?"auto":"smooth",block:"start"});}
  function route(){
    var h=location.hash||"";
    var m=h.match(/^#\/projects\/([\w-]+)(?:\/([\w-]+))?/);
    if(m){
      var p=P.filter(function(x){return x.slug===m[1]})[0];
      if(!p){location.hash="#projects";return;}
      var sec=m[2];
      if(current==="project:"+p.slug){jump(sec?"sec-"+sec:null);return;}
      if(current==="home")savedY=scrollY;
      var go=function(){page.innerHTML=renderProject(p);observe(page);cards(page);
        document.title=p.title+" — Warrick Ramos";top0();
        if(sec)setTimeout(function(){jump("sec-"+sec)},350);
        var t=$(".pp-title",page);t&&t.setAttribute("tabindex","-1");t&&t.focus({preventScroll:true});};
      current="project:"+p.slug;
      if(!page.hidden){page.classList.add("leaving");setTimeout(function(){page.classList.remove("leaving");go()},250);}
      else swap(page,home,go);
      return;
    }
    var target=h.replace("#","");
    if(current!=="home"){
      current="home";document.title=home.getAttribute("data-title");
      swap(home,page,function(){
        page.innerHTML="";
        if(target==="top")top0();
        else if(target&&document.getElementById(target))setTimeout(function(){jump(target)},60);
        else scrollTo({top:savedY,behavior:"instant"});
      });
    } else if(target) jump(target);
  }

  /* ---------- boot ---------- */
  function boot(){
    var y=$("#year");if(y)y.textContent=new Date().getFullYear();
    home=$("#home");page=$("#project");
    home.setAttribute("data-title",document.title);
    splitName();renderTiles();observe(document);cards(document);
    var deep=/^#\/projects\//.test(location.hash);
    loader(function(){greet();});
    if(deep)route();
    addEventListener("hashchange",route);

    var draw=initGL();
    var nav=$("#nav"),prog=$("#progress");
    var sy=scrollY,ty=scrollY,mx=0,my=0,tmx=0,tmy=0,vis=true,last=0;
    addEventListener("scroll",function(){ty=scrollY},{passive:true});
    addEventListener("mousemove",function(e){tmx=e.clientX/innerWidth*2-1;tmy=e.clientY/innerHeight*2-1},{passive:true});
    document.addEventListener("visibilitychange",function(){vis=!document.hidden});

    function tick(now){
      requestAnimationFrame(tick);
      if(!vis)return;if(MOBILE&&now-last<33)return;last=now;
      sy=lerp(sy,ty,.12);mx=lerp(mx,tmx,.06);my=lerp(my,tmy,.06);
      var docH=Math.max(1,document.documentElement.scrollHeight-innerHeight),p=clamp(sy/docH,0,1);
      prog.style.width=(p*100).toFixed(2)+"%";
      nav.classList.toggle("solid",sy>40||current!=="home");
      if(!REDUCED){
        if(current==="home"){
          var pf=$(".portrait-frame"),pi=$(".portrait-frame img");
          if(pf&&sy<innerHeight*1.2){
            pf.style.transform="translate3d("+(mx*-8).toFixed(1)+"px,"+(sy*.08+my*-8).toFixed(1)+"px,0)";
            pi.style.transform="scale(1.08) translate3d("+(mx*6).toFixed(1)+"px,"+(sy*-.05).toFixed(1)+"px,0)";
          }
        } else {
          var hi=$(".pp-hero img");
          if(hi&&sy<innerHeight*1.5)hi.style.transform="scale(1.2) translate3d(0,"+(clamp(sy/innerHeight,0,1)*7).toFixed(2)+"%,0)";
        }
      }
      // active section highlight
      var sel=current==="home"?"#home section[id]":"#project .pp-sec";
      var secs=$$(sel),cur="";
      for(var k=0;k<secs.length;k++)if(secs[k].getBoundingClientRect().top<=innerHeight*.4)cur=secs[k].id;
      if(current==="home")$$(".nav ul a").forEach(function(a){a.classList.toggle("on",a.getAttribute("href")==="#"+cur)});
      else $$(".toc a").forEach(function(a){a.classList.toggle("on","sec-"+a.getAttribute("data-sec")===cur)});
      if(draw)draw(now*.001,p,mx,my);
    }
    requestAnimationFrame(tick);
  }
  document.readyState==="loading"?document.addEventListener("DOMContentLoaded",boot):boot();
})();
