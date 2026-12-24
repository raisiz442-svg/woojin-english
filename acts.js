'use strict';
// Multi-act curriculum & 10-act pet roadmap (Acts 1–4 ready, Acts 5–10 planned)
const ACT2_UNITS = [
  // U1: 가족과 친구
  [
    ["parent","부모"],["cousin","사촌"],["neighbor","이웃"],["classmate","반 친구"],["partner","짝, 파트너"],
    ["guest","손님"],["relative","친척"],["twin","쌍둥이"],["couple","부부, 한 쌍"],["adult","어른"],
    ["teenager","십대"],["childhood","어린 시절"],["friendship","우정"],["respect","존중하다, 존경"],["greet","인사하다"]
  ],
  // U2: 집과 일상
  [
    ["kitchen","부엌"],["bedroom","침실"],["bathroom","욕실, 화장실"],["balcony","발코니"],["drawer","서랍"],
    ["blanket","담요"],["pillow","베개"],["curtain","커튼"],["mirror","거울"],["soap","비누"],
    ["towel","수건"],["brush","솔, 빗다"],["laundry","빨래"],["chore","집안일"],["tidy","깔끔한, 정돈하다"]
  ],
  // U3: 음식과 맛
  [
    ["breakfast","아침 식사"],["dinner","저녁 식사"],["snack","간식"],["dessert","후식"],["recipe","요리법"],
    ["ingredient","재료"],["flavor","맛, 풍미"],["sour","신"],["bitter","쓴"],["spicy","매운"],
    ["juicy","즙이 많은"],["sweet","달콤한"],["crispy","바삭바삭한"],["delicious","맛있는"],["hungry","배고픈"]
  ],
  // U4: 학교와 공부
  [
    ["subject","과목"],["homework","숙제"],["library","도서관"],["classroom","교실"],["chalk","분필"],
    ["notebook","공책"],["textbook","교과서"],["exam","시험"],["grade","학년, 성적"],["lesson","수업"],
    ["practice","연습하다, 연습"],["mistake","실수"],["correct","맞는, 고치다"],["review","복습하다"],["graduate","졸업하다"]
  ],
  // U5: 시간과 계절
  [
    ["morning","아침"],["afternoon","오후"],["evening","저녁"],["midnight","자정"],["weekend","주말"],
    ["weekday","평일"],["holiday","휴일"],["calendar","달력"],["spring","봄"],["summer","여름"],
    ["autumn","가을"],["winter","겨울"],["decade","10년"],["moment","순간"],["schedule","일정"]
  ],
  // U6: 날씨와 하늘
  [
    ["weather","날씨"],["forecast","일기예보"],["breeze","산들바람"],["storm","폭풍"],["thunder","천둥"],
    ["lightning","번개"],["rainbow","무지개"],["foggy","안개 낀"],["humid","습한"],["chilly","쌀쌀한"],
    ["freezing","몹시 추운"],["sunshine","햇빛"],["shadow","그림자"],["cloud","구름"],["temperature","온도, 기온"]
  ],
  // U7: 몸과 건강
  [
    ["shoulder","어깨"],["elbow","팔꿈치"],["wrist","손목"],["ankle","발목"],["knee","무릎"],
    ["forehead","이마"],["tongue","혀"],["throat","목구멍"],["stomach","배, 위"],["muscle","근육"],
    ["bone","뼈"],["blood","피"],["breath","숨, 호흡"],["fever","열"],["cough","기침하다, 기침"]
  ],
  // U8: 옷과 쇼핑
  [
    ["jacket","재킷"],["sweater","스웨터"],["uniform","교복, 유니폼"],["pocket","주머니"],["collar","옷깃"],
    ["sleeve","소매"],["scarf","목도리"],["glove","장갑"],["sneakers","운동화"],["umbrella","우산"],
    ["price","가격"],["discount","할인"],["receipt","영수증"],["wallet","지갑"],["bargain","싸게 산 물건"]
  ],
  // U9: 동물 친구들
  [
    ["puppy","강아지"],["kitten","새끼 고양이"],["rabbit","토끼"],["squirrel","다람쥐"],["hedgehog","고슴도치"],
    ["dolphin","돌고래"],["whale","고래"],["penguin","펭귄"],["eagle","독수리"],["owl","부엉이"],
    ["giraffe","기린"],["zebra","얼룩말"],["cheetah","치타"],["turtle","거북이"],["butterfly","나비"]
  ],
  // U10: 자연과 풍경
  [
    ["mountain","산"],["valley","계곡"],["forest","숲"],["desert","사막"],["island","섬"],
    ["waterfall","폭포"],["stream","시냇물"],["meadow","초원"],["cliff","절벽"],["volcano","화산"],
    ["horizon","수평선"],["scenery","풍경"],["soil","흙, 토양"],["pebble","조약돌"],["branch","나뭇가지"]
  ],
  // U11: 도시와 장소
  [
    ["village","마을"],["downtown","시내, 도심"],["avenue","대로, 거리"],["sidewalk","인도, 보도"],["crosswalk","횡단보도"],
    ["bridge","다리"],["tunnel","터널"],["museum","박물관"],["theater","극장"],["stadium","경기장"],
    ["bakery","빵집"],["pharmacy","약국"],["hospital","병원"],["airport","공항"],["harbor","항구"]
  ],
  // U12: 교통과 여행
  [
    ["subway","지하철"],["ferry","여객선"],["bicycle","자전거"],["helicopter","헬리콥터"],["passenger","승객"],
    ["ticket","표, 티켓"],["passport","여권"],["luggage","짐, 수하물"],["map","지도"],["compass","나침반"],
    ["journey","여행, 여정"],["arrive","도착하다"],["depart","출발하다"],["explore","탐험하다"],["souvenir","기념품"]
  ],
  // U13: 취미와 스포츠
  [
    ["hobby","취미"],["soccer","축구"],["baseball","야구"],["basketball","농구"],["badminton","배드민턴"],
    ["archery","양궁"],["gymnastics","체조"],["hiking","등산"],["camping","캠핑"],["fishing","낚시"],
    ["drawing","그림 그리기"],["puzzle","퍼즐"],["chess","체스"],["coach","코치, 지도하다"],["referee","심판"]
  ],
  // U14: 감정과 기분
  [
    ["cheerful","명랑한"],["excited","신난"],["proud","자랑스러운"],["grateful","감사하는"],["nervous","긴장한"],
    ["worried","걱정하는"],["lonely","외로운"],["jealous","질투하는"],["curious","호기심 많은"],["surprised","놀란"],
    ["relaxed","편안한"],["bored","지루한"],["angry","화난"],["shy","수줍은"],["confident","자신감 있는"]
  ],
  // U15: 성격과 모습
  [
    ["honest","정직한"],["brave","용감한"],["polite","예의 바른"],["generous","너그러운"],["patient","참을성 있는"],
    ["diligent","부지런한"],["clever","영리한"],["gentle","온화한"],["humble","겸손한"],["loyal","충성스러운"],
    ["curly","곱슬곱슬한"],["slim","날씬한"],["handsome","잘생긴"],["neat","단정한"],["friendly","친절한"]
  ],
  // U16: 기본 동작과 방향
  [
    ["forward","앞으로"],["backward","뒤로"],["north","북쪽"],["south","남쪽"],["east","동쪽"],
    ["west","서쪽"],["center","가운데, 중심"],["corner","모퉁이"],["stairs","계단"],["hallway","복도"],
    ["exit","출구"],["climb","오르다"],["jump","뛰다"],["bend","구부리다"],["balance","균형, 균형을 잡다"]
  ]
];

