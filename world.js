'use strict';
const dbKey='woojinWorld.v1';
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const day=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function ago(n){let d=new Date();d.setDate(d.getDate()-n);return day(d)}
const keyOf=w=>w.u+':'+w.en;
const prizes=['오늘 메뉴 결정권','게임 시간 20분 추가권','간식 선택권','다리 마사지 10분 이용권','오늘 하루 집안일 면제권','엄마 아빠한테 부탁하기'];
const fresh=()=>({version:1,xp:0,coins:0,days:{},log:{},best:0,boss:0,owned:[0],wear:0,claimed:{},requests:{},names:prizes.slice(),targets:[7,100,7,3,5,240],profileDefaults:1,alias:'조쫄쫄',birthday:'10-21',letter:'',gift:'',title:'영어 탐험가',sound:false});
function loadProfile(saved){
 const defaults=fresh();
 const merged={...defaults,...saved};
 if(!saved.profileDefaults){
  merged.alias ||= defaults.alias;
  merged.birthday ||= defaults.birthday;
 }
 return merged;
}
let data=fresh(),combo=0,usedHint=false,taps=0,month=0,toastId,quiet=false;
try{const saved=JSON.parse(localStorage.getItem(dbKey));if(saved?.version===1)data=loadProfile(saved)}catch{quiet=true}
function save(){try{localStorage.setItem(dbKey,JSON.stringify(data))}catch{quiet=true;flash('저장 공간을 확인하고 기록을 백업해 줘.')}}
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
const level=()=>1+Math.floor(data.xp/100);
const tiers=[[1,'알에서 깬 우진토끼'],[5,'아기 우진토끼'],[10,'선글라스 우진토끼'],[20,'근육 우진토끼'],[30,'황금 우진토끼'],[50,'각성한 우진토끼'],[100,'우주 최강 우진토끼']];
const tier=()=>tiers.filter(t=>level()>=t[0]).at(-1)[1];
const stats=w=>data.log[keyOf(w)];
const mastered=w=>stats(w)?.hits.length>=3;
const learned=()=>words.filter(mastered).length;
const weak=()=>words.filter(w=>stats(w)?.miss>0&&!stats(w).fixed).sort((a,b)=>stats(b).miss-stats(a).miss);
function streak(){
 let n=data.days[day()]?0:1,k=0;
 while(data.days[ago(n++)])k++;
 return k
}
function progress(){
 const counts=Object.values(data.days);
 return [Array.from({length:7},(_,i)=>data.days[ago(i)]).filter(v=>v?.n>=10).length,learned(),counts.length,units.filter((_,i)=>words.filter(w=>w.u===i+1).every(mastered)).length,data.boss,learned()]
}
function record(w,status,hint){
 const now=day(),prev=level();
 const d=data.days[now]??={n:0,right:0,solo:0,fix:0};
 const s=data.log[keyOf(w)]??={hits:[],miss:0,fixed:false};
 d.n++;s.last=now;
 const yes=status==='yes',fix=yes&&!hint&&s.miss&&!s.fixed;
 let msg='';
 if(yes){
  d.right++;combo++;const best=combo>data.best;
  data.best=Math.max(data.best,combo);
  if(!hint){
   d.solo++;if(s.hits.length<3&&!s.hits.includes(now))s.hits.push(now);
   if(fix){s.fixed=true;d.fix++}
  }
  data.xp+=hint?3:10;data.coins+=hint?1:3;
  if(combo===1)msg='역시 우진이!';
  if(combo===5)msg='우진이 오늘 폼 좋은데?';
  if(combo===10)msg='산세부!!!! 🔥';
  if(best&&combo>1&&data.alias&&!msg)msg=data.alias+' 폼 미쳤다!';
  if(fix&&!msg)msg='역시 해낼 줄 알았어 우진아!';
  chime()
 }else{
  combo=0;
  if(status==='no'){s.miss++;s.fixed=false;s.hits=[]}
 }
 save();if(level()>prev)msg+='  LV. '+level()+' 달성!';
 if(msg)flash(msg)
}
function rabbit(shout=false){
 const lv=level(),wear=shout?5:data.wear;
 return `<svg viewBox="0 0 200 180" role="img" aria-label="우진토끼">
 <ellipse cx="100" cy="169" rx="76" ry="9" fill="#111833" opacity=".5"/>
 ${lv>=50||wear===3?'<path fill="#9efaea" d="M34 142L9 71 40 91 32 16 81 56 104 4 131 55 177 24 162 96 193 73 166 155Z"/>':''}
 <g stroke="#1a1738" stroke-width="5" stroke-linejoin="round" fill="${lv>=30?'#ffb912':'#ffda34'}">
 <path d="M53 63L39 17 47 7 69 5 81 16 88 61M114 60L120 14 133 5 153 8 161 19 148 68"/>
 <path stroke="#ff937a" stroke-width="11" d="M59 19L68 51M141 20L134 51"/>
 <rect x="62" y="110" width="76" height="54" rx="19"/>
 <path fill="#fff7d6" stroke="none" d="M80 162V142Q100 120 120 142V162Z"/>
 <rect x="48" y="147" width="43" height="22" rx="9"/><rect x="109" y="147" width="43" height="22" rx="9"/>
 <path d="M62 116Q20 97 29 123L47 141Q65 152 70 128M137 117Q180 97 171 123L153 141Q135 152 130 128" stroke-width="${lv>=20?9:5}"/>
 <rect x="36" y="45" width="128" height="80" rx="23"/>
 <path d="M43 102Q46 119 64 119H139Q157 117 158 98" stroke="#ffad15" fill="none" stroke-width="7"/>
 <path d="M51 62Q55 53 68 53H88" stroke="#fff69b" stroke-linecap="round" fill="none"/>
 <g fill="#201b3d" stroke="none"><rect x="67" y="74" width="12" height="20" rx="4"/><rect x="121" y="74" width="12" height="20" rx="4"/></g>
 <path d="M90 97Q94 105 100 97Q106 105 110 97" fill="none" stroke-width="4"/>
 <path stroke="#ff8978" stroke-width="7" d="M53 98H69M131 98H147"/>
 ${(lv>=10&&wear!==5&&wear!==2&&wear!==4)||wear===1?'<path fill="#151933" d="M45 72H155L147 92H118L108 80H92L82 92H54Z"/><path stroke="white" stroke-width="4" d="M62 76L55 84M72 76L65 84M134 76L127 84"/>':''}
 <path fill="#47e9cf" d="M70 126H130L117 140H83Z"/>
 ${wear===2||(lv>=30&&wear!==5&&wear!==4)?'<path d="M71 51L64 23 85 32 100 14 116 32 137 22 130 51Z"/><circle cx="100" cy="37" r="6" fill="#fc6191"/>':''}
 ${wear===4?'<path fill="#ff81a4" d="M71 51L101 3 130 51Z"/><circle cx="101" cy="8" r="6" fill="#fff"/>':''}
 ${wear===5?'<path fill="#ff3854" d="M38 59L11 41 18 68 38 70H162L182 68 189 41 162 59V48H38Z"/><path fill="#fff442" stroke-width="3" d="M98 36H115L105 51H116L89 78 96 59H85Z"/>':''}
 ${shout?'<path d="M56 72L83 83M144 72L117 83" stroke-width="8"/><ellipse cx="100" cy="109" rx="23" ry="19" fill="#4a1731"/><path d="M84 116Q100 103 116 116Q100 134 84 116" fill="#ff6681" stroke="none"/><path d="M90 94H110V101H90Z" fill="white" stroke="none"/><g fill="#ffdb2b"><path d="M49 128L22 99 9 105 6 124 34 147Z"/><path d="M151 128L178 99 191 105 194 124 166 147Z"/></g>':''}
 </g></svg>`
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
function titles(){return ['영어 탐험가',...(data.best>=5?['콤보 달인']:[]),...(learned()>=30?['단어왕']:[]),...(data.alias&&data.best>=10?['전설의 '+data.alias]:[])]}
function lobby(){
 taps=0;
 const d=data.days[day()]||{n:0,solo:0,fix:0};
 const done=Math.min(30,d.n);
 const gift=birthday()&&data.gift.slice(0,4)!==day().slice(0,4);
 if(gift){data.gift=day();data.coins+=1021;if(!data.owned.includes(4))data.owned.push(4);data.wear=4;save()}
 world(`<div class="flex"><div class="logo" style="user-select:none;-webkit-user-select:none;-webkit-touch-callout:none"><b>WOOJIN</b> WORLD</div><div class="pills"><span>🔥 ${streak()}</span><span>🪙 ${data.coins}</span></div></div>
 ${quiet?panel('저장 공간을 확인해 줘. 기록이 저장되지 않을 수 있어.'):''}
 <div class="skybox">${scenery}<div class="speech" id="say">${birthday()?'우진아, 생일 축하해! 🎂':'우진아! 오늘도 달려보자!'}</div>
 ${btn(rabbit(),'poke()','pet')}<div class="player"><div class="flex"><b>Lv. ${level()}　우진이 <small> · ${esc(titles().includes(data.title)?data.title:titles()[0])}</small></b><small>${data.xp%100} / 100 XP</small></div><div class="track2"><i style="width:${data.xp%100}%"></i></div></div></div>
 ${birthday()?panel('🎉 생일 한정 모자와 1,021코인 지급 완료!<p>'+esc(data.letter||'우진아, 사랑해! 오늘은 네가 주인공이야.')+'</p>'):''}
 <div class="tiles">${btn('▶　모바일 시험 시작','setup(2)','gold primaryTile')}
 ${[['📚','단어카드','setup(1)'],['👾','보스 배틀',"view('battle')"],['📕','오답노트 '+weak().length,"view('errors')"],['📝','시험지 생성','paper()'],['🏆','기록 · 업적',"view('stats')"],['🎁','가족 보상',"view('rewards')"],['🐰','우진토끼 상점',"view('shop')"],['🎯',done===30?'오늘 미션 완료 ✓':'남은 '+(30-done)+'문제 풀기','dailyQuiz()']].map(([icon,name,fn])=>btn('<span>'+icon+'</span>'+name,fn)).join('')}</div>
 ${panel(`<div class="flex"><b>오늘의 미션</b><small>${done} / 30문제</small></div><div class="track2"><i style="width:${done*100/30}%"></i></div><p>${done===30?'✓ 우진아, 오늘 목표 달성! 이제 쉬어도 좋아.':'오늘은 30문제만! '+(30-done)+'문제 남았어.'}</p>`)}
 <section id="installPanel"></section><p style="text-align:center;margin:18px"><a style="color:#c4cde4" href="./classic/">기존 영어 단어장 열기 ↗</a></p>`);installPanel();if(gift)celebrate()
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
 const pet=app.querySelector('.skybox .pet'),say=document.getElementById('say');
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
 pop.setAttribute('aria-label','우진토끼의 비밀 변신');
 pop.innerHTML=`<section><small>★　비밀의 우진토끼　★</small><div class="burstPet">${rabbit(true)}</div><b>공부해!!!</b><p>${first?'⚡ 번개 머리띠 획득! 상점에서 장착해 봐.':'우진아, 한 문제만 더 해 볼까?'}</p><button autofocus>알았어, 우진토끼!</button></section>`;
 document.body.append(pop);
 pop.addEventListener('close',()=>pop.remove(),{once:true});
 pop.querySelector('button').onclick=()=>pop.close();
 pop.showModal();chime()
}
const panels={stats:['기록 · 업적',report],shop:['우진토끼 상점',shop],errors:['오답노트',errors],family:['부모님 설정',family],rewards:['가족 보상',rewards],battle:['보스 배틀',arena]};
function view(id){
 go(id);world('<div class="flex">'+btn('‹ 첫 화면','goBack()')+'<h2>'+panels[id][0]+'</h2></div><div id="content"></div>');
 if(id==='battle'){fight=null;combo=0}
 redraw()
}
function redraw(){const node=document.querySelector('#content');if(node&&panels[screenName])node.innerHTML=panels[screenName][1]()}
function report(){
 const now=new Date(),date=new Date(now.getFullYear(),now.getMonth()+month,1);
 const first=date.getDay(),count=new Date(date.getFullYear(),date.getMonth()+1,0).getDate();
 const total=Object.values(data.days).reduce((v,d)=>[v[0]+d.n,v[1]+d.right],[0,0]);
 const rank=['브론즈','실버','골드','다이아','마스터','레전드'][[30,60,120,180,240].filter(n=>learned()>=n).length];
 return panel(`<h3>🏅 ${rank} · 누적 마스터 ${learned()} / 240</h3><p>총 ${total[0]}문제 · 정답 ${total[1]}개 · 최고 ${data.best}연속 정답</p>
 <p>출석 ${Object.keys(data.days).length}일 · 현재 ${streak()}일 연속 · 보스 ${data.boss}회 격파</p>
 <p>정답은 10 XP와 3코인, 힌트 정답은 3 XP와 1코인. 오답 이후 다른 3일에 힌트 없이 맞히면 마스터!</p>`)+
 panel(`<div class="flex">${btn('‹','month--;redraw()')}<b>${date.getFullYear()}년 ${date.getMonth()+1}월</b>${btn('›','month=Math.min(0,month+1);redraw()')}</div>
 <div class="days">${[...'일월화수목금토'].map(x=>'<b>'+x+'</b>').join('')}${'<span></span>'.repeat(first)}${Array.from({length:count},(_,i)=>{date.setDate(i+1);return '<span class="'+(data.days[day(date)]?'earned':'')+'">'+(i+1)+'</span>'}).join('')}</div>`)+
 panel('<h3>우진이의 칭호</h3>'+titles().map((t,i)=>btn(esc(t),'data.title=titles()['+i+'];save();redraw()',data.title===t?'wide gold':'wide')).join('')+'<p>5연속 정답 · 30개 마스터 · 별명 설정 후 10연속 정답으로 새 칭호를 열어 봐.</p>')+
 panel(units.map((u,i)=>'<div class="flex"><b>Unit '+(i+1)+'</b><p>마스터 '+words.filter(w=>w.u===i+1&&mastered(w)).length+' / '+u.length+'</p></div>').join(''))
}
function errors(){
 const list=weak();
 return panel('<p>다시 힌트 없이 맞히면 이 목록에서 빠져. 같은 뜻 △는 오답에 포함하지 않아.</p>'+(list.length?btn('오답 '+list.length+'개 다시 풀기','reviewWeak()','gold wide'):'아직 복습할 오답이 없어!'))+
 list.map(w=>panel('<div class="flex"><b>'+esc(w.en)+'</b><small>Unit '+w.u+' · 오답 '+stats(w).miss+'회</small></div>'+esc(w.ko))).join('')
}
function reviewWeak(){mode=2;start(weak())}
function shop(){
 return '<div class="arena"><div class="pet">'+rabbit()+'</div><h3>Lv. '+level()+' · '+tier()+'</h3>🪙 '+data.coins+'</div>'+
 panel(['기본 모습','선글라스','황금 왕관','민트 아우라','생일 모자','번개 머리띠'].map((v,i)=>`<div class="flex"><b>${v}</b>${data.wear===i?'장착 중':data.owned.includes(i)?btn('장착','buy('+i+')'):i===4?'생일 한정':i===5?'비밀 아이템':btn('🪙 '+i*50,'buy('+i+')')}</div>`).join(''))+
 panel(tiers.map(([n,name])=>'<p>'+(level()>=n?'✓ ':'')+'Lv. '+n+'　'+name+'</p>').join(''))
}
function buy(i){
 if(!data.owned.includes(i)){
  if(data.coins<i*50)return flash('코인이 더 필요해!');
  if(!confirm(i*50+'코인으로 살까?'))return;
  data.coins-=i*50;data.owned.push(i)
 }
 data.wear=i;save();redraw()
}
let fight=null;
function challenge(){
 const w=words.find(w=>w.u===fight.unit&&w.en===fight.list[fight.index%fight.list.length]);
 const pool=shuffled(words.filter(v=>v.en!==w.en&&!senses(v.ko).some(k=>senses(w.ko).includes(k))));
 fight.w=w;fight.options=shuffled([w,...pool.slice(0,3)]);fight.choice=null;redraw()
}
function launch(){
 const unit=Number(document.querySelector('#stage').value);
 fight={unit,index:0,hp:5,list:shuffled(units[unit-1].map(p=>p[0]))};challenge()
}
function strike(i){
 if(!fight||fight.choice!==null)return;
 fight.choice=i;const ok=fight.options[i]===fight.w;
 if(ok)fight.hp--;
 if(!fight.hp){celebrate();data.boss++;data.coins+=20}
 record(fight.w,ok?'yes':'no',false);redraw()
}
function arena(){
 if(!fight)return panel('<h3>👾 우진이 vs 우주 슬라임</h3><p>한글 뜻에 맞는 영어를 골라 봐. 5번 맞히면 보스 격파! 추가 보상은 20코인이야.</p><select id="stage" aria-label="배틀 단원">'+units.map((_,i)=>'<option value="'+(i+1)+'">Unit '+(i+1)+'</option>').join('')+'</select>'+btn('도전하기','launch()','gold wide'));
 if(!fight.hp)return panel('<div class="arena"><h2>우진이 승리! +20코인</h2><div class="dance pet">'+rabbit()+'<span class="music">♫</span></div><h2>L을 가져가~ 🎵</h2>'+btn('다른 단원 도전','view(\'battle\')','gold wide')+'</div>');
 const w=fight.w;
 return panel(`<div class="arena"><div class="foe">👾</div>HP ${fight.hp} / 5<div class="track2"><i style="width:${fight.hp*20}%"></i></div><h2>${esc(w.ko)}</h2>
 ${fight.choice===null?fight.options.map((v,i)=>btn(esc(v.en),'strike('+i+')','wide')).join(''):(fight.options[fight.choice]===w?'✓ 정답!':'다시 기억해 봐!')+' '+esc(w.en)+btn('다음 문제','fight.index++;challenge()','wide gold')}</div>`)
}
const metrics=['최근 7일 중 10문제 이상 푼 날','마스터 단어','공부한 날','모두 마스터한 단원','보스 격파','마스터 단어'];
let timerId;
function rewards(){
 const p=progress();
 return '<p>목표를 달성하면 부모님과 함께 사용할 수 있어. 각 보상은 한 번씩 열려.</p>'+prizes.map((_,i)=>{
  let req=data.requests[i],used=data.claimed[i];
  return panel(`<h3>${esc(data.names[i])}</h3><p>${metrics[i]} · ${p[i]} / ${data.targets[i]}</p>`+
   (used?'✓ '+esc(used)+' 사용 완료':req?'부모님 확인 중 · '+esc(req):p[i]<data.targets[i]?'🔒 도전 중':(i===5?'<textarea id="wish" maxlength="300" placeholder="엄마 아빠, 저는요…"></textarea>':'')+btn('엄마 아빠에게 보여주기','requestGift('+i+')','gold wide')))
 }).join('')+massage()
}
function requestGift(i){
 const msg=i===5?document.querySelector('#wish').value.trim():'사용 요청';
 if(!msg)return flash('부탁을 적어 줘!');
 data.requests[i]=msg;save();redraw();flash('우진아, 엄마 아빠에게 알려 줘!')
}
function approve(i){
 if(!confirm(data.names[i]+' 사용을 승인할까요?'))return;
 data.claimed[i]=day();delete data.requests[i];save();redraw()
}
function massage(){
 clearInterval(timerId);
 if(!data.claimed[3])return '';
 if(!data.until)return panel('우진 회장님, 편안하게 누워 주십시오!'+btn('마사지 10분 시작','data.until=Date.now()+600000;save();redraw()','gold wide'));
 if(Date.now()>=data.until)return '';
 timerId=setInterval(()=>{
  const node=document.querySelector('#massage');
  if(!node)return clearInterval(timerId);
  const n=Math.ceil((data.until-Date.now())/1000);
  node.textContent=n<=0?'마사지 완료! 고마워요 💛':Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
  if(n<=0){clearInterval(timerId);chime()}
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
 ${btn('효과음 '+(data.sound?'켜짐':'꺼짐'),'data.sound=!data.sound;save();chime();redraw()','wide')}`)+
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
