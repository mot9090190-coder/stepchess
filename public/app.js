(() => {
const socket = io();
const $ = id => document.getElementById(id);
const game = new Chess();
const files = "abcdefgh", glyph = {wk:"♔",wq:"♕",wr:"♖",wb:"♗",wn:"♘",wp:"♙",bk:"♚",bq:"♛",br:"♜",bb:"♝",bn:"♞",bp:"♟"};
let selected = null, legal = [], flipped = false, roomCode = null, myColor = null, online = false, localMode = true, moveNo = 1;
let playerName = localStorage.getItem("stepchess-name") || "Игрок";
$("playerName").value = playerName;
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2300)}
function status(){let s=game.isCheckmate()?"Мат":game.isDraw()?"Ничья":game.in_check()?"Шах":(game.turn()==="w"?"Ход белых":"Ход чёрных");$("status").textContent=s;$("moveCount").textContent="Ход "+game.history().length/2+1;$("playerLabel").textContent="Ты · "+(myColor==="b"?"Чёрные":"Белые");}
function render(){
 const board=$("board");board.innerHTML="";
 const rows=flipped?[8,7,6,5,4,3,2,1]:[1,2,3,4,5,6,7,8];
 const cols=flipped?[7,6,5,4,3,2,1,0]:[0,1,2,3,4,5,6,7];
 rows.forEach(rank=>cols.forEach(file=>{const sq=files[file]+rank,p=game.get(sq),el=document.createElement("div");el.className="sq "+(((file+rank)%2===0)?"light":"dark");if(selected===sq)el.classList.add("selected");if(legal.includes(sq))el.classList.add("target");if(p){el.textContent=glyph[p.color+p.type];el.classList.add(p.color==="w"?"white-piece":"black-piece")}if((!flipped&&file===0)||(flipped&&file===7)){const c=document.createElement("span");c.className="coord";c.textContent=rank;el.append(c)}el.addEventListener("click",()=>tap(sq));board.append(el)}));
 status();
}
function tap(sq){
 if(online && myColor && game.turn()!==myColor){toast("Сейчас ход соперника");return}
 const p=game.get(sq);
 if(selected && legal.includes(sq)){
   let move=game.move({from:selected,to:sq,promotion:"q"});
   if(move){selected=null;legal=[];render();if(online&&roomCode)socket.emit("game:state",{code:roomCode,fen:game.fen(),san:move.san});return}
 }
 if(p && (!online || p.color===myColor || localMode)){selected=sq;legal=game.moves({square:sq, verbose:true}).map(m=>m.to)}
 else {selected=null;legal=[]}
 render();
}
function reset(){game.reset();selected=null;legal=[];render()}
$("localBtn").onclick=()=>{roomCode=null;online=false;localMode=true;myColor="w";$("roomInfo").classList.add("hidden");$("opponent").textContent="Локальная партия";reset();toast("Локальная партия началась")};
$("resetBtn").onclick=()=>{if(online){toast("В онлайн-комнате новую партию может начать создатель");return}reset()};
$("flipBtn").onclick=()=>{flipped=!flipped;render()};
$("createBtn").onclick=()=>{playerName=$("playerName").value.trim()||"Игрок";socket.emit("room:create",{name:playerName})};
$("showJoinBtn").onclick=()=>$("joinBox").classList.toggle("hidden");
$("joinBtn").onclick=()=>{playerName=$("playerName").value.trim()||"Игрок";const code=$("roomCode").value.trim().toUpperCase();if(code.length<4){toast("Введи код комнаты");return}socket.emit("room:join",{code,name:playerName})};
socket.on("connect",()=>{$("connection").textContent="На связи";$("connection").style.color="#c5f36a"});
socket.on("disconnect",()=>{$("connection").textContent="Нет соединения";$("connection").style.color="#ff9a83"});
socket.on("room:joined",data=>{roomCode=data.code;myColor=data.color;online=true;localMode=false;if(data.fen)game.load(data.fen);flipped=myColor==="b";$("roomInfo").classList.remove("hidden");$("roomInfo").innerHTML="КОД ДЛЯ ДРУГА<strong>"+roomCode+"</strong>";$("roomCodeLarge").textContent=roomCode;$("players").textContent=data.players===2?"В комнате 2 игрока":"Ожидание второго игрока...";$("opponent").textContent="Комната "+roomCode;render();toast("Ты играешь "+(myColor==="w"?"белыми":"чёрными"))});
socket.on("room:error",msg=>toast(msg));
socket.on("room:players",data=>{$("players").textContent=data.players.length===2?"Игроки: "+data.players.join(" · "):"Соперник отключился. Ожидание..."});
socket.on("game:state",data=>{if(data.fen){game.load(data.fen);selected=null;legal=[];render();toast("Ход соперника")}}); 
$("copyBtn").onclick=async()=>{if(!roomCode){toast("Сначала создай комнату");return}try{await navigator.clipboard.writeText(roomCode);toast("Код скопирован")}catch(e){toast("Код комнаты: "+roomCode)}};
document.querySelectorAll(".tab").forEach(t=>t.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));t.classList.add("active");$("playTab").classList.toggle("hidden",t.dataset.tab!=="play");$("roomTab").classList.toggle("hidden",t.dataset.tab!=="room")});
$("profileBtn").onclick=()=>{$("profileName").value=playerName;$("profileDialog").showModal()};
$("saveProfile").onclick=e=>{e.preventDefault();playerName=$("profileName").value.trim()||"Игрок";localStorage.setItem("stepchess-name",playerName);$("playerName").value=playerName;document.querySelectorAll(".sq").length;const theme=$("boardTheme").value;document.body.dataset.theme=theme;const themes={classic:["#e5e9d9","#779477"],blue:["#dce5ec","#66859a"],purple:["#e7dff0","#907ca9"]};const [a,b]=themes[theme];document.documentElement.style.setProperty("--light",a);document.documentElement.style.setProperty("--dark",b);document.querySelectorAll(".sq").forEach((el,i)=>{el.classList.remove("light","dark");el.classList.add(((Math.floor(i/8)+i%8)%2===0)?"light":"dark")});$("profileDialog").close();toast("Профиль сохранён")};
render();
})();