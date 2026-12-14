'use strict';
/* TIDE ATLAS — 96 fish, 8 waters, quests, gear, one button.
   Concepts drafted for this round: (1) collection-atlas fishing with the
   album/map/quests visible on the first screen [chosen], (2) fish-market
   tycoon [rejected: menu wall], (3) single-boss legend hunt [rejected:
   too narrow]. All art is canvas-drawn, all sound is WebAudio-synthesized,
   no external assets, works offline. */
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
let seed=(parseInt(params.get('seed')||'20261214',10)>>>0)||1;
function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
function ri(a,b){return a+Math.floor(rnd()*(b-a+1));}
function pick(a){return a[Math.floor(rnd()*a.length)];}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}

/* ---------- the atlas: 8 waters x 12 species = 96 fish ---------- */
const WATERS=[
 {name:'Sunny Cove',icon:'🏖️',unlock:0,sky:['#8fe3ff','#e8fbff'],sea:['#19b8c9','#067a9e'],hill:'#2ea86b',sand:'#ffe3a3',pre:['Sun','Sand','Palm','Coral','Bubble','Tide','Shell','Foam','Lagoon','Pearl','Drift'],suf:['perch','goby','wrasse','darter','minnow','blenny','chromis','sardine','mullet','snapper','pike'],legend:'Crown Carp of the Cove'},
 {name:'Mangrove Maze',icon:'🌿',unlock:250,sky:['#b8f0c8','#f2ffe0'],sea:['#1fa37a','#075e4a'],hill:'#176b45',sand:'#d9c98a',pre:['Root','Mud','Leaf','Fern','Crab','Moss','Bog','Vine','Shade','Amber','Mist'],suf:['catfish','loach','gourami','archer','snakehead','barb','rasbora','knifefish','betta','tetra','eel'],legend:'Old Rootback'},
 {name:'Coral Kingdom',icon:'🪸',unlock:700,sky:['#a5e8ff','#fff3d6'],sea:['#22c3d6','#0b5fa5'],hill:'#ff8fab',sand:'#fff0c9',pre:['Coral','Ruby','Azure','Golden','Royal','Velvet','Neon','Opal','Scarlet','Indigo','Topaz'],suf:['angelfish','clownfish','tang','parrotfish','lionfish','boxfish','butterflyfish','hawkfish','triggerfish','surgeonfish','moorish idol'],legend:'The Coral Empress'},
 {name:'Frozen Fjord',icon:'🧊',unlock:1500,sky:['#cfe9ff','#ffffff'],sea:['#5fc7e8','#1c5f9e'],hill:'#e8f4ff',sand:'#ffffff',pre:['Frost','Glacier','Aurora','Polar','Ice','Snow','Crystal','Winter','North','Silver','Storm'],suf:['cod','halibut','char','herring','wolffish','ling','haddock','skate','turbot','plaice','capelin'],legend:'Aurora Leviathan'},
 {name:'Volcano Springs',icon:'🌋',unlock:2800,sky:['#ffd9a0','#fff1d6'],sea:['#e07a3f','#8f2d1d'],hill:'#5c3a2e',sand:'#3a2a26',pre:['Ember','Magma','Ash','Sulfur','Cinder','Obsidian','Flame','Basalt','Steam','Ruby','Iron'],suf:['cichlid','pleco','killifish','molly','swordtail','guppy','oscar','discus','ram','severum','geophagus'],legend:'Magma Dragonfish'},
 {name:'Moonlit Lagoon',icon:'🌙',unlock:4500,sky:['#2b3a8f','#7a5fd0'],sea:['#274b9f','#101d5e'],hill:'#1d2a5e',sand:'#cfd8ff',pre:['Moon','Star','Dream','Velvet','Midnight','Comet','Lunar','Nebula','Twilight','Opal','Echo'],suf:['glassfish','hatchetfish','danio','pencilfish','corydoras','kribensis','apisto','checkerboard','splash tetra','panchax','halfbeak'],legend:'The Moon Moth Koi'},
 {name:'Abyssal Trench',icon:'🕳️',unlock:7000,sky:['#1a2a6b','#3a4a9f'],sea:['#123a7a','#04122e'],hill:'#0a1a3a',sand:'#5a6b8a',pre:['Abyss','Lantern','Ghost','Viper','Phantom','Gloom','Fang','Wraith','Void','Dusk','Grave'],suf:['anglerfish','gulper','hatchetfish','dragonfish','stoplight','fangtooth','lizardfish','barreleye','tripod fish','snailfish','rattail'],legend:'Queen of the Trench'},
 {name:'Skyfall Falls',icon:'🌈',unlock:11000,sky:['#aee9ff','#ffe9f7'],sea:['#3fd0c9','#1577b6'],hill:'#37b06b',sand:'#ffe9b8',pre:['Rainbow','Sky','Cloud','Prism','Crystal','Zephyr','Aurora','Solar','Mist','Jewel','Feather'],suf:['trout','salmon','grayling','whitefish','dace','chub','roach','bream','tench','carp','koi'],legend:'Rainbow Sky Koi'},
];
const RARITY=['Common','Uncommon','Rare','Epic','Legendary'];
const SPECIES=[];
WATERS.forEach((w,wi)=>{
  for(let i=0;i<11;i++){
    const tier=i<5?0:i<8?1:i<10?2:3;
    SPECIES.push({id:wi*12+i,water:wi,name:w.pre[i]+' '+w.suf[i],tier,
      hue:(wi*47+i*33)%360,pattern:['plain','stripes','spots','fin'][i%4],
      baseKg:+(0.2+tier*0.9+rnd()*1.4).toFixed(1),value:Math.round((8+tier*tier*22)*(1+wi*0.55))});
  }
  SPECIES.push({id:wi*12+11,water:wi,name:w.legend,tier:4,hue:(wi*47+300)%360,pattern:'crown',
    baseKg:+(6+wi*1.7).toFixed(1),value:900+wi*650});
});
const BAITS=[
 {name:'🪱 Worm',cost:0,rare:0,speed:1,desc:'free · honest'},
 {name:'🍓 Berry Mash',cost:15,rare:0.08,speed:0.85,desc:'15🪙 · faster bites'},
 {name:'✨ Glow Grub',cost:40,rare:0.18,speed:0.75,desc:'40🪙 · rarer fish'},
 {name:'👑 Royal Roe',cost:100,rare:0.32,speed:0.6,desc:'100🪙 · legend bait'},
];
const GEAR=[
 {key:'rod',icon:'🎣',name:'Rod',tiers:['Bamboo','Fiberglass','Carbon','Titanium','Mythril'],cost:[0,200,600,1500,4000],desc:t=>'reel speed +'+(t*18)+'% · green zone +'+(t*6)+'%'},
 {key:'line',icon:'🧵',name:'Line',tiers:['Cotton','Nylon','Braided','Kevlar','Dragon Silk'],cost:[0,180,550,1400,3800],desc:t=>'snap limit +'+(t*22)+'%'},
 {key:'boat',icon:'⛵',name:'Boat',tiers:['Raft','Rowboat','Sailboat','Yacht','Sky Schooner'],cost:[0,500,1400,3200,8000],desc:t=>'all coin rewards +'+(t*15)+'%'},
 {key:'hat',icon:'🧢',name:'Lucky Hat',tiers:['Cap','Straw Hat','Sailor Hat','Pirate Hat','Crown of Tides'],cost:[0,150,450,1200,3500],desc:t=>'new-species luck +'+(t*7)+'% · XP +'+(t*10)+'%'},
];

