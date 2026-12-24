'use strict';
const dbKey='woojinWorld.v1';
const appVersion='v2026.12.24-2';
const actStoreKey='woojinWorld.act';
const petStoreKey='woojinWorld.pet';
const previewActsKey='woojinWorld.previewActs';
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const day=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function ago(n){let d=new Date();d.setDate(d.getDate()-n);return day(d)}
const keyOf=w=>(w.act&&w.act>1?'a'+w.act+':':'')+w.u+':'+w.en;
const prizes=['오늘 메뉴 결정권','게임 시간 20분 추가권','간식 선택권','다리 마사지 10분 이용권','오늘 하루 집안일 면제권','엄마 아빠한테 부탁하기'];
const fresh=()=>({version:1,xp:0,petXp:{},coins:0,days:{},log:{},best:0,boss:0,owned:[0],wear:0,claimed:{},requests:{},names:prizes.slice(),targets:[7,100,7,3,5,240],profileDefaults:1,alias:'조쫄쫄',birthday:'10-21',letter:'',gift:'',title:'영어 탐험가',sound:false});
function loadProfile(saved){
 const defaults=fresh();
 const merged={...defaults,...saved};
 merged.petXp=saved.petXp&&typeof saved.petXp==='object'?{...saved.petXp}:{};
 if(!Array.isArray(merged.outfit))delete merged.outfit;
 else merged.outfit=merged.outfit.map(x=>Number.isSafeInteger(x)?x:0);
 if(!saved.profileDefaults){
  merged.alias ||= defaults.alias;
  merged.birthday ||= defaults.birthday;
 }
 return merged;
}
let data=fresh(),combo=0,usedHint=false,taps=0,month=0,toastId,quiet=false;
try{const saved=JSON.parse(localStorage.getItem(dbKey));if(saved?.version===1)data=loadProfile(saved)}catch{quiet=true}
const actsList=(typeof ACT_CATALOG!=='undefined'?ACT_CATALOG:[{id:1,pet:'rabbit',emoji:'🐰',name:'우진토끼',title:'1막 · 우진토끼',subtitle:'초등 리딩 핵심 1',eggName:'수상한 노란 알',ready:true}]);
if(typeof act1Units!=='undefined'&&actsList[0])actsList[0].units=act1Units;
const actWordsCache=new Map();
function actInfo(id=activeAct){return actsList.find(a=>a.id===id)||actsList[0]}
function actWords(id=activeAct){
 if(!actWordsCache.has(id)){
  const info=actInfo(id);
  const src=info.units||[];
  actWordsCache.set(id,src.flatMap((list,i)=>list.map(([en,ko])=>({en,ko,u:i+1,act:id}))));
 }
 return actWordsCache.get(id);
}
function allWords(){return actsList.filter(a=>a.ready).flatMap(a=>actWords(a.id))}
function previewActsOn(){try{return localStorage.getItem(previewActsKey)==='1'}catch{return false}}
function togglePreviewActs(){
 const next=!previewActsOn();
 try{localStorage.setItem(previewActsKey,next?'1':'0')}catch{}
 if(!next&&!actUnlocked(activeAct))switchAct(1,false);
 redraw();flash(next?'잠긴 막 미리보기를 켰어요! (2~4막 체험 가능)':'잠긴 막 미리보기를 껐어요.')
}
const stats=w=>data.log[keyOf(w)];
const growth=w=>Math.min(3,stats(w)?.hits.length||0);
const growthLabel=w=>['🌱 시작','⭐ 성장 1단계','⭐⭐ 성장 2단계','👑 마스터'][growth(w)];
const mastered=w=>growth(w)===3;
const actLearned=(id=activeAct)=>actWords(id).filter(mastered).length;
const allLearned=()=>allWords().filter(mastered).length;
const actUnlockTarget=(id=activeAct)=>Math.ceil(actWords(id).length*0.8);
function actUnlocked(id){
 const info=actsList.find(a=>a.id===id);
 if(!info||!info.ready)return false;
 if(id===1||previewActsOn())return true;
 return actLearned(id-1)>=actUnlockTarget(id-1);
}
let activeAct=1,activePetAct=1;
function petInfo(id=activePetAct){return actInfo(id)}
function applyActState(id){
 const info=actInfo(id);
 activeAct=info.id;
 if(info.units){units=info.units;words=actWords(info.id)}
 if(typeof chosen!=='undefined'&&chosen?.clear){chosen.clear();chosen.add(1)}
 if(typeof paused!=='undefined')paused=null;
}
function switchAct(id,notify=true){
 if(!actUnlocked(id)){
  const info=actInfo(id);
  if(!info.ready)return flash(info.title+'은(는) 준비 중이에요!');
  const prev=id-1,need=actUnlockTarget(prev)-actLearned(prev);
  return flash(prev+'막 마스터 80%(' +actUnlockTarget(prev)+'단어) 달성 시 열려요! ('+Math.max(0,need)+'개 남음)');
 }
 applyActState(id);
 activePetAct=id;
 try{localStorage.setItem(actStoreKey,String(id));localStorage.setItem(petStoreKey,String(id))}catch{}
 if(notify)flash(actInfo(id).emoji+' '+actInfo(id).title+'으로 바꿨어요!');
 if(screenName==='acts'||screenName==='stats'||screenName==='errors'||screenName==='battle')redraw();
 else if(screenName==='home')lobby();
}
function selectLobbyPet(id){
 if(!actUnlocked(id))return flash('아직 해금되지 않은 펫이에요!');
 activePetAct=id;
 try{localStorage.setItem(petStoreKey,String(id))}catch{}
 flash(petInfo(id).emoji+' '+petInfo(id).name+'을(를) 대표 펫으로 세웠어요!');
 if(screenName==='acts')redraw();
 else if(screenName==='home')lobby();
}
(function initActs(){
 try{
  const sa=Number(localStorage.getItem(actStoreKey));
  const sp=Number(localStorage.getItem(petStoreKey));
  if(actUnlocked(sa))applyActState(sa); else applyActState(1);
  activePetAct=actUnlocked(sp)?sp:activeAct;
 }catch{applyActState(1);activePetAct=1}
})();
function save(){try{localStorage.setItem(dbKey,JSON.stringify(data));dispatchEvent(new Event('wwsaved'))}catch{quiet=true;flash('저장 공간을 확인하고 기록을 백업해 줘.')}}
function flash(msg){
 document.getElementById('flash')?.remove();clearTimeout(toastId);
 const el=document.createElement('div');el.id='flash';el.role='status';el.textContent=msg;document.body.append(el);
 toastId=setTimeout(()=>el.remove(),2100)
}
let audioCtx;
function chime(){
 if(!data.sound)return;
 try{
 audioCtx??=new AudioContext();
 const a=audioCtx,o=a.createOscillator(),v=a.createGain();
 o.connect(v);v.connect(a.destination);o.frequency.value=660;
 o.frequency.setValueAtTime(880,a.currentTime+.08);v.gain.value=.06;
 v.gain.exponentialRampToValueAtTime(.001,a.currentTime+.24);o.start();o.stop(a.currentTime+.25)
 }catch{}
}
const tierLevels=[1,5,10,20,30,50,100];
function petXp(id=activePetAct){return id===1?data.xp:(data.petXp?.[id]||0)}
function petLevel(id=activePetAct){return 1+Math.floor(petXp(id)/100)}
function petTiers(id=activePetAct){
 const p=petInfo(id);
 return [[1,p.eggName||'수상한 알'],[5,'아기 '+p.name],[10,'게이머 '+p.name],[20,'근육 '+p.name],[30,'황금 '+p.name],[50,'각성한 '+p.name],[100,'우주 최강 '+p.name]];
}
const level=()=>petLevel(activePetAct);
const tiers=[[1,'수상한 노란 알'],[5,'아기 우진토끼'],[10,'게이머 우진토끼'],[20,'근육 우진토끼'],[30,'황금 우진토끼'],[50,'각성한 우진토끼'],[100,'우주 최강 우진토끼']];
const tier=(id=activePetAct)=>petTiers(id).filter(t=>petLevel(id)>=t[0]).at(-1)[1];
const learned=()=>words.filter(mastered).length;
const weak=()=>words.filter(w=>stats(w)?.miss>0&&!stats(w).fixed).sort((a,b)=>stats(b).miss-stats(a).miss);
function streak(){
 let n=data.days[day()]?0:1,k=0;
 while(data.days[ago(n++)])k++;
 return k
}
function masteryGoal(){
 const n=learned(),total=words.length,goal=Math.min(total,10*(1+Math.floor(n/10)));
 const next=actsList.find(a=>a.id===activeAct+1);
 const unlockNeed=next&&next.ready&&!actUnlocked(next.id)?Math.max(0,actUnlockTarget(activeAct)-n):0;
 const base=n===total?'👑 '+activeAct+'막 '+total+'단어 모두 마스터!':'⭐ '+activeAct+'막 마스터 '+n+'개 · 다음 목표 '+goal+'개까지 '+(goal-n)+'개';
 return unlockNeed?base+' ('+next.id+'막 해금까지 '+unlockNeed+'개)':base;
}
function quizHint(){
 const n=learned()
 return masteryGoal()+'<br>'+(n===words.length?'선택 단원에서 10문제 복습':n*10>words.length*9?'10문제 중 '+Math.min(2,words.length-n)+'문제는 전 단원 미마스터 단어에서 골라요.':'10문제 · 아직 마스터하지 않은 단어 먼저!')
}
let lastQuizKeys=new Set();
function tenQuestions(pool){
 const unmastered=pool.filter(w=>!mastered(w));
 const base=unmastered.length>=10?unmastered:pool;
 const freshPool=base.filter(w=>!lastQuizKeys.has(keyOf(w)));
 const source=freshPool.length>=10?freshPool:base;
 const byUnit=new Map();
 for(const w of shuffled(source)){
  const k=w.u;
  if(!byUnit.has(k))byUnit.set(k,[]);
  byUnit.get(k).push(w);
 }
 const pick=[];
 if(learned()*10>words.length*9){
  for(const w of shuffled(words.filter(w=>!mastered(w)))){
   if(pick.length===2)break;
   pick.push(w);
  }
 }
 const unitKeys=shuffled([...byUnit.keys()]);
 let added=true;
 while(pick.length<10&&added){
  added=false;
  for(const u of shuffled(unitKeys)){
   const arr=byUnit.get(u);
   while(arr.length&&pick.includes(arr[arr.length-1]))arr.pop();
   if(arr.length){pick.push(arr.pop());added=true;if(pick.length===10)break}
  }
 }
 if(pick.length<10){
  for(const w of shuffled(pool)){
   if(pick.length===10)break;
   if(!pick.includes(w))pick.push(w);
  }
 }
 lastQuizKeys=new Set(pick.map(keyOf));
 return shuffled(pick);
}
function progress(){
 const counts=Object.values(data.days),totalMastered=allLearned();
 return [null,totalMastered,counts.length,Math.floor(totalMastered/10),data.boss,totalMastered]
}
function record(w,status,hint){
 const targetAct=w.act||activeAct;
 const now=day(),prev=petLevel(targetAct),wasNextOpen=actUnlocked(targetAct+1);
 const d=data.days[now]??={n:0,right:0,solo:0,fix:0};
 const s=data.log[keyOf(w)]??={hits:[],miss:0,fixed:false};
 d.n++;s.last=now;
 const yes=status==='yes',fix=yes&&!hint&&s.miss&&!s.fixed;
 let msg='';
 if(yes){
  d.right++;combo++;const best=combo>data.best;
  data.best=Math.max(data.best,combo);
  if(!hint){
   d.solo++;if(s.hits.length<3)s.hits.push(now);
   if(fix){s.fixed=true;d.fix++}
  }
  const xpGain=hint?3:10;
  if(targetAct===1)data.xp+=xpGain;
  else{data.petXp??={};data.petXp[targetAct]=(data.petXp[targetAct]||0)+xpGain}
  data.coins+=hint?1:3;
  if(combo===1)msg='역시 우진이!';
  if(combo===5)msg='우진이 오늘 폼 좋은데?';
  if(combo===10)msg='산세부!!!! 🔥';
  if(best&&combo>1&&data.alias&&!msg)msg=data.alias+' 폼 미쳤다!';
  if(fix&&!msg)msg='역시 해낼 줄 알았어 우진아!';
  chime()
 }else{
  combo=0;
  if(status==='no'){s.miss++;s.fixed=false}
 }
 const curLv=petLevel(targetAct);
 if(stageAt(prev)<stageAt(curLv))data.evolving=targetAct;
 save();
 if(curLv>prev)msg+='  '+petInfo(targetAct).emoji+' LV. '+curLv+' 달성!';
 if(!wasNextOpen&&actUnlocked(targetAct+1))msg+=' 🎉 '+(targetAct+1)+'막 '+actInfo(targetAct+1).name+' 해금!';
 if(msg&&!app.querySelector('#quiz'))flash(msg);return msg
}
const stageAt=lv=>tierLevels.filter(n=>lv>=n).length-1;
const petStage=(id=activePetAct)=>stageAt(petLevel(id));
const stage=()=>petStage(activePetAct);
const anyPetHatched=()=>actsList.some(a=>a.ready&&petStage(a.id)>=1);
const wardrobe=[
 ['기본',0,0],['선글라스',0,50],['황금 왕관',0,100],['민트 아우라',3,150,'#5df9cd'],['생일 모자',0,0],['번개 머리띠',0,0],
 ['딸기 리본',0,25],['별빛 안경',0,70],['게임 고글',0,90],['닌자 머리띠',0,80],
 ['체리 팝',1,25,'#ff4466'],['포도 소다',1,45,'#a27aff'],['라임 펀치',1,50,'#bafa47'],['골드 비트',1,80,'#ffb42f'],['스노우',1,90,'#efffff'],['핫 핑크',1,105,'#ff57ea'],
 ['산호 후드',2,30,'#ff6449'],['라벤더 후드',2,40,'#9777ff'],['밤하늘 후드',2,55,'#324574'],['레몬 후드',2,65,'#ffd72a'],['벚꽃 후드',2,75,'#fc96c6'],['빙하 후드',2,90,'#409fff'],
 ['불꽃 날개',3,110,'#ff6742'],['은하 고리',3,125,'#c995ff'],['별빛 가루',3,65,'#fff168'],['얼음 결정',3,95,'#86f5ff'],['핑크 하트',3,75,'#ff84bf'],['달빛 날개',3,145,'#d2eaff']
];
const gear=()=>Array.from({length:14},(_,slot)=>{
 const i=data.outfit?.[slot]??data.wear;
 return data.owned.includes(i)&&wardrobe[i]?.[1]===slot?i:0
});
let serial=0;
function rabbit(shout=false,s=stage(),kit=gear(),petActId=activePetAct){
 const pet=petInfo(petActId);
 const sp=pet.pet||'rabbit';
 const [hat,phones,coat,aura]=kit;
 const accent=wardrobe[phones]?.[3]||['','','#39f6ff','#ff664b','#ffdd61','#df9aff','#95fff1'][s];
 const fabric=wardrobe[coat]?.[3]||['','#ff9962','#13c6c4','#2677ce','#f79316','#9056ff','#35337a'][s];
 const glow=wardrobe[aura]?.[3]||'#ffe167';
 const id='wj'+(++serial);
 const grad=(name,colors,rad=false)=>{const tag=rad?'radialGradient':'linearGradient';return '<'+tag+' id="'+id+name+'" '+(rad?'cx=".38" cy=".28" r=".75"':'x2=".2" y2="1"')+'>'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</'+tag+'>'};
 const ink=k=>'url(#'+id+k+')';
 const both=shape=>shape+'<g transform="translate(240 0) scale(-1 1)">'+shape+'</g>';
 const bolt='<path d="M-1-14H9L2-3H9L-6 14-2 3H-10Z"/>';
 const star='<path d="M0-10L3-3 10 0 3 3 0 10-3 3-10 0-3-3Z"/>';
 const paw='<ellipse cx="0" cy="4" rx="9" ry="7"/><circle cx="-10" cy="-6" r="4"/><circle cx="-3" cy="-11" r="4"/><circle cx="4" cy="-11" r="4"/><circle cx="10" cy="-6" r="4"/>';
 const flame='<path d="M0-14C7-5 11 1 9 8C7 14-7 14-9 8C-11 2-5-4-2-7C-2-3 1-1 2-4C2-8 0-11 0-14Z"/>';
 const moon='<path d="M5-12A12 12 0 1 0 12 7A9 9 0 1 1 5-12Z"/>';
 const emblems={bolt,paw,flame,moon};
 const emb=emblems[pet.emblem]||bolt;
 const pos=(x,y,shape,color,z=1)=>`<g transform="translate(${x} ${y}) scale(${z})" fill="${color}">${shape}</g>`;
 const furColors=pet.furColors||['#fffca9','#ffde32','#ffbc09','#ec800d'];
 const eggColors=pet.eggColors||['#ffffed','#ffef83','#ffca13','#e67b18'];
 const legColors=pet.legColors||['#ffe749','#ffbc06','#f08c10'];
 const furStroke=pet.furStroke||'#ffca27';
 const belly=pet.belly||'#fff7d6';
 const cheek=pet.cheek||'#ff8772';
 const start=`<svg viewBox="0 0 240 250" aria-label="${petTiers(pet.id)[s][1]}" role="img" stroke-linejoin="round" stroke-linecap="round"><defs>
 ${grad('sun',furColors,true)}
 ${grad('shell',eggColors,true)}
 ${grad('pink',['#ff8674','#ffb89f'])}
 ${grad('night',['#5263a5','#181d49','#0b102e','#414877'])}
 ${grad('fur',legColors)}
 ${grad('eye',['#241734','#48253b','#9a4d26'])}
 ${grad('coat',['#fff',fabric,fabric,'#212250'],true)}
 ${grad('shoe',['white','#edf0ff','#a697cf'])}
 </defs><ellipse cx="120" cy="236" rx="72" ry="9" fill="#171b52" opacity=".55"/>`;
 if(!s){
  const cracks=petStage(pet.id)===0&&petLevel(pet.id)>=3?'<path d="M70 99L95 105 103 90 115 95 133 66" stroke="#b06512" stroke-width="4" fill="none"/>':'';
  return start+`<g class="shellEgg"><path d="M120 43C76 43 39 134 49 181C61 254 181 254 191 181C201 134 164 43 120 43Z" fill="${ink('shell')}" stroke="${pet.eggStroke||'#fff4a2'}" stroke-width="3"/>
 <path d="M69 116Q83 76 104 65" stroke="#ffffdc" stroke-width="10" opacity=".78" fill="none"/>
 <path d="M51 155L79 167 101 146 119 162 144 143 165 164 189 146" fill="none" stroke="${pet.eggZig||'#fff5b3'}" stroke-width="13"/>
 <g fill="${pet.eggDot||'#f69920'}" opacity=".75"><circle cx="144" cy="101" r="12"/><circle cx="82" cy="192" r="9"/><circle cx="161" cy="194" r="7"/></g>
 <circle cx="120" cy="156" r="30" fill="#20204b" stroke="#fff" stroke-width="4"/>${pos(120,156,emb,pet.emblemColor||'#6afafa',1.35)}${cracks}</g>
 ${pos(51,73,star,'#fff8b5')}${pos(194,122,star,'white',.7)}${pos(169,43,star,'#ffdb45',.8)}</svg>`
 }
 const headset=s>=2||phones;
 const eye=`<ellipse cx="89" cy="125" rx="13" ry="16" fill="${ink('eye')}"/><circle cx="85" cy="119" r="5" fill="white"/><circle cx="94" cy="133" r="2.3" fill="#ffe59c"/>`;
 const arm=s===3?'M89 201 Q62 218 54 191 Q50 171 70 184 L86 178':'M86 183Q62 204 81 209';
 const hood=s>=2||coat;
 const uniforms=[
 '<path d="M94 179V213M106 179V213M118 179V213M130 179V213M142 179V213" stroke="#23447a" stroke-width="2"/><path d="M89 181H151" stroke="#bd2038" stroke-width="6"/>',
 '<path d="M97 167L139 204M141 167L99 204" stroke="#15182c" stroke-width="7"/><path d="M81 203H159" stroke="#171827" stroke-width="10"/><path d="M120 203L134 221" stroke="#171827" stroke-width="7"/>',
 '<rect x="97" y="181" width="46" height="25" fill="#273359" rx="6"/><path d="M102 189H124" stroke="#51fbfa" stroke-width="5"/><circle cx="134" cy="190" r="4" fill="#ff4242"/>',
 '<path d="M91 170L120 210 149 170" fill="#ffe0bc" stroke="#ffc44d" stroke-width="5"/>'+symbol('☠',120,199,24,'#271530'),
 '<path d="M88 173L120 190 152 173M86 185L120 202 154 185M89 199L120 213 151 199" stroke="#ffde52" fill="none" stroke-width="5"/>',
 '<path d="M94 171L120 200 146 171" fill="#fff" stroke="#ffcb3c" stroke-width="6"/><circle cx="120" cy="189" r="8" fill="#ff7089" stroke="#fff391" stroke-width="3"/>'
 ];
 const sideArm='<path d="'+arm+'" stroke="'+(hood?fabric:furColors[2])+'" stroke-width="22" fill="none"/><circle cx="80" cy="204" r="12" fill="'+ink('sun')+'"/>';
 const tail=sp==='dog'?`<path d="M155 205Q198 196 205 162Q210 145 192 154Q180 175 152 188Z" fill="${ink('sun')}" stroke="${furStroke}" stroke-width="3"/>`:
  sp==='fox'?`<path d="M152 208Q218 206 226 150Q227 125 204 134Q178 148 152 184Z" fill="${ink('sun')}" stroke="${furStroke}" stroke-width="3"/><path d="M204 134Q227 125 226 150Q216 158 198 155Q200 142 204 134Z" fill="#fff8f0"/>`:
  sp==='cat'?`<path d="M154 202Q198 202 204 168Q208 140 188 140Q176 140 179 152" fill="none" stroke="${furColors[2]}" stroke-width="16"/><path d="M154 202Q198 202 204 168Q208 140 188 140Q176 140 179 152" fill="none" stroke="#fff" stroke-width="4" opacity=".45"/>`:'';
 const ears=sp==='dog'?both(`<path d="M64 88C34 90 25 134 38 158C48 174 68 164 68 142C68 122 68 102 64 88Z" fill="#b86114" stroke="#8f4508" stroke-width="3"/><path d="M56 104C42 110 38 134 45 148" stroke="#e08934" stroke-width="5" fill="none" opacity=".6"/>`):
  sp==='fox'?both(`<path d="M54 96L42 22L106 74Z" fill="${ink('sun')}" stroke="${furStroke}" stroke-width="3"/><path d="M46 47L42 22L64 39Z" fill="#2d1d38"/><path d="M61 86L55 46L92 75Z" fill="#fff7ed"/>`):
  sp==='cat'?both(`<path d="M55 96L54 34L104 75Z" fill="${ink('sun')}" stroke="${furStroke}" stroke-width="3"/><path d="M63 85L63 50L92 75Z" fill="#ff9cc2"/>`):
  both(`<path d="M74 92L49 32 54 18 76 10 91 18 105 82Z" fill="${ink('sun')}" stroke="#ffe66b" stroke-width="3"/><path d="M79 78L62 32 76 25 87 31 96 77Z" fill="${ink('pink')}"/>`)+`<path d="M153 27L167 12 192 22 195 35 183 51 148 39Z" fill="${ink('sun')}"/>`;
 const headphones=`<rect x="36" y="99" width="30" height="58" rx="14" fill="${ink('night')}" stroke="#0c1541" stroke-width="3"/>
 <rect x="34" y="104" width="23" height="46" rx="11" fill="#313566" stroke="${accent}" stroke-width="4"/>${pos(45,127,bolt,accent,.84)}`;
 const item=[
 '',both('<path d="M57 111H120V118H111L104 139H77L68 120H57Z" fill="#1b1737"/><path d="M78 120L85 130M87 120L94 130" stroke="white" stroke-width="3"/>'),
 '<path d="M91 81L83 47 105 58 120 36 135 58 157 47 149 81Z" fill="#ffb71a" stroke="#fff49c" stroke-width="4"/>'+pos(120,63,star,'#ff5469'),
 '', '<path d="M91 76L122 14 151 76Z" fill="#fc6993" stroke="#fff" stroke-width="3"/>'+pos(122,16,star,'#fff8a5'),
 '<path d="M62 102L65 84Q120 71 175 84L178 102Q120 90 62 102Z" fill="#fc3253"/>'+pos(120,88,bolt,'#ffff70',1.2),
 '<path d="M90 86L60 62V99L90 86 115 64V99Z" fill="#ff497a" stroke="#ffd1e0" stroke-width="3"/><circle cx="89" cy="84" r="9" fill="#f5295a"/>',
 both('<path d="M89 103L95 116 111 117 100 128 103 144 89 136 75 144 78 128 67 117 83 116Z" fill="#632a9d" stroke="#fff780" stroke-width="4"/>'),
 '<rect x="59" y="108" width="122" height="33" rx="12" fill="#232452" stroke="#64f3fa" stroke-width="4"/>'+both('<path d="M79 127L90 117 101 127" stroke="#73ffff" stroke-width="5" fill="none"/>'),
 '<path d="M56 101L63 82Q120 71 177 82L184 101Q120 90 56 101Z" fill="#211e45"/>'+pos(120,87,star,'white')
 ];
 let fx='';
 if(aura===3||aura===25||s===5)fx+=both(`<path d="M84 204L8 93 48 112 28 31 93 102Z" fill="${aura?glow:'#db95ff'}" stroke="white" stroke-width="3"/>`);
 if(aura===22||aura===27||s>=6)fx+=both(`<path d="M74 215Q5 201 6 123L27 146 16 81 74 132Z" fill="${glow}" stroke="white" stroke-width="4"/><path d="M62 198L25 155 61 179" fill="#fff"/>`);
 if(aura===23||s===6)fx+='<ellipse cx="120" cy="141" rx="124" ry="42" stroke="'+glow+'" stroke-width="8" fill="none" transform="rotate(-25 120 141)"/>';
 if(aura||s>=4)fx+=both([0,1,2].map(i=>pos([25,15,43][i],[63,172,215][i],aura===26?'<path d="M0 10Q-19-4-8-9Q-4-11 0-6Q6-14 10-6Q13 0 0 10"/>':star,glow,.7+i*.16)).join(''));
 const faceMark=sp==='dog'?'<ellipse cx="120" cy="148" rx="34" ry="22" fill="#fff6e3"/>'+both('<ellipse cx="72" cy="143" rx="13" ry="7" fill="'+cheek+'" opacity=".75"/><ellipse cx="89" cy="100" rx="8" ry="4" fill="#fff3cf"/>'):
  sp==='fox'?'<path d="M51 134Q82 128 120 144Q158 128 189 134L189 144Q189 172 157 172L83 172Q51 172 51 144Z" fill="#fff8f0"/>'+both('<ellipse cx="76" cy="146" rx="12" ry="7" fill="'+cheek+'" opacity=".72"/>'):
  sp==='cat'?'<path d="M120 73V90M108 75L111 88M132 75L129 88" stroke="#9279d9" stroke-width="5"/>'+both('<ellipse cx="75" cy="143" rx="13" ry="7" fill="'+cheek+'" opacity=".75"/><path d="M40 136L63 140M38 146L62 146M42 156L63 152" stroke="#6d56ad" stroke-width="3"/>'):
  both('<ellipse cx="76" cy="143" rx="14" ry="8" fill="'+cheek+'" opacity=".85"/><path d="M73 141L70 145M80 141L77 145" stroke="#ffe1a6" stroke-width="2"/>');
 const mouthNose=shout?'<ellipse cx="120" cy="149" rx="22" ry="23" fill="#4d1b35"/><ellipse cx="120" cy="159" rx="15" ry="9" fill="#ff697e"/><ellipse cx="120" cy="134" rx="6" ry="4" fill="#fa736a"/>':
  sp==='dog'?'<path d="M107 148Q114 156 120 148Q126 156 133 148" fill="none" stroke="#5c3114" stroke-width="4"/><path d="M113 151Q120 168 127 151Z" fill="#ff738a" stroke="#d94e67" stroke-width="2"/><path d="M112 136Q120 132 128 136Q120 146 112 136Z" fill="#472310"/>':
  sp==='fox'?'<path d="M106 146Q120 160 134 146" fill="none" stroke="#59221c" stroke-width="4"/><path d="M113 136Q120 133 127 136L120 144Z" fill="#2d1d38"/>':
  sp==='cat'?'<path d="M106 144Q113 153 120 145Q127 153 134 144" fill="none" stroke="#4f356e" stroke-width="4"/><path d="M115 137H125L120 143Z" fill="#ff73a6"/>':
  '<path d="M104 138Q120 145 136 138C136 168 104 168 104 138Z" fill="#6a2437"/><rect x="114" y="140" width="12" height="7" rx="2" fill="white"/><ellipse cx="120" cy="155" rx="8" ry="4" fill="#ff7680"/><ellipse cx="120" cy="134" rx="6" ry="4" fill="#fa736a"/>';
 return start+fx+decorations(kit)+`
 ${s===1&&!hood?'<g transform="translate(18 34) scale(.85)">':'<g>'}
 ${tail}
 ${s>=4?'<path d="M84 168L46 228 122 214 194 228 156 168Z" fill="'+(s===4?'#f33b5a':'#6d3bdd')+'" stroke="#fff58d" stroke-width="4"/>':''}
 ${both('<rect x="87" y="199" width="21" height="36" rx="9" fill="'+ink('fur')+'"/><rect x="74" y="217" width="42" height="21" rx="10" fill="'+ink('shoe')+'"/><path stroke="'+accent+'" stroke-width="4" d="M79 233H111"/>')}
 <rect x="78" y="156" width="84" height="62" rx="23" fill="${hood?ink('coat'):ink('sun')}"/>
 ${s===2&&!shout?'<g transform="translate(240 0) scale(-1 1)">'+sideArm+'</g><path d="M92 193L61 185" stroke="'+fabric+'" stroke-width="21"/>':both(sideArm)}
  ${uniforms[coat-123]|| (hood?'<path d="M86 168Q120 199 154 168M101 177V191M139 177V191" fill="none" stroke="#fff" stroke-width="4"/>'+pos(120,196,emb,accent,.82):'<ellipse cx="120" cy="195" rx="21" ry="20" fill="'+belly+'"/>')}
 </g>
 <g class="bunnyHead">${ears}
 ${headset?'<path d="M46 120C40 26 200 26 194 120" stroke="'+ink('night')+'" stroke-width="17" fill="none"/><path d="M83 63Q120 45 157 63" fill="none" stroke="'+accent+'" stroke-width="5"/>':''}
 <rect x="51" y="71" width="138" height="101" rx="${s===1?47:32}" fill="${ink('sun')}" stroke="${furStroke}" stroke-width="3"/>
 <path d="M73 88Q80 78 102 78" stroke="#fff7a5" stroke-width="5" opacity=".6" fill="none"/>
 ${faceMark}
 ${shout?both(eye+'<path d="M73 102L102 114" stroke="#49203a" stroke-width="8"/>'):s===2?eye+'<path d="M161 114L141 125 161 134" stroke="#512336" stroke-width="8" fill="none"/>':both(eye)}
 ${mouthNose}
 ${headset?both(headphones):''}
 ${item[shout?5:hat]||(s>=4?item[2]:'')}
 </g>
 ${shout?both('<circle cx="47" cy="170" r="19" fill="'+ink('sun')+'"/>'):s===2?'<g fill="'+ink('sun')+'" transform="rotate(-21 56 184)"><rect x="42" y="151" width="13" height="34" rx="7"/><rect x="61" y="152" width="13" height="34" rx="7"/><circle cx="57" cy="185" r="17"/></g>':''}
 ${shout?"":accessory(kit)}</svg>`
}
const scenery=`<svg class="land" viewBox="0 0 380 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <g fill="#ffe583">${Array.from({length:32},(_,i)=>`<circle cx="${i*73%377}" cy="${i*i*19%165}" r="${i%3*.6+.6}"/>`).join('')}
 <path d="M57 52l3 10 10 3-10 3-3 10-3-10-10-3 10-3ZM322 104l3 10 10 3-10 3-3 10-3-10-10-3 10-3Z"/></g>
 <g transform="rotate(-25 300 63)"><circle cx="300" cy="63" r="22" fill="#ff9678"/><ellipse cx="300" cy="63" rx="37" ry="6" stroke="#ffdc94" fill="none" stroke-width="4"/></g>
 <path fill="#484493" d="M0 105H32V126H51V110H75V140H94V153H280V129H307V143H341V95H368V115H380V250H0Z"/>
 <path fill="#272d66" d="M0 138H40V161H66V149H89V183H307V161H334V146H380V250H0Z"/>
 <path stroke="#868afa" stroke-width="5" stroke-dasharray="6 8" d="M0 151H35M342 161H380M0 163H35"/>
 <ellipse cx="190" cy="191" rx="131" ry="19" fill="#46368e" stroke="#8ef6fc" stroke-width="4"/></svg>`;
function btn(label,action,cls=''){return `<button class="${cls}" onclick="${action}">${label}</button>`}
function panel(s){return '<section class="panel">'+s+'</section>'}
function world(html){show(html);document.documentElement.classList.add('ww')}
function birthday(){return data.birthday===day().slice(5)}
function titles(){return ['영어 탐험가',...wardrobe.filter((v,i)=>v[1]===8&&data.owned.includes(i)).map(v=>v[0]),...(data.best>=5?['콤보 달인']:[]),...(allLearned()>=30?['단어왕']:[]),...(data.alias&&data.best>=10?['전설의 '+data.alias]:[])]}
function lobby(){
 taps=0;
 const d=data.days[day()]||{n:0,solo:0,fix:0};
 const done=Math.min(30,d.n);
 const gift=birthday()&&data.gift.slice(0,4)!==day().slice(0,4);
 if(gift){data.gift=day();data.coins+=1021;if(!data.owned.includes(4))data.owned.push(4);const k=gear();k[0]=4;data.outfit=k;data.wear=0;save()}
 const curAct=actInfo(),curPet=petInfo(),xp=petXp(),nextLv=tierLevels[stage()+1];
 const nextAct=actsList.find(a=>a.id===activeAct+1);
 const nextHint=nextAct&&nextAct.ready&&!actUnlocked(nextAct.id)?' · '+nextAct.id+'막 해금 '+learned()+'/'+actUnlockTarget(activeAct):'';
 world(`<div class="verTag">${appVersion}</div><div class="flex"><div class="logo" style="user-select:none;-webkit-user-select:none;-webkit-touch-callout:none"><b>WOOJIN</b> WORLD</div><div class="pills"><span>🔥 ${streak()}</span><span>🪙 ${data.coins}</span></div></div>
 <div class="actBar"><div class="actBarInfo"><b>${curAct.emoji} ${curAct.title}</b><small>${curAct.subtitle}${nextHint}${previewActsOn()?' · 미리보기 ON':''}</small></div>${btn('🗺️ 막·펫 선택',"view('acts')",'gold')}</div>
 ${quiet?panel('저장 공간을 확인해 줘. 기록이 저장되지 않을 수 있어.'):''}
 <div class="skybox">${scenery}${effects(gear())}<div class="speech" id="say">${birthday()?'우진아, 생일 축하해! 🎂':stage()?'우진아! 오늘도 달려보자!':'Lv. 5가 되면 알이 부화해!'}</div>
 ${btn(rabbit(),'poke()','pet')}<div class="player"><div class="flex"><b>Lv. ${level()}　${curPet.name} <small> · ${esc(titles().includes(data.title)?data.title:titles()[0])}</small></b><small>${xp%100} / 100 XP</small></div><div style="font-size:12px;color:#9af6ee">${tier()} · ${nextLv?`다음 진화까지 ${(nextLv-1)*100-xp} XP`:"최종 진화"}</div><div class="track2"><i style="width:${xp%100}%"></i></div></div></div>
 ${birthday()?panel('🎉 생일 한정 모자와 1,021코인 지급 완료!<p>'+esc(data.letter||'우진아, 사랑해! 오늘은 네가 주인공이야.')+'</p>'):''}
 <div class="tiles">${btn('▶　'+curAct.id+'막 모바일 시험 시작','setup(2)','gold primaryTile')}
 ${[['📚','단어카드','setup(1)'],['👾','보스 배틀',"view('battle')"],['📕','오답노트 '+weak().length,"view('errors')"],['📝','시험지 생성','paper()'],['🏆','기록 · 업적',"view('stats')"],['🎁','가족 보상',"view('rewards')"],anyPetHatched()?[curPet.emoji,'펫 상점',"view('shop')"]:['🔒','상점 · Lv. 5','locked'],['🎯',done===30?'오늘 미션 완료 ✓':'남은 '+(30-done)+'문제 풀기','dailyQuiz()']].map(([icon,name,fn])=>fn==='locked'?'<button disabled aria-label="레벨 5에 상점 열림"><span>🔒</span>상점 · Lv. 5</button>':btn('<span>'+icon+'</span>'+name,fn)).join('')}</div>
 ${panel(`<div class="flex"><b>오늘의 미션</b><small>${done} / 30문제</small></div><div class="track2"><i style="width:${done*100/30}%"></i></div><p>${done===30?'✓ 우진아, 오늘 목표 달성! 이제 쉬어도 좋아.':'오늘은 30문제만! '+(30-done)+'문제 남았어.'}</p>`)}
 ${panel(`<b>${masteryGoal()}</b><div class="track2"><i style="width:${learned()*100/words.length}%"></i></div>`)}<section id="installPanel"></section><p style="text-align:center;margin:18px"><a style="color:#c4cde4" href="./classic/">기존 영어 단어장 열기 ↗</a></p>`);installPanel();if(gift)celebrate();if(location.hash!=="#parent")evolution()
}
function dailyQuiz(){
 const n=30-(data.days[day()]?.n||0);
 if(n<=0){flash('오늘 목표를 모두 달성했어!');return}
 const retryList=weak().slice(0,n);
 const pool=shuffled(words.filter(w=>!retryList.includes(w)&&!mastered(w)));
 const list=[...retryList,...pool];
 mode=2;
 start([...list,...shuffled(words.filter(w=>!list.includes(w)))].slice(0,n))
}
function celebrate(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 for(let i=0;i<42;i++){
  const bit=document.createElement('i');
  bit.style.cssText='position:fixed;pointer-events:none;z-index:90;top:-15px;left:'+Math.random()*100+'%;width:9px;height:14px;background:'+['#ffdb39','#fa8b54','#93ffee'][i%3];
  document.body.append(bit);
  bit.animate([{transform:'translateY(0)'},{transform:'translateY(105vh) rotate(720deg)'}],{duration:1600+Math.random()*1800,delay:Math.random()*600}).onfinish=()=>bit.remove()
 }
}
function poke(){
 const pet=app.querySelector('.skybox .pet'),say=document.getElementById('say'),curPet=petInfo();
 if(!stage()){
  taps=0;say.textContent='부화까지 '+(400-petXp())+' XP 남았어!';
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)pet.animate([{transform:'rotate(0)'},{transform:'rotate(-8deg)'},{transform:'rotate(7deg)'},{transform:'rotate(0)'}],{duration:320});
  return
 }
 const lines=['우진아, 나 불렀어?','간지러워!','또?','귀가 쫑긋!','우진아…','아직도 누르는 거야?','잠깐만…','나 지금 진지해.','우진아, 딱 한마디만…'];
 if(++taps<10){
  say.textContent=lines[taps-1];
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   pet.animate([{transform:'scale(1)'},{transform:'scale('+(1+taps*.016)+') rotate('+(taps%2?3:-3)+'deg)'},{transform:'scale(1)'}],{duration:250});
  return
 }
 taps=0;
 say.textContent='우진아, 오늘도 파이팅!';
 const first=!data.owned.includes(5);
 if(first){data.owned.push(5);save()}
 const pop=document.createElement('dialog');
 pop.id='shout';
 pop.setAttribute('aria-label',curPet.name+'의 비밀 변신');
 pop.innerHTML=`<section><small>★　비밀의 ${curPet.name}　★</small><div class="burstPet">${rabbit(true)}</div><b>공부해!!!</b><p>${first?'⚡ 번개 머리띠 획득! 상점에서 장착해 봐.':'우진아, 한 문제만 더 해 볼까?'}</p><button autofocus>알았어, ${curPet.name}!</button></section>`;
 document.body.append(pop);
 pop.addEventListener('close',()=>pop.remove(),{once:true});
 pop.querySelector('button').onclick=()=>pop.close();
 pop.showModal();chime()
}
function actsPanel(){
 const ready=actsList.filter(a=>a.ready);
 const soon=actsList.filter(a=>!a.ready);
 const cards=ready.map(a=>{
  const open=actUnlocked(a.id),isAct=activeAct===a.id,isPet=activePetAct===a.id;
  const total=actWords(a.id).length,done=actLearned(a.id),pct=Math.round(done*100/total);
  const lv=petLevel(a.id),st=petStage(a.id),tName=tier(a.id);
  const prevTotal=a.id>1?actWords(a.id-1).length:0,prevDone=a.id>1?actLearned(a.id-1):0,prevTarget=a.id>1?actUnlockTarget(a.id-1):0;
  const thumb=rabbit(false,open?st:0,Array(14).fill(0),a.id);
  return panel(`<div class="actCard${open?'':' locked'}${isAct?' current':''}">
   <div class="actThumb">${thumb}</div>
   <div class="actBody">
    <div class="flex"><b>${a.emoji} ${a.title}</b><small>${open?'Lv.'+lv:'🔒 잠김'}</small></div>
    <p>${a.subtitle} · ${open?tName:'이전 막 80% 달성 시 해금'}</p>
    ${open?`<div class="track2"><i style="width:${pct}%"></i></div><small>마스터 ${done} / ${total} (${pct}%)</small>
     <div class="actBtns">${btn(isAct?'✓ 공부 중':'이 막 공부하기','switchAct('+a.id+')',isAct?'gold':'')}${btn(isPet?'★ 대표 펫':'대표 펫 세우기','selectLobbyPet('+a.id+')','')}</div>`
    :`<div class="track2"><i style="width:${Math.min(100,prevDone*100/Math.max(1,prevTarget))}%"></i></div><small>${a.id-1}막 마스터 ${prevDone} / ${prevTarget} (80% 필요)</small>`}
   </div></div>`);
 }).join('');
 const roadmap=panel(`<h3>🚀 5~10막 펫 도감 (곧 열려요!)</h3><p>앞으로 더 많은 펫과 초등~중학 필수 단어가 차례대로 열릴 예정이야!</p>
  <div class="soonGrid">${soon.map(a=>`<div class="soonCard"><span>${a.emoji}</span><b>${a.title}</b><small>${a.subtitle}</small></div>`).join('')}</div>`);
 return panel(`<p>각 막은 16단원(240단어)과 전용 펫으로 이루어져 있어. 이전 막 단어를 <b>80%(192단어)</b> 마스터하면 다음 막과 새 펫 알이 열려!${previewActsOn()?'<br><b style="color:#ffdf49">※ 부모님 설정에서 미리보기가 켜져 있어 2~4막을 바로 체험할 수 있어요.</b>':''}</p>`)+cards+roadmap;
}
const panels={acts:['막 · 펫 선택',actsPanel],stats:['기록 · 업적',report],shop:['펫 상점',shop],errors:['오답노트',errors],family:['부모님 설정',family],rewards:['가족 보상',rewards],battle:['보스 배틀',arena]};
function view(id){
 if(id==='shop'&&!anyPetHatched()){screenName='home';lobby();return}
 go(id);world('<div class="flex">'+btn('‹ 첫 화면','goBack()')+'<h2>'+panels[id][0]+'</h2></div><div id="content"></div>');
 if(id==='shop'){tryOn=null;category=4}
 if(id==='battle'){fight=null;combo=0}
 redraw()
}
function redraw(){const node=document.querySelector('#content');if(node&&panels[screenName])node.innerHTML=panels[screenName][1]()}
function report(){
 const now=new Date(),date=new Date(now.getFullYear(),now.getMonth()+month,1);
 const first=date.getDay(),count=new Date(date.getFullYear(),date.getMonth()+1,0).getDate();
 const total=Object.values(data.days).reduce((v,d)=>[v[0]+d.n,v[1]+d.right],[0,0]);
 const totMaster=allLearned(),totWords=allWords().length;
 const rank=['브론즈','실버','골드','다이아','마스터','레전드'][[30,60,120,180,240].filter(n=>totMaster>=n).length];
 return panel(`<h3>🏅 ${rank} · 전체 누적 마스터 ${totMaster} / ${totWords}</h3><p>${actInfo().emoji} 현재 ${actInfo().title} 마스터 ${learned()} / ${words.length}</p><p>총 ${total[0]}문제 · 정답 ${total[1]}개 · 최고 ${data.best}연속 정답</p>
 <p>출석 ${Object.keys(data.days).length}일 · 현재 ${streak()}일 연속 · 보스 ${data.boss}회 격파</p>
 <p>⭐ 성장 1단계 ${words.filter(w=>growth(w)===1).length}개 · ⭐⭐ 성장 2단계 ${words.filter(w=>growth(w)===2).length}개</p><p>정답은 10 XP와 3코인, 힌트 정답은 3 XP와 1코인. 같은 날에도 힌트 없이 3번 맞히면 마스터! 틀려도 모은 별은 유지돼.</p>`)+
 panel(`<div class="flex">${btn('‹','month--;redraw()')}<b>${date.getFullYear()}년 ${date.getMonth()+1}월</b>${btn('›','month=Math.min(0,month+1);redraw()')}</div>
 <div class="days">${[...'일월화수목금토'].map(x=>'<b>'+x+'</b>').join('')}${'<span></span>'.repeat(first)}${Array.from({length:count},(_,i)=>{date.setDate(i+1);return '<span class="'+(data.days[day(date)]?'earned':'')+'">'+(i+1)+'</span>'}).join('')}</div>`)+
 familyPanel()+
 panel('<p>레벨, 학습 시간, 오답과 아이템이 담긴 파일이야. 가족에게만 보내 줘.</p>'+btn('학습 요약 공유','shareSummary()','wide'))+
 panel('<h3>우진이의 칭호</h3>'+titles().map((t,i)=>btn(esc(t),'data.title=titles()['+i+'];save();redraw()',data.title===t?'wide gold':'wide')).join('')+'<p>5연속 정답 · 30개 마스터 · 별명 설정 후 10연속 정답으로 새 칭호를 열어 봐.</p>')+
 panel('<h3>'+masteryGoal()+'</h3><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">'+Array.from({length:24},(_,i)=>{const goal=(i+1)*10;return '<span style="text-align:center;padding:7px 0;border-radius:8px;background:'+(goal<=learned()?'#ffdc54;color:#10152c':'#334470;color:white')+'">'+(goal<=learned()?'✓ ':'')+goal+'</span>'}).join('')+'</div>')
}
function errors(){
 const list=weak();
 return panel('<p>다시 힌트 없이 맞히면 이 목록에서 빠져. 같은 뜻 △는 오답에 포함하지 않아.</p>'+(list.length?btn('오답 '+list.length+'개 다시 풀기','reviewWeak()','gold wide'):'아직 복습할 오답이 없어!'))+
 list.map(w=>panel('<div class="flex"><b>'+esc(w.en)+'</b><small>Unit '+w.u+' · 오답 '+stats(w).miss+'회</small></div>'+esc(w.ko))).join('')
}
function reviewWeak(){mode=2;start(weak())}
const cats=['얼굴','헤드폰','의상','날개','발판','날씨','반짝이','손 소품','칭호','펫','배경','가슴 배지','발자국','목 장식'];
const extras=[
 ['오리 튜브','구름 침대','용암 지대','별의 고리','얼음 조각','무지개 도로','초코 도넛','수련 잎','달 표면','피자 파티'],
 ['함박눈','여름비','벚꽃비','은행잎','유성우','오로라','비눗방울','별사탕 비','코인 샤워','솜털 눈'],
 ['황금 반짝이','네온 하트','음표 파티','번개 폭주','다이아 샤워','푸른 불꽃','무지개 별','꿈의 나비','버그 픽셀','용의 불씨'],
 ['빛의 검','버블 블래스터','마법 지팡이','당근 망치','별빛 광선총','무지개 검','아이스크림','골든 트로피','토끼 요술봉','번개 도끼','수박 부채','우주 물총','롤리팝','게임 패드','황금 열쇠'],
 ['당근 부자','서버의 귀요미','숙제 탈출러','슈퍼 점프왕','빛의 속도','별빛 수집가','밈 연구소장','지구 방위대','우주 랭커','최종 보스','미션 천재','전설의 게이머'],
 ['노란 병아리','쪼꼬 햄스터','유령 친구','공룡 대장','초록 슬라임','미니 로봇','아기 용','우주 고양이','고래 친구','꼬마 문어'],
 ['딸기 노을','심해 탐험','숲속 캠프','사이버 시티','보라 성운','얼음 왕국','황금 사막','자정의 달'],
 ['불꽃','하트','왕별','클로버','스마일','다이아','번개왕','달토끼'],
 ['별똥별','고양이 발','작은 하트','픽셀 블록','번개 자국','눈꽃'],
 ['빨간 스카프','레인보우 리본','금메달','딸기 나비넥타이','검정 넥타이','민트 스카프']
];
const signs=['🦆☁🌋🪐🧊🌈🍩🪷🌙🍕','❄╱🌸🍂☄✧◯🍬🪙❅','✦♥♫ϟ◆🔥★🦋▪✹','🗡🫧⭐🥕🔫🌈🍦🏆🐰🪓🍉💧🍭🎮🔑','🥕😍🚀🦘⚡🌟🧪🌎🪐👾🏆👑','🐥🐹👻🦖🟢🤖🐲🐱🐳🐙','🌅🌊🌲🌆🌌❄🏜🌙','🔥♥★🍀☺♦ϟ🐰','✦🐾♥▪ϟ❆','🧣🎀🏅🎀👔🧣'];
const hues=['#ffd438','#ff739c','#99faff','#ff9537','#a287ff','#56ffd7','#ff5b49','#ffb6fb','#79aaff','#a5ef63'];
extras.forEach((names,k)=>names.forEach((name,j)=>wardrobe.push([name,k+4,[12,20,35,45,60,85,105,130,155,180,210,250,290,320,390][j],hues[(j+k)%10],Array.from(signs[k])[j],j])));
const itemAt=(kit,n)=>wardrobe[kit[n]||0];
wardrobe.push(['야구 유니폼',2,40,'#fbfcff','⚾'],['태권도 도복',2,65,'#eeeeff','🥋'],['우주복',2,95,'#c6e9ff','🚀'],['해적 선장',2,130,'#b13b44','☠'],['용 비늘 갑옷',2,190,'#16ab89','🐉'],['왕실 예복',2,220,'#6538ba','👑']);
const listed=()=>wardrobe.slice(1).filter(v=>v[2]>0).length;
function decorations(kit){
 const [, , ,color,icon,j]=itemAt(kit,4);
 const floor=kit[4]?`<ellipse cx="120" cy="242" rx="85" ry="12" fill="${color}" stroke="#fff" stroke-width="3"/><ellipse cx="120" cy="241" rx="66" ry="7" fill="#342964" opacity=".6"/>${j===0?'<g fill="#ffd82e" stroke="#c97419" stroke-width="2"><circle cx="57" cy="222" r="20"/><ellipse cx="38" cy="230" rx="12" ry="5" fill="#ff8732"/><circle cx="51" cy="217" r="3" fill="#211d36"/></g>':symbol(icon,49,234,32,color)}`:'';
 const trail=kit[12]?Array.from({length:5},(_,i)=>symbol(itemAt(kit,12)[4],78+i*23,247,12,itemAt(kit,12)[3],'twinkle')).join(''):'';
 return floor+trail
}
function symbol(icon,x,y,size,color,cls=''){
 return `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${color}" class="${cls}">${icon}</text>`
}
function accessory(kit){
 let art='';
 const [, , ,color,icon,j]=itemAt(kit,7);
 if(kit[7]){
  let shape=symbol(icon,0,-22,40,color);
  if([1,4,11].includes(j))shape=`<g stroke="#191c4b" stroke-width="3"><rect x="-5" y="-17" width="14" height="26" rx="6" fill="#53588d"/><rect x="-18" y="-34" width="49" height="24" rx="12" fill="${color}"/><rect x="22" y="-37" width="13" height="30" rx="6" fill="#a5f6ff"/><circle cy="-22" r="8" fill="#fff"/></g>${symbol(icon,0,-16,15,color)}<circle cx="46" cy="-27" r="6" fill="none" stroke="${color}" stroke-width="3"/>`;
  else if(j===0||j===5)shape=`<path d="M0 9V-21" stroke="#42277a" stroke-width="9"/><path d="M-7-18V-62L0-74 7-62V-18Z" fill="${color}" stroke="white" stroke-width="3"/><path d="M-14-18H14" stroke="#fa9f27" stroke-width="9"/>`;
  else if([2,3,8,9,10,12].includes(j))shape='<path d="M0 8V-40" stroke="#643783" stroke-width="7"/>'+symbol(icon,0,-31,40,color);
  art+=`<g transform="translate(163 196) rotate(23)">${shape}<circle r="11" fill="#ffcb28"/></g>`;
 }
 if(kit[9])art+=symbol(itemAt(kit,9)[4],32,207,34,'#fff','pal');
 if(kit[11])art+=symbol(itemAt(kit,11)[4],120,207,18,itemAt(kit,11)[3]);
 if(kit[13]){
  const [,,,c,,n]=itemAt(kit,13);
  const v=['#ff4134','#b961fb','#ffda27','#ff4488','#15162f','#34f4d3'][n];
  art+=`<g fill="${v}" stroke="#291b4e" stroke-width="2">${n===2?'<path d="M96 171L120 196 144 171" fill="none" stroke="#fea318" stroke-width="6"/><circle cx="120" cy="196" r="11"/>':n===4?'<path d="M114 170H126L122 182 128 197 120 205 112 197 118 182Z"/>':n===0||n===5?'<path d="M86 165H154V178H100L69 202 65 186 89 175Z"/>':'<path d="M120 176L99 164V188L120 176 141 164V188Z"/><circle cx="120" cy="176" r="6"/>'}</g>`
 }
 return art
}
function effects(kit){
 const bg=['#fb7289','#024a91','#087961','#31248d','#8316ab','#21bbd9','#dc731c','#090e38'];
 let html=kit[10]?'<div class="skyTint" style="background:linear-gradient(160deg,'+bg[itemAt(kit,10)[5]]+',transparent)"></div>':'';
 for(const slot of [5,6]){
  if(!kit[slot])continue;
  const [,,,color,icon,n]=itemAt(kit,slot);
  html+='<div class="particles" aria-hidden="true">'+Array.from({length:slot===5?18:10},(_,i)=>`<i class="${slot===5?'fall':'glitter'}" style="left:${(i*37+5)%96}%;top:${slot===5?-10:(i*43+11)%89}%;font-size:${11+i%4*3}px;color:${n===6?hues[i%10]:color};animation-delay:-${(i*.79).toFixed(2)}s;animation-duration:${slot===6?1.4+i%3*.5:2.6+i%4*.72}s">${icon}</i>`).join('')+'</div>';
 }
 return html
}
let category=4,tryOn=null;
function shop(){
 if(!anyPetHatched())return panel('Lv. 5에 열려요.');
 const kit=gear();
 if(tryOn!==null)kit[category]=tryOn;
 const chosenItem=wardrobe[tryOn];
 const displayStage=Math.max(1,stage());
 const previewTitle=category===8&&tryOn?chosenItem[0]:data.title;
 const opts=wardrobe.map((item,i)=>({item,i})).filter(({item,i})=>i&&item[1]===category);
 const cards=opts.map(({item:[name,slot,cost,c,sym],i})=>{
 const selected=slot===8?name===data.title:gear()[slot]===i;
 const owned=data.owned.includes(i);
 const badge=selected?'장착 중':owned?'보유':cost?'🪙 '+cost:i===4?'생일 한정':'비밀 아이템';
 return btn(`<span class="swatch" style="background:${c||'#514789'}">${sym||(['','🕶','👑','✧','🎉','⚡','🎀','⭐','🥽','🥷'][i]||['','🎧','👕','✦'][slot])}</span><b>${name}</b><small>${badge}</small>`,'tryOn='+i+';redraw()',tryOn===i?'highlight':'')
 }).join('');
 const own=tryOn&&data.owned.includes(tryOn);
 const equipped=own&&(category===8?data.title===chosenItem[0]:gear()[category]===tryOn);
 return `<div class="storeHead"><div class="flex"><b>🪙 ${data.coins} 코인</b><small>${listed()}종 판매 · 한정 2종</small></div>
 <div class="skybox fitting">${effects(kit)}<div class="pet">${rabbit(false,displayStage,kit)}</div>
 <div class="caption">${!stage()?'부화 후 미리보기':esc(tier())} · ${esc(previewTitle)}</div></div>
 <div class="flex">${btn('기본으로','clearKit()')}${tryOn===null?'<p>아이템을 눌러 미리 보기</p>':!own&&!chosenItem[2]?'<p>한정 아이템</p>':btn(equipped?'착용 해제':own?'장착하기':'🪙 '+chosenItem[2]+' 구매 · 장착',equipped?'clearKit()':'buy('+tryOn+')','gold')}</div></div>
 <div class="departments">${cats.map((c,i)=>btn(c,'category='+i+';tryOn=null;redraw()',i===category?'gold':'')).join('')}</div>
 <div class="merch">${cards}</div>
 ${panel('<h3>'+petInfo().emoji+' '+petInfo().name+' 진화 도감</h3>'+petTiers(activePetAct).map(([n,name],i)=>'<p>'+(stage()===i?'▶ ':level()>=n?'✓ ':'')+'Lv. '+n+'　'+name+'</p>').join(''))}`
}
function clearKit(){
 if(!anyPetHatched())return;
 if(category===8)data.title='영어 탐험가';
 else{const kit=gear();kit[category]=0;data.outfit=kit;data.wear=0}
 tryOn=null;save();redraw()
}
function buy(i){
 if(!anyPetHatched())return;
 const [name,slot,cost]=wardrobe[i];
 if(!data.owned.includes(i)){
  if(!cost)return;
  if(data.coins<cost)return flash((cost-data.coins)+'코인이 더 필요해!');
  if(!confirm(name+' · '+cost+'코인으로 살까?'))return;
  data.coins-=cost;data.owned.push(i)
 }
 if(slot===8)data.title=name;
 else{const kit=gear();kit[slot]=i;data.outfit=kit;data.wear=0}
 tryOn=null;save();redraw();chime()
}
function evolution(){
 if(!data.evolving)return;
 const eAct=Number.isInteger(data.evolving)?data.evolving:activePetAct;
 const next=petStage(eAct),p=petInfo(eAct);
 if(!next){data.evolving=false;save();return}
 const dlg=document.createElement('dialog');
 dlg.id='evolve';
 dlg.innerHTML=`<small>★　LEVEL ${petLevel(eAct)}　★</small><h2>${next===1?p.name+' 알이 부화했어!':p.name+' 진화!'}</h2><div class="before">${rabbit(false,next-1,gear(),eAct)}</div><div class="after">${rabbit(false,next,gear(),eAct)}</div><h2>${tier(eAct)}</h2><button>우진아, 같이 가자!</button>`;
 document.body.append(dlg);dlg.showModal();
 dlg.querySelector('button').onclick=()=>dlg.close();
 dlg.onclose=()=>{data.evolving=false;save();dlg.remove()};
 celebrate();chime()
}
let fight=null;
const bossUnitKey='woojinWorld.bossUnit';
function bossLabel(u){return u==='all'?'전체 랜덤':'Unit '+u}
function savedBossUnit(){
 try{
  const v=localStorage.getItem(bossUnitKey);
  if(v==='all')return 'all';
  const n=Number(v);
  if(Number.isInteger(n)&&n>=1&&n<=units.length)return n;
 }catch{}
 return 1;
}
function saveBossUnit(u){
 try{localStorage.setItem(bossUnitKey,String(u))}catch{}
}
function selectBossUnit(u){
 saveBossUnit(u==='all'?'all':Math.min(units.length,Math.max(1,Number(u)||1)));
 redraw();
}
function challenge(){
 const w=fight.list[fight.index%fight.list.length];
 const pool=shuffled(words.filter(v=>v.en!==w.en&&!senses(v.ko).some(k=>senses(w.ko).includes(k))));
 fight.w=w;fight.options=shuffled([w,...pool.slice(0,3)]);fight.choice=null;redraw()
}
function launch(nextUnit){
 const raw=nextUnit!==undefined?nextUnit:savedBossUnit();
 const unit=raw==='all'?'all':Math.min(units.length,Math.max(1,Number(raw)||1));
 saveBossUnit(unit);
 const list=shuffled(unit==='all'?words.slice():words.filter(w=>w.u===unit));
 fight={unit,index:0,hp:5,list};challenge()
}
function strike(i){
 if(!fight||fight.choice!==null)return;
 fight.choice=i;const ok=fight.options[i]===fight.w;
 if(ok)fight.hp--;
 if(!fight.hp){celebrate();data.boss++;data.coins+=20}
 record(fight.w,ok?'yes':'no',false);redraw()
}
function arena(){
 const curAct=actInfo();
 if(!fight){
  const cur=savedBossUnit();
  return panel('<h3>👾 우진이 vs 우주 슬라임 ('+curAct.id+'막)</h3><p>한글 뜻에 맞는 영어를 골라 봐. 5번 맞히면 보스 격파! 추가 보상은 20코인이야.</p>'
   +'<p class="unitLabel">'+curAct.emoji+' '+curAct.title+' · <b>'+bossLabel(cur)+'</b></p>'
   +'<div class="unitGrid" role="group" aria-label="배틀 단원">'
   +'<button class="unitAll" aria-pressed="'+(cur==='all')+'" onclick="selectBossUnit(\'all\')">🔀 전체 랜덤 (Unit 1~'+units.length+')</button>'
   +units.map((_,i)=>{const u=i+1;return '<button aria-pressed="'+(cur===u)+'" onclick="selectBossUnit('+u+')">Unit '+u+'</button>'}).join('')
   +'</div>'
   +btn('도전하기 ('+bossLabel(cur)+')','launch()','gold wide'));
 }
 if(!fight.hp){
  const isAll=fight.unit==='all';
  const next=isAll?'all':(fight.unit<units.length?fight.unit+1:'all');
  const nextLabel=isAll?'전체 랜덤 다시 도전':(fight.unit<units.length?'다음 단원 도전 (Unit '+next+')':'전체 랜덤 도전');
  const nextArg=next==='all'?"'all'":next;
  return panel('<div class="arena"><div class="bossTag">'+curAct.id+'막 · '+bossLabel(fight.unit)+' 격파!</div><h2>우진이 승리! +20코인</h2><div class="dance pet">'+rabbit()+'<span class="music">♫</span></div><h2>L을 가져가~ 🎵</h2>'+btn(nextLabel,'launch('+nextArg+')','gold wide')+btn('단원 고르기','view(\'battle\')','wide')+'</div>');
 }
 const w=fight.w;
 const tag=curAct.id+'막 · '+(fight.unit==='all'?'전체 랜덤 · Unit '+w.u:bossLabel(fight.unit));
 return panel(`<div class="arena"><div class="bossTag">${tag}</div><div class="foe">👾</div>HP ${fight.hp} / 5<div class="track2"><i style="width:${fight.hp*20}%"></i></div><h2>${esc(w.ko)}</h2>
 ${fight.choice===null?fight.options.map((v,i)=>btn(esc(v.en),'strike('+i+')','wide')).join(''):(fight.options[fight.choice]===w?'✓ 정답!':'다시 기억해 봐!')+' '+esc(w.en)+btn('다음 문제','fight.index++;challenge()','wide gold')}</div>`)
}
const metrics=['하루 10문제 이상 연속 학습일','마스터 단어','누적 학습일','마스터 10단어 묶음','보스 격파','마스터 단어'];
let timerId;
function giftBalance(i){
 const target=data.targets[i],used=data.giftUses?.[i]??(data.claimed[i]?1:0)
 let earned=0,partial=0
 if(i===0){
  let last
  for(const date of Object.keys(data.days).sort()){
   if(data.days[date].n<10)continue
   const time=Date.parse(date)
   if(time-last!==86400000)partial=0
   last=time
   if(++partial===target){earned++;partial=0}
  }
  if(last<Date.parse(ago(1)))partial=0
 }else{
  const total=progress()[i]
  earned=Math.floor(total/target);partial=total%target
 }
 const pending=data.requests[i]?1:0
 earned=Math.max(earned,used+pending)
 return {earned,used,available:earned-used-pending,partial,target}
}
function rewards(){
 return '<p>목표를 달성할 때마다 선물이 하나씩 쌓여. 모아 두고 한 장씩 써도 돼!</p>'+prizes.map((_,i)=>{
  const req=data.requests[i],{earned,used,available,partial,target}=giftBalance(i)
  return panel(`<h3>${esc(data.names[i])}</h3><b>🎁 사용 가능 ${available}개</b><p>총 ${earned}개 획득 · ${used}개 사용${req?' · 1개 확인 중':''}</p><p>${metrics[i]} · 다음 선물 ${partial} / ${target}</p><div class="track2"><i style="width:${100*partial/target}%"></i></div>`+
   (data.claimed[i]?'<p>최근 사용 · '+esc(data.claimed[i])+'</p>':'')+
   (req?'부모님 확인 중 · '+esc(req):!available?'🔒 도전 중':(i===5?'<textarea id="wish" maxlength="300" placeholder="엄마 아빠, 저는요…"></textarea>':'')+btn('1개 사용 요청하기','requestGift('+i+')','gold wide')))
 }).join('')+massage()
}
function requestGift(i){
 if(data.requests[i]||!giftBalance(i).available)return;
 const msg=i===5?document.querySelector('#wish').value.trim():'사용 요청';
 if(!msg)return flash('부탁을 적어 줘!');
 data.requestIds??={};data.requestIds[i]=crypto.randomUUID();data.requests[i]=msg;save();redraw();flash('우진아, 엄마 아빠에게 알려 줘!')
}
function approve(i){
 if(!data.requests[i])return;
 if(!confirm(data.names[i]+' 사용을 승인할까요?'))return;
 applyGift(i)
}
function applyGift(i){
 const {used}=giftBalance(i)
 data.giftUses??={}
 data.giftUses[i]=used+1
 data.redemptions=[{name:data.names[i],time:Date.now()},...(data.redemptions||[])].slice(0,20)
 data.claimed[i]=day();delete data.requests[i];delete data.requestIds?.[i];save()
 if(screenName==='rewards'||screenName==='family')redraw()
}
function startMassage(){
 if(Date.now()<data.until||massageLeft()<=0)return
 data.massagesStarted=(data.massagesStarted??(data.until?1:0))+1
 data.until=Date.now()+600000;save();redraw()
}
function massageLeft(){
 return giftBalance(3).used-(data.massagesStarted??(data.until?1:0))
}
function massage(){
 clearInterval(timerId);
 if(!(Date.now()<data.until))return massageLeft()>0?panel('남은 마사지 '+massageLeft()+'회'+btn('마사지 10분 시작','startMassage()','gold wide')):''
 timerId=setInterval(()=>{
  const node=document.querySelector('#massage');
  if(!node)return clearInterval(timerId);
  const n=Math.ceil((data.until-Date.now())/1000);
  node.textContent=n<=0?'마사지 완료! 고마워요 💛':Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
  if(n<=0){clearInterval(timerId);chime();if(massageLeft()>0)redraw()}
 },250);
 return panel('우진 회장님 마사지 <b id="massage">진행 중</b>')
}
function family(){
 return panel('<h3>가족 보상 승인</h3><p>이 기기에서 함께 확인하는 방식이에요. 별도 비밀번호는 없어요.</p>'+
 (Object.keys(data.requests).map(i=>'<p>'+esc(data.names[i])+' · '+esc(data.requests[i])+'</p>'+btn('승인','approve('+i+')','gold')+' '+btn('다시 상의하기','delete data.requests['+i+'];save();redraw()')).join('')||'대기 중인 요청이 없어요.'))+massage()+
 panel(`<form id="prefs" onsubmit="storePrefs(event)">
 <h3>우진이 맞춤 설정</h3><p>기본 별명과 생일은 공개 앱에 포함돼요. 수정한 내용과 편지는 이 기기에만 저장돼요.</p>
 <label>별명<input name="alias" maxlength="16" value="${esc(data.alias)}"></label>
 <label>생일 (월-일)<input name="birthday" placeholder="MM-DD" value="${esc(data.birthday)}"></label>
 <label>생일 편지<textarea name="letter" maxlength="1000">${esc(data.letter)}</textarea></label>
 <details><summary>보상 이름과 목표 변경</summary>${prizes.map((_,i)=>`<label>보상 ${i+1}<input name="r${i}" maxlength="45" required value="${esc(data.names[i])}"></label><label>${metrics[i]}<input type="number" min="1" max="${[7,240,9999,16,9999,240][i]}" name="n${i}" value="${data.targets[i]}" required></label>`).join('')}</details>
 <button class="wide gold">설정 저장</button></form>
 ${btn('효과음 '+(data.sound?'켜짐':'꺼짐'),'data.sound=!data.sound;save();chime();redraw()','wide')}
 ${btn('잠긴 막 미리보기 (부모님 테스트) '+(previewActsOn()?'켜짐':'꺼짐'),'togglePreviewActs()','wide')}`)+
 panel('<h3>기록과 개인 설정</h3><p>브라우저 데이터를 지우거나 기기를 바꾸기 전에 백업하세요. 백업 파일에는 개인 설정과 편지가 포함돼요.</p>'+btn('백업 파일 저장','backup()','wide')+'<label>설정 또는 백업 파일 불러오기<input type="file" accept=".json,application/json" onchange="restore(this.files[0])"></label>')
}
function validDate(s){return !s||(/^\d\d-\d\d$/.test(s)&&day(new Date('2000-'+s+'T12:00:00')).slice(5)===s)}
function storePrefs(e){
 e.preventDefault();const f=new FormData(e.target);
 if(!validDate(f.get('birthday')))return flash('생일을 MM-DD로 입력해 주세요.');
 for(const k of ['alias','birthday','letter'])data[k]=f.get(k).trim();
 prizes.forEach((v,i)=>{data.names[i]=f.get('r'+i).trim()||v;data.targets[i]=+f.get('n'+i)});
 save();flash('설정을 저장했어요.')
}
function backup(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='woojin-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
async function restore(file){
 if(!file)return;
 try{
  const v=JSON.parse(await file.text());
  if(typeof v.alias!=='string'||typeof v.birthday!=='string'||!validDate(v.birthday))throw Error();
  if(v.version===undefined){data.alias=v.alias.slice(0,16);data.birthday=v.birthday}
  else{
   if(v.version!==1||typeof v.gift!=='string'||!Array.isArray(v.owned)||!Array.isArray(v.names)||v.names.length!==6||!Array.isArray(v.targets)||v.targets.length!==6||!['log','days','requests','claimed'].every(k=>v[k]&&typeof v[k]==='object')||!Object.keys(v.requests).every(k=>/^[0-5]$/.test(k))||!Object.values(v.log).every(r=>Array.isArray(r.hits))||!['xp','coins','boss','best','wear'].every(k=>Number.isSafeInteger(v[k])&&v[k]>=0)||!v.targets.every(n=>Number.isSafeInteger(n)&&n>0)||!Object.values(v.days).every(d=>['n','right','solo','fix'].every(k=>Number.isSafeInteger(d[k]))))throw Error();
   if(!confirm('현재 기록을 백업 파일 내용으로 교체할까요?'))return;
   data=loadProfile(v);paused=null
  }
  save();redraw();flash('불러오기 완료!')
 }catch{flash('파일을 확인해 주세요.')}
}

// A separate entry point, not authentication.
if(location.hash==='#parent'){
 window.addEventListener('DOMContentLoaded',()=>view('family'),{once:true})
}
window.addEventListener('hashchange',()=>{
 if(location.hash==='#parent')location.reload()
});

// The hidden reward uses item 5 as its only discovery flag.
function resetRabbit(){
 if(!data.owned.includes(5)){
  taps=0;flash('이 기기에서는 아직 발견하지 않았어요.');return
 }
 if(!confirm('이 기기의 번개 머리띠만 회수하고 우진토끼를 첫 발견 상태로 돌릴까요? 학습 기록과 코인은 유지됩니다.'))return;
 try{
  const latest=JSON.parse(localStorage.getItem(dbKey));
  if(!latest||!Array.isArray(latest.owned))throw Error();
  latest.owned=latest.owned.filter(id=>id!==5);
  if(latest.outfit?.[0]===5)latest.outfit[0]=0;
  if(latest.wear===5)latest.wear=0;
  localStorage.setItem(dbKey,JSON.stringify(latest));
  location.replace(location.pathname+location.search+'#home');
  location.reload()
 }catch{flash('저장하지 못했어요. 기기의 저장 공간을 확인해 주세요.')}
}
if(location.hash==='#reset-rabbit')window.addEventListener('DOMContentLoaded',resetRabbit,{once:true});
window.addEventListener('hashchange',()=>{if(location.hash==='#reset-rabbit')location.reload()});
let logoHold;
document.addEventListener('pointerdown',e=>{
 clearTimeout(logoHold);
 if(e.target.closest('.logo')&&screenName==='home'){
  logoHold=setTimeout(()=>{if(screenName==='home')resetRabbit()},7000)
 }
});
for(const event of ['pointerup','pointercancel','scroll'])window.addEventListener(event,()=>clearTimeout(logoHold));
document.addEventListener('contextmenu',e=>{if(e.target.closest('.logo'))e.preventDefault()});

async function familyRequest(code,op,report){
 const enc=new TextEncoder(),hash=s=>crypto.subtle.digest('SHA-256',enc.encode(s+code))
 const id=Array.from(new Uint8Array(await hash('channel:')),v=>v.toString(16).padStart(2,'0')).join('')
 const key=await crypto.subtle.importKey('raw',await hash('report:'),'AES-GCM',false,['encrypt','decrypt'])
 let value
 if(op==='write'){
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(report)))
  value=btoa(String.fromCharCode(...iv,...new Uint8Array(bytes)))
 }
 const res=await fetch('https://family-progress-wj72.raremallard512.chatgpt.site/sync',{method:'POST',body:JSON.stringify({op,id,value}),referrerPolicy:'no-referrer',credentials:'omit',keepalive:true,signal:AbortSignal.timeout(15000)})
 if(!res.ok)throw Error(String(res.status))
 const body=await res.text()
 if(op!=='read'){if(body!=='ok')throw Error();return}
 const bytes=Uint8Array.from(atob(body),v=>v.charCodeAt(0))
 return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12))))
}
const channelKey='ww.family.sender'
function familyPanel(){
 const code=localStorage.getItem(channelKey)
 return panel('<h3>가족 자동 동기화</h3><p>접속 시각, 활동 시간, 진도, 오답과 아이템을 기기에서 암호화해 가족에게 공유해요. 선물 요청도 공유돼요. 코드를 아는 사람은 기록을 보고 선물을 승인할 수 있어요.</p>'+
 (code?'<p id="syncState">연결됨 · 인터넷 연결 시 자동 전송</p>'+btn('연결 코드 보기','showFamilyCode()','wide')+btn('공유 중지 · 서버 기록 삭제','unlinkFamily()','wide'):btn('가족 연결 코드 만들기','linkFamily()','wide gold')))
}
function showFamilyCode(){
 const code=localStorage.getItem(channelKey)
 if(code)prompt('부모님 리포트에 입력해 주세요. 가족 외에는 공유하지 마세요.',code.match(/.{4}/g).join('-'))
}
let sending=null,queuedReport=null,stopping=false
function syncState(msg){const p=document.getElementById('syncState');if(p)p.textContent=msg}
window.sendProgress=function(r){
 const code=localStorage.getItem(channelKey)
 if(!code||!r||stopping)return
 queuedReport=r
 if(sending)return
 sending=(async()=>{
  while(queuedReport&&!stopping&&code===localStorage.getItem(channelKey)){
   const latest=queuedReport;queuedReport=null
   try{await familyRequest(code,'write',latest);syncState('전송 완료 · '+new Date().toLocaleTimeString('ko-KR'))}
   catch{queuedReport=queuedReport||latest;syncState('전송 대기 중 · 연결되면 다시 시도해요');break}
  }
 })().finally(()=>{sending=null})
}
setInterval(()=>{if(queuedReport&&!sending)window.sendProgress(queuedReport)},30000)
function linkFamily(){
 if(!confirm('학습 요약과 선물 요청을 공유하고 연결된 가족의 승인을 받을까요?'))return
 const code=Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b%32]).join('')
 localStorage.setItem(channelKey,code);redraw()
 window.sendProgress({...JSON.parse(localStorage.getItem('ww.summary.1')),gifts:rewardSummary(),history:data.redemptions||[]})
 showFamilyCode()
}
async function unlinkFamily(){
 if(!confirm('자동 공유를 중지하고 서버의 요약을 삭제할까요? 이 기기의 학습 기록은 유지돼요.'))return
 const code=localStorage.getItem(channelKey)
 stopping=true;queuedReport=null;await sending
 try{await familyRequest(code,'remove');localStorage.removeItem(channelKey);redraw();flash('연결을 해제했어요')}
 catch{alert('삭제하지 못했어요. 연결이 유지돼요. 인터넷 연결을 확인하고 다시 시도해 주세요.')}
 finally{stopping=false}
}

