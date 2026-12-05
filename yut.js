(()=>{
'use strict';
const API=()=>window.sinnerClubAPI;
const W=1800,H=1300;
const $=(id)=>dlg?.querySelector('#'+id);
const E=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};
const B=(text,fn,cls='')=>{const b=E('button',text);b.type='button';if(cls)b.className=cls;b.addEventListener('click',()=>Promise.resolve().then(fn).catch(e=>toast('안내',e.message||String(e))));return b};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const snacks=[
 {id:'hotteok',name:'호떡',price:15,desc:'따끈하게 구워 속에 달콤한 꿀이 든 길거리 간식'},
 {id:'sikhye',name:'식혜',price:10,desc:'밥알이 동동 뜨는 시원한 전통 음료'},
 {id:'yeot',name:'전통 엿',price:5,desc:'달콤하고 쫀득한 장터 간식'},
 {id:'yakgwa',name:'약과',price:15,desc:'꿀향 가득한 전통 과자'},
 {id:'lantern',name:'초롱',price:20,desc:'손에 들고 장터를 밝히는 전통 등불'},
 {id:'fan',name:'부채',price:15,desc:'손에 들고 부채질할 수 있는 전통 부채'},
 {id:'tteok',name:'떡꼬치',price:20,desc:'쫀득한 떡에 달콤한 양념'}
];
// market-art.js가 누락되거나 캐시에서 로드되지 않아도 상점/손 소품이 빈칸이 되지 않게 한다.
if(!window.sinnerMarketIds)window.sinnerMarketIds=['fan','lantern','yeot','sikhye','yakgwa','hotteok','tteok'];
if(!window.sinnerMarketNames)window.sinnerMarketNames=['부채','초롱','전통 엿','식혜','약과','호떡','떡꼬치'];
if(typeof window.sinnerMarketArt!=='function')window.sinnerMarketArt=function(ctx,id,x,y,size=24){
 ctx.save();ctx.translate(x,y);ctx.scale(size/24,size/24);ctx.imageSmoothingEnabled=false;
 const r=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)};
 const poly=(pts,c)=>{ctx.fillStyle=c;ctx.beginPath();pts.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fill()};
 const ink='#49313a';
 if(id==='hotteok'){poly([[4,4],[18,3],[22,8],[22,16],[18,21],[6,21],[2,17],[2,8]],ink);poly([[6,6],[17,5],[20,9],[19,16],[16,19],[7,19],[4,16],[4,9]],'#d99a45');r(7,8,10,2,'#f5c56c');r(8,13,8,2,'#9b5c32');r(11,16,4,1,'#f4d18a');}
 else if(id==='sikhye'){poly([[3,7],[21,7],[19,19],[16,22],[8,22],[5,19]],ink);poly([[5,9],[19,9],[17,18],[15,20],[9,20],[7,18]],'#d8e7df');r(5,7,14,2,'#f6e3b5');r(15,2,2,7,'#8a6042');r(16,1,5,2,'#8a6042');for(const [a,b] of [[8,8],[12,7],[15,9],[10,10]])r(a,b,2,1,'#fff8e4');}
 else if(id==='yeot'){poly([[3,7],[7,3],[18,4],[22,9],[19,19],[7,21],[2,17]],ink);poly([[5,8],[8,5],[17,6],[20,10],[17,17],[7,19],[4,16]],'#d8ad62');r(7,8,10,2,'#fff0bf');r(6,13,12,2,'#a87542');r(9,17,7,1,'#fff0bf');}
 else if(id==='yakgwa'){poly([[7,2],[10,4],[14,4],[17,2],[22,7],[20,10],[20,14],[22,17],[17,22],[14,20],[10,20],[7,22],[2,17],[4,14],[4,10],[2,7]],ink);poly([[7,5],[10,6],[14,6],[17,5],[19,7],[18,10],[18,14],[19,17],[17,19],[14,18],[10,18],[7,19],[5,17],[6,14],[6,10],[5,7]],'#b76c37');r(8,8,8,8,'#d9944a');r(10,10,4,4,'#70402c');}
 else if(id==='lantern'){r(10,1,4,4,ink);r(5,5,14,2,ink);r(3,7,18,12,ink);r(5,7,14,12,'#c34b46');r(8,8,8,10,'#ffe6a0');r(6,12,12,1,'#d58b52');r(5,20,14,2,ink);r(11,22,2,2,'#b34c48');}
 else if(id==='fan'){poly([[1,9],[4,4],[9,2],[15,2],[20,4],[23,9],[13,20],[11,20]],ink);poly([[3,9],[5,5],[10,4],[14,4],[19,5],[21,9],[12,18]],'#f5dfb0');r(11,7,2,12,'#b85e63');r(11,18,2,5,ink);}
 else if(id==='tteok'){r(11,1,2,22,ink);r(12,2,1,20,'#c9955b');for(let i=0;i<3;i++){let yy=3+i*5;r(5,yy,14,5,ink);r(6,yy+1,12,3,'#b54e38');r(7,yy+1,8,1,'#ed9863');}}
 else if(id==='bag'){poly([[6,2],[18,2],[16,7],[21,12],[22,19],[19,22],[5,22],[2,19],[3,12],[8,7]],ink);poly([[8,4],[16,4],[14,8],[19,13],[20,18],[18,20],[6,20],[4,18],[5,13],[10,8]],'#b97767');r(7,8,10,2,'#f3cf86');r(10,9,2,7,'#f3cf86');r(13,9,2,5,'#f3cf86');}
 ctx.restore();
};
window.sinnerDrawMarketArt=window.sinnerMarketArt;
const nodeXY={
 0:[100,550],1:[100,454],2:[100,358],3:[100,262],4:[100,166],5:[100,70],
 6:[196,70],7:[292,70],8:[388,70],9:[484,70],10:[580,70],
 11:[580,166],12:[580,262],13:[580,358],14:[580,454],15:[580,550],
 16:[484,550],17:[388,550],18:[292,550],19:[196,550],
 20:[196,166],21:[292,262],22:[340,310],23:[388,358],24:[484,454],
 25:[484,166],26:[388,262],27:[292,358],28:[196,454]
};
const outerPath=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,0];
let dlg=null,active=false,screen='map',chatKey='lobby',chatRows=[],lastChatStamp='',seenChat=new Set(),bubbles=new Map();
let chatPanel=null,chatEpoch=0,chatRequest=0,chatApplied=0,chatSending=false;
let pos={x:900,y:1190,dir:0},target=null,keys=new Set(),peers=new Map(),camera={x:0,y:0,scale:1,offsetX:0,offsetY:0},worldCanvas=null,mapFrame=0,lastFrame=0,presenceTimer=null,chatTimer=null,roomTimer=null,frameTimer=null,motionLink=null;
let currentRoom=null,spectator=false,roomList=[],points=0,snackCounts={},selectedPiece=null,selectedBranch='outer',lastRoomStamp='',lastRollKey='',rollingUntil=0,danceUntil=0,emote='';
let toastTimer=null,miniMapOpen=false,serial=0,snackServiceReady=false,seatLobbySpot=null,sittingAt=null,npcBusy=false;
const npcs=[
 {id:'goods',x:300,y:850,name:'잡화상 청년',hair:5,skin:1,kind:'snack'},
 {id:'food',x:1500,y:850,name:'간식집 아가씨',hair:8,skin:0,kind:'snack'},
 {id:'yeot',x:300,y:355,name:'엿장수',role:'간식 상인',hair:3,skin:1,kind:'snack'},
 {id:'sikhye',x:1500,y:355,name:'식혜 아낙',role:'음료 상인',hair:10,skin:0,kind:'snack'},
 {id:'board',x:900,y:570,name:'윷놀이 접수처',role:'대전 마당',hair:7,skin:2,kind:'board'},
 {id:'master',x:900,y:470,name:'윷놀이 사범',role:'NPC 대전 상대',hair:5,skin:3,kind:'npc_yut'},
 {id:'guide',x:900,y:1100,name:'장터 안내',role:'안내',hair:2,skin:1,kind:'guide'}
];
const guests=[
 {name:'복실 · 손님',x:720,y:1120,hair:4,skin:2,phase:0},
 {name:'달래 · 손님',x:1080,y:1120,hair:8,skin:0,phase:2.1},
 {name:'칠복 · 손님',x:900,y:390,hair:5,skin:3,phase:4.2}
];
const seatSpots=[
 {id:'two',name:'2인 사랑방',x:570,y:650,capacity:2,mode:'solo',desc:'둘이 마주 앉아 즐기는 윷놀이'},
 {id:'three',name:'3인 모임상',x:1230,y:650,capacity:3,mode:'solo',desc:'세 명이 함께하는 윷놀이'},
 {id:'four',name:'4인 윷판',x:570,y:1000,capacity:4,mode:'solo',desc:'네 명이 둘러앉는 윷놀이'},
 {id:'grand',name:'대형 장터마당',x:1230,y:1000,capacity:16,mode:'team',desc:'10~16명이 함께하는 대규모 팀전'}
];
async function rpc(name,args){const a=API();if(!a?.rpc)throw new Error('온라인 서버 연결을 확인해 주세요.');const result=await a.rpc(name,args);if(result?.error)throw result.error;return result?.data!==undefined?result.data:result}
function memberId(){return API()?.id||''}
function appearance(){try{return {...p}}catch{return {hair:0,skin:0,top:0,bottom:0,shoe:0,dir:0}}}
// 개인전은 참가자별 4색, 팀전은 팀별 2색을 사용한다.
const YUT_PLAYER_PALETTE=[
 {name:'진홍',hex:'#b94f65'},
 {name:'청람',hex:'#397c9b'},
 {name:'솔잎',hex:'#63854b'},
 {name:'자주',hex:'#9465a8'}
];
const YUT_TEAM_PALETTE=YUT_PLAYER_PALETTE.slice(0,2);
function validYutColor(value){return typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value)?value:null;}
function yutPaletteForRoom(room){return room?.game_mode==='solo'?YUT_PLAYER_PALETTE:YUT_TEAM_PALETTE;}
function yutPlayerColorInfo(room,player,index,game=room?.game){
 const teams=Array.isArray(game?.teams)?game.teams:[];
 const team=teams.find(t=>String(t.id)===String(player?.team_id));
 let teamIndex=team?teams.indexOf(team):(room?.game_mode==='solo'?Math.max(0,(Number(player?.seat)||index+1)-1):(String(player?.team_id)==='team-2'?1:index%2));
 const palette=yutPaletteForRoom(room);
 const fallback=palette[((teamIndex%palette.length)+palette.length)%palette.length];
 return {name:fallback.name,hex:validYutColor(team?.color)||fallback.hex,teamName:room?.game_mode==='solo'?'개인전':(team?.name||(teamIndex%2===0?'A팀':'B팀'))};
}
function normalizeYutGameColors(room,rawGame){
 const palette=yutPaletteForRoom(room);
 return {...(rawGame||{}),teams:(rawGame?.teams||[]).map((team,index)=>({...team,color:validYutColor(team.color)||palette[index%palette.length].hex}))};
}
function createUI(){
 if(dlg)return;
 dlg=document.createElement('dialog');dlg.id='sinnerYutDialog';
 dlg.innerHTML=`<div class="yut-shell">
  <div class="yut-header"><div class="yut-brand"><small>SINNER · TRADITIONAL MARKET</small><h1>🏮 장터마당</h1></div><div class="yut-header-right"><div class="yut-balance" id="yutBalance">포인트 불러오는 중</div><button id="yutClose" type="button">나가기</button></div></div>
  <div class="yut-toolbar" role="navigation" aria-label="장터 메뉴"><button data-yut-screen="map" class="active">장터마당</button><button data-yut-screen="rooms">윷놀이 방</button><button data-yut-screen="snacks">간식 장터</button><button data-yut-screen="rank">순위표</button><button id="yutOpenMap">전체 지도</button></div>
  <section class="yut-screen" id="yutMapScreen"><div class="yut-map-layout">
  <div class="yut-left"><div id="yutMapChatSlot"><div id="yutChatWrap" class="yut-sidepanel"><div class="yut-sidehead"><b id="yutChatTitle">장터 채팅</b><span class="yut-small-muted">말풍선 3초</span></div><div class="yut-chat-log" id="yutChatLog" aria-live="polite"></div><form class="yut-chat-form" id="yutChatForm"><input id="yutChatInput" maxlength="100" placeholder="메시지 입력" autocomplete="off" enterkeyhint="send"><button type="submit">전송</button></form><div class="yut-side-foot">엔터키로 입력 · 장터 / 경기 채팅 연동</div></div></div><div class="yut-pad" aria-label="이동 방향"><button data-yut-dir="up">▲</button><button data-yut-dir="left">◀</button><button data-yut-dir="down">▼</button><button data-yut-dir="right">▶</button></div></div>
  <div class="yut-center"><div class="yut-roster" id="yutRoster">접속 1명</div><div class="yut-map-panel"><canvas id="yutMapCanvas" width="900" height="600" aria-label="장터마당 이동 지도"></canvas><div class="yut-speech-layer" id="yutBubbleLayer"></div></div><div class="yut-map-hint">방향키 / WASD · 터치 이동 · E 대화</div></div>
  <div class="yut-right"><div id="yutMapMenuSlot"></div><button id="yutBoardButton">윷놀이 참가</button><button id="yutSnackButton">간식 사기</button><button id="yutBagButton" class="yut-bag-button">소지품 주머니</button><button class="yut-interact" id="yutInteract">대화 · E</button><button id="yutStand" hidden>자리에서 일어나기</button><button id="yutChatToggle" class="yut-mobile-only">채팅 접기</button></div></div></section>
  <section class="yut-screen" id="yutRoomsScreen" hidden><div class="yut-room-layout"><div><div class="yut-section-title"><div><h2>✦ 윷놀이 대기실</h2><p>개인전 2~4명 · 팀전 2~16명 · 참가비 10P / 1인</p></div><div class="yut-room-head-actions"><button id="yutLeaveMyRoom" class="yut-secondary">이전 방에서 나가기</button><button id="yutRefreshRooms">새로고침</button></div></div><div class="yut-card" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><b>새로운 윷놀이 방 만들기</b><button id="yutCreateToggle" class="yut-primary">방 만들기</button></div><div id="yutCreateBox" hidden><div class="yut-create-form" style="margin-top:12px"><div class="yut-field wide"><label for="yutRoomName">방 이름</label><input id="yutRoomName" maxlength="30" value="장터마당 윷놀이"></div><div class="yut-field"><label for="yutGameMode">게임 방식</label><select id="yutGameMode"><option value="solo">개인전</option><option value="team" selected>팀전</option></select></div><div class="yut-field"><label for="yutCapacity">참가 인원</label><select id="yutCapacity"></select></div></div><p class="yut-small-muted">참가비 10P / 1인 · 승리 보상은 승리 팀원에게 동일하게 지급 · 팀전 최대 8 대 8</p><button id="yutCreateBtn" class="yut-primary">방 생성</button></div></div><div id="yutRoomList" class="yut-room-list"></div></div><div id="yutRoomsChatSlot"></div></div></section>
  <section class="yut-screen" id="yutGameScreen" hidden><div class="yut-game-layout"><div id="yutGameMain"></div><div id="yutGameChatSlot"></div></div></section>
  <section class="yut-screen" id="yutSnackScreen" hidden><div class="yut-section-title"><div><h2>🍡 장터 간식 가게</h2><p>간식을 먹으면 기분이 좋아져 캐릭터가 5초 동안 춤춥니다.</p></div><button id="yutSnackRefresh">보유 간식 새로고침</button></div><div id="yutSnackStatus" class="yut-service-status" role="status">간식 가게를 준비하고 있습니다.</div><div id="yutSnackGrid" class="yut-snack-grid"></div></section>
  <section class="yut-screen" id="yutRankScreen" hidden><div class="yut-section-title"><div><h2>🏆 윷놀이 순위표</h2><p>승리 횟수 기준 · 개인별 기록</p></div><button id="yutRankRefresh">새로고침</button></div><div class="yut-card" id="yutRankList"></div></section>

  <div id="yutOverlayHost" class="yut-overlay-host"></div><div id="yutToastSlot"></div>
 </div>`;
 document.body.append(dlg);
 chatPanel=$('yutChatWrap');
 const bagIcon=itemCanvas('bag',24);$('yutBagButton').prepend(bagIcon);
 $('yutBagButton').addEventListener('click',openBag);
 $('yutStand').addEventListener('click',standUp);
 $('yutChatToggle').addEventListener('click',()=>{const hidden=$('yutMapScreen').classList.toggle('yut-chat-collapsed');$('yutChatToggle').textContent=hidden?'채팅 열기':'채팅 접기';});
 dlg.addEventListener('close',()=>{if(active)close();});
 dlg.querySelector('#yutClose').addEventListener('click',close);
 dlg.querySelectorAll('[data-yut-screen]').forEach(b=>b.addEventListener('click',()=>setScreen(b.dataset.yutScreen)));
 dlg.querySelector('#yutBoardButton').addEventListener('click',()=>openSeatLobby(seatSpots[3]));
 dlg.querySelector('#yutSnackButton').addEventListener('click',()=>openSnacks());
 dlg.querySelector('#yutOpenMap').addEventListener('click',openMiniMap);
 dlg.querySelector('#yutInteract').addEventListener('click',interactNearest);
 dlg.querySelector('#yutRefreshRooms').addEventListener('click',refreshRooms);
 dlg.querySelector('#yutLeaveMyRoom').addEventListener('click',()=>leaveMyRoom().catch(e=>toast('방 나가기 실패',e.message||String(e))));
 dlg.querySelector('#yutCreateToggle').addEventListener('click',()=>{const box=$('yutCreateBox');box.hidden=!box.hidden;});
 dlg.querySelector('#yutGameMode').addEventListener('change',updateCapacityOptions);
 dlg.querySelector('#yutCreateBtn').addEventListener('click',createRoom);
 dlg.querySelector('#yutSnackRefresh').addEventListener('click',loadSnacks);
 dlg.querySelector('#yutRankRefresh').addEventListener('click',loadRank);
 dlg.querySelector('#yutChatForm').addEventListener('submit',sendChat);
 dlg.querySelector('#yutChatInput').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();dlg.querySelector('#yutChatForm').requestSubmit()}});
 dlg.querySelectorAll('[data-yut-dir]').forEach(b=>{const dir=b.dataset.yutDir;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(dir);target=null});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>keys.delete(dir)))});
 dlg.querySelector('#yutMapCanvas').addEventListener('click',mapClick);
 dlg.addEventListener('cancel',e=>{e.preventDefault();if(miniMapOpen){closeMiniMap();return}if(bagOpen){closeBag();return}if($('yutSeatOverlay')){closeSeatLobby();return}if($('yutMerchant')){$('yutMerchant').remove();return}close()});
 updateCapacityOptions();
}
function toast(title,body=''){if(!dlg)return;const slot=$('yutToastSlot');if(!slot)return;slot.replaceChildren();const box=E('div');box.className='yut-toast';box.append(E('strong',title),E('span',body));slot.append(box);clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.remove(),2400);beep()}
function beep(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C(),o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(880,c.currentTime);o.frequency.exponentialRampToValueAtTime(1320,c.currentTime+.09);g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(.07,c.currentTime+.015);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.22);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.23);o.onended=()=>c.close()}catch{}}
function updateCapacityOptions(){const mode=$('yutGameMode')?.value||'team',sel=$('yutCapacity');if(!sel)return;const old=Number(sel.value)||4;sel.replaceChildren();const max=mode==='solo'?4:16;for(let n=2;n<=max;n++){const o=E('option',n+'명');o.value=String(n);sel.append(o)}sel.value=String(Math.min(max,Math.max(2,old)));}
function setScreen(next){if(!dlg)return;if($('yutSeatOverlay'))closeSeatLobby();closeBag();screen=next;const toolbar=dlg.querySelector('.yut-toolbar');if(next==='map')$('yutMapMenuSlot').append(toolbar);else dlg.querySelector('.yut-header').after(toolbar);for(const id of ['Map','Rooms','Game','Snack','Rank'])$('yut'+id+'Screen').hidden=next!==(id==='Snack'?'snacks':id.toLowerCase());dlg.querySelectorAll('[data-yut-screen]').forEach(b=>b.classList.toggle('active',b.dataset.yutScreen===next));// Keep the same chat DOM node mounted, even while a non-chat screen is visible.
 const chatSlot=$(next==='rooms'?'yutRoomsChatSlot':next==='game'?'yutGameChatSlot':'yutMapChatSlot');
 if(chatPanel&&chatSlot&&chatPanel.parentElement!==chatSlot)chatSlot.replaceChildren(chatPanel);
 if(next==='game')setChatRoom(currentRoom?'game:'+currentRoom.id:'lobby','윷놀이 경기 채팅');
 else if(next==='map'||next==='rooms')setChatRoom('lobby','장터 채팅');
 if(next==='map'){ $('yutMapScreen').classList.remove('yut-chat-collapsed');$('yutChatToggle').textContent='채팅 접기';resizeMap();drawMap();updateRoster();}if(next==='rooms')refreshRooms();if(next==='game')renderGame();if(next==='snacks')loadSnacks();if(next==='rank')loadRank();}
