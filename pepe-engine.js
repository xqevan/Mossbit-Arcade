/* PepeEngine — small Canvas 2D helpers. No dependencies or network access. */
(() => {
  'use strict';
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');

  class FixedClock {
    constructor(hz=60){this.step=1/hz;this.reset()}
    reset(){this.acc=0;this.alpha=0;this.ticks=0}
    advance(dt,update){
      this.acc+=clamp(Number.isFinite(dt)?dt:0,0,.1);
      while(this.acc+1e-10>=this.step){
        update(this.step);this.acc-=this.step;this.ticks++;
      }
      this.acc=Math.max(0,this.acc);this.alpha=clamp(this.acc/this.step,0,1);
    }
  }
  class FrameDriver {
    constructor(){this.fps=0;this.last=0;this.frames=0;this.since=0}
    request(callback){return requestAnimationFrame(ms=>{
      if(this.last){this.since+=ms-this.last;this.frames++;
        if(this.since>=500){this.fps=Math.round(this.frames*1000/this.since);this.since=0;this.frames=0}}
      this.last=ms;callback(ms);
    })}
    cancel(id){cancelAnimationFrame(id);this.last=0;this.since=0;this.frames=0}
  }
  class Scenes {
    constructor(){this.reset()}
    reset(){this.state='ready';this.remaining=3;this.previous='playing'}
    start(){this.state='countdown';this.remaining=3}
    step(dt){
      if(this.state==='countdown'){
        this.remaining=Math.max(0,this.remaining-dt);
        if(this.remaining<1e-8){this.remaining=0;this.state='playing'}
        return false;
      }
      return this.state==='playing';
    }
    pause(){if(this.state==='playing'||this.state==='countdown'){this.previous=this.state;this.state='paused'}}
    resume(){if(this.state==='paused')this.state=this.previous}
    finish(){this.state='end'}
  }
  const Geometry={
    projectRay(x,y,ox,oy,dx,dy){const px=x-ox,py=y-oy;return {along:px*dx+py*dy,side:Math.abs(px*dy-py*dx)}},
    distance:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  };
  const Surface={
    resize(canvas,w,h,maxDpr=2.5){
      const d=Math.min(maxDpr,devicePixelRatio||1),cw=Math.max(1,Math.round(canvas.clientWidth*d)),ch=Math.max(1,Math.round(canvas.clientHeight*d));
      if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
      canvas.getContext('2d').setTransform(cw/w,0,0,ch/h,0,0);
    },
    point(canvas,event,w,h){
      const r=canvas.getBoundingClientRect();
      return {x:(event.clientX-r.left)*w/Math.max(1,r.width),y:(event.clientY-r.top)*h/Math.max(1,r.height)};
    }
  };
  const Particles={
    radial(list,x,y,color,n,{speed=65,life=.5,limit=160}={}){
      for(let i=0;i<n&&list.length<limit;i++){
        const a=i*Math.PI*2/n;
        list.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life,color});
      }
    },
    burst(list,x,y,color,n,random=Math.random){
      for(let i=0;i<n&&list.length<180;i++){
        const a=random()*Math.PI*2,v=35+random()*125;
        list.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.4+random()*.35,color});
      }
    },
    update(list,dt,gravity=80){
      for(let i=list.length-1;i>=0;i--){
        const p=list[i];p.life-=dt;if(p.life<=0){list.splice(i,1);continue}
        p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=gravity*dt;
      }
    },
    draw(g,list){
      for(const p of list){g.globalAlpha=Math.min(1,p.life*3);g.fillStyle=p.color;g.fillRect(p.x,p.y,5,5)}
      g.globalAlpha=1;
    }
  };
  const Animation={wave:(time,rate,phase=0)=>Math.sin(time*rate+phase)};
  const Sprite={
    draw(g,x,y,sx,sy,paint){
      g.save();g.translate(x,y);g.scale(sx,sy);paint(g);g.restore();
    }
  };
  const Shake={
    apply(g,time,strength){if(strength>0&&!reduced.matches)g.translate(Math.sin(time*82)*strength,Math.cos(time*71)*strength*.55)}
  };
  class Audio {
    constructor(){this.ctx=null;this.muted=true;this.wait=0;this.beat=0}
    setMuted(value){this.muted=!!value;if(this.muted)this.stop()}
    tone(freq=440,duration=.08,volume=.025,type='triangle'){
      if(this.muted)return;
      try{
        const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
        const c=this.ctx??=new AC();if(c.state==='suspended')c.resume().catch(()=>{});
        const t=c.currentTime,o=c.createOscillator(),g=c.createGain();
        o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(volume,t);
        g.gain.exponentialRampToValueAtTime(.001,t+duration);
        o.connect(g);g.connect(c.destination);o.onended=()=>{o.disconnect();g.disconnect()};
        o.start(t);o.stop(t+duration+.01);
      }catch{}
    }
    music(dt){
      if(this.muted)return;
      this.wait-=dt;if(this.wait>0)return;
      const notes=[220,0,330,0,262,330,392,0,196,0,294,0,247,294,330,0];
      const n=notes[this.beat++%notes.length];if(n)this.tone(n,.16,.012,'triangle');
      this.wait=.24;
    }
    stop(){if(this.ctx){this.ctx.close().catch(()=>{});this.ctx=null}this.wait=0}
  }
  const Debug={
    enabled:false,
    toggle(){return this.enabled=!this.enabled},
    circle(g,x,y,r){if(!this.enabled)return;g.save();g.strokeStyle='#ffede0';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke();g.restore()}
  };
  // Adapts a game's single fixed-step update to the shared scene and rendering loop.
  function Game(def,{fields=[],angles=[],snap=120}={}){
    const clock=new FixedClock(),scenes=new Scenes();
    let previous={};
    function reset(){clock.reset();scenes.reset();previous={};def.reset()}
    function update(dt){
      if(scenes.state==='ready')scenes.start();
      clock.advance(dt,step=>{
        if(!scenes.step(step))return;
        const s=def.get();if(s.end){scenes.finish();return}
        previous=Object.fromEntries(fields.map(k=>[k,s[k]]));
        def.tick(step);
        if(s.end)scenes.finish();
      });
    }
    function draw(g,t,dt,preview=false){
      const s=def.get(),restore={};
      if(!preview&&scenes.state==='playing'){
        for(const k of fields){
          const a=previous[k],b=s[k];
          if(!Number.isFinite(a)||!Number.isFinite(b))continue;
          let delta=b-a;
          if(angles.includes(k))delta=Math.atan2(Math.sin(delta),Math.cos(delta));
          if(Math.abs(delta)>snap)continue;
          restore[k]=b;s[k]=a+delta*clock.alpha;
        }
      }
      try{def.draw(g,t,dt,preview)}finally{Object.assign(s,restore)}
      if(!preview&&Debug.enabled)def.debug?.(g);
      if(!preview&&scenes.state==='countdown'){
        g.save();g.fillStyle='#191b16';g.fillRect(350,175,100,100);
        g.fillStyle='#e4b63c';g.font='bold 55px Rubik,Arial';g.textAlign='center';
        g.fillText(String(Math.ceil(scenes.remaining)),400,242);g.restore();
      }
    }
    const active=()=>scenes.state==='playing';
    return {reset,update,draw,get:def.get,scene:()=>scenes.state,
      input:(...a)=>{if(active())def.input?.(...a)},
      tap:(...a)=>{if(active())def.tap?.(...a)},
      steer:(...a)=>{if(active())def.steer?.(...a)},
      key:(k,down)=>{if(!down||active())def.key?.(k,down)},
      release:()=>def.release?.(),clear:()=>def.clear?.(),
      pause:()=>scenes.pause(),resume:()=>scenes.resume()};
  }
  const Progress={
    top:k=>window.PepeStore.top(k),best:k=>window.PepeStore.best(k),
    add:(k,score,seconds)=>window.PepeStore.add(k,score,seconds)
  };
  window.PepeEngine={FixedClock,FrameDriver,Scenes,Game,Geometry,Surface,Particles,Animation,Sprite,Shake,Audio,Debug,Progress,clamp,lerp};
})();