function rewardSummary(){
 return prizes.map((_,i)=>{
  const request=data.requests[i]||''
  return {name:data.names[i],...giftBalance(i),request,id:request?data.requestIds?.[i]:'',last:data.claimed[i]||''}
 })
}
function ensureRequestIds(){
 data.requestIds??={}
 let changed=false
 for(const i of Object.keys(data.requests)){
  if(!data.requestIds[i]){data.requestIds[i]=crypto.randomUUID();changed=true}
 }
 if(changed)save()
}
let pollingGifts=false
async function pollGifts(){
 const code=localStorage.getItem(channelKey)
 if(!code||stopping||pollingGifts||document.hidden)return
 pollingGifts=true
 try{
  for(const i of Object.keys(data.requests)){
   const id=data.requestIds?.[i]
   if(!id)continue
   const queue=code+':gift:'+id
   const decision=await familyRequest(queue,'read').catch(()=>null)
   if(!decision||decision.id!==id||decision.action!=='approve'||decision.index!==+i)continue
   if(stopping||localStorage.getItem(channelKey)!==code||!data.requests[i]||data.requestIds[i]!==id)continue
   const saved=JSON.parse(localStorage.getItem(dbKey))
   if(!saved?.requests?.[i]||saved.requestIds?.[i]!==id)continue
   applyGift(i)
   flash('🎁 '+data.names[i]+' 승인 완료!')
   familyRequest(queue,'remove').catch(()=>{})
  }
 }finally{pollingGifts=false}
}
ensureRequestIds()
setInterval(pollGifts,15000)
document.addEventListener('visibilitychange',pollGifts)
addEventListener('online',pollGifts)
setTimeout(pollGifts,100)