async function open(){if(!API()?.id){alert('로그인 후 이용해 주세요.');return}createUI();if(active)return;active=true;serial++;lastSend=0;lastStamp="";lastRoster="";walking=false;seatSlot=null;sittingAt=null;pos={x:900,y:1190,dir:0};target=null;keys.clear();peers.clear();departed.clear();bubbles.clear();currentRoom=null;spectator=false;selectedPiece=null;selectedBranch='outer';lastChatStamp='';seenChat.clear();chatEpoch++;chatKey='lobby';chatSending=false;$('yutChatTitle').textContent='장터 채팅';$('yutChatLog').replaceChildren(E('div','채팅을 불러오는 중…'));$('yutChatInput').value='';$('yutChatForm').querySelector('button').disabled=false;dlg.style.removeProperty('display');dlg.showModal();setScreen('map');loadSnacks(false);startLive();clearInterval(presenceTimer);presenceTimer=setInterval(presenceHeartbeat,1600);clearInterval(chatTimer);chatTimer=setInterval(()=>loadChat(false),1800);clearInterval(roomTimer);roomTimer=setInterval(()=>{if(active&&screen==='rooms')refreshRooms();if(active&&screen==='game')refreshRoom(true)},1600);cancelAnimationFrame(frameTimer);lastFrame=0;frameTimer=requestAnimationFrame(frame);await presenceHeartbeat();await loadChat(true);}
function close(){if(!dlg)return;if(active&&currentRoom?.phase==='playing'&&!spectator&&!confirm('진행 중인 윷놀이에서 나가면 기권 처리됩니다. 나갈까요?'))return;const wasActive=active; if(wasActive){try{motionLink?.send({room:'yut',leave:memberId()});}catch{};rpc('sinner_yut_leave_any',{}).catch(e=>console.warn('yut leave on close',e.message));}active=false;serial++;keys.clear();target=null;sittingAt=null;seatSlot=null;walking=false;npcBusy=false;clearInterval(presenceTimer);clearInterval(chatTimer);clearInterval(roomTimer);cancelAnimationFrame(frameTimer);closeSeatLobby();closeMiniMap();closeBag();$('yutMerchant')?.remove();currentRoom=null;const link=motionLink;motionLink=null;try{if(dlg.open)HTMLDialogElement.prototype.close.call(dlg);}finally{dlg.removeAttribute('open');dlg.style.display='none';}try{link?.close()}catch{}if(!wasActive)return;queuePresence({p_action:'leave',p_x:Math.round(pos.x),p_y:Math.round(pos.y),p_direction:pos.dir,p_appearance:{},p_emote:null}).catch(console.warn);}