const ACT3_UNITS = [
  // U1: 생각하고 말하기
  [
    ["guess","추측하다"],["imagine","상상하다"],["remember","기억하다"],["forget","잊다"],["understand","이해하다"],
    ["explain","설명하다"],["describe","묘사하다"],["discuss","토론하다"],["whisper","속삭이다"],["shout","외치다"],
    ["promise","약속하다"],["advise","조언하다"],["agree","동의하다"],["refuse","거절하다"],["apologize","사과하다"]
  ],
  // U2: 움직임과 활동
  [
    ["chase","쫓다"],["escape","탈출하다"],["wander","돌아다니다"],["rush","서두르다"],["sprint","전력 질주하다"],
    ["scatter","흩뿌리다"],["lean","기대다"],["kneel","무릎 꿇다"],["crawl","기어가다"],["leap","껑충 뛰다"],
    ["slide","미끄러지다"],["spin","회전하다"],["bounce","튀어 오르다"],["shake","흔들다"],["wave","손을 흔들다, 파도"]
  ],
  // U3: 만들고 고치기
  [
    ["design","설계하다, 디자인"],["repair","수리하다"],["decorate","장식하다"],["carve","조각하다"],["knit","뜨개질하다"],
    ["sew","바느질하다"],["glue","풀로 붙이다"],["polish","닦다, 광내다"],["assemble","조립하다"],["mix","섞다"],
    ["pour","붓다"],["bake","굽다"],["boil","끓이다"],["slice","얇게 썰다"],["wrap","포장하다, 싸다"]
  ],
  // U4: 주고받기와 돕기
  [
    ["share","나누다"],["exchange","교환하다"],["lend","빌려주다"],["deliver","배달하다"],["donate","기부하다"],
    ["support","지지하다, 돕다"],["encourage","격려하다"],["praise","칭찬하다"],["comfort","위로하다"],["assist","돕다"],
    ["rescue","구조하다"],["serve","섬기다, 제공하다"],["invite","초대하다"],["welcome","환영하다"],["reward","보상하다, 보상"]
  ],
  // U5: 보고 듣고 느끼기
  [
    ["notice","알아차리다"],["observe","관찰하다"],["stare","응시하다"],["glance","힐끗 보다"],["search","찾다"],
    ["discover","발견하다"],["listen","귀 기울이다"],["smell","냄새 맡다"],["taste","맛보다"],["touch","만지다"],
    ["recognize","알아보다"],["sense","느끼다, 감각"],["focus","집중하다"],["admire","감탄하다"],["wonder","궁금해하다"]
  ],
  // U6: 시작과 끝, 변화
  [
    ["begin","시작하다"],["remain","남다, 유지되다"],["pause","잠시 멈추다"],["complete","완료하다"],["improve","향상시키다"],
    ["grow","자라다"],["shrink","줄어들다"],["melt","녹다"],["freeze","얼다"],["bloom","꽃이 피다"],
    ["fade","희미해지다"],["appear","나타나다"],["disappear","사라지다"],["develop","발전하다"],["transform","변신하다"]
  ],
  // U7: 크기·길이·무게
  [
    ["huge","거대한"],["miniature","아주 작은, 모형"],["giant","거인, 거대한"],["narrow","좁은"],["wide","넓은"],
    ["deep","깊은"],["shallow","얕은"],["steep","가파른"],["curved","휘어진, 곡선의"],["compact","아담한, 빽빽한"],
    ["thin","얇은"],["heavy","무거운"],["lightweight","가벼운"],["length","길이"],["weight","무게"]
  ],
  // U8: 속도·온도·상태
  [
    ["rapid","빠른"],["swift","신속한"],["gradual","점진적인"],["sudden","갑작스러운"],["steady","꾸준한"],
    ["smooth","매끄러운"],["rough","거친"],["sharp","날카로운"],["dull","무딘, 지루한"],["bright","밝은"],
    ["dim","어두컴컴한"],["solid","단단한, 고체"],["liquid","액체"],["fragile","깨지기 쉬운"],["flexible","유연한"]
  ],
  // U9: 쉽고 어려움, 중요함
  [
    ["simple","간단한"],["basic","기본적인"],["tricky","까다로운"],["advanced","고급의, 발전된"],["unlikely","있을 법하지 않은"],
    ["possible","가능한"],["important","중요한"],["necessary","필요한"],["essential","필수적인"],["valuable","귀중한"],
    ["precious","소중한"],["common","흔한, 공통의"],["rare","드문"],["special","특별한"],["famous","유명한"]
  ],
  // U10: 안전과 위험
  [
    ["safe","안전한"],["danger","위험"],["careful","조심스러운"],["caution","주의, 경고"],["warning","경고"],
    ["emergency","비상사태"],["accident","사고"],["injury","부상"],["helmet","헬멧"],["seatbelt","안전벨트"],
    ["prevent","예방하다"],["avoid","피하다"],["guard","지키다, 경비원"],["alarm","경보기"],["escape route","대피로"]
  ],
  // U11: 규칙과 약속
  [
    ["rule","규칙"],["law","법"],["manner","예절"],["duty","의무"],["responsibility","책임"],
    ["fair","공정한"],["equal","평등한"],["allow","허락하다"],["forbid","금지하다"],["obey","따르다, 복종하다"],
    ["follow","따르다"],["keep","지키다"],["trust","신뢰하다, 믿음"],["truth","진실"],["secretly","몰래"]
  ],
  // U12: 문제와 해결
  [
    ["problem","문제"],["trouble","곤란, 문제"],["difficulty","어려움"],["cause","원인"],["effect","결과, 영향"],
    ["solution","해결책"],["answer","대답, 정답"],["clue","단서"],["hint","힌트"],["method","방법"],
    ["resolve","해결하다"],["fix","고치다"],["handle","다루다"],["overcome","극복하다"],["succeed","성공하다"]
  ],
  // U13: 계획과 목표
  [
    ["goal","목표"],["dream","꿈"],["plan","계획하다, 계획"],["prepare","준비하다"],["organize","정리하다, 조직하다"],
    ["decide","결정하다"],["choose","선택하다"],["effort","노력"],["attempt","시도하다"],["achieve","성취하다"],
    ["progress","진전, 발전"],["step","단계, 걸음"],["future","미래"],["aim","목표로 삼다, 겨누다"],["wish","소원, 바라다"]
  ],
  // U14: 비교와 연결
  [
    ["different","다른"],["identical","똑같은"],["equal to","~와 같은"],["compare","비교하다"],["contrast","대조하다"],
    ["instead","대신에"],["however","그러나"],["therefore","그러므로"],["although","비록 ~일지라도"],["because","왜냐하면"],
    ["besides","게다가"],["except","~을 제외하고"],["including","~을 포함하여"],["especially","특히"],["certainly","틀림없이"]
  ],
  // U15: 위치와 순서
  [
    ["beneath","~아래에"],["below","~밑에"],["between","~사이에"],["among","~가운데"],["beside","~옆에"],
    ["opposite","반대편의"],["across","가로질러"],["through","통과하여"],["toward","~을 향해"],["nearby","근처의"],
    ["first","첫 번째"],["second","두 번째"],["final","마지막의"],["previous","이전의"],["middle","중간"]
  ],
  // U16: 생활 필수 표현
  [
    ["of course","물론이지"],["for example","예를 들어"],["in fact","사실은"],["at least","적어도"],["at once","즉시"],
    ["by mistake","실수로"],["on time","제시간에"],["in time","시간에 맞춰"],["take care","조심해, 잘 지내"],["make sure","확실히 하다"],
    ["give up","포기하다"],["look forward to","~을 기대하다"],["get along","잘 지내다"],["find out","알아내다"],["come true","실현되다"]
  ]
];

