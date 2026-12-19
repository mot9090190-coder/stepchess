// STEP CHESS portrait compatibility guard (v1.3.6)
var portraitCache = window.portraitCache = window.portraitCache || Object.create(null);
(()=>{
const specs={
parrot:["#5c9d69","#d9b46e","feathers","beak"],mellstroy:["#9a745e","#25201f","fade","beard"],
doom:["#60717d","#26313b","metal","mask"],lucifer:["#6c4b70","#1c1925","slick","goatee"],
chico:["#a77d69","#292a2d","wave","clean"],barret:["#9b765b","#302923","crop","beard"],light:["#d2ad8c","#34251f","part","clean"],l:["#e0c2a3","#1e1a19","messy","clean"],jason:["#b9a18a","#5c5b55","bald","mask"],deathnote:["#d0b092","#171516","slick","clean"],joker:["#d6c1a2","#4c8d53","slick","clean"],sherlock:["#d0ae91","#6c513d","comb","clean"],vader:["#a8a7a3","#16191e","metal","mask"],walter:["#c59c79","#a5a09a","bald","goatee"],light:["#d2ad8c","#34251f","part","clean"],l:["#e0c2a3","#1e1a19","messy","clean"],jason:["#b9a18a","#5c5b55","bald","mask"],deathnote:["#d0b092","#171516","slick","clean"],joker:["#d6c1a2","#4c8d53","slick","clean"],sherlock:["#d0ae91","#6c513d","comb","clean"],vader:["#a8a7a3","#16191e","metal","mask"],walter:["#c59c79","#a5a09a","bald","goatee"],
trump:["#b58b63","#d4a54c","comb","clean"],kim:["#a98b73","#252326","crop","clean"],
kardashian:["#a87a68","#17171c","long","clean"],kai:["#a66f54","#171717","curl","clean"],
aishru:["#a96f51","#171717","spike","clean"],messi:["#b88b70","#49382e","short","beard"],
ronaldo:["#b78365","#292421","fade","clean"],batman:["#6c788d","#222a38","cowl","mask"],
superman:["#b98669","#3d3029","wave","clean"],robin:["#b98569","#332a25","fringe","clean"],
gojo:["#c7a58f","#e6e8ec","spike","clean"],patrick:["#c69a78","#b58a55","side","clean"],
jane:["#c69a78","#b58a55","side","clean"],carlsen:["#c69b7d","#8c765c","messy","stubble"],
kasparov:["#bd9275","#332b26","thick","beard"],fischer:["#c29a7b","#b38c5d","long","beard"],
tal:["#c69a7b","#30251f","dark","beard"],capablanca:["#cba487","#302b29","part","clean"],
anand:["#a9785f","#28231f","short","moustache"],polgar:["#c89c80","#573a2d","bob","clean"],
nakamura:["#bb8c70","#292522","short","stubble"],caruana:["#c49a7d","#392d28","part","clean"],
pep:["#b79a7e","#d0c8b9","bald","stubble"],stark:["#bd8b70","#34251f","dark","goatee"],light:["#d2ad8c","#34251f","part","clean"],l:["#e0c2a3","#1e1a19","messy","clean"],jason:["#b9a18a","#5c5b55","bald","mask"],deathnote:["#d0b092","#171516","slick","clean"],joker:["#d6c1a2","#4c8d53","slick","clean"],sherlock:["#d0ae91","#6c513d","comb","clean"],vader:["#a8a7a3","#16191e","metal","mask"],walter:["#c59c79","#a5a09a","bald","goatee"]
};
const esc=s=>encodeURIComponent(s);
function make(id){
const [skin,hair,cut,facial]=specs[id]||["#b98d70","#332923","short","clean"];
const female=["kardashian","polgar"].includes(id),mask=["doom","batman"].includes(id);
const bg=id==="carlsen"||id==="kasparov"||id==="fischer"||id==="tal"||id==="capablanca"||id==="anand"||id==="polgar"||id==="nakamura"||id==="caruana"?"#343b42":"#34312f";
let head="";
if(cut==="metal") head='<path d="M28 38 L32 12 50 4 68 12 72 38 63 32 37 32Z" fill="#9ba6aa" stroke="#d6dadd" stroke-width="2"/>';
else if(cut==="cowl") head='<path d="M24 45 L27 10 50 1 73 10 76 45 65 33 60 19 50 28 40 19 35 34Z" fill="#202a3a"/><path d="M30 38 L50 31 70 38" fill="none" stroke="#c7d3e1" stroke-width="2"/>';
else if(cut==="bald") head='<path d="M31 31 Q29 7 50 7 Q71 7 69 31" fill="'+skin+'"/>';
else if(cut==="long"||cut==="bob") head='<path d="M23 40 Q18 2 50 5 Q82 2 77 42 L74 82 26 82Z" fill="'+hair+'"/>';
else if(cut==="feathers") head='<path d="M26 35 Q13 15 31 13 Q27 -1 43 12 Q52 -2 59 13 Q80 4 73 34Z" fill="#4d965d"/>';
else if(cut==="spike") head='<path d="M25 35 L20 11 36 23 39 3 51 22 65 4 65 25 80 12 73 42Z" fill="'+hair+'"/>';
else if(cut==="comb") head='<path d="M25 34 Q24 8 51 9 Q74 8 74 31 Q60 20 42 25Z" fill="'+hair+'"/>';
else if(cut==="slick"||cut==="side"||cut==="part"||cut==="wave"||cut==="thick"||cut==="messy"||cut==="dark"||cut==="short"||cut==="crop"||cut==="fringe"||cut==="fade"||cut==="curl"||cut==="part") head='<path d="M25 38 Q18 7 48 7 Q77 5 75 38 L67 29 Q57 17 43 24 Q33 31 25 38Z" fill="'+hair+'"/>';
let eyes=mask?'<path d="M32 42 Q40 35 47 42 M53 42 Q61 35 68 42" stroke="#dce4ee" stroke-width="3" fill="none"/>':'<path d="M34 43 Q40 39 46 43 M54 43 Q60 39 66 43" stroke="#25201d" stroke-width="2.5" fill="none"/><circle cx="40" cy="43" r="2" fill="#171615"/><circle cx="60" cy="43" r="2" fill="#171615"/>';
let beard=facial==="clean"?"":facial==="mask"?"":'<path d="M34 59 Q50 75 66 59 Q64 78 50 80 Q36 77 34 59Z" fill="'+(facial==="stubble"?"#66554a":hair)+'" opacity=".88"/>';
if(facial==="moustache") beard+='<path d="M39 56 Q45 51 50 56 Q55 51 61 56 Q56 63 50 59 Q44 63 39 56Z" fill="'+hair+'"/>';
if(facial==="goatee") beard='<path d="M43 65 Q50 75 57 65 L55 77 45 77Z" fill="'+hair+'"/>';
let accessory="";
if(id==="chico") accessory='<path d="M30 43 Q40 37 48 43 M52 43 Q60 37 70 43" stroke="#e7e2d7" stroke-width="2" fill="none"/>';
if(id==="stark") accessory='<path d="M38 64 L50 72 62 64" fill="none" stroke="#d4b46c" stroke-width="2"/><circle cx="50" cy="74" r="5" fill="#72c7db" stroke="#d4b46c"/>';
if(id==="gojo") accessory='<rect x="27" y="37" width="46" height="12" rx="6" fill="#20232a"/>';
if(id==="jason") accessory='<path d="M31 35 Q50 20 69 35 L67 58 Q50 70 33 58Z" fill="#c6bda9" stroke="#514d47" stroke-width="2"/><circle cx="42" cy="45" r="2" fill="#252525"/><circle cx="58" cy="45" r="2" fill="#252525"/>';
if(id==="light") accessory='<path d="M29 34 Q50 22 72 34" fill="none" stroke="#b18b4d" stroke-width="2"/>';
if(id==="jason") accessory='<path d="M31 35 Q50 20 69 35 L67 58 Q50 70 33 58Z" fill="#c6bda9" stroke="#514d47" stroke-width="2"/><circle cx="42" cy="45" r="2" fill="#252525"/><circle cx="58" cy="45" r="2" fill="#252525"/>';
if(id==="light") accessory='<path d="M29 34 Q50 22 72 34" fill="none" stroke="#b18b4d" stroke-width="2"/>';
if(id==="jason") accessory='<path d="M31 35 Q50 20 69 35 L67 58 Q50 70 33 58Z" fill="#c6bda9" stroke="#514d47" stroke-width="2"/><circle cx="42" cy="45" r="2" fill="#252525"/><circle cx="58" cy="45" r="2" fill="#252525"/>';
if(id==="light") accessory='<path d="M29 34 Q50 22 72 34" fill="none" stroke="#b18b4d" stroke-width="2"/>';
if(id==="l") accessory='<path d="M29 38 Q50 27 71 38" fill="none" stroke="#292522" stroke-width="5"/>';
if(id==="joker") accessory='<path d="M25 28 L39 35 M75 28 L61 35" stroke="#b43a4a" stroke-width="4"/>';
if(id==="sherlock") accessory='<path d="M25 32 Q50 22 75 32 L70 43 Q50 35 30 43Z" fill="#55483c" opacity=".9"/>';
if(id==="vader") accessory='<path d="M30 44 L70 44 65 72 35 72Z" fill="#20262c" stroke="#89939a" stroke-width="2"/><path d="M38 53 H62 M40 61 H60" stroke="#aeb8bf" stroke-width="2"/>';
if(id==="pep") accessory='<path d="M28 38 Q50 25 72 38" fill="none" stroke="#d7d0c5" stroke-width="4"/>';
if(id==="patrick"||id==="jane") accessory='<path d="M31 39 Q50 33 69 39" fill="none" stroke="#d7b56e" stroke-width="1.5"/>';
if(id==="parrot") accessory='<path d="M50 43 L61 49 50 54Z" fill="#e3bb42"/>';
if(id==="polgar") accessory='<path d="M27 35 Q50 2 73 35" fill="none" stroke="#49352c" stroke-width="7"/>';
const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="'+bg+'"/><stop offset="1" stop-color="#17191d"/></linearGradient><linearGradient id="s" x2="0" y2="1"><stop stop-color="#d4c29b"/><stop offset="1" stop-color="#655b4e"/></linearGradient></defs><rect width="100" height="120" rx="12" fill="url(#g)"/><path d="M8 120 Q12 84 34 78 L66 78 Q89 84 92 120Z" fill="url(#s)" stroke="#d2b979" stroke-opacity=".45"/><path d="M43 70 L57 70 59 88 41 88Z" fill="'+skin+'"/><ellipse cx="50" cy="45" rx="26" ry="33" fill="'+skin+'" stroke="#332720" stroke-opacity=".4"/>'+head+eyes+'<path d="M50 44 L46 57 52 58" fill="none" stroke="#815e4b" stroke-width="1.8" stroke-linecap="round"/><path d="M42 65 Q50 69 58 65" fill="none" stroke="#70483d" stroke-width="2" stroke-linecap="round"/>'+beard+accessory+'<path d="M8 104 H92" stroke="#c9ad72" stroke-opacity=".55"/><circle cx="82" cy="17" r="4" fill="#d7bd83" opacity=".8"/></svg>';
return "data:image/svg+xml;charset=utf-8,"+esc(svg);
}
window.stepPortrait=id=>make(id);
})();