function startLive(){motionLink?.close();motionLink=null;const a=API();if(a?.clubMotionLink){motionLink=a.clubMotionLink(data=>{if(!active||data?.room!=='yut')return;if(data.leave){departed.set(data.leave,performance.now());peers.delete(data.leave);updateRoster();return;}if(data.user&&data.user.id!==memberId()){const fresh=!peers.has(data.user.id);acceptPeer(data.user,true);if(fresh)sendLive(true);}if(data.chat?.id&&data.chat.id!==memberId()&&(data.chat.key||'lobby')===chatKey){if(chatKey==='lobby')showBubble(data.chat.id,data.chat.text);loadChat(false);}});}}
function acceptPeer(u,live=false){if(!u||!u.id||u.id===memberId()||!Number.isFinite(Number(u.x))||!Number.isFinite(Number(u.y)))return;let v=peers.get(u.id),now=performance.now();if(live)departed.delete(u.id);else if(departed.has(u.id)&&now-departed.get(u.id)<12000)return;if(v&&!live&&now-v.liveAt<2200){v.seen=now;return;}const xx=Number(u.x),yy=Number(u.y);if(!v){v={...u,x:xx,y:yy,tx:xx,ty:yy,seen:now,liveAt:live?now:-Infinity};peers.set(u.id,v);}else{const x=v.x,y=v.y,oldSeat=v.appearance?.seatSlot;Object.assign(v,u,{tx:xx,ty:yy,seen:now,liveAt:live?now:v.liveAt});if(oldSeat===u.appearance?.seatSlot&&Math.hypot(x-xx,y-yy)<260){v.x=x;v.y=y}else{v.x=xx;v.y=yy;}}updateRoster();}
function showBubble(id,text){if(!id||!text)return;bubbles.set(String(id),{text:String(text).slice(0,100),until:Date.now()+3000});}
function sendLive(force=false){if(!motionLink||!active)return;const now=performance.now(),stamp=JSON.stringify([Math.round(pos.x),Math.round(pos.y),pos.dir,walking,seatSlot,p.hand,p.hand2,danceUntil]);if(!force&&(now-lastSend<100||(stamp===lastStamp&&now-lastSend<1000)))return;lastSend=now;lastStamp=stamp;motionLink.send({room:'yut',user:{id:memberId(),nickname:localName(),x:pos.x,y:pos.y,dir:pos.dir,walking,appearance:{...appearance(),sitting:!!sittingAt,seat:sittingAt,seatSlot},emote:Date.now()<danceUntil?'dance':null,emote_until:danceUntil}});}
function updateRoster(){const r=$('yutRoster');if(!r)return;const names=[localName(),...Array.from(peers.values(),v=>v.nickname||'회원')];const stamp=JSON.stringify(names);if(stamp===lastRoster)return;lastRoster=stamp;r.replaceChildren(E('b','접속 '+names.length+'명'));for(const n of names)r.append(E('span',n));}
function localName(){try{return p.name||'나'}catch{return '나'}}
function queuePresence(args){const job=presenceQueue.catch(()=>{}).then(()=>rpc('sinner_yut_presence',args));presenceQueue=job.catch(()=>{});return job;}
async function presenceHeartbeat(){if(!active||heartbeatBusy)return;heartbeatBusy=true;const run=serial;try{const rows=await queuePresence({p_action:'heartbeat',p_x:Math.round(pos.x),p_y:Math.round(pos.y),p_direction:pos.dir,p_appearance:{...appearance(),sitting:!!sittingAt,seat:sittingAt,seatSlot,walking},p_emote:Date.now()<danceUntil?'dance':null});if(!active||run!==serial)return;for(const u of rows||[])if(u.id!==memberId())acceptPeer({...u,x:Number(u.x),y:Number(u.y),dir:u.direction,walking:!!u.appearance?.walking},false);const alive=new Set((rows||[]).map(x=>x.id));for(const [id,v] of peers)if(!alive.has(id)&&performance.now()-v.seen>3500)peers.delete(id);updateRoster();}catch(e){if(active&&run===serial&&sittingAt&&String(e.message).includes('좌석')){standUp();toast('착석 실패',e.message);}else console.warn('yut presence',e.message)}finally{heartbeatBusy=false;}}
function moveStep(dt){const oldX=pos.x,oldY=pos.y;let dx=(keys.has('right')?1:0)-(keys.has('left')?1:0),dy=(keys.has('down')?1:0)-(keys.has('up')?1:0);if(sittingAt&&(dx||dy))standUp();if(sittingAt){walking=false;return;}if(target){dx=target.x-pos.x;dy=target.y-pos.y;if(Math.hypot(dx,dy)<3){target=null;dx=dy=0;}}if(dx||dy){const d=Math.hypot(dx,dy);pos.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?0:2);const speed=target?Math.min(d,dt*.22):dt*.22;pos.x=Math.max(70,Math.min(W-70,pos.x+dx/d*speed));pos.y=Math.max(120,Math.min(H-55,pos.y+dy/d*speed));}walking=Math.hypot(pos.x-oldX,pos.y-oldY)>.05;if(walking)walkPhase+=dt*.014;}
function frame(t){if(!active)return;frameTimer=requestAnimationFrame(frame);const dt=Math.min(40,t-lastFrame||16);lastFrame=t;if(screen==='map'&&!$('yutSeatOverlay')&&!$('yutMerchant')&&!bagOpen&&!miniMapOpen)moveStep(dt);else walking=false;sendLive();for(const [id,v] of peers){const k=1-Math.exp(-dt/95);v.x+=(v.tx-v.x)*k;v.y+=(v.ty-v.y)*k;if(performance.now()-v.seen>12000){peers.delete(id);updateRoster();}}if(screen==='map')drawMap();}
function drawWorld(){
 const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
 const R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
 const T=(s,a,b,col='#f7e8cb',size=18)=>{x.font=`bold ${size}px system-ui`;x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle=col;x.fillText(s,a,b)};
 const path=(pts,fill,stroke=null,lw=1)=>{x.beginPath();pts(x);if(fill){x.fillStyle=fill;x.fill()}if(stroke){x.strokeStyle=stroke;x.lineWidth=lw;x.stroke()}};
 const lantern=(cx,cy,scale=1)=>{x.save();x.translate(cx,cy);x.scale(scale,scale);R(-2,-34,4,12,'#49313a');R(-13,-24,26,30,'#9d3445');R(-10,-21,20,24,'#f7ca72');R(-13,-25,26,4,'#593744');R(-10,7,20,4,'#593744');R(-2,11,4,8,'#d6a05e');x.restore()};
 const roof=(rx,ry,rw,rh)=>{x.save();
  path(q=>{q.moveTo(rx+8,ry+rh*.48);q.quadraticCurveTo(rx+rw*.5,ry-rh*.2,rx+rw-8,ry+rh*.48);q.lineTo(rx+rw-22,ry+rh*.86);q.quadraticCurveTo(rx+rw*.5,ry+rh*.55,rx+22,ry+rh*.86);q.closePath()},'#342936','#211c2a',5);
  path(q=>{q.moveTo(rx+8,ry+rh*.48);q.quadraticCurveTo(rx+rw*.5,ry-rh*.18,rx+rw-8,ry+rh*.48);q.lineTo(rx+rw-22,ry+rh*.73);q.quadraticCurveTo(rx+rw*.5,ry+rh*.42,rx+22,ry+rh*.73);q.closePath()},'#35414a','#1e2730',3);
  for(let row=0;row<4;row++){let yy=ry+rh*(.38+row*.105);x.beginPath();x.moveTo(rx+rw*.08,yy);x.quadraticCurveTo(rx+rw*.5,yy-rh*.19,rx+rw*.92,yy);x.strokeStyle=row%2?'#667079':'#879092';x.lineWidth=4;x.stroke();}
  for(let i=0;i<13;i++){let xx=rx+rw*(.08+i*.07);let yy=ry+rh*.42+Math.sin(i/12*Math.PI)*(-rh*.13);x.beginPath();x.moveTo(xx,yy);x.lineTo(xx+rw*.025,yy+rh*.28);x.strokeStyle='#202833';x.lineWidth=3;x.stroke();}
  for(const xx of [rx+18,rx+rw-18]){x.beginPath();x.ellipse(xx,ry+rh*.55,13,10,0,0,Math.PI*2);x.fillStyle='#27313a';x.fill();x.strokeStyle='#9a9b91';x.lineWidth=3;x.stroke();}
  x.restore()};
 const cushion=(cx,cy,color='#a84d58')=>{x.save();x.translate(cx,cy);R(-20,-10,40,24,'#4a3036');R(-18,-13,36,19,color);R(-14,-10,28,12,'#e3bd87');R(-17,-13,34,3,'#f5dcae');x.restore()};
 const lowTable=(cx,cy,scale=1)=>{x.save();x.translate(cx,cy);x.scale(scale,scale);R(-38,12,76,13,'#4b3036');R(-34,4,8,19,'#593b32');R(26,4,8,19,'#593b32');x.beginPath();x.ellipse(0,0,43,20,0,0,Math.PI*2);x.fillStyle='#8b563c';x.fill();x.strokeStyle='#d3a66e';x.lineWidth=5;x.stroke();x.beginPath();x.ellipse(0,-2,32,12,0,0,Math.PI*2);x.fillStyle='#b87b4e';x.fill();x.restore()};
 const stall=(sx,sy,sw,heading,accent)=>{x.save();
  R(sx,sy+70,sw,178,'#56343a');R(sx+8,sy+78,sw-16,160,'#a76c4d');R(sx+16,sy+88,sw-32,130,'#d7b17b');
  // tiled market awning
  R(sx-10,sy+34,sw+20,42,'#392b35');R(sx-5,sy+29,sw+10,12,'#d4ae78');
  for(let i=0;i<Math.floor(sw/26);i++){R(sx+i*26,sy+40,24,34,i%2?accent:'#f1d5a8');R(sx+i*26+2,sy+42,20,4,'#f8e7c8');}
  for(let i=0;i<4;i++){R(sx+20+i*(sw-50)/4,sy+103,30,42,'#f4e5c8');R(sx+24+i*(sw-50)/4,sy+107,22,34,'#8f5749');}
  R(sx+10,sy+220,sw-20,10,'#54333a');T(heading,sx+sw/2,sy+18,'#fff0d2',17);T('전통 장터 · 손님 환영',sx+sw/2,sy+207,'#fff1d6',11);
  x.restore()};
 R(0,0,W,H,'#8aab75');
 for(let yy=0;yy<H;yy+=36)for(let xx=0;xx<W;xx+=36){if((xx*13+yy*7)%11<4)R(xx,yy,4,7,'#74965f');}
 R(390,390,1020,820,'#d7bc8c');R(0,400,W,140,'#d7bc8c');R(0,890,W,110,'#d7bc8c');R(820,0,160,H,'#d7bc8c');
 for(const [hx,hy] of [[490,65],[1030,65]]){R(hx,hy+95,280,180,'#80543c');R(hx+15,hy+105,250,150,'#ead7ad');for(let i=0;i<4;i++){R(hx+30+i*60,hy+120,48,105,'#a17b55');R(hx+34+i*60,hy+124,40,97,'#f5e7ca');}roof(hx-25,hy,330,145);}
 for(const [sx,sy,title,col] of [[175,155,'엿 · 약과','#a64c59'],[1375,155,'식혜','#52745d'],[175,650,'부채 · 초롱','#8561a0'],[1375,650,'호떡 · 떡꼬치','#ad7843']]){stall(sx,sy,250,title,col);lantern(sx+20,sy+65);lantern(sx+230,sy+65);}
 R(730,690,340,300,'#694a3b');drawBoardGraphic(x,740,700,320,280,null,false);
 for(const s of seatSpots){lowTable(s.x,s.y,1.2);const n=s.capacity;for(let i=0;i<n;i++){const q=seatPosition(s,i);cushion(q.x,q.y,i%2?'#527b74':'#b04f5a');}T(s.name,s.x,s.y+(s.capacity>4?154:100),'#54382c',22);}
 for(const xx of [430,780,1020,1370])for(const yy of [420,1160])lantern(xx,yy);
 T('SINNER 전통 장터',900,1260,'#54382c',28);
 return c;
}
let pawnHits=[],moveBusy=false;
function drawBoardGraphic(ctx,x,y,w,h,game=null,showPieces=true){
 const playable=ctx.canvas.id==='yutGameCanvas';if(playable)pawnHits=[];const sx=w/700,sy=h/(playable?740:600);ctx.save();ctx.translate(x,y);ctx.scale(sx,sy);
 ctx.fillStyle='#5a3b35';ctx.fillRect(0,0,700,600);ctx.fillStyle='#d7b27b';ctx.fillRect(10,10,680,580);ctx.fillStyle='#315849';ctx.fillRect(24,24,652,552);
 const path=(arr)=>{ctx.beginPath();arr.forEach((id,i)=>{const [px,py]=nodeXY[id];if(i===0)ctx.moveTo(px+50,py+25);else ctx.lineTo(px+50,py+25)});ctx.stroke()};
 ctx.lineWidth=13;ctx.lineCap='round';ctx.strokeStyle='#e8d4a7';path(outerPath);ctx.lineWidth=9;ctx.strokeStyle='#a56e58';path(outerPath);
 ctx.lineWidth=10;ctx.strokeStyle='#e6d0a1';path([5,20,21,22,23,24,15]);path([10,25,26,22,27,28,0]);
 ctx.fillStyle='#e8d4a7';for(const [id,[px,py]] of Object.entries(nodeXY)){ctx.beginPath();ctx.arc(px+50,py+25,id==='22'?18:14,0,Math.PI*2);ctx.fill();ctx.fillStyle='#7e5648';ctx.beginPath();ctx.arc(px+50,py+25,id==='22'?12:9,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e8d4a7';}
 ctx.fillStyle='#f5e4c6';ctx.font='bold 18px system-ui';ctx.textAlign='center';ctx.fillText('출발 · 완주',150,597);if(playable){ctx.fillStyle='#e7d0aa';ctx.fillRect(0,600,700,140);ctx.fillStyle='#533e38';ctx.font='bold 15px system-ui';ctx.fillText('출발 대기 중인 말',350,621);}
 if(showPieces&&game?.teams){const occupied=new Map();for(const team of game.teams){for(const piece of team.pieces||[]){if(piece.done)continue;const trail=piece.trail||[];const node=trail.length?Number(trail[trail.length-1]):-1;const key=node<0?'home:'+team.id:String(node);if(!occupied.has(key))occupied.set(key,[]);occupied.get(key).push({team,piece,node});}}
  for(const [key,list] of occupied){const node=list[0].node;let bx,by;if(node<0){const ti=game.teams.indexOf(list[0].team),width=700/game.teams.length;bx=playable?(ti+.5)*width:70+ti*155;by=playable?680:555;if(playable){ctx.fillStyle=list[0].team.color;ctx.fillRect(ti*width+5,630,width-10,4);ctx.fillStyle='#533e38';ctx.font='bold 14px system-ui';ctx.fillText(String(list[0].team.name||'팀').slice(0,12),bx,650);}}else{const [px,py]=nodeXY[node];bx=px+50;by=py+25;}list.forEach((o,i)=>{const home=playable&&node<0;const ox=home?(i-1.5)*Math.min(32,150/game.teams.length):(i%3)*17-(Math.min(2,list.length-1)*8),oy=home?15:Math.floor(i/3)*18;drawPawn(ctx,bx+ox,by+oy,o.team.color,o.piece.id,home?1.2:1.05);if(playable){ctx.fillStyle=home?'#533e38':'#fff3d6';ctx.font='bold 12px system-ui';ctx.fillText(String(o.piece.id+1),bx+ox,by+oy+19);pawnHits.push({x:(bx+ox)*sx,y:(by+oy-12)*sy,team:o.team.id,id:o.piece.id});}});}
  const teamCount=Math.max(1,game.teams.length),slotWidth=650/teamCount;game.teams.forEach((team,index)=>{const done=(team.pieces||[]).filter(p=>p.done).length,bx=25+index*slotWidth,bw=slotWidth-12;ctx.textAlign='center';ctx.font='bold 10px system-ui';ctx.fillStyle='#f5e4c6';ctx.fillText(String(team.name||`팀 ${index+1}`).slice(0,12),bx+bw/2,34);ctx.fillStyle='#6d594b';ctx.fillRect(bx,40,bw,9);ctx.fillStyle=team.color;ctx.fillRect(bx,40,bw*(done/4),9);});
 }
 ctx.restore();
}
function drawPawn(ctx,x,y,color='#b94f65',id=0,scale=1){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.fillStyle='#2a1e2b55';ctx.beginPath();ctx.ellipse(0,8,11,4,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#3b2b37';ctx.fillRect(-7,-3,14,12);ctx.fillStyle=color;ctx.fillRect(-8,-7,16,11);ctx.fillRect(-11,-4,4,7);ctx.fillRect(7,-4,4,7);ctx.fillStyle='#f4d3b6';ctx.fillRect(-6,-19,12,12);ctx.fillRect(-8,-16,3,6);ctx.fillRect(5,-16,3,6);ctx.fillStyle='#302633';ctx.fillRect(-4,-14,2,2);ctx.fillRect(3,-14,2,2);ctx.fillRect(-2,-10,5,1);ctx.fillStyle='#f2cf86';ctx.fillRect(-8,-23,16,5);ctx.fillRect(-5,-27,10,4);ctx.fillStyle=color;ctx.fillRect(-2,-30,4,4);ctx.fillStyle='#3c2a37';ctx.fillRect(-5,4,4,4);ctx.fillRect(2,4,4,4);ctx.restore();}
function drawAvatar(ctx,x,y,a,walking=false,dancing=false,scale=1,seated=false){const sway=dancing&&!seated?Math.sin(Date.now()/75)*.18:0;ctx.save();ctx.translate(x,y);if(dancing&&!seated){ctx.translate(0,-Math.abs(Math.sin(Date.now()/85))*5);ctx.rotate(sway)}let previous=null,previousStep=null,swapped=false,drawn=false;try{previous=g;previousStep=step;g=ctx;step=walking?performance.now()/85:0;swapped=true;if(typeof avatar==='function'){avatar(0,0,{...appearance(),...a,dir:a?.dir??0,clubDrink:null,clubMotion:null,clubTipsyUntil:0,action:0,actionStart:0},walking&&!seated,seated,scale);drawn=true;}}catch{}finally{if(swapped){g=previous;step=previousStep;}}if(!drawn)fallbackAvatar(ctx,0,0,a,scale);ctx.restore();}
function fallbackAvatar(ctx,x,y,a,scale=1){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);const color=['#b94f65','#397c9b','#63854b','#9465a8'][Number(a?.skin||0)%4];ctx.fillStyle='#342633';ctx.fillRect(-8,-14,16,19);ctx.fillStyle=color;ctx.fillRect(-8,-16,16,11);ctx.fillStyle='#f1cdb4';ctx.fillRect(-6,-29,12,12);ctx.fillStyle='#342633';ctx.fillRect(-3,-25,2,2);ctx.fillRect(2,-25,2,2);ctx.fillStyle='#76503e';ctx.fillRect(-7,-33,14,5);ctx.restore();}
function emoteActive(v){const raw=v?.emote_until;const until=typeof raw==='string'?Date.parse(raw):Number(raw||0);return (v?.emote==='dance'||until>Date.now())&&until>Date.now();}
function drawMap(){
 const canvas=$('yutMapCanvas');if(!canvas||!canvas.clientWidth)return;if(!worldCanvas)worldCanvas=drawWorld();
 const cw=canvas.clientWidth,ch=canvas.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1);
 if(canvas.width!==Math.round(cw*dpr)||canvas.height!==Math.round(ch*dpr)){canvas.width=Math.round(cw*dpr);canvas.height=Math.round(ch*dpr)}
 const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#35263b';ctx.fillRect(0,0,cw,ch);
 const scale=Math.max(Math.min(cw/W,ch/H),Math.min(cw/(cw<600?680:1040),ch/(cw<600?560:760))),drawW=W*scale,drawH=H*scale,offsetX=Math.min(0,Math.max(cw-drawW,cw/2-pos.x*scale)),offsetY=Math.min(0,Math.max(ch-drawH,ch/2-pos.y*scale));
 camera={x:0,y:0,scale,offsetX,offsetY};ctx.drawImage(worldCanvas,offsetX,offsetY,drawW,drawH);
 ctx.save();ctx.translate(offsetX,offsetY);ctx.scale(scale,scale);
 const actors=[];for(const n of npcs){actors.push({y:n.y,draw:()=>{drawAvatar(ctx,n.x,n.y,{hair:n.hair,skin:n.skin,top:2,bottom:1,hand:0,hand2:0,hat:0,acc:0,aura:0,wings:0,outfit:0,outer:0,dir:0},false,false,1.1);nameTag(ctx,n.x,n.y,n.name)}})}
 for(const n of guests){const phase=Date.now()/1400+n.phase;const xx=n.x+Math.sin(phase)*24,yy=n.y+Math.cos(phase*.8)*12;actors.push({y:yy,draw:()=>{drawAvatar(ctx,xx,yy,{hair:n.hair,skin:n.skin,top:2,bottom:1,hand:0,hand2:0,hat:0,acc:0,aura:0,wings:0,outfit:0,outer:0,dir:Math.cos(phase)>0?1:3},Math.abs(Math.cos(phase))>.2,false,1.05);nameTag(ctx,xx,yy,n.name)}})}
 for(const v of peers.values()){actors.push({y:v.y,draw:()=>{const seated=!!v.appearance?.sitting;drawAvatar(ctx,v.x,v.y,{...v.appearance,dir:v.dir??v.direction??0},!seated&&(Math.hypot(v.tx-v.x,v.ty-v.y)>2||(v.walking&&performance.now()-v.seen<400)),emoteActive(v),1.2,seated);nameTag(ctx,v.x,v.y,v.nickname||'회원');}})}
 actors.push({y:pos.y,draw:()=>{drawAvatar(ctx,pos.x,pos.y,{...appearance(),dir:pos.dir},walking,Date.now()<danceUntil,1.2,!!sittingAt);nameTag(ctx,pos.x,pos.y,localName()+(sittingAt?' · 착석':''))}});
 actors.sort((a,b)=>a.y-b.y).forEach(a=>a.draw());ctx.restore();renderBubbles(canvas,cw,ch,scale);
}
function nameTag(ctx,x,y,name){ctx.save();ctx.font='bold 14px system-ui';ctx.textAlign='center';const w=Math.min(150,ctx.measureText(name).width+12);ctx.fillStyle='#34263be8';ctx.beginPath();ctx.roundRect(x-w/2,y+3,w,22,5);ctx.fill();ctx.strokeStyle='#caa5bd';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#fff4e6';ctx.fillText(name,x,y+19,w-6);ctx.restore();}
function renderBubbles(canvas,cw,ch,scale){const layer=$('yutBubbleLayer');if(!layer)return;const rect=canvas.getBoundingClientRect(),lr=layer.getBoundingClientRect();const visible=new Set(),now=Date.now();const actors=[...peers.entries()].map(([id,v])=>({id,x:v.x,y:v.y}));actors.push({id:memberId(),x:pos.x,y:pos.y});for(const a of actors){const b=bubbles.get(String(a.id));if(!b||b.until<=now){bubbles.delete(String(a.id));continue}const x=camera.offsetX+a.x*scale,y=camera.offsetY+a.y*scale;if(x<0||x>cw||y<0||y>ch)continue;let node=layer.querySelector(`[data-yut-bubble="${CSS.escape(String(a.id))}"]`);if(!node){node=E('div');node.className='yut-world-bubble';node.dataset.yutBubble=String(a.id);layer.append(node)}node.textContent=b.text;const half=node.offsetWidth/2,cx=Math.max(half+4,Math.min(cw-half-4,x));node.style.left=cx+'px';node.style.top=Math.max(node.offsetHeight+10,y-36)+'px';node.style.setProperty('--tail',Math.max(9,Math.min(node.offsetWidth-9,x-cx+half))+'px');visible.add(String(a.id));}for(const node of [...layer.children])if(!visible.has(node.dataset.yutBubble))node.remove();}
function resizeMap(){const c=$('yutMapCanvas');if(c){c.width=0;c.height=0;}}
function mapClick(e){
 if(screen!=='map')return;const c=$('yutMapCanvas'),r=c.getBoundingClientRect();
 const x=(e.clientX-r.left-camera.offsetX)/camera.scale,y=(e.clientY-r.top-camera.offsetY)/camera.scale;
 if(x<0||x>W||y<0||y>H)return;
 const cushionHit=seatSpots.flatMap(spot=>Array.from({length:spot.capacity},(_,i)=>({spot,i,...seatPosition(spot,i)}))).find(q=>Math.hypot(q.x-x,q.y-y)<25);if(cushionHit){sitAtSeat(cushionHit.spot,cushionHit.i);return;}
 const seat=[...seatSpots].sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).find(a=>Math.hypot(a.x-x,a.y-y)<65);
 if(seat){openSeatLobby(seat);return;}
 const n=[...npcs].sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).find(a=>Math.hypot(a.x-x,a.y-y)<48);
 if(n){if(n.kind==='snack')merchantTalk(n.id);else if(n.kind==='board')openSeatLobby(seatSpots[3]);else if(n.kind==='npc_yut')openSeatLobby(seatSpots[0]);else toast(n.name,'장터마당에 오신 것을 환영합니다.');return;}
 if((x<430||x>1370)&&((y>150&&y<400)||(y>650&&y<900))){merchantTalk(y<400?(x<430?'yeot':'sikhye'):(x<430?'goods':'food'));return;}
 
 if(sittingAt)standUp();target={x:Math.max(60,Math.min(W-60,x)),y:Math.max(110,Math.min(H-60,y))};
}
function interactNearest(){
 const all=[...npcs.map(n=>({...n,d:Math.hypot(n.x-pos.x,n.y-pos.y),type:'npc'})),...seatSpots.map(s=>({...s,d:Math.hypot(s.x-pos.x,s.y-pos.y),type:'seat'}))].sort((a,b)=>a.d-b.d);
 const n=all[0];if(!n||n.d>115){toast('장터마당','가까운 좌석이나 상점 앞으로 이동해 주세요.');return;}
 if(n.type==='seat'){openSeatLobby(n);return;}
 if(n.kind==='snack')merchantTalk(n.id);else if(n.kind==='board')openSeatLobby(seatSpots[3]);else if(n.kind==='npc_yut')openSeatLobby(seatSpots[0]);else toast(n.name,'어서 오세요!');
}
function closeSeatLobby(){seatLobbySpot=null;$('yutSeatOverlay')?.remove();}
function seatPosition(spot,i){const a=i*2*Math.PI/spot.capacity;const rx=spot.capacity>4?150:70,ry=spot.capacity>4?120:58;return {x:spot.x+Math.cos(a)*rx,y:spot.y+Math.sin(a)*ry,dir:Math.abs(Math.cos(a))>Math.abs(Math.sin(a))?(Math.cos(a)>0?3:1):(Math.sin(a)>0?2:0)};}
function standUp(){sittingAt=null;seatSlot=null;walking=false;if($('yutStand'))$('yutStand').hidden=true;sendLive(true);presenceHeartbeat();}
function sitAtSeat(spot,preferred=null){if(sittingAt===spot.id&&preferred===null){standUp();closeSeatLobby();return;}const taken=new Set(Array.from(peers.values(),v=>v.appearance?.seatSlot));const order=Array.from({length:spot.capacity},(_,i)=>i).sort((a,b)=>{const x=seatPosition(spot,a),y=seatPosition(spot,b);return Math.hypot(x.x-pos.x,x.y-pos.y)-Math.hypot(y.x-pos.x,y.y-pos.y)});const i=preferred===null?order.find(i=>!taken.has(spot.id+':'+i)):preferred;if(i===undefined||taken.has(spot.id+':'+i)){toast('좌석 안내','이미 다른 회원이 앉아 있습니다.');return;}sittingAt=spot.id;seatSlot=spot.id+':'+i;const q=seatPosition(spot,i);pos={...q};target=null;keys.clear();walking=false;$('yutStand').hidden=false;closeSeatLobby();sendLive(true);presenceHeartbeat();drawMap();toast('착석 완료',spot.name+' · 테이블을 누르면 대전 메뉴가 열립니다.');}
async function createNpcMatch(difficulty='normal'){
 const btn=$('yutNpcStart');if(btn)btn.disabled=true;
 try{
  const d=await rpc('sinner_yut_action',{p_action:'create_npc',p_room:null,p_arg:{difficulty}});
  currentRoom=d.room;spectator=false;selectedPiece=null;lastRoomStamp=JSON.stringify(currentRoom);npcBusy=false;
  closeSeatLobby();setScreen('game');renderGame();API()?.refreshPoints?.();loadSnacks(true);
  toast('NPC 대전 시작','참가비 10P가 차감됐습니다. 윷놀이 사범과 대결하세요!');
 }finally{if(btn?.isConnected)btn.disabled=false;}
}
async function openSeatLobby(spot=seatSpots[3]){
 if(!dlg)return;closeSeatLobby();seatLobbySpot=spot;setScreen('map');
 const host=$('yutOverlayHost');if(!host)return;
 const overlay=E('div');overlay.id='yutSeatOverlay';overlay.className='yut-seat-overlay';
 const panel=E('div');panel.className='yut-seat-modal';
 const head=E('div');head.className='yut-seat-modal-head';const title=E('div');title.append(E('small','SINNER · YUTNORI TABLE'),E('h2','🪵 '+spot.name),E('p',spot.desc+' · 참가비 10P / 1인'));head.append(title,B('닫기',closeSeatLobby));panel.append(head);
 const seatActions=E('div');seatActions.className='yut-seat-actions';
 const sitBtn=B(sittingAt===spot.id?'일어나기':'앉기',()=>{sitAtSeat(spot);sitBtn.textContent=sittingAt===spot.id?'일어나기':'앉기';},'yut-secondary');
 const seatHint=E('span',sittingAt===spot.id?'현재 이 자리에 앉아 있습니다.':'좌석을 선택하면 캐릭터가 실제로 자리에 앉습니다.');seatHint.className='yut-seat-hint';seatActions.append(sitBtn,seatHint);sitBtn.addEventListener('click',()=>{seatHint.textContent=sittingAt===spot.id?'현재 이 자리에 앉아 있습니다.':'좌석에서 일어났습니다.';});panel.append(seatActions);
 const form=E('div');form.className='yut-seat-form';
 const nameField=E('label');nameField.className='yut-field';nameField.append(E('span','방 이름'));const nameInput=E('input');nameInput.maxLength=30;nameInput.value=spot.name+' 윷놀이';nameField.append(nameInput);
 const modeField=E('label');modeField.className='yut-field';modeField.append(E('span','게임 방식'));const modeSelect=E('select');for(const [v,t] of [['solo','개인전'],['team','팀전']]){const o=E('option',t);o.value=v;modeSelect.append(o)}modeSelect.value=spot.mode;modeField.append(modeSelect);
 const capField=E('label');capField.className='yut-field';capField.append(E('span','참가 인원'));const capSelect=E('select');capField.append(capSelect);
 const updateCaps=()=>{const old=Number(capSelect.value)||spot.capacity;capSelect.replaceChildren();const mode=modeSelect.value;let vals;if(mode==='solo'){vals=[2,3,4].filter(n=>n<=spot.capacity||spot.capacity===16)}else if(spot.id==='grand'){vals=Array.from({length:7},(_,i)=>10+i)}else{vals=Array.from({length:Math.max(1,spot.capacity-1)},(_,i)=>i+2)}for(const n of vals){const o=E('option',n+'명');o.value=String(n);capSelect.append(o)}capSelect.value=String(vals.includes(old)?old:(mode==='team'&&spot.id==='grand'?16:Math.min(spot.capacity,vals[0]||2)));};
 modeSelect.addEventListener('change',updateCaps);updateCaps();form.append(nameField,modeField,capField);panel.append(form);
 const feeNote=E('p','참가비 10P는 방장이 게임을 시작할 때 모든 참가자에게서 차감됩니다. 포인트가 부족하면 시작할 수 없습니다.');feeNote.className='yut-small-muted yut-fee-note';panel.append(feeNote);
 const create=B('이 좌석에서 방 만들기',async()=>{create.disabled=true;try{const d=await rpc('sinner_yut_action',{p_action:'create',p_room:null,p_arg:{name:nameInput.value.trim()||spot.name,game_mode:modeSelect.value,capacity:Number(capSelect.value)}});currentRoom=d.room;spectator=false;selectedPiece=null;lastRoomStamp=JSON.stringify(currentRoom);closeSeatLobby();setScreen('game');renderGame();toast('방 생성 완료',`${currentRoom.name} · 참가비 10P / 1인`);}finally{create.disabled=false;}},'yut-primary');panel.append(create);
 const npcCard=E('div');npcCard.className='yut-card yut-npc-card';npcCard.append(E('b','🤖 윷놀이 사범과 NPC 대전'),E('p','회원 한 명이 NPC와 1:1로 대결합니다. 난이도를 고르고 바로 시작할 수 있습니다.'));
 const npcForm=E('div');npcForm.className='yut-npc-form';const diffLabel=E('label');diffLabel.className='yut-field';diffLabel.append(E('span','NPC 난이도'));const diffSelect=E('select');[['easy','초급 · 쉬움'],['normal','중급 · 보통'],['hard','고수 · 어려움']].forEach(([v,t])=>{const o=E('option',t);o.value=v;diffSelect.append(o)});diffSelect.value='normal';diffLabel.append(diffSelect);const prize=E('div','참가비 10P · 승리 보상 20P');prize.className='yut-npc-prize';npcForm.append(diffLabel,prize);npcCard.append(npcForm,B('NPC와 대전 시작 · 10P',()=>createNpcMatch(diffSelect.value),'yut-primary'));const npcStart=npcCard.querySelector('button');npcStart.id='yutNpcStart';panel.append(npcCard);
 const roomsHead=E('div');roomsHead.className='yut-seat-room-head';roomsHead.append(E('b','회원과 대전할 방'),B('이전 방에서 나가기',leaveMyRoom,'yut-secondary'),B('새로고침',reloadRooms));panel.append(roomsHead);
 const roomListBox=E('div');roomListBox.className='yut-seat-room-list';roomListBox.append(E('div','열린 방을 확인하고 있습니다…'));panel.append(roomListBox);
 async function reloadRooms(){roomListBox.replaceChildren(E('div','방 목록을 불러오는 중…'));try{const d=await rpc('sinner_yut_action',{p_action:'list',p_room:null,p_arg:{}});roomList=d.rooms||[];roomListBox.replaceChildren();const filtered=roomList.filter(r=>r.phase==='waiting'&&Number(r.players)<Number(r.capacity)&&(spot.id==='grand'?Number(r.capacity)>=10:Number(r.capacity)===Number(spot.capacity)));if(!filtered.length){roomListBox.append(E('div','현재 참가할 수 있는 방이 없습니다. 위에서 새 방을 만들 수 있습니다.'));return;}for(const room of filtered){const card=E('div');card.className='yut-seat-room';const meta=E('div');meta.append(E('b',room.name),E('small',`${room.game_mode==='solo'?'개인전':'팀전'} · ${room.players}/${room.capacity}명 · 참가비 ${room.entry_fee??10}P`));card.append(meta,B('참가',async()=>{const d=await rpc('sinner_yut_action',{p_action:'join',p_room:room.id,p_arg:{}});currentRoom=d.room;spectator=false;selectedPiece=null;lastRoomStamp=JSON.stringify(currentRoom);closeSeatLobby();setScreen('game');renderGame();toast('참가 완료','대기실에서 준비 버튼을 눌러 주세요. 게임 시작 시 1인 10P가 차감됩니다.');},'yut-secondary'));roomListBox.append(card);}}catch(err){roomListBox.replaceChildren(E('div','온라인 방 연결 오류: '+(err.message||String(err))+' · NPC 대전은 SQL 23 적용 후 이용할 수 있습니다.'));}}
 overlay.append(panel);host.append(overlay);overlay.addEventListener('click',e=>{if(e.target===overlay)closeSeatLobby()});await reloadRooms();
}
function openMiniMap(){if(miniMapOpen)return;miniMapOpen=true;const wrap=E('div');wrap.className='yut-mini-map';wrap.id='yutMiniMap';const panel=E('div');panel.className='yut-mini-map-inner';const head=E('div');head.className='yut-mini-map-head';head.append(E('b','🏮 장터마당 전체 지도'),B('닫기',closeMiniMap));const c=E('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(worldCanvas||drawWorld(),0,0);panel.append(head,c,E('p','왼쪽은 전통 엿·약과, 오른쪽은 식혜·음료, 중앙은 윷놀이 마당입니다.'));wrap.append(panel);wrap.addEventListener('click',e=>{if(e.target===wrap)closeMiniMap()});dlg.append(wrap);}
function closeMiniMap(){const n=$('yutMiniMap');n?.remove();miniMapOpen=false;}
async function setChatRoom(key,title){
 const label=$('yutChatTitle');if(!label)return;
 if(chatKey===key&&label.textContent===title)return;
 chatKey=key;chatEpoch++;lastChatStamp='';seenChat.clear();label.textContent=title;
 $('yutChatLog').replaceChildren();await loadChat(true);
}
function chatContextValid(run,epoch,key){return active&&run===serial&&epoch===chatEpoch&&key===chatKey;}
async function loadChat(force=false){
 if(!active||!$('yutChatLog')||chatSending)return;
 const run=serial,epoch=chatEpoch,key=chatKey,req=++chatRequest;
 try{const rows=await rpc('sinner_yut_chat',{p_room:key,p_message:null});
 if(!chatContextValid(run,epoch,key)||req<chatApplied)return;
 chatApplied=req;renderChatRows(rows,force);
 }catch(e){console.warn('yut chat',e.message);if(chatContextValid(run,epoch,key)){const log=$('yutChatLog');if(!log.querySelector('.yut-chat-line')){const note=E('div','채팅 연결 실패 · 잠시 후 자동 재시도합니다.');note.className='yut-chat-empty';log.replaceChildren(note);}}}
}
async function sendChat(e){
 e.preventDefault();const input=$('yutChatInput'),button=$('yutChatForm')?.querySelector('button');
 const message=input?.value.trim();if(!message||chatSending||!active)return;
 const run=serial,epoch=chatEpoch,key=chatKey;chatSending=true;if(button)button.disabled=true;
 try{const rows=await rpc('sinner_yut_chat',{p_room:key,p_message:message});
 if(!chatContextValid(run,epoch,key))return;
 if(input.value.trim()===message)input.value='';
 if(key==='lobby')showBubble(memberId(),message);
 motionLink?.send({room:'yut',chat:{id:memberId(),text:message,at:Date.now(),key}});
 chatApplied=++chatRequest;renderChatRows(rows,true);
 }catch(err){if(chatContextValid(run,epoch,key))toast('채팅 전송 실패',err.message||String(err));}
 finally{if(run===serial){chatSending=false;if(button)button.disabled=false;}}
}
function renderChatRows(rows,force=false){
 const log=$('yutChatLog');if(!log)return;
 rows=Array.isArray(rows)?rows.filter(m=>m&&m.body!=null):[];
 const stamp=JSON.stringify(rows);if(!force&&stamp===lastChatStamp)return;
 lastChatStamp=stamp;log.replaceChildren();
 for(const m of rows){const key=String(m.id??[m.sender,m.body,m.created_at].join('|'));
 if(!seenChat.has(key)){seenChat.add(key);if(chatKey==='lobby'&&Math.abs(Date.now()-Date.parse(m.created_at))<3000)showBubble(m.sender,m.body);}
 const line=E('div');line.className='yut-chat-line';line.append(E('b',m.nickname||'회원'),document.createTextNode(String(m.body)));log.append(line);}
 if(!rows.length){const empty=E('div','아직 대화가 없어요. 첫 인사를 남겨 보세요!');empty.className='yut-chat-empty';log.append(empty);}
 chatRows=rows;log.scrollTop=log.scrollHeight;
}
async function refreshRooms(){if(!active)return;try{const d=await rpc('sinner_yut_action',{p_action:'list',p_room:null,p_arg:{}});roomList=d.rooms||[];renderRooms();}catch(e){$('yutRoomList').replaceChildren(E('p','방 목록을 불러오지 못했습니다: '+e.message));}}
function renderRooms(){const list=$('yutRoomList');if(!list)return;list.replaceChildren();if(!roomList.length){const empty=E('div','아직 열린 윷놀이 방이 없습니다. 첫 번째 방을 만들어 보세요.');empty.className='yut-empty';list.append(empty);return;}for(const r of roomList){const card=E('div');card.className='yut-card yut-room-card';card.append(E('h3',r.name));const meta=E('div');meta.className='yut-room-meta';meta.append(chip(r.game_mode==='solo'?'개인전':'팀전'),chip(`${r.players}/${r.capacity}명`),chip(r.phase==='playing'?'진행 중':'대기 중'),chip(`참가비 ${r.entry_fee??10}P`),chip(`승리 보상 ${r.reward_points}P`));card.append(meta);const action=r.phase==='playing'?B('관전하기',()=>watchRoom(r.id),'yut-secondary'):B('참가하기',()=>joinRoom(r.id),'yut-primary');action.disabled=r.players>=r.capacity&&r.phase==='waiting';card.append(action);list.append(card);}}
function chip(text){const n=E('span',text);n.className='yut-chip';return n;}
async function createRoom(){const name=$('yutRoomName').value.trim()||'장터마당 윷놀이',game_mode=$('yutGameMode').value,capacity=Number($('yutCapacity').value);const b=$('yutCreateBtn');b.disabled=true;try{const d=await rpc('sinner_yut_action',{p_action:'create',p_room:null,p_arg:{name,game_mode,capacity}});currentRoom=d.room;spectator=false;selectedPiece=null;lastRoomStamp=JSON.stringify(currentRoom);setScreen('game');renderGame();toast('방 생성 완료',`${name} · ${capacity}명`);}catch(e){if(String(e.message||e).includes('이미 다른 윷놀이 방에 참가 중입니다.'))throw new Error('이전 방 참가 기록이 남아 있습니다. 대기실의 “이전 방에서 나가기”를 누른 뒤 다시 만들어 주세요.');throw e;}finally{b.disabled=false;}}
async function joinRoom(id){try{const d=await rpc('sinner_yut_action',{p_action:'join',p_room:id,p_arg:{}});currentRoom=d.room;spectator=false;selectedPiece=null;lastRoomStamp=JSON.stringify(currentRoom);setScreen('game');renderGame();toast('참가 완료','참가자들이 준비하면 방장이 시작합니다.');}catch(e){if(String(e.message||e).includes('이미 다른 윷놀이 방에 참가 중입니다.'))throw new Error('이전 방 참가 기록이 남아 있습니다. 대기실의 “이전 방에서 나가기”를 누른 뒤 다시 참가해 주세요.');throw e;}}
async function watchRoom(id){const d=await rpc('sinner_yut_action',{p_action:'watch',p_room:id,p_arg:{}});currentRoom=d.room;spectator=!d.is_player;selectedPiece=null;lastRoomStamp=JSON.stringify(currentRoom);setScreen('game');renderGame();toast(spectator?'관전 입장':'경기 재접속',spectator?'경기를 관전할 수 있습니다.':'진행 중인 내 차례로 복귀했습니다.');}
async function refreshRoom(render=true){if(!active||!currentRoom||currentRoom.is_npc){if(currentRoom?.is_npc&&Number(currentRoom.game?.turn_index)===1)runNpcTurn();return;}const id=currentRoom.id;try{const d=await rpc('sinner_yut_action',{p_action:'state',p_room:id,p_arg:{}});if(!active||currentRoom?.id!==id)return;const next=d.room;const stamp=JSON.stringify(next);if(stamp!==lastRoomStamp){currentRoom=next;lastRoomStamp=stamp;if(render&&screen==='game')renderGame();if(next.phase==='finished'&&screen==='game'){const winner=next.game?.teams?.find(t=>t.id===next.winner_team);if(winner)toast('🏆 '+winner.name+' 승리',next.is_npc?(winner.id==='team-1'?'승리 보상 20P 지급':'NPC 승리 · 참가비는 반환되지 않습니다.'):`팀원 전원에게 ${next.reward_points}P 지급`);API()?.refreshPoints?.();loadSnacks(true);}}else currentRoom=next;updateTurnTimer();if(next.phase==='playing'&&next.game?.turn_started_at&&Date.now()-Date.parse(next.game.turn_started_at)>=45000){try{const timed=await rpc('sinner_yut_action',{p_action:'timeout',p_room:id,p_arg:{}});if(active&&currentRoom?.id===id){currentRoom=timed.room;lastRoomStamp=JSON.stringify(currentRoom);if(screen==='game')renderGame();}}catch{}}}catch(e){if(screen==='game')$('yutGameMain')?.prepend(E('p','연결 확인: '+e.message));}}
async function readyToggle(){const d=await rpc('sinner_yut_action',{p_action:'ready',p_room:currentRoom.id,p_arg:{}});currentRoom=d.room;lastRoomStamp=JSON.stringify(currentRoom);renderGame();}
async function startGame(){const d=await rpc('sinner_yut_action',{p_action:'start',p_room:currentRoom.id,p_arg:{}});currentRoom=d.room;lastRoomStamp=JSON.stringify(currentRoom);renderGame();API()?.refreshPoints?.();loadSnacks(true);toast('게임 시작','참가비 10P가 차감됐습니다. 윷가락을 던져 보세요!');}
async function leaveMyRoom(){if(currentRoom?.phase==='playing'&&!spectator&&!confirm('진행 중인 경기는 기권 처리됩니다. 기존 방에서 나갈까요?'))return;const b=$('yutLeaveMyRoom');if(b)b.disabled=true;try{const d=await rpc('sinner_yut_leave_any',{});currentRoom=null;spectator=false;selectedPiece=null;lastRoomStamp='';npcBusy=false;setScreen('rooms');await refreshRooms();API()?.refreshPoints?.();const n=Number(d?.left_rooms)||0;toast('윷놀이 방 정리',n?`${n}개 방에서 나왔습니다. 이제 다른 방에 참가할 수 있습니다.`:'현재 참가 중인 방이 없습니다.');}finally{if(b?.isConnected)b.disabled=false;}}
async function leaveRoom(){if(!currentRoom)return;const wasNpc=!!currentRoom.is_npc,wasSpectator=spectator;if(currentRoom.phase==='playing'&&!wasSpectator&&!confirm('경기 중 나가면 기권 처리됩니다. 방에서 나갈까요?'))return;if(!wasSpectator){await rpc('sinner_yut_leave_any',{});API()?.refreshPoints?.();}currentRoom=null;spectator=false;selectedPiece=null;lastRoomStamp='';npcBusy=false;setScreen(wasNpc?'map':'rooms');if(wasNpc)toast('NPC 대전 종료','참가비 10P는 반환되지 않습니다.');else if(!wasSpectator)toast('방 나가기','현재 방에서 나왔습니다. 진행 중이었다면 기권 처리됩니다.');}

function updateTurnTimer(){const el=$('yutTurnTimer');if(!el||!currentRoom?.game?.turn_started_at)return;const elapsed=Math.max(0,Math.floor((Date.now()-Date.parse(currentRoom.game.turn_started_at))/1000));el.textContent=`차례 제한 45초 · 남은 ${Math.max(0,45-elapsed)}초`; }
function renderGame(){const root=$('yutGameMain');if(!root||!currentRoom)return;root.replaceChildren();const r=currentRoom,players=r.players||[],me=memberId(),myPlayer=players.find(p=>p.id===me),isPlayer=!!myPlayer&&!spectator,isHost=r.host_id===me,game=normalizeYutGameColors(r,r.game||{}),isNpc=!!r.is_npc,npcTurn=isNpc&&Number(game.turn_index)===1;const top=E('div');top.className='yut-section-title';const info=E('div');info.append(E('h2',r.name));info.append(E('p',isNpc?`NPC 대전 · 참가비 10P · 승리 보상 20P`:`${r.game_mode==='solo'?'개인전':'팀전'} · ${r.capacity}명 방 · 참가비 ${r.entry_fee??10}P / 1인 · 승리 보상 ${r.reward_points}P`));top.append(info,B('← 방 목록',leaveRoom));root.append(top);
 const roster=E('div');roster.className='yut-card';roster.append(E('b',`참가자 ${players.length}/${r.capacity}명`));const colorNote=E('p',r.game_mode==='solo'?'개인전 · 참가자마다 서로 다른 말 색상':'팀전 · 같은 팀은 같은 말 색상');colorNote.className='yut-color-note';roster.append(colorNote);const rosterGrid=E('div');rosterGrid.className='yut-room-players';players.forEach((p0,playerIndex)=>{const pbox=E('div');pbox.className='yut-player';if(p0.id===me)pbox.classList.add('is-me');const dot=E('i');dot.className='yut-avatar-dot';const ci=yutPlayerColorInfo(r,p0,playerIndex,game);dot.style.background=ci.hex;dot.title=`${ci.teamName} · ${ci.name}색 말`;dot.setAttribute('aria-label',`${ci.teamName} ${ci.name}색 말`);const meta=E('div');meta.className='yut-player-meta';meta.append(E('span',p0.nickname+(p0.id===me?' · 나':'')+(p0.is_npc?' · NPC':(p0.ready?' · 준비':' · 대기'))),E('small',`${ci.teamName} · ${ci.name}색`));pbox.append(dot,meta);rosterGrid.append(pbox);});roster.append(rosterGrid);root.append(roster);
 if(r.phase==='waiting'){
   const waiting=E('div');waiting.className='yut-card';waiting.style.marginTop='12px';waiting.append(E('h3','게임 준비'));waiting.append(E('p','참가자는 준비 버튼을 눌러 주세요. 모든 참가자가 준비하면 방장이 시작할 수 있습니다.'));
   const readyBtn=B(myPlayer?.ready?'준비 취소':'준비하기',readyToggle,'yut-primary');readyBtn.disabled=!isPlayer;waiting.append(readyBtn);
   const start=B('게임 시작 · 1인 10P 차감',startGame,'yut-primary');start.disabled=!isHost||players.length<2||players.some(p0=>!p0.ready);waiting.append(start);
   waiting.append(E('p','참가비는 게임 시작 시 1인당 10P 차감됩니다. 개인전은 각자 말 4개, 팀전은 2개 팀이 말 4개를 공동 운영합니다.'));
   root.append(waiting);
 }else{
   const layout=E('div');layout.className='yut-game-layout yut-game-inner';
   const boardWrap=E('div');boardWrap.className='yut-game-board-wrap';const canvas=E('canvas');canvas.id='yutGameCanvas';canvas.width=720;canvas.height=760;drawBoardGraphic(canvas.getContext('2d'),0,0,720,760,game,true);boardWrap.append(canvas);
   const gameInfo=E('div');gameInfo.className='yut-game-info';const turnIndex=Number.isInteger(Number(game.turn_index))?Number(game.turn_index):0;const indexedTurnPlayer=players[turnIndex];const turnOwner=String(game.turn_player_id||r.current_player||indexedTurnPlayer?.id||'').toLowerCase();const turnPlayer=npcTurn?players.find(p0=>p0.is_npc)||players[1]:(players.find(p0=>String(p0.id).toLowerCase()===turnOwner)||indexedTurnPlayer);const isTurn=isPlayer&&(isNpc?Number(game.turn_index)===0:turnOwner===String(me).toLowerCase());const myTeam=myPlayer?.team_id;const team=game.teams?.find(t=>t.id===myTeam);const roll=game.roll;const eligible=piece=>r.phase==='playing'&&isTurn&&!!roll&&!piece.done&&(!roll.backdo||!!piece.trail?.length);
   const hint=E('div',!isTurn?'상대 차례 · 내 말은 움직일 수 없습니다.':!roll?'① 윷 던지기를 누르세요.':`${roll.name} · ${roll.steps===-1?'뒤로 1칸':roll.steps+'칸'} / ② 노란 테두리의 내 말을 누르세요.`);hint.className='yut-board-hint';boardWrap.prepend(hint);
   const hitAt=e=>{const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*canvas.width/rect.width,y=(e.clientY-rect.top)*canvas.height/rect.height;const hit=pawnHits.filter(h=>h.team===myTeam&&team?.pieces?.some(p=>p.id===h.id&&eligible(p))).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];return hit&&Math.hypot(hit.x-x,hit.y-y)<=32?team.pieces.find(p=>p.id===hit.id):null;};
   const redraw=piece=>paintMoveGuide(canvas,game,team,roll,eligible,piece);
   redraw(team?.pieces?.find(p=>p.id===selectedPiece));
   canvas.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||selectedPiece!==null)return;const piece=hitAt(e);redraw(piece);canvas.style.cursor=piece?'pointer':'default';});canvas.addEventListener('pointerleave',()=>redraw(team?.pieces?.find(p=>p.id===selectedPiece)));
   canvas.addEventListener('click',e=>{if(moveBusy||Date.now()<rollingUntil)return;const piece=hitAt(e);if(piece)choosePawn(piece,roll).catch(e=>toast('이동 오류',e.message));});const displayRoll=roll||game.last_roll;
   const banner=E('div');banner.className='yut-turn-banner';banner.append(E('strong',r.phase==='finished'?'경기 종료':`현재 차례 · ${isTurn?'나':turnPlayer?.nickname||'참가자'}`),E('span',r.phase==='finished'?`승리 팀: ${game.teams?.find(t=>t.id===r.winner_team)?.name||'-'}`:npcTurn?'윷놀이 사범이 윷을 던지고 있습니다.':isTurn?'내 차례입니다.':spectator?'관전 중입니다.':'다른 참가자의 차례입니다.'));if(r.phase==='playing'&&!isNpc){const timer=E('small','차례 제한 45초');timer.id='yutTurnTimer';banner.append(timer);}gameInfo.append(banner);updateTurnTimer();
   const rollStage=E('div');rollStage.className='yut-roll-stage';if(displayRoll){rollStage.classList.toggle('rolling',Date.now()<rollingUntil);for(let i=0;i<4;i++){const stick=E('i');stick.className='yut-stick';const s=displayRoll.sticks?.[i];stick.classList.toggle('flat',!!s?.flat);stick.style.setProperty('--tilt',`${[-24,12,-8,25][i]}deg`);stick.style.setProperty('--mark-opacity',s?.marked?'1':'0');rollStage.append(stick);}rollStage.append(E('b',displayRoll.name+' · '+(displayRoll.steps===-1?'뒤로 1칸':displayRoll.steps+'칸')));}else{rollStage.append(E('span','윷가락을 던져 주세요.'));}
   gameInfo.append(rollStage);
   if(r.phase==='finished'){
     const winner=game.teams?.find(t=>t.id===r.winner_team);const result=E('div');result.className='yut-game-log';result.append(E('b',`🏆 ${winner?.name||'승리 팀'} 승리`),E('p',isNpc?(r.winner_team==='team-1'?'승리 보상 20P가 지급됐습니다.':'NPC 승리 · 참가비 10P는 반환되지 않습니다.'):`승리 팀원 모두 ${r.reward_points}P를 받았습니다.`));gameInfo.append(result);
   }else if(isTurn){
     if(!roll){const throwButton=B('윷 던지기',throwYut,'yut-primary yut-throw-button');throwButton.id='yutThrowButton';boardWrap.insertBefore(throwButton,canvas);}
     else if(!(team?.pieces||[]).some(eligible)){gameInfo.append(B('이동할 말 없음 · 차례 넘기기',skipTurn,'yut-primary'));}
     else{const instruction=E('div',`${roll.name} · ${roll.steps===-1?'뒤로 1칸':roll.steps+'칸'} 이동. 윷판의 노란색 내 말을 누르면 즉시 이동합니다. 지름길은 자동 적용됩니다.`);instruction.className='yut-move-instruction';gameInfo.append(instruction);}

   }else{gameInfo.append(E('p',spectator?'경기를 관전하고 있습니다.':'윷놀이가 진행 중입니다. 잠시 기다려 주세요.'));}
   const log=E('div');log.className='yut-game-log';log.textContent=game.last_event||'게임이 진행 중입니다.';gameInfo.append(log);
   const leave=B(isNpc?'포기하고 장터로':spectator?'관전 종료':r.phase==='playing'?'기권하고 방 나가기':'방 나가기',leaveRoom);gameInfo.append(leave);
   layout.append(boardWrap,gameInfo);root.append(layout);
 }
}