;(()=>{
 const key='ww.summary.1'
 let last=Date.now(),active=last,opened=last,seconds=0,date=day()
 function snapshot(){
  try{
   if(quiet)return
   const now=Date.now()
   if(date!==day()){date=day();seconds=0}
   const prev=JSON.parse(localStorage.getItem(key)||'{}')
   const days=Object.entries(data.days).sort(([a],[b])=>b.localeCompare(a))
   const result={version:'ww-report-1',date,opened,time:now,
    stages:[1,2].map(n=>words.filter(w=>growth(w)===n).length),
    seconds:(prev.date===date?prev.seconds||0:0)+Math.floor(seconds),
    level:level(),tier:tier(),xp:data.xp,coins:data.coins,master:learned(),count:words.length,
    days:days.slice(0,30).map(([k,d])=>[k,d.n,d.right]),total:days.reduce((n,[,d])=>n+d.n,0),
    streak:streak(),weak:weak().map(w=>w.en),items:data.owned.filter(Boolean).map(i=>wardrobe[i]?.[0]).filter(Boolean)}
   localStorage.setItem(key,JSON.stringify(result))
   seconds%=1
   if(localStorage.getItem(channelKey))window.sendProgress({...result,gifts:rewardSummary(),history:data.redemptions||[]})
  }catch{}
 }
 function tick(){
  const now=Date.now()
  if(!document.hidden&&screenName==='study'&&!showingScore&&now-active<45000&&now-last<12000)seconds+=(now-last)/1000
  last=now
 }
 for(const event of ['pointerdown','keydown','input'])addEventListener(event,()=>{tick();active=Date.now()})
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)opened=active=last=Date.now()
  snapshot()
 })
 addEventListener('online',snapshot)
 addEventListener('pagehide',snapshot)
 addEventListener('wwsaved',()=>queueMicrotask(snapshot))
 setInterval(()=>{tick();if(seconds>=5||date!==day()&&!document.hidden)snapshot()},5000)
 if(!document.hidden)snapshot()
})()
async function shareSummary(){
 try{
  const report=localStorage.getItem('ww.summary.1')
  if(!report)throw Error()
  const file=new File([report],'progress-'+day()+'.json',{type:'application/json'})
  if(navigator.canShare?.({files:[file]})){
   try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}
  }
  const a=document.createElement('a')
  a.href=URL.createObjectURL(file);a.download=file.name;a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }catch{flash('요약을 저장할 수 없어요. 저장 공간을 확인해 줘.')}
}
