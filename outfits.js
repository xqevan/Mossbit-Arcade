(() => {
  'use strict';
  const hats={
    astronaut:'<path d="M86 121Q72 50 119 18 175-13 249 6 330 19 350 84l-3 49-15-2 1-42q-18-59-90-70-70-16-116 12-33 22-29 88z" fill="#e7e3cb" stroke="#191b16" stroke-width="6"/><path d="m83 108 15-3 4 32-17 3zm250 0 15 3-3 28-15-4z" fill="#d64c35" stroke="#191b16" stroke-width="4"/>',
    pirate:'<path d="M96 63q26-17 42-54l65 17 53-19 31 36 49 11-15 16-94-13-89 17z" fill="#282c31" stroke="#191b16" stroke-width="6"/><path d="m116 55 25-32 61 15 51-17 26 29 38 7" fill="none" stroke="#e4b63c" stroke-width="5"/>',
    chef:'<path d="M142 44 137 17q-18-4-17-19 3-18 23-17 5-22 26-20 18 0 27 13 15-18 35-12 19 5 22 23 22 0 27 17 2 15-18 21l-2 21q-59-12-126 0z" fill="#fff0c3" stroke="#191b16" stroke-width="5"/>'
  };
  const paths={
    astronaut:['#e7e3cb','#e4b63c'],pirate:['#344653','#e4b63c'],chef:['#f5e4b4','#78953f']
  };
  const selected=()=>window.PepeProgress?.equipped()||'classic';
  function host(){
    const art=document.getElementById('hostArt');if(!art)return;
    let layer=art.querySelector('#outfitLayer');
    if(!layer){layer=document.createElementNS('http://www.w3.org/2000/svg','g');layer.id='outfitLayer';art.append(layer)}
    const id=selected();layer.innerHTML=hats[id]||'';
    art.querySelectorAll('[data-coat]').forEach(el=>el.setAttribute('fill',paths[id]?.[0]||'#b83d2e'));
  }
  function paint(g,x,y,scale=1){
    const id=selected();if(!paths[id])return;
    g.save();g.translate(x,y);g.scale(scale,scale);g.lineWidth=2;g.strokeStyle='#191b16';
    const poly=(points,color)=>{g.beginPath();points.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fillStyle=color;g.fill();g.stroke()};
    if(id==='astronaut'){
      g.strokeStyle='#e7e3cb';g.lineWidth=4;g.beginPath();g.arc(0,0,14,Math.PI,Math.PI*2);g.stroke();
      poly([[-15,-4],[-11,-4],[-11,3],[-15,3]],'#d64c35');
    }else if(id==='pirate'){
      poly([[-17,-8],[-10,-18],[0,-14],[10,-19],[17,-8],[10,-5],[-10,-5]],'#282c31');
      g.strokeStyle='#e4b63c';g.beginPath();g.moveTo(-12,-9);g.lineTo(12,-9);g.stroke();
    }else{
      poly([[-10,-8],[-11,-15],[-15,-18],[-11,-24],[-5,-22],[0,-27],[6,-23],[12,-24],[15,-18],[10,-14],[10,-8]],'#fff0c3');
    }
    g.restore();
  }
  window.PepeOutfit={host,paint};
})();