const ACT4_UNITS = [
  // U1: 우주와 지구
  [
    ["universe","우주"],["galaxy","은하"],["planet","행성"],["comet","혜성"],["asteroid","소행성"],
    ["orbit","궤도"],["gravity","중력"],["atmosphere","대기"],["eclipse","일식, 월식"],["astronaut","우주비행사"],
    ["rocket","로켓"],["satellite","인공위성"],["telescope","망원경"],["crater","분화구"],["solar","태양의"]
  ],
  // U2: 식물과 생태계
  [
    ["seed","씨앗"],["sprout","새싹"],["root","뿌리"],["stem","줄기"],["petal","꽃잎"],
    ["pollen","꽃가루"],["harvest","수확하다, 수확"],["jungle","정글"],["habitat","서식지"],["ecosystem","생태계"],
    ["species","생물 종"],["predator","포식자"],["prey","먹이"],["mammal","포유류"],["reptile","파충류"]
  ],
  // U3: 바다와 물
  [
    ["ocean","대양, 바다"],["tide","조수, 밀물과 썰물"],["current","해류, 흐름"],["coral","산호"],["reef","암초"],
    ["shore","해안"],["coast","연안"],["bay","만"],["glacier","빙하"],["iceberg","빙산"],
    ["submarine","잠수함"],["anchor","닻"],["voyage","항해"],["deep-sea","심해의"],["marine","해양의"]
  ],
  // U4: 에너지와 과학
  [
    ["energy","에너지"],["electricity","전기"],["magnet","자석"],["battery","배터리, 건전지"],["circuit","회로"],
    ["experiment","실험"],["laboratory","실험실"],["microscope","현미경"],["chemical","화학의, 화학물질"],["oxygen","산소"],
    ["carbon","탄소"],["molecule","분자"],["reaction","반응"],["force","힘"],["friction","마찰"]
  ],
  // U5: 발명과 기술
  [
    ["technology","기술"],["machine","기계"],["engine","엔진"],["gear","톱니바퀴"],["lever","지렛대"],
    ["robot","로봇"],["sensor","센서"],["laser","레이저"],["radar","레이더"],["blueprint","설계도"],
    ["prototype","시제품"],["patent","특허"],["operate","작동하다"],["automatic","자동의"],["modern","현대의"]
  ],
  // U6: 컴퓨터와 디지털
  [
    ["computer","컴퓨터"],["keyboard","키보드"],["screen","화면"],["software","소프트웨어"],["program","프로그램"],
    ["coding","코딩"],["network","네트워크"],["internet","인터넷"],["website","웹사이트"],["password","비밀번호"],
    ["download","내려받다"],["upload","올리다"],["message","메시지"],["digital","디지털의"],["virtual","가상의"]
  ],
  // U7: 예술과 음악
  [
    ["melody","멜로디, 선율"],["rhythm","리듬"],["harmony","화음, 조화"],["orchestra","오케스트라"],["concert","콘서트"],
    ["instrument","악기"],["violin","바이올린"],["trumpet","트럼펫"],["painting","그림, 회화"],["sculpture","조각품"],
    ["portrait","초상화"],["gallery","미술관"],["exhibition","전시회"],["creative","창의적인"],["masterpiece","걸작"]
  ],
  // U8: 이야기와 책
  [
    ["author","작가"],["narrator","이야기꾼, 해설자"],["hero","영웅"],["villain","악당"],["chapter","장, 챕터"],
    ["plot","줄거리"],["scene","장면"],["dialogue","대화"],["fairy tale","동화"],["fable","우화"],
    ["mystery","미스터리, 수수께끼"],["adventure","모험"],["myth","신화"],["poem","시"],["publish","출판하다"]
  ],
  // U9: 직업과 꿈
  [
    ["doctor","의사"],["nurse","간호사"],["scientist","과학자"],["engineer","엔지니어, 기술자"],["architect","건축가"],
    ["pilot","조종사"],["firefighter","소방관"],["detective","탐정"],["journalist","기자"],["chef","요리사"],
    ["musician","음악가"],["athlete","운동선수"],["veterinarian","수의사"],["professor","교수"],["profession","전문 직업"]
  ],
  // U10: 사회와 이웃
  [
    ["community","지역사회"],["citizen","시민"],["mayor","시장"],["government","정부"],["election","선거"],
    ["vote","투표하다"],["charity","자선 단체"],["campaign","캠페인"],["culture center","문화센터"],["cooperation","협력"],
    ["public","공공의"],["service","봉사, 서비스"],["welfare","복지"],["peace","평화"],["freedom","자유"]
  ],
  // U11: 세계와 여행지
  [
    ["continent","대륙"],["country","나라"],["capital","수도"],["border","국경"],["population","인구"],
    ["climate","기후"],["region","지역"],["landmark","명소, 랜드마크"],["pyramid","피라미드"],["castle","성"],
    ["palace","궁전"],["temple","사원, 절"],["monument","기념비"],["foreign","외국의"],["global","세계적인"]
  ],
  // U12: 역사와 전통
  [
    ["history","역사"],["medieval","중세의"],["dynasty","왕조"],["empire","제국"],["kingdom","왕국"],
    ["knight","기사"],["treasure","보물"],["artifact","유물"],["fossil","화석"],["ruins","유적"],
    ["tradition","전통"],["custom","관습"],["heritage","유산"],["ancestors","조상"],["era","시대"]
  ],
  // U13: 축제와 기념일
  [
    ["festival","축제"],["celebration","축하, 기념"],["ceremony","의식, 행사"],["parade","퍼레이드, 행진"],["fireworks","불꽃놀이"],
    ["lantern","등불, 랜턴"],["costume","의상"],["mask","가면"],["balloon","풍선"],["ribbon","리본"],
    ["present","선물"],["anniversary","기념일"],["traditionally","전통적으로"],["joyful","기쁜"],["memorable","기억에 남는"]
  ],
  // U14: 건강과 영양
  [
    ["nutrition","영양"],["vitamin","비타민"],["protein","단백질"],["calcium","칼슘"],["mineral","미네랄, 무기질"],
    ["appetite","식욕"],["balanced","균형 잡힌"],["exercise","운동하다, 운동"],["posture","자세"],["hygiene","위생"],
    ["vaccine","백신"],["medicine","약"],["checkup","건강검진"],["recover","회복하다"],["healthy","건강한"]
  ],
  // U15: 환경 보호
  [
    ["recycle","재활용하다"],["reuse","재사용하다"],["reduce","줄이다"],["pollution","오염"],["waste","쓰레기, 낭비"],
    ["plastic","플라스틱"],["renewable","재생 가능한"],["wind power","풍력"],["conserve","보존하다"],["endangered","멸종 위기의"],
    ["extinct","멸종된"],["climate change","기후 변화"],["greenhouse","온실"],["clean energy","청정 에너지"],["eco-friendly","친환경의"]
  ],
  // U16: 도전과 성장
  [
    ["challenge","도전, 도전하다"],["courage","용기"],["passion","열정"],["talent","재능"],["skill","기술, 능력"],
    ["wisdom","지혜"],["experience","경험"],["knowledge","지식"],["patience","인내심"],["teamwork","팀워크"],
    ["leadership","리더십"],["triumph","대승리"],["medal","메달"],["trophy","트로피"],["champion spirit","챔피언 정신"]
  ]
];