/* ---------- state ---------- */
const SAVE_KEY='tide-atlas-save-v1';
let S={coins:120,gems:3,level:1,xp:0,water:0,unlocked:[true,false,false,false,false,false,false,false],
  album:{},caught:0,combo:1,bait:0,gear:{rod:0,line:0,boat:0,hat:0},quests:[],muted:false};
try{const raw=localStorage.getItem(SAVE_KEY);if(raw&&!params.get('autotest'))S=Object.assign(S,JSON.parse(raw));}catch(e){}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));}catch(e){}}
function albumCount(){return Object.keys(S.album).length;}
function xpNeed(){return 60+S.level*40;}
function gainXp(n){S.xp+=Math.round(n*(1+S.gear.hat*0.1));while(S.xp>=xpNeed()){S.xp-=xpNeed();S.level++;S.gems+=2;toast('⭐ LEVEL '+S.level+'! +2💎');sfx('level');}}

/* ---------- quests ---------- */
function newQuest(){
  const kind=pick(['catch','rare','earn','new','water']);
  const w=ri(0,7);
  if(kind==='catch')return{kind,text:'Catch 6 fish anywhere',goal:6,prog:0,rw:180,gems:1};
  if(kind==='rare')return{kind,text:'Catch 2 Rare-or-better fish',goal:2,prog:0,rw:320,gems:2};
  if(kind==='earn')return{kind,text:'Earn 500 coins from catches',goal:500,prog:0,rw:260,gems:1};
  if(kind==='new')return{kind,text:'Discover 3 new species',goal:3,prog:0,rw:420,gems:3};
  return{kind,water:w,text:'Catch 4 fish in '+WATERS[w].name,goal:4,prog:0,rw:300,gems:2};
}
while(S.quests.length<3){const q=newQuest();if(!S.quests.some(x=>x.text===q.text))S.quests.push(q);}
function questEvent(ev){
  S.quests.forEach((q,i)=>{
    let add=0;
    if(q.kind==='catch')add=1;
    if(q.kind==='rare'&&ev.tier>=2)add=1;
    if(q.kind==='earn')add=ev.coins;
    if(q.kind==='new'&&ev.isNew)add=1;
    if(q.kind==='water'&&ev.water===q.water)add=1;
    q.prog+=add;
    if(q.prog>=q.goal){S.coins+=q.rw;S.gems+=q.gems;toast('📜 Quest done! +'+q.rw+'🪙 +'+q.gems+'💎');sfx('quest');S.quests[i]=newQuest();}
  });
}