async function runNpcTurn(){
 if(npcBusy||!active||!currentRoom?.is_npc||currentRoom.phase!=='playing'||Number(currentRoom.game?.turn_index)!==1)return;
 npcBusy=true;
 try{
  for(let i=0;i<8&&active&&currentRoom?.is_npc&&currentRoom.phase==='playing'&&Number(currentRoom.game?.turn_index)===1;i++){
   await pause(650);
   const d=await rpc('sinner_yut_action',{p_action:'npc_turn',p_room:currentRoom.id,p_arg:{}});
   currentRoom=d.room;lastRoomStamp=JSON.stringify(currentRoom);rollingUntil=Date.now()+700;renderGame();
   await pause(720);renderGame();
   if(currentRoom.phase==='finished'){
    API()?.refreshPoints?.();loadSnacks(true);
    toast('NPC 대전 종료',currentRoom.winner_team==='team-1'?'승리! 20P 보상이 지급됐습니다.':'윷놀이 사범이 승리했습니다.');
    break;
   }
  }
 }catch(e){toast('NPC 대전 연결 오류',e.message||String(e));}
 finally{npcBusy=false;if(active&&currentRoom?.is_npc&&currentRoom.phase==='playing'&&Number(currentRoom.game?.turn_index)===1)setTimeout(runNpcTurn,500);}
}

