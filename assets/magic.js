/* Fundo mágico: cria o céu com estrelas em qualquer página que carregar este arquivo */
(function(){
  var sky=document.createElement('div');sky.className='sky';sky.setAttribute('aria-hidden','true');
  sky.innerHTML='<div class="blob a"></div><div class="blob b"></div><div class="blob c"></div><canvas id="stars"></canvas>';
  document.body.prepend(sky);
  var cv=sky.querySelector('#stars'),ctx=cv.getContext('2d');
  var still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var W,H,P=[],cols=['#cdb8ff','#8fd8ff','#ffe3a3','#ffffff'];
  function size(){
    var d=devicePixelRatio||1;W=cv.width=innerWidth*d;H=cv.height=innerHeight*d;
    var n=Math.min(140,Math.max(50,Math.round(innerWidth*innerHeight/9000)));
    P=[];for(var i=0;i<n;i++)P.push({x:Math.random()*W,y:Math.random()*H,r:(Math.random()*1.8+.5)*d,
      s:(Math.random()*.25+.05)*d,t:Math.random()*6.28,w:Math.random()*.02+.006,c:cols[Math.floor(Math.random()*cols.length)]});
  }
  function frame(){
    ctx.clearRect(0,0,W,H);
    for(var i=0;i<P.length;i++){var p=P[i];
      p.t+=p.w;
      if(!still){p.y-=p.s;p.x+=Math.sin(p.t)*.25;if(p.y<-10){p.y=H+10;p.x=Math.random()*W}}
      ctx.globalAlpha=.35+.65*Math.abs(Math.sin(p.t));ctx.fillStyle=p.c;ctx.shadowColor=p.c;ctx.shadowBlur=p.r*6;
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill();
    }
    if(!still)requestAnimationFrame(frame);
  }
  addEventListener('resize',function(){size();if(still)frame()});
  size();frame();
})();