const ACT_CATALOG = [
  {
    id: 1, pet: 'rabbit', emoji: '🐰', name: '우진토끼', title: '1막 · 우진토끼',
    subtitle: '초등 리딩 핵심 1', eggName: '수상한 노란 알', ready: true,
    eggColors: ['#ffffed','#ffef83','#ffca13','#e67b18'], eggStroke: '#fff4a2', eggZig: '#fff5b3', eggDot: '#f69920',
    furColors: ['#fffca9','#ffde32','#ffbc09','#ec800d'], furStroke: '#ffca27', legColors: ['#ffe749','#ffbc06','#f08c10'],
    belly: '#fff7d6', cheek: '#ff8772', emblem: 'bolt', emblemColor: '#6afafa'
  },
  {
    id: 2, pet: 'dog', emoji: '🐶', name: '우진강아지', title: '2막 · 우진강아지',
    subtitle: '초등 필수 핵심 어휘', eggName: '수상한 하늘 알', ready: true, units: ACT2_UNITS,
    eggColors: ['#f5fcff','#a8e6ff','#48b8ff','#1e73cc'], eggStroke: '#d6f4ff', eggZig: '#e3f7ff', eggDot: '#2d8be6',
    furColors: ['#fff0c4','#ffc563','#eb9628','#c46a10'], furStroke: '#d9821c', legColors: ['#ffd078','#e68c22','#b85f0e'],
    belly: '#fff6e3', cheek: '#ff8b7b', emblem: 'paw', emblemColor: '#ffe570'
  },
  {
    id: 3, pet: 'cat', emoji: '🐱', name: '우진고양이', title: '3막 · 우진고양이',
    subtitle: '초등 필수 동사·형용사', eggName: '수상한 달빛 알', ready: true, units: ACT3_UNITS,
    eggColors: ['#faf6ff','#dccaff','#a580ff','#6540c9'], eggStroke: '#ece0ff', eggZig: '#f3ebff', eggDot: '#7d56e0',
    furColors: ['#ffffff','#ece4ff','#cbb8ff','#9279d9'], furStroke: '#b29cf0', legColors: ['#f3ecff','#c7b2fa','#8a70cf'],
    belly: '#ffffff', cheek: '#ff9cc2', emblem: 'moon', emblemColor: '#ffea75'
  },
  {
    id: 4, pet: 'fox', emoji: '🦊', name: '우진여우', title: '4막 · 우진여우',
    subtitle: '학교·일상·자연·과학', eggName: '수상한 불꽃 알', ready: true, units: ACT4_UNITS,
    eggColors: ['#fff4e6','#ffb470','#ff6e2b','#c2340a'], eggStroke: '#ffd7b0', eggZig: '#ffe6cc', eggDot: '#d94514',
    furColors: ['#ffd08a','#ff8c38','#f05718','#bf3308'], furStroke: '#e04e14', legColors: ['#ff9442','#d94b14','#402638'],
    belly: '#fff8f0', cheek: '#ff9685', emblem: 'flame', emblemColor: '#fff06b'
  },
  { id: 5, pet: 'panda', emoji: '🐼', name: '우진판다', title: '5막 · 우진판다', subtitle: '초등 고학년 리딩 1', eggName: '수상한 대나무 알', ready: false },
  { id: 6, pet: 'dino', emoji: '🦖', name: '우진공룡', title: '6막 · 우진공룡', subtitle: '초등 고학년 리딩 2', eggName: '수상한 화석 알', ready: false },
  { id: 7, pet: 'lion', emoji: '🦁', name: '우진사자', title: '7막 · 우진사자', subtitle: '예비중학 핵심 1', eggName: '수상한 태양 알', ready: false },
  { id: 8, pet: 'owl', emoji: '🦉', name: '우진부엉이', title: '8막 · 우진부엉이', subtitle: '예비중학 핵심 2', eggName: '수상한 별빛 알', ready: false },
  { id: 9, pet: 'robot', emoji: '🤖', name: '우진로봇', title: '9막 · 우진로봇', subtitle: '중1 필수 어휘', eggName: '수상한 메카 알', ready: false },
  { id: 10, pet: 'dragon', emoji: '🐉', name: '우주 드래곤', title: '10막 · 우주 드래곤', subtitle: '중1~2 마스터 어휘', eggName: '수상한 우주 알', ready: false }
];
