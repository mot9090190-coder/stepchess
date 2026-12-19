(() => {
const $=id=>document.getElementById(id), files="abcdefgh";
const game=new Chess();
const glyph={wk:"♔",wq:"♕",wr:"♖",wb:"♗",wn:"♘",wp:"♙",bk:"♚",bq:"♛",br:"♜",bb:"♝",bn:"♞",bp:"♟"};
const pieceBases={cburnett:"https://lichess1.org/assets/piece/cburnett/",merida:"https://lichess1.org/assets/piece/merida/",alpha:"https://lichess1.org/assets/piece/alpha/"};
let selected=null,legal=[],flipped=false,roomCode=null,myColor="w",online=false,localMode=true,engineOn=false,engineWorker=null,engineReady=false,engineBusy=false,lastMove=null,playerName=localStorage.getItem("stepchess-name")||"Игрок",pieceSet=localStorage.getItem("stepchess-pieces")||"cburnett",soundOn=true;
$("playerName").value=playerName;
function toast(s){$("toast").textContent=s;$("toast").classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>$("toast").classList.remove("show"),2300)}
function tab(name){document.querySelectorAll(".side-tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));["play","room","engine"].forEach(t=>$((t==="play"?"play":t)+"Tab").classList.toggle("hidden",t!==name))}
function isCheck(){return game.in_check?game.in_check():game.isCheck()}
function isMate(){return game.in_checkmate?game.in_checkmate():game.isCheckmate()}
function isDraw(){return game.in_draw?game.in_draw():game.isDraw()}
function status(){
 const turn=game.turn(),end=isMate()?"Мат. "+(turn==="w"?"Чёрные":"Белые")+" победили":isDraw()?"Ничья":isCheck()?"Шах":(turn==="w"?"Ход белых":"Ход чёрных");
 $("playerSub").textContent=online?(myColor===turn?"Твой ход":"Ход соперника"):(engineOn?(turn==="w"?"Твой ход":"Ход Stockfish"):"Локальная партия");
 $("opponentSub").textContent=online?"Онлайн · "+(roomCode||"комната"):(engineOn?"Stockfish 16 · Engine":"Локальный режим");
 $("gameTitle").textContent=isMate()?"Партия завершена":isDraw()?"Ничья":isCheck()?"Король под шахом":(online?"Онлайн-партия":engineOn?"Против Stockfish":"Свободная игра");
 $("moveCount").textContent=game.history().length+" ходов";
 $("evaluation").textContent=isMate()?(turn==="w"?"−M1":"+M1"):"—";
 $("analysisText").textContent=isMate()?"Партия завершена матом.":isDraw()?"Позиция завершилась вничью.":isCheck()?"Королю объявлен шах.":"Сделай ход, чтобы продолжить партию.";
}
function render(){
 const board=$("board");board.innerHTML="";
 const ranks=flipped?[1,2,3,4,5,6,7,8]:[8,7,6,5,4,3,2,1];
 const cols=flipped?[7,6,5,4,3,2,1,0]:[0,1,2,3,4,5,6,7];
 ranks.forEach(rank=>cols.forEach(file=>{const sq=files[file]+rank,p=game.get(sq),el=document.createElement("button");el.type="button";el.className="sq "+(((file+rank)%2===0)?"light":"dark");el.setAttribute("aria-label",sq);
 if(selected===sq)el.classList.add("selected");if(legal.includes(sq))el.classList.add("target");if(lastMove&&(lastMove.from===sq||lastMove.to===sq))el.classList.add("last-move");if(p&&p.type==="k"&&p.color===game.turn()&&isCheck())el.classList.add("check");
 if(p){const img=document.createElement("img");img.alt=p.color==="w"?"Белая фигура":"Чёрная фигура";img.draggable=false;img.src=pieceBases[pieceSet]+p.color+p.type.toUpperCase()+".svg";img.onerror=()=>{img.remove();el.textContent=glyph[p.color+p.type];el.style.fontSize="clamp(25px,6vw,52px)"};el.append(img)}
 if((!flipped&&file===0)||(flipped&&file===7)){const c=document.createElement("span");c.className="coord";c.textContent=rank;el.append(c)}
 el.addEventListener("click",()=>tap(sq));board.append(el)}));
 $("leftCoords").innerHTML=ranks.map(r=>"<span>"+r+"</span>").join("");$("bottomCoords").innerHTML=cols.map(f=>"<span>"+files[f]+"</span>").join("");
 renderMoves();status();
}
function renderMoves(){const hist=game.history();$("moves").innerHTML="";if(!hist.length){$("moves").innerHTML='<span class="empty-moves">Твои ходы появятся здесь</span>';return}for(let i=0;i<hist.length;i+=2){const pair=document.createElement("span");pair.className="move-pair";pair.innerHTML='<span class="move-number">'+(i/2+1)+'.</span><b>'+hist[i]+'</b>'+(hist[i+1]?"<b>"+hist[i+1]+"</b>":"");$("moves").append(pair)}$("moves").scrollLeft=$("moves").scrollWidth}
function playMove(from,to){const m=game.move({from,to,promotion:"q"});if(!m)return false;lastMove={from,to};selected=null;legal=[];render();if(soundOn&&navigator.vibrate)navigator.vibrate(12);if(online&&roomCode)socket.emit("game:state",{code:roomCode,fen:game.fen(),san:m.san});if(engineOn&&!online&&game.turn()==="b"&&!game.game_over())setTimeout(engineMove,250);return true}
function tap(sq){if(engineBusy||isMate()||isDraw())return;if(online&&game.turn()!==myColor){toast("Сейчас ход соперника");return}if(engineOn&&!online&&game.turn()==="b")return;const p=game.get(sq);if(selected&&legal.includes(sq)){if(playMove(selected,sq))return}if(p&&(!online||p.color===myColor||localMode)){selected=sq;legal=game.moves({square:sq,verbose:true}).map(m=>m.to)}else{selected=null;legal=[]}render()}
function reset(){game.reset();selected=null;legal=[];lastMove=null;render();$("evalFill").style.width="50%";$("evaluation").textContent="—";$("analysisText").textContent="Новая партия. Сделай первый ход."}
const socket=io();
socket.on("connect",()=>{$("top-center")?.classList.add("connected");document.querySelector(".top-center").innerHTML='<span class="live-pulse"></span> LIVE PLAY <i>•</i> ONLINE'});
socket.on("disconnect",()=>{document.querySelector(".top-center").innerHTML="OFFLINE · RECONNECTING"});
$("localBtn").onclick=()=>{roomCode=null;online=false;localMode=true;engineOn=false;myColor="w";$("opponent").textContent="Соперник";$("roomInfo").classList.add("hidden");reset();toast("Локальная партия готова")};
$("createBtn").onclick=()=>{playerName=$("playerName").value.trim()||"Игрок";socket.emit("room:create",{name:playerName})};
$("joinBtn").onclick=()=>{playerName=$("playerName").value.trim()||"Игрок";const code=$("roomCode").value.trim().toUpperCase();if(code.length<4){toast("Введи код комнаты");return}socket.emit("room:join",{code,name:playerName})};
socket.on("room:joined",d=>{roomCode=d.code;myColor=d.color;online=true;localMode=false;engineOn=false;flipped=myColor==="b";if(d.fen)game.load(d.fen);$("opponent").textContent="Соперник";$("roomInfo").classList.remove("hidden");$("roomInfo").innerHTML="КОД ПРИГЛАШЕНИЯ<strong>"+roomCode+"</strong>";$("roomCodeLarge").textContent=roomCode;$("players").textContent=d.players===2?"Оба игрока в комнате":"Ожидание второго игрока…";tab("room");render();toast("Подключено · "+(myColor==="w"?"белые":"чёрные"))});
socket.on("room:error",toast);
socket.on("room:players",d=>{$("players").textContent=d.players.length===2?"В комнате: "+d.players.join(" · "):"Соперник отключился. Ожидание..."});
socket.on("game:state",d=>{if(d.fen){game.load(d.fen);lastMove=null;selected=null;legal=[];render();toast("Получен ход соперника")}});
$("copyBtn").onclick=async()=>{if(!roomCode){toast("Сначала создай комнату");return}try{await navigator.clipboard.writeText(roomCode);toast("Код скопирован")}catch(e){toast("Код: "+roomCode)}};
document.querySelectorAll(".side-tab").forEach(b=>b.onclick=()=>tab(b.dataset.tab));
$("flipBtn").onclick=()=>{flipped=!flipped;render()};
$("resetBtn").onclick=()=>{if(online){toast("Выйди из комнаты, чтобы начать локальную партию");return}engineOn=false;reset()};
$("undoBtn").onclick=()=>{if(online){toast("Отмена ходов отключена в онлайн-комнате");return}game.undo();if(engineOn)game.undo();lastMove=null;render()};
$("soundBtn").onclick=()=>{soundOn=!soundOn;$("soundBtn").classList.toggle("active",soundOn);toast(soundOn?"Звук включён":"Звук выключен")};
$("analysisBtn").onclick=()=>{tab("engine");analyse()};
function loadEngine(){return new Promise((resolve,reject)=>{if(engineWorker){resolve();return}try{const src='importScripts("https://cdn.jsdelivr.net/npm/stockfish@16.0.0/src/stockfish.js");';const blob=new Blob([src],{type:"application/javascript"});engineWorker=new Worker(URL.createObjectURL(blob));const timer=setTimeout(()=>reject(Error("Тайм-аут загрузки Stockfish")),18000);engineWorker.onmessage=e=>{const line=typeof e.data==="string"?e.data:"";if(line==="uciok"){engineWorker.postMessage("isready")}if(line==="readyok"){engineReady=true;clearTimeout(timer);$("engineStatus").textContent="Stockfish готов к игре";resolve()}if(line.startsWith("bestmove")){engineBusy=false;const move=line.split(" ")[1];if(move&&move!=="(none)"){const from=move.slice(0,2),to=move.slice(2,4),promotion=move[4];const m=game.move({from,to,promotion:promotion||"q"});if(m){lastMove={from,to};render();$("analysisText").textContent="Stockfish сыграл "+m.san+"."}}}if(line.includes(" score cp ")){const m=line.match(/score cp (-?\d+)/);if(m){const cp=Math.max(-800,Math.min(800,Number(m[1])))/100;$("evaluation").textContent=(cp>0?"+":"")+cp.toFixed(1);$("evalFill").style.width=(50+Math.max(-45,Math.min(45,cp*8)))+"%"}}};engineWorker.onerror=()=>{clearTimeout(timer);reject(Error("Не удалось загрузить Stockfish"))};engineWorker.postMessage("uci")}catch(e){reject(e)}})}
async function engineMove(){if(!engineOn||online||game.turn()!=="b"||engineBusy||game.game_over())return;try{if(!engineReady)await loadEngine();engineBusy=true;engineWorker.postMessage("position fen "+game.fen());engineWorker.postMessage("go depth "+$("engineDepth").value)}catch(e){engineBusy=false;toast("Stockfish недоступен. Проверь соединение");$("engineStatus").textContent="Ошибка загрузки движка"}}
$("activateFuz").onclick=async()=>{if($("promoCode").value.trim().toLowerCase()!=="fuz"){toast("Промокод не распознан");return}if(online){toast("Выйди из онлайн-комнаты для игры с движком");return}try{$("engineStatus").textContent="Загрузка Stockfish…";await loadEngine();engineOn=true;localMode=true;myColor="w";flipped=false;$("opponent").textContent="Stockfish";$("gameTitle").textContent="Матч против Stockfish";$("engineStatus").textContent="Fuz активирован · Stockfish готов";if(game.turn()==="b")engineMove();toast("Fuz активирован. Ты играешь белыми.")}catch(e){$("engineStatus").textContent="Не удалось загрузить движок";toast("Движок не загрузился. Попробуй позже.")}};
async function analyse(){try{if(!engineReady)await loadEngine();$("analysisText").textContent="Stockfish анализирует позицию…";engineWorker.postMessage("position fen "+game.fen());engineWorker.postMessage("go depth "+$("engineDepth").value)}catch(e){$("analysisText").textContent="Stockfish пока недоступен."}}
document.querySelectorAll(".theme-option").forEach(b=>b.onclick=()=>{document.querySelectorAll(".theme-option").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");document.body.classList.remove("theme-slate","theme-wood","theme-violet");if(b.dataset.theme!=="emerald")document.body.classList.add("theme-"+b.dataset.theme);localStorage.setItem("stepchess-theme",b.dataset.theme)});
const savedTheme=localStorage.getItem("stepchess-theme");if(savedTheme){const btn=document.querySelector('[data-theme="'+savedTheme+'"]');if(btn)btn.click()}
$("pieceSet").value=pieceSet;$("pieceSet").onchange=()=>{pieceSet=$("pieceSet").value;localStorage.setItem("stepchess-pieces",pieceSet);render()};
$("profileBtn").onclick=()=>{$("profileName").value=playerName;$("profileDialog").showModal()};
$("saveProfile").onclick=e=>{e.preventDefault();playerName=$("profileName").value.trim()||"Игрок";localStorage.setItem("stepchess-name",playerName);$("playerName").value=playerName;const avatar=$("avatarStyle").value,mark=avatar==="knight"?"♞":avatar==="crown"?"♛":playerName[0].toUpperCase();$("avatar").textContent=mark;$("userAvatar").textContent=mark;$("playerLabel").textContent=playerName;$("profileDialog").close();toast("Профиль сохранён")};
$("userAvatar").textContent=playerName[0].toUpperCase();$("avatar").textContent=playerName[0].toUpperCase();$("playerLabel").textContent=playerName;
render();
})();