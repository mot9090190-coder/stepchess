(()=>{
window.portraitCache=window.portraitCache||Object.create(null);var portraitCache=window.portraitCache;
const $=id=>document.getElementById(id),game=new Chess(),files="abcdefgh";
const socket=io();let screen="home",mode="offline",online=false,roomCode="",myColor="w",flipped=false,selected=null,legal=[],lastMove=null,engine=null,engineReady=false,engineBusy=false,enginePromise=null,engineMode=localStorage.getItem("sc-fuz")==="1"?"fuz":"off",fuzEnabled=localStorage.getItem("sc-fuz")==="1",analysisPending=false,selectedBot="carlsen",playerProfiles={w:null,b:null},moveTags=[],playerName=localStorage.getItem("sc-name")||"Игрок",pieceColor=localStorage.getItem("sc-color")||"gold",boardTheme=localStorage.getItem("sc-board")||"classic",pieceStyle="classic",botDepth=8,thinkMax=Number(localStorage.getItem("sc-think-max")||0),botSpeechIndex=0,lastBotSpeechResult="";
const bots=[["parrot","Попугай Будникова","150","Зелёный волнистый попугай · каркает вместо речи",2,"Прыжки конём и хаос","Дебют птицы: 1. e4 e5 2. Кf3","Кар-р!"],["doom","Доктор Дум","2600","Холодный расчёт и контроль",13,"Позиционное давление","Защита Нимцовича","Латверия подчиняется"],["lucifer","Люцифер","2500","Провокации и тактические ловушки",12,"Атака на короля","Сицилианская защита","Сделка с дьяволом"],["chico","Франсиско Лачовски","900","Спокойный и аккуратный",5,"Чистая техника","Итальянская партия","Без лишнего шума"],["barret","Джордан Баррет","1500","Силовой, прямолинейный стиль",7,"Активная игра фигурами","Защита Каро — Канн","Готов к бою"],["trump","Дональд Трамп","250","Непредсказуемые решения",2,"Ранние атаки и риск","Дебют четырёх коней","Это лучший ход, поверьте"],["kim","Ким Чен Ын","300","Закрытая позиция и терпение",2,"Оборона и контратака","Французская защита","Стратегический ход"],["kardashian","Ким Кардашьян","100","Начальный уровень",1,"Простые схемы","Дебют ферзевых пешек","Это мой лучший ракурс"],["kai","Кай Сенат","350","Быстрый темп и хаос",2,"Тактические наскоки","Шотландская партия","ЧАТ, ВЫ ВИДЕЛИ?!"],["ishowspeed","IShowSpeed","300","Экспериментальный соперник",2,"Непредсказуемая игра","Открытая партия","Легендарный момент"],["messi","Лионель Месси","700","Точный расчёт и манёвры",4,"Тихие улучшения позиции","Каталонское начало","Спокойно, шаг за шагом"],["ronaldo","Криштиану Роналду","650","Агрессивная игра и атака",4,"Давление на короля","Испанская партия","Сиууу!"],["batman","Бэтмен","2400","Подготовка и ловушки",12,"Профилактика и контратака","Лондонская система","Я подготовился"],["superman","Супермен","2200","Надёжная универсальная игра",11,"Активная защита","Итальянская партия","Надежда ещё есть"],["robin","Робин","1600","Тактический и быстрый стиль",8,"Инициатива и темп","Дебют Рети","Титаны, вперёд"],["gojo","Сатору Годжо","2800","Контроль пространства",14,"Позиционное доминирование","Английское начало","Бесконечность"],["capablanca","Хосе Рауль Капабланка","2700","Эндшпиль и простота",12,"Точная техника","Ферзевый гамбит","Позиция сама всё скажет"],["tal","Михаил Таль","2750","Жертвы и атака",13,"Тактический хаос","Сицилианская защита","Пусть будет красиво"],["polgar","Юдит Полгар","2735","Динамичная атакующая игра",13,"Инициатива и тактика","Английское начало","Никаких компромиссов"],["fischer","Бобби Фишер","2785","Точность и принципиальность",14,"Активная игра","Защита Грюнфельда","Ход должен быть точным"],["anand","Вишванатан Ананд","2817","Скорость и универсальность",14,"Быстрое развитие","Полуиспанская партия","Хорошая подготовка"],["kasparov","Гарри Каспаров","2851","Энергичная инициативная игра",15,"Давление и динамика","Сицилианская защита","Инициатива решает"],["nakamura","Хикару Накамура","2816","Практичная тактика",14,"Осложнения и ресурсность","Королевская индийская","Найс"],["caruana","Фабиано Каруана","2844","Глубокая дебютная подготовка",15,"Структура и точность","Испанская партия","Вариант проверен"],["carlsen","Магнус Карлсен","3200","Максимальная универсальность · элита",16,"Давление без риска","Каталонское начало","Будем играть до конца"],["jane","Патрик Джейн","3200","Менталист · психологическая точность",16,"Провокации и позиционные ловушки","Защита Петрова","Я знал, что ты так сыграешь"],["pep","Пеп Гвардиола","350","Тренер · контроль пространства и терпение",2,"Позиционный контроль","Каталонское начало","Терпение — часть игры"],["stark","Тони Старк","500","Гений-инженер · рискованные идеи",3,"Тактика и неожиданные решения","Дебют ферзевых пешек","У меня есть план. Почти."],["light","Лайт Ягами","2850","Интеллектуальная дуэль",15,"Планирование и ловушки","Защита Каро — Канн","Я уже просчитал твой следующий ход."],["l","L","2800","Дедукция и холодная логика",15,"Тихое давление","Английское начало","Есть 7% вероятности, что ты блефуешь."],["jason","Джейсон Вурхиз","2200","Молчаливый преследователь",10,"Неумолимое давление","Староиндийская защита","…"],["ryuk","Рюк","2600","Шинигами · наблюдатель и хаотичный тактик",13,"Тактические ловушки и неожиданные жертвы","Сицилианская защита","Хе-хе… яблочко."],["joker","Джокер","2100","Хаос и неожиданные идеи",10,"Тактические осложнения","Гамбит Эванса","Почему так серьёзно? Это же игра."],["sherlock","Шерлок Холмс","2750","Дедукция и точность",13,"Расчёт и профилактика","Лондонская система","Элементарно."],["vader","Дарт Вейдер","2900","Железная дисциплина",15,"Централизация и давление","Защита Грюнфельда","Сопротивление бесполезно."],["professorx","Профессор Икс","2300","Основатель Людей Икс · телепат и стратег",11,"Позиционный контроль и дальний расчёт","Защита Каро — Канн","Я уже знаю, к чему ты ведёшь."]];
const botLines={
parrot:["Кар-р! Центр занят!","Клювом проверю твою защиту.","Кар! Конь пошёл гулять.","Чирик — шах тебе.","Зёрнышко тактики найдено.","Кар-р, ферзь под присмотром.","Не зевай, двуногий!","Клюю на слабую пешку.","Кар-кар! Рокировка.","Птица видит вилку!","Чик-чирик. Почти мат.","Кар-р! Хорошая партия."],

doom:["Дум просчитал эту позицию.","Твоя защита подчинится логике.","Я не делаю случайных ходов.","Ты недооценил давление.","Латверия не отступает.","Мат — лишь вопрос расчёта.","Твой план был предсказуем.","Партия завершена. Дум победил."],
lucifer:["Сделаем эту партию интереснее.","Ты сам выбрал эту клетку.","Не вини меня за последствия.","Я вижу сомнение в твоём ходе.","Маленькая ловушка. Почти незаметная.","Сделка была не в твою пользу.","Какое красивое поражение.","Ты всё ещё можешь удивить меня."],
chico:["Чистая позиция. Без суеты.","Смотрим на доску, не на шум.","Хороший ход. Уважаю.","Тут важна точность.","Я просто держу форму.","Никакого лишнего риска.","Позиция говорит сама за себя.","GG. Сегодня я был точнее.","MOGGED. Следующая партия?"],
barret:["Держи центр. Не отдавай темп.","Продавим эту линию.","Сильная фигура должна работать.","Не отступаю без причины.","Ты открыл слабый фланг.","Пора играть жёстче.","Уважение за сопротивление.","Мат — это тоже стратегия."],
trump:["Это лучший ход. Очень сильный.","Никто не контролирует центр лучше меня.","Я бы сказал — исторический эндшпиль.","У тебя большие проблемы на королевском фланге.","Все говорят, что это отличный ход.","Я выиграю. Посмотрим, что будет.","Сильнейшая позиция. Все согласны.","Это была невероятная партия."],
kim:["Позиция должна быть стабильной.","Терпение приносит результат.","Я не тороплюсь раскрывать план.","Защита готова.","Теперь инициатива моя.","Каждый ход под контролем.","Стратегическая победа.","Партия завершена."],
kardashian:["Этот ход точно заметят.","Позиция выглядит уверенно.","Нужен красивый план.","Оставим драму за доской.","Вот это поворот.","Ферзь сегодня в центре внимания.","Финал получился эффектным.","Снимок на память."],
kai:["ЧАТ, ВЫ ЭТО ВИДЕЛИ?!","БРО, КАКОЙ ХОД!","НЕЕЕТ, ЭТО БЫЛА ЛОВУШКА!","ОЙ-ОЙ, КОРОЛЬ ПОД УГРОЗОЙ!","ЧАТ, Я СЕЙЧАС ПОКАЖУ.","ЭТОТ ЭНДШПИЛЬ БЕЗУМНЫЙ!","ДАВАЙ ЕЩЁ ОДНУ!","ПОБЕДААА!"],
ishowspeed:["CHAT, WATCH THIS MOVE!","BRO, THAT'S A CHECK!","NO WAY YOU PLAYED THAT.","LOCK IN. I'M NOT DONE.","THE KING IS IN TROUBLE!","THAT'S A CLUTCH DEFENCE!","WE TAKE THOSE!","GG! RUN IT BACK!"],
messi:["Спокойно. Сначала улучшим фигуры.","Я вижу свободную диагональ.","Не нужно торопиться.","Хороший ход. Продолжаем.","Оставим королю пространство.","Сейчас важен правильный момент.","Позиция стала удобнее.","Спасибо за партию."],
ronaldo:["СИУ! Хороший темп.","Нужно играть на победу.","Я атакую до последнего хода.","Сильный удар по центру!","Никакой расслабленности.","Точный расчёт — мой стиль.","Ещё один решающий ход.","Победа. Работа сделана."],
batman:["Я предусмотрел этот вариант.","Ты оставил след в позиции.","У каждой слабости есть причина.","План был готов до начала партии.","Я ждал именно этого хода.","Даже тьма не скроет вилку.","Мат. Дело закрыто.","Готэм свободен. Пока."],
superman:["Сила — в правильном решении.","Я прикрою короля.","Надежда ещё есть.","Попробуй пройти эту защиту.","Нельзя сдаваться раньше времени.","Позиция под контролем.","Победа без лишнего риска.","До следующей встречи."],
robin:["Держим темп!","Я нашёл тактический трюк.","Титаны, смотрите на эту вилку!","Быстро и точно.","Не теряй инициативу.","Вот это комбинация!","Команда бы оценила.","Отличная партия!"],
gojo:["Ты даже не приблизился к королю.","Бесконечность между нами.","Любопытный ход. Но бесполезный.","Я контролирую всё поле.","Расстояние не имеет значения.","Расширение территории: доска.","Слишком легко.","Техника окончена."],
capablanca:["Простота — высшая точность.","Улучшим худшую фигуру.","Эндшпиль уже близко.","Без лишних движений.","Каждая пешка имеет значение.","Позиция постепенно выигрывается.","Точность важнее эффектности.","Хорошая классическая партия."],
tal:["Пусть на доске будет огонь.","Материал? Иногда это не главное.","Я вижу жертву. А ты?","Риск делает позицию живой.","Король не должен скучать.","Тактика решает всё!","Красота требует смелости.","Вот ради этого и играют."],
polgar:["Я играю на инициативу.","Не оставляй короля без защиты.","Тактика здесь конкретная.","Пассивность наказуема.","Хорошая идея — но есть ответ.","Я вижу продолжение.","Точный удар.","Партия требует смелости."],
fischer:["Ход должен быть точным.","Я подготовил этот вариант.","Никаких случайностей.","Сначала развитие, потом атака.","Это позиционная ошибка.","Проверим расчёт до конца.","Точность решает.","Партия окончена."],
anand:["Быстрое решение — точное решение.","Я знаю этот дебютный мотив.","Хорошая координация фигур.","Сейчас найдётся ресурс.","Позиция требует динамики.","Проверим тактическую идею.","Чёткий эндшпиль.","Спасибо за игру."],
kasparov:["Инициатива важнее комфорта.","Нужно играть энергичнее.","Я чувствую момент для атаки.","Ты позволил мне захватить темп.","Расчёт показывает форсированный путь.","Давление нарастает.","Вот теперь позиция критическая.","Победа добыта борьбой."],
nakamura:["Найс! Но есть продолжение.","Практически неприятная позиция.","Я бы не стал так спешить.","Тут есть хитрый ресурс.","Проверим твою защиту.","О, это тактически интересно.","Clutch mode.","GG, чат."],
caruana:["Вариант проверен до конца.","Здесь важна дебютная точность.","Я посчитал форсированное продолжение.","Структура в мою пользу.","Небольшое преимущество накапливается.","Нужно найти единственный ход.","Точная реализация.","Хорошо сыграно."],
carlsen:["Будем играть до конца.","Небольшая слабость — уже цель.","Посмотрим, кто точнее в эндшпиле.","Я не вижу причин торопиться.","Позиция ещё живая.","Давление без лишнего риска.","Ещё один шанс для ошибки.","Хорошая борьба."],
jane:["Я заметил, как ты посмотрел на центр.","Ты выбрал этот ход ещё до того, как нажал.","Интересно. Ты хотел меня проверить.","Твоя ладья выдаёт весь план.","Не переживай, я не читаю мысли. Только привычки.","Ты отвлёкся на ферзя — и пропустил угрозу.","Я оставил тебе ровно один удобный ход.","Улыбка не означает, что я ошибся."],
pep:["Контроль мяча… то есть центра.","Терпение. Пространство появится.","Команда должна двигаться вместе.","Не форсируй атаку.","Сначала структура, потом вертикаль.","Мы контролируем темп.","Хорошая позиционная работа.","Финальный свисток."],
stark:["Я просчитал это… почти.","План А сработал. План Б тоже.","Технически это был гамбит.","Пятница, запомни этот ход.","Немного инженерии — и мат.","Я бы добавил сюда реактор.","Система рассчитала победу.","Гений, миллиардер, шахматист."]
};
function botSay(event){
const b=bots.find(x=>x[0]===selectedBot);if(!b||mode!=="bot")return;
const last=game.history({verbose:true}).slice(-1)[0];
if(event==="reply"&&game.history().length%12!==0&&!game.in_check()&&!(last&&last.captured))return;
const persona={
light:{greeting:"Ты уже сделал первый просчёт. Посмотрим, заметишь ли второй.",reply:"Предсказуемо. Я рассчитывал именно на этот ответ.",victory:"План сработал. Это была не удача.",defeat:"Невозможно… Я упустил одну переменную.",draw:"Ничья? Значит, расследование продолжается."},
l:{greeting:"Я сяду необычно. Так мне удобнее анализировать.",reply:"Любопытно. Но этот ход оставляет улику.",victory:"Вероятность твоей победы изначально была невелика.",defeat:"Значит, моя гипотеза оказалась неверной.",draw:"Недостаточно данных для окончательного вывода."},
jason:{greeting:"…",reply:"…",victory:"…",defeat:"…",draw:"…"},
ryuk:{greeting:"У этой партии есть правила. И у каждого хода — последствия.",reply:"Время работает против тебя.",victory:"Последняя страница этой партии написана.",defeat:"На этот раз запись не сбылась.",draw:"Имя пока остаётся незаписанным."},
joker:{greeting:"Ну что, устроим маленький шахматный хаос?",reply:"О, вот это уже интереснее!",victory:"Ха! И где же был твой план?",defeat:"Сегодня шутка оказалась за мой счёт.",draw:"Никто не выиграл. Какая трагикомедия."},
sherlock:{greeting:"Начнём с наблюдения. Ошибки обычно видны сразу.",reply:"Ты оставил слабость. Это не случайность.",victory:"Элементарно: позиция сама всё объяснила.",defeat:"Пропустил деталь. Самая неприятная ошибка.",draw:"Любопытно. Дело пока не закрыто."},
vader:{greeting:"Твой путь к победе заканчивается здесь.",reply:"Ты недооценил давление.",victory:"Сопротивление оказалось бесполезным.",defeat:"Сила сегодня была на твоей стороне.",draw:"Баланс восстановлен. Пока."},
professorx:{greeting:"Начнём. Внимательно следи за доской.",reply:"Твой замысел был очевиден.",victory:"Разум и терпение привели к победе.",defeat:"Даже телепатия не заменит точного расчёта.",draw:"Похоже, сегодня наши мысли совпали."},
pep:{greeting:"Сначала контроль пространства. Потом найдём свободного игрока.",reply:"Не форсируй. Мы двигаем фигуры как одну команду.",victory:"Полный контроль темпа. Именно так и строится победа.",defeat:"Мы потеряли структуру. Это моя ответственность.",draw:"Контроль был, но последнего паса не хватило."},
messi:{greeting:"Спокойно. Найдём свободную клетку.",reply:"Маленькое движение — большое преимущество.",victory:"Без лишнего шума. Просто правильное решение.",defeat:"Сегодня не наш матч. Бывает.",draw:"Хорошая борьба. Момента для решающего хода не было."},
ronaldo:{greeting:"Сегодня играем только на победу. Сиуу!",reply:"Вот это уровень! Но я ещё не закончил.",victory:"Работа, дисциплина, результат. Сиуу!",defeat:"Не мой лучший матч. Вернусь сильнее.",draw:"Ничья? Я выходил за победой."},
kai:{greeting:"ЧАТ, ЗАЛЕТАЕМ! ПОГНАЛИ!",reply:"БРО, ТЫ СЕРЬЁЗНО ЭТО СДЕЛАЛ?!",victory:"ЧАТ, МЫ ЗАБРАЛИ ЭТО! КАКОЙ МОМЕНТ!",defeat:"НЕЕЕТ, КАК Я ЭТО УПУСТИЛ?!",draw:"ЕЩЁ ОДНУ! ЭТО БЫЛО ЖЁСТКО!"},
ishowspeed:{greeting:"CHAT, LOCK IN! WE'RE LIVE!",reply:"BRO, THAT MOVE WAS CRAZY!",victory:"WE TAKE THOSE! THAT'S A CLUTCH WIN!",defeat:"NO WAY. RUN IT BACK.",draw:"CHAT, ONE MORE GAME!"},
carlsen:{greeting:"Посмотрим, кто дольше выдержит эту позицию.",reply:"Практически неприятно. Именно такие позиции решают партии.",victory:"Нужно было просто продолжать давить.",defeat:"Хорошая защита. Сегодня ты заслужил результат.",draw:"Позиция оставалась играбельной до самого конца."},
nakamura:{greeting:"Alright chat, let's see what you've got.",reply:"Wait, that's actually a tricky move. Найс.",victory:"Clutch. Не оставил ему шансов в концовке.",defeat:"Окей, это было неожиданно. GG.",draw:"Практически сложная партия. Реванш?"},
tal:{greeting:"Материал — не самое важное. Посмотрим на короля.",reply:"Я вижу идею. Рискнём?",victory:"Красиво получилось. Ради таких партий и играют.",defeat:"Жертва не сработала. Но скучно не было.",draw:"Обе стороны нашли ресурсы. Отличная драка на доске."},
kasparov:{greeting:"Инициатива — это всё. Забираю темп.",reply:"Нельзя отдавать сопернику ни секунды.",victory:"Давление решило партию.",defeat:"Я позволил тебе перехватить инициативу.",draw:"Никто не смог навязать свою волю."}
};
const p=persona[b[0]],base=botLines[b[0]]||["Интересный ход."],line=p?(p[event]||p.reply):base[botSpeechIndex++%base.length];
const box=$("botQuote");if(box)box.textContent=line;
const speaker=$("dialogueSpeaker");if(speaker)speaker.textContent=b[1].toUpperCase();
const avatar=$("dialogueAvatar");if(avatar){avatar.textContent="";applyBotPortrait(avatar,b[0]);}
}function toast(t){$("toast").textContent=t;$("toast").classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>$("toast").classList.remove("show"),2600)}
function show(id){document.querySelectorAll(".screen").forEach(s=>s.classList.add("hidden"));$(id).classList.remove("hidden");screen=id;window.scrollTo(0,0)}
function back(){show("home")}
document.querySelectorAll("[data-back]").forEach(b=>b.onclick=back);$("homeBtn").onclick=back;$("profileQuick").onclick=()=>$("profileOpen").click();
$("createRoom").onclick=()=>{mode="online";if(!socket.connected)return toast("Нет соединения с сервером");socket.emit("room:create",{name:playerName,profile:getProfile()})};
$("enterRoom").onclick=()=>show("roomEntry");$("joinRoom").onclick=()=>{const code=$("joinCode").value.trim().toUpperCase();if(code.length<4)return toast("Проверь код комнаты");mode="online";socket.emit("room:join",{code,name:playerName,profile:getProfile()})};
$("offlineGame").onclick=()=>show("offlineMenu");$("botsOpen").onclick=()=>{$("botsPanel").classList.remove("hidden");renderBots()};$("twoPlayers").onclick=()=>{mode="local";online=false;engineMode="off";game.reset();startGame("local")};
$("profileOpen").onclick=()=>{loadProfileUI();show("profileScreen")};$("promoOpen").onclick=()=>show("promoScreen");
function getProfile(){return {name:playerName,color:pieceColor,board:boardTheme,style:pieceStyle}}
function updatePiecePreview(){const p=$("pieceStylePreview");if(p){p.dataset.style=pieceStyle;p.innerHTML="<span class=\"preview-piece\">♜　♞　♝　♛　♚　♟</span><small>ПРЕДПРОСМОТР · "+pieceStyle.toUpperCase()+"</small>";}}function loadProfileUI(){$("profileName").value=playerName;$("pieceStyle").value=pieceStyle;document.querySelectorAll(".swatch").forEach(x=>x.classList.toggle("selected",x.dataset.color===pieceColor));document.querySelectorAll(".board-theme").forEach(x=>x.classList.toggle("selected",x.dataset.board===boardTheme));updatePiecePreview()}
document.querySelectorAll(".swatch").forEach(b=>b.onclick=()=>{pieceColor=b.dataset.color;localStorage.setItem("sc-color",pieceColor);loadProfileUI();applyTheme();render()});document.querySelectorAll(".board-theme").forEach(b=>b.onclick=()=>{boardTheme=b.dataset.board;localStorage.setItem("sc-board",boardTheme);loadProfileUI();applyTheme();render()});$("pieceStyle").onchange=()=>{pieceStyle=$("pieceStyle").value;localStorage.setItem("sc-style",pieceStyle);applyTheme();updatePiecePreview();render()};$("saveProfile").onclick=()=>{playerName=$("profileName").value.trim()||"Игрок";pieceStyle=$("pieceStyle").value;applyTheme();updatePiecePreview();render();["sc-name","sc-color","sc-board","sc-style"].forEach((k,i)=>localStorage.setItem(k,[playerName,pieceColor,boardTheme,pieceStyle][i]));toast("Профиль сохранён");if(online&&roomCode)socket.emit("profile:update",{code:roomCode,profile:getProfile()});back()};
function applyBotPortrait(face,id){
 const name=bots.find(x=>x[0]===id)?.[1]||id;
 const portraitSlots={parrot:0,doom:1,lucifer:2,chico:3,barret:4,trump:5,kim:6,kardashian:7,kai:8,ishowspeed:9,messi:10,ronaldo:11,batman:12,superman:13,robin:14,gojo:15,capablanca:16,tal:17,polgar:18,fischer:19,anand:20,kasparov:21,nakamura:22,caruana:23,carlsen:24,jane:25,pep:26,stark:27,light:28,l:29,jason:30,ryuk:31,joker:32,sherlock:33,vader:34,professorx:35};
 face.querySelector(".portrait-image")?.remove();face.querySelector("b")?.remove();
 const slot=portraitSlots[id];
 if((id==="light"||slot>=29)&&typeof window.stepPortrait==="function"){
  face.style.setProperty("background-image",'url("'+window.stepPortrait(id)+'")',"important");
  face.style.setProperty("background-repeat","no-repeat","important");
  face.style.setProperty("background-size","contain","important");
  face.style.setProperty("background-position","center","important");
  face.classList.add("generated");
 }else if(slot>=24&&slot<=28){
  const col=slot-24;
  face.style.setProperty("background-image",'url("/portraits-row-4.webp?v=1.3.43")',"important");
  face.style.setProperty("background-repeat","no-repeat","important");
  face.style.setProperty("background-size","600% 100%","important");
  face.style.setProperty("background-position",(col/5*100)+"% center","important");
  face.classList.remove("generated");
 }else if(Number.isInteger(slot)){
  const col=slot%6,row=Math.floor(slot/6);
  face.style.setProperty("background-image",'url("/portraits-transparent.webp?v=1.3.43")',"important");
  face.style.setProperty("background-repeat","no-repeat","important");
  face.style.setProperty("background-size","600% 500%","important");
  face.style.setProperty("background-position",(col/5*100)+"% "+(row/4*100)+"%","important");
  face.classList.remove("generated");
 }else{face.textContent=name.slice(0,2);face.classList.add("portrait-fallback")}
 face.style.setProperty("background-color","transparent","important");face.style.setProperty("filter","none","important");
 face.classList.add("has-portrait");face.classList.toggle("light",id==="light");face.classList.remove("portrait-fallback");face.title="Портрет: "+name;
}function loadBotPortrait(id,face){applyBotPortrait(face,id);}
function renderBots(){$("botList").innerHTML="";bots.forEach((b,i)=>{const el=document.createElement("button");el.className="bot-option"+(selectedBot===b[0]?" selected":"");el.innerHTML='<span class="bot-face '+b[0]+'"><b>'+b[1].split(" ").map(x=>x[0]).join("").slice(0,2)+'</b><i>'+String(i+1).padStart(2,"0")+'</i></span><span class="bot-copy"><b>'+b[1]+'</b><small class="bot-meta"><span>OPPONENT PROFILE</span><span>COMPUTER PLAYER</span></small></span><strong>~'+b[2]+'<small>ELO</small></strong><span class="bot-select-mark">↗</span>';el.onclick=()=>{selectedBot=b[0];botDepth=b[4];renderBots()};$("botList").append(el);loadBotPortrait(b[0],el.querySelector(".bot-face"))})}$("startBot").onclick=async()=>{const b=bots.find(x=>x[0]===selectedBot);mode="bot";online=false;engineMode=fuzEnabled?"fuz":"bot";botDepth=b[4];game.reset();playerProfiles={w:getProfile(),b:{color:"ivory"}};$("topName").textContent=b[1];$("topDetail").textContent=b[2]+" ELO · "+b[5]+" · "+b[6];lastBotSpeechResult="";botSpeechIndex=0;botSay("greeting");$("topToken").textContent="♟";$("dialogueAvatar").style.backgroundImage="";$("dialogueAvatar").textContent=b[1].split(" ").map(x=>x[0]).join("").slice(0,2);applyBotPortrait($("dialogueAvatar"),b[0]);$("dialogueSpeaker").textContent=b[1].toUpperCase();fatalityTriggered=false;startGame("bot");try{await loadEngine();toast(fuzEnabled?"Fuz активен · Stockfish играет за тебя":"Stockfish готов · "+b[1]);scheduleEngineMove()}catch(e){toast("Stockfish: "+e.message)}};
function startGame(type){show("gameScreen");online=type==="online";flipped=online&&myColor==="b";$("gameBadge").textContent=online?"ONLINE":type==="bot"?"VS BOT":"LOCAL";$("bottomName").textContent=playerName;$("bottomDetail").textContent="Игрок";$("topName").textContent=$("topName").textContent|| (type==="local"?"Второй игрок":"Соперник");$("roomPanel").classList.toggle("hidden",!online);$("gameTitle").textContent=type==="bot"?"Матч против бота":type==="online"?"Онлайн-комната":"Локальная партия";applyTheme();render();if(engineMode==="bot"||engineMode==="fuz"){loadEngine().then(()=>{if((mode==="bot"&&engineMode==="fuz"&&game.turn()==="w")||(mode==="online"&&engineMode==="fuz"&&game.turn()===myColor))scheduleEngineMove()}).catch(()=>{})}}
function applyTheme(){pieceStyle="classic";document.body.dataset.board=boardTheme;document.body.dataset.style="classic"}
function pieceSvg(p){
 const white=p.color==="w";
 const glyphs=white?{p:"♙",r:"♖",n:"♘",b:"♗",q:"♕",k:"♔"}:{p:"♟",r:"♜",n:"♞",b:"♝",q:"♛",k:"♚"};
 const glyph=glyphs[p.type]||glyphs.p;
 return '<span class="piece '+(white?"white":"black")+'" aria-hidden="true"><span class="piece-glyph">'+glyph+'</span></span>'
}
function render(){syncThinkPanel();const board=$("board");board.innerHTML="";const ranks=flipped?[1,2,3,4,5,6,7,8]:[8,7,6,5,4,3,2,1],cols=flipped?[7,6,5,4,3,2,1,0]:[0,1,2,3,4,5,6,7];ranks.forEach(rank=>cols.forEach(file=>{const sq=files[file]+rank,p=game.get(sq),el=document.createElement("button");el.className="sq "+((file+rank)%2?"dark":"light");if(selected===sq)el.classList.add("selected");if(legal.includes(sq))el.classList.add("target");if(lastMove&&(lastMove.from===sq||lastMove.to===sq))el.classList.add("last");if(p&&p.type==="k"&&p.color===game.turn()&&game.in_check())el.classList.add("check");if(p)el.innerHTML=pieceSvg(p);el.setAttribute("aria-label",sq);el.onclick=()=>tap(sq);board.append(el)}));renderMoves();updateStatus()}
function renderMoves(){const h=game.history();$("moveCount").textContent=Math.ceil(h.length/2)+" ходов";$("moves").innerHTML=h.length?h.reduce((a,m,i)=>a+(i%2===0?'<span class="move-number">'+(Math.floor(i/2)+1)+'.</span>':'')+'<b>'+m+'</b>'+(moveTags[i]?'<span class="move-mark '+(moveTags[i].bad?"bad":"good")+'" title="'+moveTags[i].label+'">'+moveTags[i].icon+'</span>':'')+' ',""):"Пока нет ходов"}
let fatalityTriggered=false;function showFatality(){if(fatalityTriggered||mode!=="bot"||!game.game_over())return;fatalityTriggered=true;const b=bots.find(x=>x[0]===selectedBot);const botWon=game.in_checkmate()&&game.turn()==="w";const title=botWon?(b&&b[0]==="chico"?"MOGGED":b&&b[0]==="jane"?"READ LIKE A BOOK":b&&b[0]==="gojo"?"DOMAIN EXPANSION":b&&b[0]==="tal"?"SACRIFICED":"FINISHER"):(game.in_checkmate()?"YOU WON":"DRAW");$("fatalityKicker").textContent=botWon?"OPPONENT FINISHER":"MATCH RESULT";$("fatalityTitle").textContent=title;$("fatalityLine").textContent=botWon?(b[0]==="chico"?"Чико переиграл тебя в этой партии. Реванш?":b[0]==="jane"?"Джейн прочитал позицию на несколько ходов вперёд.":"Партия завершена. Соперник оказался точнее."):(game.in_checkmate()?"Ты поставил мат. Отличная партия.":"Ничья. Никто не уступил.");$("fatality").classList.remove("hidden");}function updateStatus(){const over=game.game_over();if(over&&tournamentActiveMatch)finishTournamentPlayerMatch();if(over&&mode==="bot"&&lastBotSpeechResult!==game.fen()){lastBotSpeechResult=game.fen();botSay(game.in_checkmate()?(game.turn()==="w"?"victory":"defeat"):"draw");showFatality();}$("bottomDetail").textContent=over?(game.in_checkmate()?"Мат · партия завершена": "Ничья"):(game.turn()==="w"?"Ход белых":"Ход чёрных");$("topDetail").textContent=game.in_check()?"Король под шахом":mode==="bot"?"Stockfish · "+bots.find(x=>x[0]===selectedBot)[2]+" ELO":"Соперник";if(game.in_checkmate())$("gameTitle").textContent="Мат · партия завершена";else if(game.in_draw())$("gameTitle").textContent="Ничья";$("topToken").textContent=flipped?"♙":"♟";$("bottomToken").textContent=flipped?"♟":"♙"}
function tap(sq){if(engineBusy||game.game_over()||(online&&game.turn()!==myColor)||(online&&engineMode==="fuz"&&game.turn()===myColor)||(mode==="bot"&&(game.turn()==="b"||engineMode==="fuz"&&game.turn()==="w")))return;const p=game.get(sq);if(selected&&legal.includes(sq)){const m=game.move({from:selected,to:sq,promotion:"q"});if(m){lastMove={from:m.from,to:m.to};selected=null;legal=[];render();if(online)socket.emit("game:state",{code:roomCode,fen:game.fen(),san:m.san});if(mode==="bot"&&!game.game_over())scheduleEngineMove();return}}if(p&&(!online||p.color===myColor)){selected=sq;legal=game.moves({square:sq,verbose:true}).map(m=>m.to)}else{selected=null;legal=[]}render()}
function loadEngine(){if(engineReady)return Promise.resolve();if(enginePromise)return enginePromise;enginePromise=new Promise((resolve,reject)=>{let settled=false;try{engine=new Worker("/engine/stockfish-19-lite-single.js");const timeout=setTimeout(()=>{if(!settled){settled=true;enginePromise=null;reject(Error("тайм-аут загрузки WASM"))}},30000);engine.onmessage=e=>{const msg=String(e.data);if(msg==="uciok"){engine.postMessage("setoption name Threads value 1");engine.postMessage("setoption name Hash value 128");engine.postMessage("setoption name Skill Level value 20");engine.postMessage("setoption name UCI_LimitStrength value false");engine.postMessage("isready");}if(msg==="readyok"&&!settled){settled=true;engineReady=true;clearTimeout(timeout);$("engineState").textContent="READY";$("engineMessage").textContent="Stockfish 19 готов.";resolve()}if(msg.startsWith("info ")&&msg.includes(" score ")){const cp=msg.match(/score cp (-?\d+)/),mate=msg.match(/score mate (-?\d+)/);if(cp)setEval(Number(cp[1])/100*(game.turn()==="w"?1:-1));else if(mate)setEval(Number(mate[1])*10)}if(msg.startsWith("bestmove")){engineBusy=false;const u=msg.split(" ")[1];if(u&&u!=="(none)"&&(mode==="bot"||(mode==="online"&&engineMode==="fuz"&&game.turn()===myColor))){const m=game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||"q"});if(m){lastMove={from:m.from,to:m.to};if(mode==="bot")botSay("reply");render();if(mode==="online")socket.emit("game:state",{code:roomCode,fen:game.fen(),san:m.san});$("engineMessage").textContent=(engineMode==="fuz"?"Fuz · ":"Stockfish · ")+m.san;if(!game.game_over())scheduleEngineMove()}}}};engine.onerror=()=>{clearTimeout(timeout);enginePromise=null;reject(Error("не удалось загрузить Worker/WASM"))};engine.postMessage("uci")}catch(e){enginePromise=null;reject(e)}});return enginePromise}
function scheduleEngineMove(){if(game.game_over())return;$("engineMessage").textContent="Движок рассчитывает…";setTimeout(()=>{if(!game.game_over())engineMove()},120)}
function go(depth){if(!engineReady||engineBusy||game.game_over())return;engineBusy=true;engine.postMessage("position fen "+game.fen());engine.postMessage("go depth "+depth)}
function engineMove(){if((mode!=="bot"&&mode!=="online")||game.game_over())return;if(engineMode==="fuz"&&((mode==="bot"&&game.turn()==="w")||(mode==="online"&&game.turn()===myColor))){engine.postMessage("setoption name Skill Level value 20");engine.postMessage("setoption name UCI_LimitStrength value false");engine.postMessage("setoption name UCI_Elo value 3190");go(22);return}if(game.turn()==="b"){const bot=bots.find(x=>x[0]===selectedBot);if(bot){const elo=Number(bot[2])||1000;if(elo>=1320){engine.postMessage("setoption name UCI_LimitStrength value true");engine.postMessage("setoption name UCI_Elo value "+Math.min(3190,elo));engine.postMessage("setoption name Skill Level value 20")}else{engine.postMessage("setoption name UCI_LimitStrength value false");engine.postMessage("setoption name Skill Level value "+Math.max(0,Math.min(8,Math.round(elo/165))))}go(botDepth)} }}
function analyzeGame(){
 if(analysisPending)return toast("Анализ уже выполняется");
 const history=game.history({verbose:true});
 if(!history.length)return toast("Сначала сыграй партию");
 analysisPending=true;moveTags=[];$("analysisStatus").textContent="Stockfish анализирует ходы…";$("gameSummary").classList.add("hidden");
 const replay=new Chess(),rows=[];
 history.forEach(m=>{const before=replay.fen();replay.move({from:m.from,to:m.to,promotion:m.promotion});rows.push({san:m.san,color:m.color,uci:m.from+m.to+(m.promotion||""),before,after:replay.fen()})});
 let w;try{w=new Worker("/engine/stockfish-19-lite-single.js")}catch(e){analysisPending=false;return toast("Не удалось запустить Stockfish")}
 let i=0,phase=0,before=0,after=0,best="";
 const next=()=>{if(i>=rows.length){finish();return}const r=rows[i];if(phase===0){before=0;best="";w.postMessage("position fen "+r.before)}else{after=0;w.postMessage("position fen "+r.after)}w.postMessage("go depth 7")};
 const finish=()=>{w.terminate();analysisPending=false;const c={w:{brilliant:0,best:0,excellent:0,good:0,inaccuracy:0,mistake:0,blunder:0},b:{brilliant:0,best:0,excellent:0,good:0,inaccuracy:0,mistake:0,blunder:0}};rows.forEach((r,n)=>c[r.color][moveTags[n].type]++);const names=[["brilliant","✨","Блестящий"],["best","★","Лучший"],["excellent","!!","Отличный"],["good","!","Хороший"],["inaccuracy","?!","Неточность"],["mistake","?","Ошибка"],["blunder","??","Зевок"]];const whiteEval=game.turn()==="w"?after:-after;const edge=Math.abs(whiteEval)<15?"Позиция примерно равная":whiteEval>0?"Перевес белых: +"+(whiteEval/100).toFixed(1):"Перевес чёрных: +"+(-whiteEval/100).toFixed(1);$("gameSummary").innerHTML="<strong>АНАЛИЗ ПАРТИИ</strong><p>"+edge+"</p><table class=\"analysis-table\"><thead><tr><th>Вид хода</th><th>Белые</th><th>Чёрные</th><th>Вердикт</th></tr></thead><tbody>"+names.map(x=>"<tr><td><b class=\"quality-icon\">"+x[1]+"</b></td><td>"+c.w[x[0]]+"</td><td>"+c.b[x[0]]+"</td><td>"+x[2]+"</td></tr>").join("")+"</tbody></table><p>Всего ходов: "+rows.length+"</p>";if(game.in_checkmate())$("gameSummary").innerHTML+="<p><strong>Победа "+(game.turn()==="w"?"чёрных":"белых")+"</strong></p>";else if(game.in_draw())$("gameSummary").innerHTML+="<p><strong>Ничья</strong></p>";$("gameSummary").classList.remove("hidden");$("analysisStatus").textContent="Готово · размечено "+rows.length+" ходов";renderMoves()};
 w.onmessage=e=>{const msg=String(e.data);if(msg==="uciok"){w.postMessage("isready");return}if(msg==="readyok"){phase=0;next();return}if(msg.startsWith("info ")&&msg.includes(" score cp ")){const m=msg.match(/score cp (-?\d+)/);if(m){if(phase===0)before=Number(m[1]);else after=Number(m[1])}}if(msg.startsWith("bestmove")){if(phase===0){best=msg.split(" ")[1];phase=1;next()}else{const raw=before+after,loss=Math.max(0,raw),played=rows[i].uci;let t;if(raw < -60)t={type:"brilliant",icon:"✨",label:"Блестящий ход",bad:false};else if(best===played&&loss<=12)t={type:"best",icon:"★",label:"Лучший ход",bad:false};else if(loss<=35)t={type:"excellent",icon:"!!",label:"Отличный ход",bad:false};else if(loss<=80)t={type:"good",icon:"!",label:"Хороший ход",bad:false};else if(loss<=150)t={type:"inaccuracy",icon:"?!",label:"Неточность",bad:true};else if(loss<=300)t={type:"mistake",icon:"?",label:"Ошибка",bad:true};else t={type:"blunder",icon:"??",label:"Зевок",bad:true};moveTags[i]=t;i++;phase=0;$("analysisStatus").textContent="Анализ: "+i+" / "+rows.length;next()}}};
 w.onerror=()=>{w.terminate();analysisPending=false;$("analysisStatus").textContent="Ошибка движка. Попробуй снова."};
 w.postMessage("uci")
}
function setEval(v){v=Math.max(-10,Math.min(10,v));$("evalFill").style.height=(50+v*4.5)+"%";$("evaluation").textContent=(v>0?"+":"")+v.toFixed(1);$("evalLabel").textContent=Math.abs(v)<.2?"Позиция равная":v>0?"Преимущество белых":"Преимущество чёрных";$("evalBar").style.width=(50+v*4.5)+"%"}
$("flipBtn").onclick=()=>{flipped=!flipped;render()};$("undoBtn").onclick=()=>{if(online)return toast("В онлайн-партии отмена отключена");game.undo();if(mode==="bot")game.undo();lastMove=null;render()};$("resetBtn").onclick=()=>{if(online)return toast("Выйди из комнаты для новой партии");game.reset();lastMove=null;render();setEval(0)};$("leaveGame").onclick=()=>{if(tournamentActiveMatch&&!tournamentActiveMatch.completed)return toast("Заверши турнирную партию, чтобы вернуться к сетке");if(online&&roomCode)socket.emit("room:leave",{code:roomCode});online=false;roomCode="";if(tournamentReturn){tournamentReturn=false;show("tournamentScreen");renderTournament();runTournamentSimulations()}else back()};
$("analysisBtn").onclick=analyzeGame;
$("thinkMax").oninput=e=>{thinkMax=Number(e.target.value);localStorage.setItem("sc-think-max",String(thinkMax));$("thinkValue").textContent=thinkMax+" сек."};
function syncThinkPanel(){const p=$("thinkPanel");if(p)p.classList.toggle("hidden",!(fuzEnabled&&(mode==="online"||mode==="bot")) );}
$("activateFuz").onclick=async()=>{try{$("promoStatus").textContent="Проверка кода…";const r=await fetch("/api/fuz/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({code:$("promoCode").value})});const d=await r.json();if(!r.ok||!d.valid)throw Error("Код не принят");await loadEngine();engineMode="fuz";fuzEnabled=true;localStorage.setItem("sc-fuz","1");syncThinkPanel();$("promoStatus").textContent="Fuz активирован. В партии против бота Stockfish будет автоматически делать твои ходы.";toast("Fuz активирован");back()}catch(e){$("promoStatus").textContent=e.message==="Код не принят"?"Неверный промокод":"Не удалось подключить Stockfish";toast($("promoStatus").textContent)}};
$("copyRoom").onclick=async()=>{try{await navigator.clipboard.writeText(roomCode);toast("Код скопирован")}catch(e){toast("Код комнаты: "+roomCode)}};
socket.on("connect",()=>$("connection").textContent="ONLINE");socket.on("disconnect",()=>$("connection").textContent="OFFLINE");socket.on("room:joined",d=>{roomCode=d.code;myColor=d.color;playerProfiles[myColor]=getProfile();online=true;mode="online";if(d.fen)game.load(d.fen);$("roomCode").textContent=roomCode;$("roomPlayers").textContent="Ты подключён · "+(myColor==="w"?"белые":"чёрные");$("topName").textContent="Друг";startGame("online");socket.emit("profile:update",{code:roomCode,profile:getProfile()})});socket.on("room:error",m=>toast(m));socket.on("room:players",d=>$("roomPlayers").textContent="Игроки: "+d.players.map(x=>x.name||x).join(" · "));socket.on("room:profiles",d=>{(d.profiles||[]).forEach(x=>{playerProfiles[x.color]=x.profile||{}});render()});socket.on("game:state",d=>{if(d.fen){game.load(d.fen);lastMove=null;render();if(online&&engineMode==="fuz"&&game.turn()===myColor)scheduleEngineMove()}});socket.on("profile:update",d=>{if(d.profile&&d.color){const color=d.color==="w"?d.profile.color:null;if(color)$("topToken").style.color=color}});socket.on("room:profile",d=>{if(d.profile&&d.color){$("topToken").style.color=d.profile.color==="gold"?"#e8bd57":d.profile.color==="ruby"?"#d45b67":d.profile.color==="blue"?"#65a8e5":d.profile.color==="emerald"?"#62bd91":"#f3eee0"}});

let tournamentState=null,tournamentActiveMatch=null,tournamentReturn=false;
$("tournamentOpen").onclick=()=>{show("tournamentScreen");if(tournamentState){renderTournament();runTournamentSimulations()}};
$("createTournament").onclick=()=>{
 const total=Math.max(2,Math.min(16,Number($("tournamentTotal").value)||8));
 const rawBotCount=Number($("tournamentBots").value);const botCount=Math.max(0,Math.min(total-1,Number.isFinite(rawBotCount)?rawBotCount:total-1));
 $("tournamentTotal").value=total;$("tournamentBots").value=botCount;
 const entrants=[{name:playerName||"Ты",elo:1000,bot:false,id:"human"}];
 const pool=[...bots].sort((a,b)=>Number(a[2])-Number(b[2]));
 for(let i=0;i<botCount;i++){const index=botCount===1?Math.floor((pool.length-1)/2):Math.round(i*(pool.length-1)/(botCount-1));const b=pool[index];entrants.push({name:b[1],elo:Number(b[2]),bot:true,id:b[0]})}
 while(entrants.length<total){const n=entrants.length;entrants.push({name:"Гость "+n,elo:1000,bot:true,id:"chico",guest:true})}
 const format=$("tournamentFormat").value;
 tournamentState={format,entrants,rounds:[],results:{},games:{},progress:0,total:0,simulating:false,errors:[]};
 if(format==="league"){
  const order=entrants.map((_,i)=>i);if(order.length%2)order.push(-1);
  const leagueRounds=[],n=order.length;
  for(let r=0;r<n-1;r++){
   const round=[];
   for(let k=0;k<n/2;k++){
    const x=order[k],y=order[n-1-k];
    if(x===-1||y===-1){round.push({bye:true,a:x===-1?y:x,id:"tour"+r+"bye"+k});continue}
    const white=x===0?x:y===0?y:((r+k)%2===0?x:y);
    round.push({a:x,b:y,white,id:"tour"+r+"m"+k,tour:r});
   }
   leagueRounds.push(round);
   order.splice(1,0,order.pop());
  }
  tournamentState.leagueRounds=leagueRounds;
  tournamentState.matches=leagueRounds.flat().filter(m=>!m.bye);
  tournamentState.total=tournamentState.matches.length;
 }else{
  const first=[];for(let i=0;i<entrants.length;i+=2){if(entrants[i+1])first.push({a:entrants[i],b:entrants[i+1],id:"r0m"+i});else first.push({a:entrants[i],bye:true,id:"r0m"+i})}
  tournamentState.rounds=[first];tournamentState.currentRound=0;tournamentState.total=total-1;
 }
 renderTournament();runTournamentSimulations();
};
function simulateTournamentMatch(match){
 return new Promise((resolve,reject)=>{
  let worker,settled=false,plies=0,sim,timer=null;
  try{worker=new Worker("/engine/stockfish-19-lite-single.js");sim=new Chess()}catch(e){reject(e);return}
  const clear=()=>{if(timer){clearTimeout(timer);timer=null}};
  const finish=result=>{if(settled)return;settled=true;clear();worker.terminate();resolve({result,plies,pgn:sim.pgn()})};
  const fail=e=>{if(settled)return;settled=true;clear();worker.terminate();reject(e instanceof Error?e:Error("Ошибка Stockfish"))};
  const watchdog=()=>{clear();timer=setTimeout(()=>fail(Error("Stockfish не ответил за 20 секунд")),20000)};
  const next=()=>{
   if(sim.game_over()||plies>=160){finish(sim.game_over()&&!sim.is_draw()?(sim.turn()==="w"?"b":"a"):"d");return}
   const p=sim.turn()==="w"?match.a:match.b;
   const elo=Math.max(100,Math.min(3200,Number(p.elo)||1000));
   const skill=Math.max(0,Math.min(20,Math.round((elo-100)/155)));
   if(elo>=1320){
    worker.postMessage("setoption name UCI_LimitStrength value true");
    worker.postMessage("setoption name UCI_Elo value "+Math.min(3190,elo));
    worker.postMessage("setoption name Skill Level value 20");
   }else{
    worker.postMessage("setoption name UCI_LimitStrength value false");
    worker.postMessage("setoption name Skill Level value "+Math.max(0,Math.min(10,Math.round(elo/132))));
   }
   worker.postMessage("position fen "+sim.fen());
   watchdog();worker.postMessage("go depth "+(elo<900?3:elo<1320?4:5));
  };
  worker.onmessage=e=>{
   const msg=String(e.data);
   if(msg==="uciok"){worker.postMessage("setoption name Threads value 1");worker.postMessage("setoption name Hash value 64");worker.postMessage("isready");watchdog();return}
   if(msg==="readyok"){clear();next();return}
   if(msg.startsWith("bestmove")){
    clear();const u=msg.split(" ")[1];
    if(!u||u==="(none)"){finish(sim.game_over()&&!sim.is_draw()?(sim.turn()==="w"?"b":"a"):"d");return}
    try{
     const side=sim.turn(),elo=Math.max(100,Math.min(3200,Number((side==="w"?match.a:match.b).elo)||1000));
     const legalMoves=sim.moves({verbose:true});
     const blunderChance=elo<1320?Math.max(0.04,Math.min(0.72,(1320-elo)/1800)):0;
     let move;
     if(legalMoves.length&&Math.random()<blunderChance)move=sim.move(legalMoves[Math.floor(Math.random()*legalMoves.length)]);
     else move=sim.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||"q"});
     if(!move)throw Error("Stockfish вернул нелегальный ход");
     plies++;setTimeout(next,0)
    }catch(err){fail(err)}
   }
  };
  worker.onerror=()=>fail(Error("Stockfish не загрузился"));
  watchdog();worker.postMessage("uci");
 });
}
async function runTournamentSimulations(){
 const t=tournamentState;if(!t||t.simulating)return;t.simulating=true;
 try{
  if(t.format==="league"){
   for(let ri=0;ri<t.leagueRounds.length;ri++){
    const round=t.leagueRounds[ri];t.currentTour=ri;
    for(const m of round){
     if(m.bye||t.results[m.id])continue;
     const a=t.entrants[m.a],b=t.entrants[m.b];
     if(!a.bot||!b.bot)continue;
     const white=m.white??m.a,black=white===m.a?m.b:m.a;
     t.activeMatch=m;renderTournament();
     const out=await simulateTournamentMatch({a:t.entrants[white],b:t.entrants[black]});
     const result=white===m.a?out.result:out.result==="a"?"b":out.result==="b"?"a":"d";
     t.results[m.id]=result;t.games=t.games||{};t.games[m.id]={...out,white:t.entrants[white].name,black:t.entrants[black].name};t.progress++;t.activeMatch=null;renderTournament();
    }
    if(round.some(m=>!m.bye&&!t.results[m.id]))break;
   }
  }else{
   let guard=0;
   while(guard++<6){
    const round=t.rounds[t.currentRound]||[];
    for(const m of round){
     if(m.bye||t.results[m.id]||!m.a.bot||!m.b.bot)continue;
     t.activeMatch=m;renderTournament();
     let out=await simulateTournamentMatch(m),winner=out.result,tiebreaks=[];
     for(let n=0;winner==="d"&&n<3;n++){
      const swapped=n%2===0,extra=await simulateTournamentMatch(swapped?{a:m.b,b:m.a}:{a:m.a,b:m.b});
      tiebreaks.push(extra);
      if(extra.result!=="d")winner=swapped?(extra.result==="a"?"b":"a"):extra.result;
     }
     if(winner==="d")winner=Number(m.a.elo)>=Number(m.b.elo)?"a":"b";
     t.results[m.id]=winner;
     t.games=t.games||{};t.games[m.id]={...out,tiebreaks};t.progress++;t.activeMatch=null;renderTournament();
    }
    if(round.some(m=>!m.bye&&(!t.results[m.id]||t.results[m.id]==="d")))break;
    const old=t.currentRound;advanceKnockout();if(t.champion||t.currentRound===old)break;
   }
  }
 }catch(e){t.errors.push(e.message||"Ошибка симуляции")}
 finally{t.simulating=false;t.activeMatch=null;renderTournament()}
}
function playTournamentMatch(matchId){
 const t=tournamentState;if(!t)return;
 const match=t.format==="league"?t.matches.find(m=>m.id===matchId):(t.rounds[t.currentRound]||[]).find(m=>m.id===matchId);
 if(!match||match.bye)return;
 const a=t.format==="league"?t.entrants[match.a]:match.a,b=t.format==="league"?t.entrants[match.b]:match.b;
 const humanIsA=!a.bot,opponent=humanIsA?b:a;
 if(!opponent)return;
 const chosen=bots.find(x=>x[0]===opponent.id)||bots.find(x=>x[0]==="chico");
 tournamentActiveMatch={matchId,format:t.format,match,humanIsA,completed:false};tournamentReturn=true;
 selectedBot=chosen[0];mode="bot";online=false;engineMode="bot";fuzEnabled=false;botDepth=Math.max(4,Math.min(9,chosen[4]||6));
 game.reset();lastMove=null;selected=null;legal=[];moveTags=[];playerProfiles={w:getProfile(),b:{color:"ivory"}};
 $("topName").textContent=opponent.name;$("topDetail").textContent=opponent.elo+" ELO · турнирный матч";
 $("dialogueAvatar").textContent=chosen[1].split(" ").map(x=>x[0]).join("").slice(0,2);applyBotPortrait($("dialogueAvatar"),chosen[0]);
 $("dialogueSpeaker").textContent=opponent.name.toUpperCase();botSay("greeting");fatalityTriggered=false;
 startGame("bot");loadEngine().then(()=>{if(!game.game_over()&&game.turn()==="b")scheduleEngineMove()}).catch(e=>toast("Stockfish: "+e.message));
}
function finishTournamentPlayerMatch(){
 const active=tournamentActiveMatch;if(!active||active.completed||!tournamentState)return;
 active.completed=true;
 const playerWon=game.in_checkmate()&&game.turn()==="b";
 const draw=game.is_draw()||(!game.in_checkmate()&&game.game_over());
 let score=draw?"d":playerWon?"a":"b";
 if(!active.humanIsA)score=score==="a"?"b":score==="b"?"a":"d";
 const t=tournamentState;
 if(active.format==="league")t.results[active.matchId]=score;
 else if(score==="d")t.results[active.matchId]="d";
 else{t.results[active.matchId]=score;advanceKnockout()}
 t.games=t.games||{};t.games[active.matchId]={pgn:game.pgn(),plies:game.history().length};
 t.progress++;tournamentActiveMatch=null;renderTournament();runTournamentSimulations();
}
function renderTournament(){
 const box=$("tournamentResults");box.classList.remove("hidden");const t=tournamentState;if(!t)return;
 const status=m=>{const v=t.results[m.id];if(!v)return(t.activeMatch?.id===m.id?"Симулируется…":"Ожидает");return v==="d"?(t.format==="knockout"?"½–½ · переигровка":"½–½"):v==="a"?"1–0":"0–1"};
 const replay=m=>{const out=t.games?.[m.id];if(!out?.pgn)return"";const sans=out.pgn.replace(/\[[^\]]*\]/g,"").replace(/\s+/g," ").trim();return'<details class="tournament-replay"><summary>Запись партии · '+(out.plies||"")+" полуходов</summary><pre>"+sans+"</pre></details>"};
 const playButton=(m,a,b,enabled)=>(!t.results[m.id]||(t.format==="knockout"&&t.results[m.id]==="d"))&&!t.activeMatch&&enabled?'<button class="tournament-play" data-play-match="'+m.id+'">'+(t.results[m.id]==="d"?"Переиграть":"Играть партию")+'</button>':"";
 let body="";
 if(t.format==="league"){
  const stats=t.entrants.map(p=>({name:p.name,pts:0,w:0,d:0,l:0,played:0}));
  t.matches.forEach(m=>{const v=t.results[m.id];if(!v)return;stats[m.a].played++;stats[m.b].played++;if(v==="a"){stats[m.a].pts+=3;stats[m.a].w++;stats[m.b].l++}else if(v==="d"){stats[m.a].pts++;stats[m.b].pts++;stats[m.a].d++;stats[m.b].d++}else{stats[m.b].pts+=3;stats[m.b].w++;stats[m.a].l++}});
  stats.sort((a,b)=>b.pts-a.pts||b.w-a.w||b.played-a.played);
  const rows=t.leagueRounds.map((round,ri)=>'<h3 class="tournament-tour">'+(ri===t.currentTour?"Текущий тур · ":"Тур ")+(ri+1)+'</h3>'+round.map(m=>{if(m.bye)return'<div class="tournament-match"><span>'+t.entrants[m.a].name+'</span><strong>Выходной тур</strong></div>';const a=t.entrants[m.a],b=t.entrants[m.b];return'<div class="tournament-match"><span>'+a.name+' <small>vs</small> '+b.name+'</span><strong>'+status(m)+'</strong>'+playButton(m,a,b,!a.bot||!b.bot)+replay(m)+'</div>'}).join("")).join("");
  body='<h3>Турнирная таблица</h3><table class="analysis-table"><thead><tr><th>Участник</th><th>О</th><th>В</th><th>Н</th><th>П</th></tr></thead><tbody>'+stats.map(p=>'<tr><td>'+p.name+'</td><td>'+p.pts+'</td><td>'+p.w+'</td><td>'+p.d+'</td><td>'+p.l+'</td></tr>').join("")+'</tbody></table><h3>Расписание туров</h3>'+rows;
 }else{
  body=t.rounds.map((round,ri)=>'<h3>'+(ri===t.currentRound?"Текущий раунд · ":"Раунд ")+(ri+1)+'</h3>'+round.map(m=>{if(m.bye)return'<div class="tournament-match"><b>'+m.a.name+'</b><span>Проход без игры</span></div>';const a=m.a,b=m.b;return'<div class="tournament-match"><span>'+a.name+' <small>vs</small> '+b.name+'</span><strong>'+status(m)+'</strong>'+playButton(m,a,b,ri===t.currentRound&&(!a.bot||!b.bot))+replay(m)+'</div>'}).join("")).join("");
  if(t.champion)body+='<h3>Чемпион: '+t.champion.name+'</h3>';
 }
 const done=Object.values(t.results).filter(v=>v==="a"||v==="b"||(t.format==="league"&&v==="d")).length;
 box.innerHTML='<div class="tournament-progress">Партии Stockfish · '+done+' / '+t.total+' завершено'+(t.simulating?' · симуляция идёт':'')+'</div>'+body+(t.errors?.length?'<p class="tournament-error">'+t.errors.map(x=>String(x)).join(" · ")+'</p><button class="outline-btn" id="retryTournamentSim">Повторить симуляцию</button>':"");
 const retry=$("retryTournamentSim");if(retry)retry.onclick=()=>{t.errors=[];runTournamentSimulations()};
 box.querySelectorAll("[data-play-match]").forEach(el=>el.onclick=()=>playTournamentMatch(el.dataset.playMatch));
}
function advanceKnockout(){
 const t=tournamentState,round=t.rounds[t.currentRound];if(!round)return;
 if(round.some(m=>!m.bye&&(!t.results[m.id]||t.results[m.id]==="d")))return;
 const winners=[];round.forEach(m=>{if(m.bye){winners.push(m.a);return}const v=t.results[m.id];winners.push(v==="a"?m.a:m.b)});
 if(winners.length===1){t.champion=winners[0];return}
 const next=[];for(let i=0;i<winners.length;i+=2){if(winners[i+1])next.push({a:winners[i],b:winners[i+1],id:"r"+(t.currentRound+1)+"m"+i});else next.push({a:winners[i],bye:true,id:"r"+(t.currentRound+1)+"m"+i})}
 t.rounds.push(next);t.currentRound++;
 if(next.length===1&&next[0].bye)t.champion=next[0].a;
}
$("fatalityClose").onclick=()=>$("fatality").classList.add("hidden");loadProfileUI();applyTheme();renderBots();const think=$("thinkMax");if(think){think.value=thinkMax;$("thinkValue").textContent=thinkMax+" сек.";}
})();