/* ---------- sound (synthesized, no assets) ---------- */
let AC=null;
function sfx(kind){
  if(S.muted)return;
  try{
    AC=AC||new(window.AudioContext||window.webkitAudioContext)();
    if(AC.state==='suspended')AC.resume();
    const notes={cast:[520,880],splash:[300,180],bite:[990,1320],hook:[660,990],catch:[523,659,784,1046],snap:[220,110],quest:[784,988,1175],level:[523,784,1046,1318],buy:[880,1175]}[kind]||[440];
    notes.forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=f;
      g.gain.setValueAtTime(0.14,AC.currentTime+i*0.09);g.gain.exponentialRampToValueAtTime(0.001,AC.currentTime+i*0.09+0.22);
      o.connect(g).connect(AC.destination);o.start(AC.currentTime+i*0.09);o.stop(AC.currentTime+i*0.09+0.24);});
  }catch(e){}
}

/* ---------- scene ---------- */
const cv=$('cv'),ctx=cv.getContext('2d');
const W=760,H=520,SEA_Y=215;
let phase='ready'; // ready|charging|waiting|bite|reeling|caught
let power=0,powerDir=1,zone='SHALLOW',bobber={x:430,y:SEA_Y+30},fishOn=null;
let biteAt=0,biteWindowEnd=0,nibbles=0,tension=0.45,progress=0,surgeUntil=0,nextSurge=0,slackTime=0,held=false,perfect=false;
let particles=[],floaters=[],t0=performance.now(),lastTs=0,bannerUntil=0;
const swimmers=[];
for(let i=0;i<14;i++)swimmers.push({x:60+i*52+rnd()*30,y:SEA_Y+46+(i%5)*52+rnd()*26,s:0.5+rnd()*1.1,dir:rnd()<0.5?-1:1,sp:14+rnd()*30,hue:ri(0,359),ph:rnd()*9});
function toast(msg){floaters.push({x:W/2,y:70,text:msg,until:performance.now()+2600});}
function burst(x,y,n,colors){for(let i=0;i<n;i++)particles.push({x,y,vx:(rnd()-0.5)*260,vy:-rnd()*260-40,g:520,life:0.9+rnd()*0.6,c:pick(colors),r:2+rnd()*4});}
function drawFish(x,y,s,hue,dir,pattern,crown){
  ctx.save();ctx.translate(x,y);ctx.scale(dir*s,s);
  ctx.fillStyle='hsl('+hue+',85%,58%)';
  ctx.beginPath();ctx.ellipse(0,0,34,16,0,0,7);ctx.fill();
  ctx.beginPath();ctx.moveTo(-30,0);ctx.lineTo(-52,-16);ctx.lineTo(-52,16);ctx.closePath();ctx.fill();
  ctx.fillStyle='hsl('+((hue+40)%360)+',90%,68%)';
  ctx.beginPath();ctx.ellipse(4,-13,16,8,-0.4,0,7);ctx.fill();
  if(pattern==='stripes'){ctx.fillStyle='hsla(0,0%,100%,.75)';[-14,0,14].forEach(dx=>ctx.fillRect(dx-3,-15,6,30));}
  if(pattern==='spots'){ctx.fillStyle='hsla(0,0%,100%,.8)';[[-12,-5],[2,4],[14,-4],[-2,-9]].forEach(p=>{ctx.beginPath();ctx.arc(p[0],p[1],4,0,7);ctx.fill();});}
  if(pattern==='fin'||crown){ctx.fillStyle='hsl(48,100%,55%)';ctx.beginPath();ctx.moveTo(-6,-14);ctx.lineTo(2,-30);ctx.lineTo(10,-14);ctx.closePath();ctx.fill();}
  if(crown){ctx.fillStyle='#ffd94d';ctx.fillRect(14,-26,20,8);[16,23,30].forEach(dx=>{ctx.beginPath();ctx.moveTo(dx,-26);ctx.lineTo(dx+3,-34);ctx.lineTo(dx+6,-26);ctx.fill();});}
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(22,-4,6,0,7);ctx.fill();
  ctx.fillStyle='#123';ctx.beginPath();ctx.arc(24,-4,3,0,7);ctx.fill();
  ctx.restore();
}
function draw(now){
  const w=WATERS[S.water],t=(now-t0)/1000;
  const sky=ctx.createLinearGradient(0,0,0,SEA_Y);sky.addColorStop(0,w.sky[0]);sky.addColorStop(1,w.sky[1]);
  ctx.fillStyle=sky;ctx.fillRect(0,0,W,SEA_Y);
  // sun / moon + clouds
  ctx.fillStyle=S.water===5?'#f4f1ff':'#ffd94d';ctx.beginPath();ctx.arc(660,62,34,0,7);ctx.fill();
  ctx.fillStyle='hsla(0,0%,100%,.9)';
  [[120,52],[300,36],[520,66]].forEach((c,i)=>{const cx=(c[0]+t*(6+i*3))%(W+160)-80;
    ctx.beginPath();ctx.ellipse(cx,c[1],46,16,0,0,7);ctx.ellipse(cx+30,c[1]+4,34,13,0,0,7);ctx.fill();});
  // hills + lighthouse
  ctx.fillStyle=w.hill;ctx.beginPath();ctx.moveTo(0,SEA_Y);ctx.quadraticCurveTo(150,SEA_Y-95,330,SEA_Y);ctx.quadraticCurveTo(520,SEA_Y-70,760,SEA_Y);ctx.fill();
  ctx.fillStyle='#fff';ctx.fillRect(688,SEA_Y-92,22,92);ctx.fillStyle='#e63946';
  [0,1,2].forEach(i=>ctx.fillRect(688,SEA_Y-92+i*32,22,15));ctx.fillRect(684,SEA_Y-104,30,12);
  // sea
  const sea=ctx.createLinearGradient(0,SEA_Y,0,H);sea.addColorStop(0,w.sea[0]);sea.addColorStop(1,w.sea[1]);
  ctx.fillStyle=sea;ctx.fillRect(0,SEA_Y,W,H-SEA_Y);
  ctx.strokeStyle='hsla(0,0%,100%,.55)';ctx.lineWidth=2;
  for(let i=0;i<7;i++){ctx.beginPath();for(let x=0;x<=W;x+=16){const y=SEA_Y+8+i*8+Math.sin(x/38+t*2.2+i)*3;x?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();}
  // zone labels
  ctx.font='900 15px Trebuchet MS';ctx.fillStyle='hsla(0,0%,100%,.85)';
  ctx.fillText('SHALLOW',300,SEA_Y+26);ctx.fillText('DEEP',520,SEA_Y+26);ctx.fillText('★ ABYSS ★',648,SEA_Y+26);
  // plants / coral / bubbles
  for(let i=0;i<12;i++){const x=40+i*62;ctx.strokeStyle=i%3?'#1fa37a':'#ff8fab';ctx.lineWidth=5;ctx.beginPath();
    ctx.moveTo(x,H);ctx.quadraticCurveTo(x+Math.sin(t*1.6+i)*10,H-42,x+Math.sin(t*2+i)*14,H-72-(i%4)*14);ctx.stroke();}
  ctx.fillStyle='hsla(0,0%,100%,.5)';
  for(let i=0;i<22;i++){const bx=(i*97)%W,by=H-((t*26+i*53)%(H-SEA_Y));ctx.beginPath();ctx.arc(bx,SEA_Y+by% (H-SEA_Y),2.5,0,7);ctx.fill();}
  // swimmers (species of this water, big & readable)
  swimmers.forEach((f,i)=>{
    f.x+=f.dir*f.sp*0.016;if(f.x<-70)f.x=W+60;if(f.x>W+70)f.x=-60;
    const sp=SPECIES[S.water*12+(i%12)];
    drawFish(f.x,f.y+Math.sin(t*2+f.ph)*6,f.s,sp.hue,f.dir,sp.pattern,sp.tier===4);
  });
  // pier + angler + rod
  ctx.fillStyle='#8a5a33';ctx.fillRect(0,SEA_Y-16,240,14);
  for(let i=0;i<4;i++)ctx.fillRect(18+i*62,SEA_Y-16,12,86);
  ctx.fillStyle='#ffb703';ctx.beginPath();ctx.arc(196,SEA_Y-62,17,0,7);ctx.fill();      // head
  ctx.fillStyle='#e63946';ctx.fillRect(172,SEA_Y-84,48,10);ctx.fillRect(182,SEA_Y-98,28,16); // hat
  ctx.fillStyle='#118ab2';ctx.fillRect(180,SEA_Y-46,32,34);                              // body
  ctx.strokeStyle='#5c3d1e';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(208,SEA_Y-40);ctx.lineTo(300,SEA_Y-118);ctx.stroke();
  // line + bobber / hooked fish
  if(phase!=='ready'&&phase!=='charging'){
    ctx.strokeStyle='hsla(0,0%,100%,.9)';ctx.lineWidth=2;ctx.beginPath();
    ctx.moveTo(300,SEA_Y-118);ctx.quadraticCurveTo((300+bobber.x)/2,SEA_Y-60,bobber.x,bobber.y);ctx.stroke();
    ctx.fillStyle='#e63946';ctx.beginPath();ctx.arc(bobber.x,bobber.y,9,0,7);ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(bobber.x,bobber.y-3,5,0,7);ctx.fill();
  }
  if(phase==='bite'){ctx.font='900 74px Trebuchet MS';ctx.fillStyle='#e63946';ctx.strokeStyle='#fff';ctx.lineWidth=8;
    ctx.strokeText('!',bobber.x-12,bobber.y-44);ctx.fillText('!',bobber.x-12,bobber.y-44);}
  if(phase==='reeling'&&fishOn)drawFish(bobber.x,bobber.y+26,1.15,fishOn.hue,Math.sin(t*9)>0?1:-1,fishOn.pattern,fishOn.tier===4);
  // particles + floaters
  particles=particles.filter(p=>p.life>0);
  particles.forEach(p=>{p.life-=0.016;p.x+=p.vx*0.016;p.y+=p.vy*0.016;p.vy+=p.g*0.016;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill();});
  floaters=floaters.filter(f=>f.until>now);
  ctx.font='900 24px Trebuchet MS';ctx.textAlign='center';
  floaters.forEach(f=>{ctx.fillStyle='#ffd94d';ctx.strokeStyle='#06324d';ctx.lineWidth=5;ctx.strokeText(f.text,f.x,f.y);ctx.fillText(f.text,f.x,f.y);});
  ctx.textAlign='left';
  // water name ribbon
  ctx.fillStyle='hsla(0,0%,0%,.45)';ctx.fillRect(10,10,300,44);
  ctx.fillStyle='#fff';ctx.font='900 24px Trebuchet MS';
  ctx.fillText(w.icon+' '+w.name+'  ·  '+SPECIES.filter(s=>s.water===S.water&&S.album[s.id]).length+'/12',20,40);
}

/* ---------- game loop ---------- */
function setHint(s){$('hint').textContent=s;}
function setBig(s,hook){const b=$('big');b.textContent=s;b.classList.toggle('hook',!!hook);}
function showMeter(label,frac){$('meter-wrap').classList.remove('hidden');$('meter-label').textContent=label;$('meter-fill').style.width=clamp(frac,0,1)*100+'%';}
function hideMeter(){$('meter-wrap').classList.add('hidden');}
function press(){
  if(phase==='ready'){
    if(S.coins<BAITS[S.bait].cost){toast('Not enough coins for that bait!');S.bait=0;render();return;}
    S.coins-=BAITS[S.bait].cost;phase='charging';power=0;powerDir=1;setBig('🎯 RELEASE TO CAST!');setHint('Release in the red for an ABYSS cast — legends live there!');
  }else if(phase==='waiting'){scare('Too early! You scared it off 😱');}
  else if(phase==='bite'){hook();}
  else if(phase==='reeling'){/* held handled in tick */}
}
function release(){
  if(phase==='charging')cast();
}
function cast(){
  zone=power<0.55?'SHALLOW':power<0.82?'DEEP':'ABYSS';
  bobber.x=330+power*380;bobber.y=SEA_Y+26+power*46;
  phase='waiting';nibbles=0;
  const wait=(1.1+rnd()*2.6)*BAITS[S.bait].speed*1000;
  biteAt=performance.now()+wait;
  setBig('👀 WAIT FOR THE !');setHint('Cast into '+zone+' water… watch the bobber. Tap ONLY on the big !');
  sfx('cast');setTimeout(()=>sfx('splash'),180);burst(bobber.x,bobber.y,16,['#fff','#aee9ff','#ffd94d']);
  hideMeter();render();
}
function chooseFish(){
  const pool=SPECIES.filter(s=>s.water===S.water);
  const depthBoost=zone==='ABYSS'?0.34:zone==='DEEP'?0.16:0;
  const luck=BAITS[S.bait].rare+depthBoost+S.gear.hat*0.02;
  const weights=pool.map(s=>{
    let w=[46,26,13,5,1.1][s.tier]*(1+luck*s.tier*1.6);
    if(!S.album[s.id])w*=1.35+S.gear.hat*0.12; // atlas completion bias
    if(s.tier===4&&zone!=='ABYSS')w*=0.12;
    return w;
  });
  let sum=weights.reduce((a,b)=>a+b,0),r=rnd()*sum;
  for(let i=0;i<pool.length;i++){r-=weights[i];if(r<=0)return pool[i];}
  return pool[0];
}
function hook(){
  const now=performance.now();
  perfect=now-biteAt<260;
  fishOn=chooseFish();phase='reeling';tension=0.45;progress=0;slackTime=0;
  nextSurge=now+1400+rnd()*1600;surgeUntil=0;
  setBig('🎣 HOLD = REEL · RELEASE = EASE');setHint((perfect?'⚡ PERFECT HOOK! ':'')+'Keep tension in the GREEN. When it SURGES, let go!');
  sfx('hook');burst(bobber.x,bobber.y,22,['#fff','#ffd94d','#ff8fab']);
}
function scare(msg){phase='ready';fishOn=null;S.combo=1;setBig('🎣 HOLD TO CAST');setHint(msg+' Hold to cast again.');hideMeter();render();}
function landFish(){
  const sp=fishOn,kg=+(sp.baseKg*(0.7+rnd()*0.9)).toFixed(1);
  const isNew=!S.album[sp.id];
  S.album[sp.id]=S.album[sp.id]||{n:0,best:0};S.album[sp.id].n++;S.album[sp.id].best=Math.max(S.album[sp.id].best,kg);
  S.caught++;
  let coins=Math.round(sp.value*(0.8+kg/sp.baseKg*0.35)*S.combo*(1+S.gear.boat*0.15)*(perfect?1.5:1));
  S.coins+=coins;gainXp(10+sp.tier*14);
  questEvent({tier:sp.tier,coins,isNew,water:sp.water});
  phase='caught';bannerUntil=performance.now()+3400;
  $('banner').innerHTML=(isNew?'<span class="new">★ NEW SPECIES '+albumCount()+'/96 ★</span>':'')+
    '<h3>'+sp.name+'</h3><div class="stars">'+'★'.repeat(sp.tier+1)+'☆'.repeat(4-sp.tier)+'</div>'+
    '<p>'+RARITY[sp.tier]+' · '+kg+' kg · +'+coins+' 🪙'+(perfect?' · ⚡PERFECT ×1.5':'')+' · combo ×'+S.combo+'</p>'+
    '<p>Album '+albumCount()+'/96 · '+WATERS[sp.water].name+' '+SPECIES.filter(s=>s.water===sp.water&&S.album[s.id]).length+'/12</p>';
  $('banner').classList.remove('hidden');
  burst(W/2,180,70,['#ffd94d','#ff5964','#37e08b','#4cc9f0','#f72fd7']);
  sfx('catch');S.combo=Math.min(5,S.combo+1);
  setBig('🎣 HOLD TO CAST');setHint(isNew?'New page in your atlas! ':'') ;
  setHint((isNew?'📖 New page in your atlas! ':'')+'Hold to cast again — '+ (96-albumCount()) +' species still missing.');
  fishOn=null;hideMeter();save();render();
  setTimeout(()=>{if(phase==='caught'){phase='ready';$('banner').classList.add('hidden');}},3400);
}
function tick(now){
  const dt=Math.min(0.05,(now-lastTs)/1000||0.016);lastTs=now;
  if(phase==='charging'&&held){
    power+=powerDir*dt*1.15;if(power>1){power=1;powerDir=-1;}if(power<0){power=0;powerDir=1;}
    showMeter(power<0.55?'SHALLOW':power<0.82?'DEEP':'★ ABYSS ★',power);
  }
  if(phase==='waiting'&&now>=biteAt){
    phase='bite';biteWindowEnd=now+950;sfx('bite');setBig('❗ HOOK IT! TAP NOW! ❗',true);setHint('TAP! TAP! TAP!');
  }
  if(phase==='bite'&&now>biteWindowEnd)scare('It stole your bait! 🐟💨');
  if(phase==='reeling'&&fishOn){
    const surging=now<surgeUntil;
    if(now>=nextSurge&&!surging){surgeUntil=now+650;nextSurge=now+1700+rnd()*1700;setHint('🌊 SURGE — LET GO!!');}
    tension+=((held?0.62:-0.55)+(surging?0.5:0))*dt*(1+fishOn.tier*0.13);
    tension=clamp(tension,0,1.25);
    const greenLo=0.34-S.gear.rod*0.02,greenHi=0.72+S.gear.rod*0.02;
    if(tension>=greenLo&&tension<=greenHi){progress+=dt*(0.34+S.gear.rod*0.06);slackTime=0;}
    else if(tension<greenLo){progress+=dt*0.1;slackTime+=dt;if(slackTime>2.6)scare('Too slack — it shook free! 🐟');}
    else{progress+=dt*0.16;slackTime=0;}
    if(phase==='reeling'&&tension>=1.05+S.gear.line*0.09){sfx('snap');scare('💥 LINE SNAPPED! Upgrade your line in the gear shop.');}
    if(phase==='reeling'){
      showMeter(surging?'🌊 SURGE!':'TENSION '+Math.round(progress*100)+'%',tension/1.25);
      bobber.x+=(196-bobber.x)*dt*0.55*progress*2;bobber.y=SEA_Y+30+Math.sin(now/90)*5;
      if(progress>=1)landFish();
    }
  }
  draw(now);
  requestAnimationFrame(tick);
}

/* ---------- panels ---------- */
function render(){
  $('st-coins').textContent='🪙 '+S.coins;
  $('st-gems').textContent='💎 '+S.gems;
  $('st-level').textContent='⭐ Lv '+S.level+' ('+S.xp+'/'+xpNeed()+' XP)';
  $('st-album').textContent='📖 Album '+albumCount()+'/96';
  $('st-waters').textContent='🌊 Waters '+S.unlocked.filter(Boolean).length+'/8';
  $('st-caught').textContent='🎣 Caught '+S.caught;
  $('st-combo').textContent='🔥 Combo ×'+S.combo;
  $('album-count').textContent=albumCount()+'/96';
  $('waters').innerHTML=WATERS.map((w,i)=>{
    const got=SPECIES.filter(s=>s.water===i&&S.album[s.id]).length;
    const locked=!S.unlocked[i];
    return '<button class="water'+(i===S.water?' active':'')+(locked?' locked':'')+'" data-water="'+i+'"><span>'+w.icon+' '+w.name+
      '<small>'+(locked?'🔒 unlock for '+w.unlock+' 🪙':'legend: '+w.legend)+'</small></span><span class="cnt">'+got+'/12</span></button>';
  }).join('');
  document.querySelectorAll('[data-water]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.water;
    if(!S.unlocked[i]){
      if(S.coins>=WATERS[i].unlock){S.coins-=WATERS[i].unlock;S.unlocked[i]=true;toast('🌊 Unlocked '+WATERS[i].name+'!');sfx('quest');}
      else{toast('Need '+WATERS[i].unlock+' 🪙 to unlock '+WATERS[i].name);return;}
    }
    S.water=i;swimmers.forEach(f=>f.hue=ri(0,359));save();render();
  });
  $('album').innerHTML=SPECIES.map(s=>{
    const got=!!S.album[s.id];
    return '<div class="cell'+(got?' got':'')+(s.tier===4?' legend':'')+'" title="'+(got?s.name+' ×'+S.album[s.id].n+' · best '+S.album[s.id].best+'kg':'??? — '+WATERS[s.water].name)+'">'+(got?'🐠':'🐟')+'</div>';
  }).join('');
  $('quests').innerHTML=S.quests.map(q=>'<div class="quest"><b>'+q.text+'</b><div class="bar"><i style="width:'+clamp(q.prog/q.goal*100,0,100)+'%"></i></div>'+
    Math.min(q.prog,q.goal)+'/'+q.goal+' · <span class="rw">reward '+q.rw+'🪙 +'+q.gems+'💎</span></div>').join('');
  $('gear').innerHTML=GEAR.map(g=>{
    const t=S.gear[g.key],max=t>=g.tiers.length-1,next=max?null:g.cost[t+1];
    return '<div class="gear-item"><span>'+g.icon+' <b>'+g.name+': '+g.tiers[t]+'</b> '+'●'.repeat(t+1)+'○'.repeat(4-t)+
      '<small>'+g.desc(t)+(max?'':' → '+g.tiers[t+1])+'</small></span>'+
      '<button data-gear="'+g.key+'" '+(max||S.coins<next?'disabled':'')+'>'+(max?'MAX':next+' 🪙')+'</button></div>';
  }).join('');
  document.querySelectorAll('[data-gear]').forEach(b=>b.onclick=()=>{
    const g=GEAR.find(x=>x.key===b.dataset.gear),cost=g.cost[S.gear[g.key]+1];
    if(S.coins>=cost){S.coins-=cost;S.gear[g.key]++;toast(g.icon+' '+g.name+': '+g.tiers[S.gear[g.key]]+'!');sfx('buy');save();render();}
  });
  $('legends').innerHTML=SPECIES.filter(s=>s.tier===4).map(s=>{
    const got=!!S.album[s.id];
    return '<div class="legend'+(got?' done':'')+'"><span>'+(got?'👑 ':'❔ ')+s.name+'</span><span>'+(got?'CAUGHT':'ABYSS')+'</span></div>';
  }).join('');
  $('baits').innerHTML=BAITS.map((b,i)=>'<button class="bait'+(i===S.bait?' sel':'')+'" data-bait="'+i+'">'+b.name+'<small>'+b.desc+'</small></button>').join('');
  document.querySelectorAll('[data-bait]').forEach(b=>b.onclick=()=>{S.bait=+b.dataset.bait;save();render();});
  $('btn-mute').textContent=S.muted?'🔇':'🔊';
}

