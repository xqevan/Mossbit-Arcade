(() => {
'use strict';
const T=Math.PI*2,W=800,H=480,CX=400,CY=240,R=145;
const delta=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
function arc(g,r,a,b,c,w=1){g.beginPath();g.arc(CX,CY,r,a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function circle(g,x,y,r,c){g.beginPath();g.arc(x,y,r,0,T);g.fillStyle=c;g.fill()}
function line(g,x,y,X,Y,c,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function pt(r,a){return [CX+Math.cos(a)*r,CY+Math.sin(a)*r]}
function diamond(g,x,y,r,c){g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.7,y);g.lineTo(x,y+r);g.lineTo(x-r*.7,y);g.closePath();g.fillStyle=c;g.fill()}
function txt(g,s,x,y,c='#9da99b',n=13){g.fillStyle=c;g.font='600 '+n+'px Segoe UI,Arial';g.fillText(s,x,y)}
window.MossOrbit=({beep,meta})=>{
 let s,acc=0;
 function reset(){s={phase:0,target:1.4,targetBase:1.4,score:0,hits:0,streak:0,life:3,time:0,cool:0,notice:'',noticeTime:0,end:''};acc=0}
 function width(){return Math.max(.25,.70-s.hits*.008)}
 function input(){if(s.end||s.cool>0)return;let d=delta(s.phase,s.target),w=width();s.cool=.3;s.noticeTime=1.1;
 if(d<=w){let perfect=d<w*.35;s.streak++;s.hits++;s.score+=(perfect?25:10)*Math.min(5,s.streak);s.notice=perfect?'PERFECT':'HIT';beep(perfect?670:510,.09);
 s.targetBase=(s.targetBase+1.7+(s.hits%4)*.43)%T;s.target=s.targetBase;
 if(s.hits%10===0){s.life=Math.min(3,s.life+1);beep(600,.12)}
 }else{s.life--;s.streak=0;s.notice='MISS';beep(220,.09);if(!s.life)s.end='lost'}
 }
 function update(dt){if(s.end)return;acc=Math.min(.1,acc+dt);while(acc>=1/60&&!s.end){let d=1/60;acc-=d;s.time+=d;s.cool=Math.max(0,s.cool-d);s.noticeTime=Math.max(0,s.noticeTime-d);let speed=Math.min(3.5,1.15+s.time*.012+s.hits*.025);s.phase=(s.phase+d*speed)%T;s.target=s.targetBase+Math.sin(s.time*1.3)*Math.min(.45,Math.max(0,s.hits-8)*.012)}}
 function tap(){input()}
 function draw(g,t,dt,preview=false){
 let phase=preview?t*.9:s.phase,target=preview?1.5+Math.sin(t*.3)*.4:s.target,w=preview?.65:width();
 g.fillStyle='#232c30';g.fillRect(0,0,W,H);
 for(let y=0;y<H;y+=4){g.fillStyle=y%12?'#29333955':'#303a3c55';g.fillRect(0,y,W,1)}
 for(let i=0;i<64;i++){let x=(i*137.37)%W,y=(i*79.23)%H;circle(g,x,y,1,'#68776b')}
 for(let r of [42,58,112,128,162,180])arc(g,r,0,T,'#46544e',1);
 arc(g,R,0,T,'#59675b',8);arc(g,R,0,T,'#39463f',4);
 for(let i=0;i<60;i++){let a=i*T/60,[x,y]=pt(i%5===0?166:170,a),[X,Y]=pt(i%5===0?177:175,a);line(g,x,y,X,Y,i%5===0?'#8c957c':'#627264',i%5===0?2:1)}
 arc(g,R,target-w,target+w,'#82976b',12);arc(g,R,target-w+.04,target+w-.04,'#a6b48a',5);
 for(let a of [target-w,target+w]){let [x,y]=pt(R,a);circle(g,x,y,5,'#b4bd92')}
 let [x,y]=pt(R,phase);for(let k=5;k>0;k--){let [X,Y]=pt(R,phase-k*.025);circle(g,X,Y,2.5,'#879477')}
 circle(g,x,y,10,'#283328');circle(g,x,y,7,'#c1ba8b');circle(g,x,y,3,'#d0c69c');
 circle(g,CX,CY,35,'#354239');circle(g,CX,CY,29,'#29342d');diamond(g,CX,CY,17,'#9b916c');diamond(g,CX,CY,8,'#b1a77c');
 if(!preview){g.fillStyle='#1a2525dd';g.fillRect(12,12,190,47);txt(g,'HITS  '+s.hits+'  ·  ×'+Math.max(1,s.streak),22,31,'#a9b59b');txt(g,'LIFE  '+s.life+' / 3',22,48,'#b5a380',12);
 if(s.noticeTime>0){g.textAlign='center';txt(g,s.notice,CX,448,s.notice==='MISS'?'#ad896f':'#b5bd91',17);g.textAlign='left'}}
 }
 return {reset,update,draw,input,tap,key:()=>{},clear:()=>{},get:()=>s};
};
})();