async function choosePawn(piece,roll){if(moveBusy||!roll||piece.done||Date.now()<rollingUntil||roll.backdo&&!piece.trail?.length)return;selectedPiece=piece.id;await movePiece(autoBranch(piece,roll));}
function pieceSelector(team,roll){const wrap=E('div');wrap.className='yut-piece-select';for(const piece of team?.pieces||[]){const b=B('',()=>choosePawn(piece,roll));b.classList.toggle('selected',selectedPiece===piece.id);b.disabled=piece.done||!!roll?.backdo&&!piece.trail?.length;const cv=E('canvas');cv.className='yut-mini-pawn';cv.width=36;cv.height=40;drawPawn(cv.getContext('2d'),18,31,team.color,piece.id,1.1);const trail=piece.trail||[];const label=piece.done?'완주':trail.length?'이동 중':'대기';b.append(cv,E('span',`말 ${piece.id+1}`),E('small',label));wrap.append(b);}return wrap;}
function nextNodeClient(current,previous,branch='outer'){if(current===0)return 1;if(current>=1&&current<=4)return current+1;if(current===5)return branch==='diagonal'?20:6;if(current>=6&&current<=9)return current+1;if(current===10)return branch==='diagonal'?25:11;if(current>=11&&current<=14)return current+1;if(current>=15&&current<=18)return current+1;if(current===19)return 0;if(current===20)return 21;if(current===21)return 22;if(current===22)return previous===26?27:23;if(current===23)return 24;if(current===24)return 15;if(current===25)return 26;if(current===26)return 22;if(current===27)return 28;if(current===28)return 0;return null;}
function previewPath(piece,steps,branch){let trail=[...(piece.trail||[])];if(steps===-1)return {nodes:trail.length>1?[trail.at(-1),trail.at(-2)]:trail.length?[trail[0],-1]:[],done:false};if(!trail.length)trail=[0];const nodes=[trail.at(-1)];for(let i=0;i<steps;i++){const current=trail.at(-1),previous=trail.at(-2),next=nextNodeClient(current,previous,branch);if(next===null)break;nodes.push(next);trail.push(next);if(next===0&&(current===19||current===28))return {nodes,done:true};}return {nodes,done:false};}
function paintMoveGuide(canvas,game,team,roll,eligible,piece){const ctx=canvas.getContext('2d');drawBoardGraphic(ctx,0,0,canvas.width,canvas.height,game,true);if(!team||!roll)return;const sx=canvas.width/700,sy=canvas.height/740;ctx.save();for(const hit of pawnHits){if(hit.team!==team.id||!team.pieces.some(p=>p.id===hit.id&&eligible(p)))continue;ctx.strokeStyle='#ffe06a';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(hit.x,hit.y,19,0,Math.PI*2);ctx.stroke();}if(piece&&eligible(piece)){const branches=[autoBranch(piece,roll)];for(const branch of branches){const path=previewPath(piece,Number(roll.steps),branch);const color=branches.length===1||branch==='diagonal'?'#ffe06a':'#9ce5ff';const coords=path.nodes.filter(n=>n>=0).map(n=>[(nodeXY[n][0]+50)*sx,(nodeXY[n][1]+25)*sy]);ctx.strokeStyle=color;ctx.lineWidth=5;ctx.setLineDash([8,6]);ctx.beginPath();coords.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.setLineDash([]);const end=coords.at(-1);if(end){ctx.fillStyle=color;ctx.beginPath();ctx.arc(end[0],end[1],12,0,Math.PI*2);ctx.fill();ctx.fillStyle='#25342f';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText(path.done?'완주':path.nodes.at(-1)===-1?'대기':branches.length===1?'도착':branch==='diagonal'?'지름길':'바깥길',end[0],end[1]-18);}}}ctx.restore();}
function autoBranch(piece,roll){return !roll.backdo&&Number(roll.steps)>0&&[5,10].includes(Number(piece.trail?.at(-1)))?'diagonal':'outer';}
async function throwYut(){if(!currentRoom)return;const b=$('yutThrowButton');if(b)b.disabled=true;try{const d=await rpc('sinner_yut_throw',{p_room:currentRoom.id});currentRoom=d.room||d;lastRoomStamp=JSON.stringify(currentRoom);rollingUntil=Date.now()+720;renderGame();await pause(760);$('yutGameMain')?.querySelector('.yut-roll-stage')?.classList.remove('rolling');await refreshRoom(true);}catch(e){if(b?.isConnected)b.disabled=false;try{await refreshRoom(true);}catch{}throw e;}}
async function movePiece(branch){if(moveBusy||selectedPiece===null||!currentRoom)return;moveBusy=true;const id=selectedPiece;selectedPiece=null;try{const d=await rpc('sinner_yut_action',{p_action:'move',p_room:currentRoom.id,p_arg:{piece_id:id,branch}});currentRoom=d.room;lastRoomStamp=JSON.stringify(currentRoom);renderGame();if(currentRoom.phase==='finished'){API()?.refreshPoints?.();loadSnacks(true);toast('윷놀이 종료',currentRoom.is_npc?(currentRoom.winner_team==='team-1'?'NPC 대전 승리 · 20P 지급':'NPC가 이겼습니다.'):'승리 팀원에게 포인트를 지급했습니다.');}else if(currentRoom.game?.last_event)toast('말 이동',currentRoom.game.last_event);if(currentRoom.is_npc&&currentRoom.phase==='playing'&&Number(currentRoom.game?.turn_index)===1)runNpcTurn();}catch(e){selectedPiece=id;renderGame();throw e;}finally{moveBusy=false;}}
async function skipTurn(){const d=await rpc('sinner_yut_action',{p_action:'skip',p_room:currentRoom.id,p_arg:{}});currentRoom=d.room;lastRoomStamp=JSON.stringify(currentRoom);renderGame();if(currentRoom.is_npc&&Number(currentRoom.game?.turn_index)===1)runNpcTurn();}
let walking=false,walkPhase=0,lastSend=0,lastStamp="",heartbeatBusy=false,lastRoster="",seatSlot=null,bagOpen=false,inventoryRequest=0,presenceQueue=Promise.resolve(),departed=new Map();
const merchantData={goods:{name:'잡화상 청년',greet:'어서 오시오! 부채와 초롱을 구경해 보시겠소?',talk:'저녁 장터에는 초롱이 제격이지요.',ids:['fan','lantern']},food:{name:'간식집 아가씨',greet:'따끈한 호떡이 나왔어요!',talk:'윷놀이 전에 간식 하나 어떠세요?',ids:['hotteok','tteok']},yeot:{name:'엿장수 김 영감',greet:'어이쿠, 손님 오셨구먼! 오늘 만든 엿이 아주 달다네.',talk:'윷놀이 한 판 하고 달콤한 엿도 먹어 보게.',ids:['yeot','yakgwa']},sikhye:{name:'식혜집 아주머니',greet:'어서 와요. 시원한 식혜 한 잔 어떠세요?',talk:'장터 구경은 재미있었나요? 천천히 쉬었다 가요.',ids:['sikhye']}};
function merchantTalk(id){const m=merchantData[id]||merchantData.yeot;keys.clear();target=null;$('yutMerchant')?.remove();const overlay=E('div');overlay.id='yutMerchant';overlay.className='yut-merchant-overlay';const panel=E('div');panel.className='yut-merchant-panel';const portrait=E('canvas');portrait.width=160;portrait.height=180;const ctx=portrait.getContext('2d');const n=npcs.find(n=>n.id===id)||npcs[0];drawAvatar(ctx,80,140,{hair:n.hair,skin:n.skin,top:2,bottom:1,hand:0,hand2:0,hat:0,acc:0,aura:0,wings:0,outfit:0,outer:0,dir:0},false,false,3);const line=E('p');line.setAttribute('aria-live','polite');const choices=E('div');choices.className='yut-merchant-choices';let timer;function say(t){clearInterval(timer);line.textContent='';let i=0;timer=setInterval(()=>{if(!overlay.isConnected||i>=t.length){clearInterval(timer);return;}line.textContent=t.slice(0,++i);},24);}function menu(){choices.replaceChildren(B('상품 구경하기',shop),B('이야기 나누기',()=>say(m.talk)),B('다음에 올게요',()=>{clearInterval(timer);overlay.remove();}));}async function shop(){choices.replaceChildren(E('p','상품 불러오는 중…'));await loadSnacks(true);if(!overlay.isConnected)return;choices.replaceChildren();for(const item of snacks.filter(i=>m.ids.includes(i.id))){const b=B(`${item.name} · ${item.price}P`,async()=>{b.disabled=true;try{await buySnack(item);say('고맙습니다! 소지품에 넣어 드렸어요.');}finally{b.disabled=false;}});b.prepend(itemCanvas(item.id,28));b.disabled=!snackServiceReady;choices.append(b);}if(!snackServiceReady)choices.append(E('p','구매 서버 연결 실패. SQL 적용 상태를 확인하세요.'));choices.append(B('돌아가기',menu),B('소지품 열기',()=>{overlay.remove();openBag();}));}panel.append(portrait,E('h2',m.name),line,choices);overlay.append(panel);$('yutOverlayHost').append(overlay);menu();say(m.greet);}
function openSnacks(){renderSnacks();const status=$('yutSnackStatus');if(status){status.textContent='간식 가게 정보를 불러오는 중…';status.classList.remove('error');}setScreen('snacks');}
async function loadSnacks(silent=false){if(!active)return;const run=serial;try{const d=await rpc('sinner_yut_snack',{p_action:'state',p_snack:null});if(run!==serial||!active)return;points=Number(d.points)||0;snackCounts=d.snacks||{};syncMarketInventory();snackServiceReady=true;updateBalance();if(screen==='snacks'){const status=$('yutSnackStatus');if(status){status.textContent='장터 간식을 골라 구매하거나 보유한 간식을 먹어 보세요.';status.classList.remove('error');}renderSnacks();}}catch(e){snackServiceReady=false;const msg=e.message||String(e);const bal=$('yutBalance');if(bal)bal.textContent='포인트 연결 확인 필요';const status=$('yutSnackStatus');if(status){status.textContent='간식 구매 서버에 연결되지 않았습니다. Supabase에서 club_yut23.sql 및 club_yut24.sql 적용 여부를 확인하고 스키마 캐시를 새로고침해 주세요. 오류: '+msg;status.classList.add('error');}if(screen==='snacks')renderSnacks();if(!silent)toast('간식 서버 연결 실패',msg);}}
function updateBalance(){const n=$('yutBalance');if(n)n.textContent=`보유 포인트 ${points.toLocaleString('ko-KR')}P`;}
function renderSnacks(){const grid=$('yutSnackGrid');if(!grid)return;grid.replaceChildren();for(const item of snacks){const card=E('div');card.className='yut-card yut-snack-card';const art=E('div');art.className='yut-snack-art';art.append(itemCanvas(item.id,64));card.append(art,E('h3',item.name),E('p',item.desc),E('b',`${item.price}P`),E('span',`보유 ${Number(snackCounts[item.id]||0)}개`));const row=E('div');row.className='yut-snack-buttons';const buy=B('구매',()=>buySnack(item),'yut-primary'),eat=B(['fan','lantern'].includes(item.id)?'사용':item.id==='sikhye'?'마시기':'먹기',()=>eatSnack(item),'yut-secondary');buy.disabled=!snackServiceReady;eat.disabled=!snackServiceReady||Number(snackCounts[item.id]||0)<=0;const hold=B('손에 들기',()=>equipMarket(item));hold.disabled=Number(snackCounts[item.id]||0)<=0;row.append(buy,eat,hold,B('내려놓기',()=>unequipMarket(item)));card.append(row);grid.append(card);}}
async function buySnack(item){const d=await rpc('sinner_yut_snack',{p_action:'buy',p_snack:item.id});points=Number(d.points)||0;snackCounts=d.snacks||{};syncMarketInventory();updateBalance();renderSnacks();renderBag();toast('구매 완료',`${item.name} · ${item.price}P 차감`);API()?.refreshPoints?.();}
async function eatSnack(item){if(['fan','lantern'].includes(item.id)){if(!snackCounts[item.id])return;equipMarket(item);return;}const d=await rpc('sinner_yut_snack',{p_action:'eat',p_snack:item.id});points=Number(d.points)||0;snackCounts=d.snacks||{};syncMarketInventory();updateBalance();renderSnacks();renderBag();danceUntil=Date.now()+5000;emote='dance';showBubble(memberId(),'맛있다! 💃');sendLive(true);presenceHeartbeat();toast('😋 맛있게 먹었습니다',`${item.name} · 기분이 좋아져 춤추는 중!`);}
async function loadRank(){const root=$('yutRankList');if(!root)return;root.replaceChildren(E('p','순위표 불러오는 중…'));try{const d=await rpc('sinner_yut_action',{p_action:'rank',p_room:null,p_arg:{}});root.replaceChildren();const rows=d.ranking||[];if(!rows.length){root.append(E('div','아직 윷놀이 기록이 없습니다. 첫 승리를 기록해 보세요.'));return;}rows.forEach((r,i)=>{const line=E('div');line.className='yut-rank-row';line.append(E('b',String(i+1).padStart(2,'0')),E('span',r.nickname),E('strong',`${r.wins}승`),E('span',`${r.played}전`));root.append(line);});}catch(e){root.replaceChildren(E('p','순위표를 불러오지 못했습니다: '+e.message));}}
function handleKeys(e){if(!active||screen!=='map'||miniMapOpen||$('yutMerchant')||$('yutSeatOverlay')||bagOpen)return;if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;const map={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};const k=map[e.key]||map[e.key.toLowerCase()];if(k){e.preventDefault();keys.add(k);target=null;}else if(e.key.toLowerCase()==='e'){e.preventDefault();interactNearest();}}
function keyUp(e){const map={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};const k=map[e.key]||map[e.key.toLowerCase()];if(k)keys.delete(k);}
function installButton(){const launch=()=>open().catch(e=>alert(e.message||String(e)));const lobby=document.getElementById('lobbyTools');if(lobby&&!document.getElementById('yutLobbyEntry')){const b=document.createElement('button');b.id='yutLobbyEntry';b.textContent='🏮 윷놀이';b.addEventListener('click',launch);lobby.append(b);}const nav=document.querySelector('main nav')||document.querySelector('section nav');if(nav&&!document.getElementById('yutMainEntry')){const b=document.createElement('button');b.id='yutMainEntry';b.textContent='🏮 윷놀이';b.addEventListener('click',launch);nav.append(b);}}
function itemCanvas(id,size=48){const c=E('canvas');c.width=24;c.height=24;c.style.width=size+'px';c.style.height=size+'px';c.className='yut-item-sprite';(window.sinnerDrawMarketArt||window.sinnerMarketArt)?.(c.getContext('2d'),id,0,0,24);return c;}
function syncMarketInventory(){window.sinnerMarketCounts={...snackCounts};try{for(const k of ['hand','hand2']){const id=window.sinnerMarketIds?.[p[k]-7];if(id&&!Number(snackCounts[id]))p[k]=0;}save();}catch{}renderBag();}
function equipMarket(item){if(!Number(snackCounts[item.id]))return;try{p.hand=7+window.sinnerMarketIds.indexOf(item.id);save();}catch{}sendLive(true);presenceHeartbeat();renderBag();toast('소지품',item.name+'을 손에 들었습니다.');}
function unequipMarket(item){try{for(const k of ['hand','hand2'])if(window.sinnerMarketIds[p[k]-7]===item.id)p[k]=0;save();}catch{}sendLive(true);presenceHeartbeat();renderBag();}
function closeBag(){bagOpen=false;$('yutBagOverlay')?.remove();}
function openBag(){if(!active)return;closeBag();bagOpen=true;keys.clear();target=null;const overlay=E('div');overlay.id='yutBagOverlay';overlay.className='yut-bag-overlay';const panel=E('div');panel.className='yut-bag-panel';const head=E('div');head.className='yut-bag-head';head.append(itemCanvas('bag',52),E('h2','소지품 주머니'),B('닫기',closeBag));const grid=E('div');grid.id='yutBagGrid';panel.append(head,E('p','구매한 아이템은 옷장 손 소품에서도 착용할 수 있습니다.'),grid);overlay.append(panel);$('yutOverlayHost').append(overlay);overlay.addEventListener('click',e=>{if(e.target===overlay)closeBag()});renderBag();loadSnacks(true).then(renderBag);}
function renderBag(){const grid=$('yutBagGrid');if(!grid)return;grid.replaceChildren();const owned=snacks.filter(i=>Number(snackCounts[i.id])>0);if(!owned.length){grid.append(E('p','주머니가 비어 있습니다. 장터에서 아이템을 구매하세요.'));return;}for(const item of owned){const card=E('div');card.className='yut-bag-item';const buttons=E('div');buttons.append(B('손에 들기',()=>equipMarket(item)),B('내려놓기',()=>unequipMarket(item)));if(!['fan','lantern'].includes(item.id))buttons.append(B(item.id==='sikhye'?'마시기':'먹기',()=>eatSnack(item)));card.append(itemCanvas(item.id,56),E('b',item.name+' × '+snackCounts[item.id]),buttons);grid.append(card);}}
async function refreshMarketWardrobe(){const a=API();if(!a?.id)return;const n=++inventoryRequest;try{const d=await rpc('sinner_yut_snack',{p_action:'state',p_snack:null});if(n!==inventoryRequest||a.id!==API()?.id)return;snackCounts=d.snacks||{};syncMarketInventory();}catch(e){console.warn('market wardrobe',e.message);}}
window.sinnerYut={open,close,refreshMarketWardrobe};
window.addEventListener('sinner-club-ready',refreshMarketWardrobe);if(API()?.id)refreshMarketWardrobe();
window.addEventListener('keydown',handleKeys,true);window.addEventListener('keyup',keyUp,true);window.addEventListener('blur',()=>keys.clear());
window.addEventListener('sinner-club-ready',installButton);if(API()?.id)installButton();
})();