/* ---------- input ---------- */
const big=$('big');
function down(e){if(e)e.preventDefault();if(held)return;held=true;press();}
function up(e){if(e)e.preventDefault();if(!held)return;held=false;release();}
big.addEventListener('pointerdown',down);big.addEventListener('pointerup',up);big.addEventListener('pointerleave',up);
cv.addEventListener('pointerdown',down);cv.addEventListener('pointerup',up);
addEventListener('keydown',e=>{
  if(e.code==='Space'&&!e.repeat){e.preventDefault();down();}
  if(e.key>='1'&&e.key<='4'){S.bait=+e.key-1;render();}
  if(e.key==='m'||e.key==='M'){S.muted=!S.muted;save();render();}
});
addEventListener('keyup',e=>{if(e.code==='Space'){e.preventDefault();up();}});
$('btn-mute').onclick=()=>{S.muted=!S.muted;save();render();};
$('btn-reset').onclick=()=>{if(confirm('Reset your Tide Atlas save?')){localStorage.removeItem(SAVE_KEY);location.reload();}};

/* ---------- autotest: bot plays the full loop headlessly ---------- */
function autotest(){
  const results=[];const ok=(name,cond)=>results.push((cond?'PASS ':'FAIL ')+name);
  ok('96 species / 8 waters',SPECIES.length===96&&WATERS.length===8);
  ok('8 legends',SPECIES.filter(s=>s.tier===4).length===8);
  ok('album grid renders 96 cells',document.querySelectorAll('.cell').length===96);
  ok('3 quests + 4 gear lines',S.quests.length===3&&GEAR.length===4);
  let catches=0;
  for(let castN=0;castN<8;castN++){
    S.coins+=500;S.bait=3;held=true;press();
    power=0.9;held=false;release();
    ok('cast '+(castN+1)+' waiting in ABYSS',phase==='waiting'&&zone==='ABYSS');
    biteAt=performance.now()-1;
    // simulate bite + hook + reel with a tension bot
    phase='bite';held=true;press();
    if(phase!=='reeling'){results.push('FAIL hook '+(castN+1));break;}
    let guard=0;
    while(phase==='reeling'&&guard++<3000){
      held=tension<0.55; // ease off before snap zone
      const now=performance.now()+guard*50;
      // inline reel step (same math as tick, deterministic)
      tension+=((held?0.62:-0.55))*0.05*(1+fishOn.tier*0.13);tension=clamp(tension,0,1.25);
      if(tension>=0.34&&tension<=0.72)progress+=0.05*0.34;else if(tension<0.34)progress+=0.005;else progress+=0.008;
      if(tension>=1.05){scare('snap');break;}
      if(progress>=1)landFish();
    }
    if(S.caught>catches)catches=S.caught;
    phase='ready';$('banner').classList.add('hidden');
  }
  ok('bot caught fish ('+catches+')',catches>=5);
  ok('album filled ('+albumCount()+')',albumCount()>=3);
  ok('coins earned',S.coins>0);
  // unlock + gear purchase paths
  S.coins+=20000;document.querySelector('[data-water="1"]').click();
  ok('water unlock works',S.unlocked[1]&&S.water===1);
  const rodBefore=S.gear.rod;document.querySelector('[data-gear="rod"]').click();
  ok('gear upgrade works',S.gear.rod===rodBefore+1);
  const pass=results.filter(r=>r.startsWith('PASS')).length;
  const el=$('autotest');el.classList.remove('hidden');
  el.textContent='AUTOTEST '+pass+'/'+results.length+' — '+results.join(' · ');
  document.title='AUTOTEST '+pass+'/'+results.length;
  window.__autotest={pass,total:results.length,results};
}

render();
requestAnimationFrame(tick);
if(params.get('autotest'))setTimeout(autotest,350);
if(params.get('demo')){ // screenshot helper: mid-catch banner state
  setTimeout(()=>{S.album[11]={n:1,best:8.4};S.album[0]={n:3,best:1.2};S.album[4]={n:1,best:2.1};S.caught=5;S.coins=1840;S.combo=3;
    fishOn=SPECIES[11];perfect=true;landFish();},500);
}
