/* ====== EDITA AQUI ====== */
// Palavras do canal (5 letras, sem acentos). As palavras do jogo saem desta lista + das palavras base.
const PALAVRAS_DO_CANAL = ["kiras","megan","croce","susto"].filter(w=>w.length===5);
/* ========================= */

const BASE = ["amigo","bruxa","carro","calor","doces","festa","gatos","jogos","lindo","livro","mundo","noite","ondas","pizza","praia","festa","queda","risos","samba","tempo","torta","unhas","vento","vozes","zebra","jogar","sorte","carta","chuva","dente","fofos","feliz","amor","bravo","magia","casal","tigre","nuvem","forte","nobre","pedra","salto","grito","ritmo","tinta","verde","rosas","bolos","plano","truco","cobra","festa"].filter(w=>w.length===5);
const LISTA = [...new Set([...PALAVRAS_DO_CANAL,...BASE])];
// Cada pessoa (browser) tem a sua própria ordem de palavras, sem repetir até acabar a lista.
let semente=0,pos=0;try{semente=Number(localStorage.getItem("kira.ordem"))||0;pos=Number(localStorage.getItem("kira.pos"))||0}catch(e){}
if(!semente){semente=crypto.getRandomValues(new Uint32Array(1))[0]||1;try{localStorage.setItem("kira.ordem",semente)}catch(e){}}
function baralha(lista,s){const a=[...lista];for(let i=a.length-1;i>0;i--){s^=s<<13;s^=s>>>17;s^=s<<5;const j=(s>>>0)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const palavraEm=p=>baralha(LISTA,(semente+Math.floor(p/LISTA.length))|0||1)[p%LISTA.length];
let ALVO=palavraEm(pos);

const $ = id=>document.getElementById(id);
const IMG="img/kira.jpg";
document.querySelectorAll("img[data-kira]").forEach(i=>i.src=IMG);
let entrou=false;
function entrar(){if(entrou)return;entrou=true;$("loading").classList.add("out");$("menu").hidden=false;setTimeout(()=>$("loading").remove(),500)}
function carregar(){$("fill").style.width="100%";$("pct").textContent="100%";$("tip").textContent="Tudo pronto!";setTimeout(entrar,450)}
if(document.readyState==="complete")carregar();else addEventListener("load",carregar);
setTimeout(entrar,4000);
const vista=f=>document.startViewTransition&&!matchMedia("(prefers-reduced-motion:reduce)").matches?document.startViewTransition(f):f();
const nomes={wordle:"Wordle da Kira",seq:"Sequência",memoria:"Memória",bingo:"Bingo da live",reflexos:"Reflexos",roleta:"Wheel of Madness"};
document.querySelectorAll(".gc[data-g]").forEach(b=>b.onclick=()=>vista(()=>{const g=b.dataset.g;
 $("menu").hidden=true;$("gbar").hidden=false;document.querySelectorAll("main section").forEach(s=>s.hidden=s.id!==g);$("gname").textContent=nomes[g];$("lb").dataset.g=g;document.querySelector("main").classList.toggle("larga",g==="roleta");Extra.abrir(g);scrollTo(0,0)}));
$("back").onclick=()=>vista(()=>{$("gbar").hidden=true;paraJogos();document.querySelectorAll("main section").forEach(s=>s.hidden=true);document.querySelector("main").classList.remove("larga");$("menu").hidden=false;Extra.abrir(null);scrollTo(0,0)});

/* ---- Wordle ---- */
let rows=[],cur="",tent=0,fim=false,hist=[];
const grid=$("grid");
for(let r=0;r<6;r++){const d=document.createElement("div");d.className="row";for(let c=0;c<5;c++){const t=document.createElement("div");t.className="t";d.appendChild(t)}grid.appendChild(d);rows.push(d)}
const kbRows=["qwertyuiop","asdfghjkl","⏎zxcvbnm⌫"];const keys={};
kbRows.forEach(s=>{const r=document.createElement("div");r.className="kr";[...s].forEach(ch=>{const b=document.createElement("button");b.className="k"+(ch==="⏎"||ch==="⌫"?" w":"");b.textContent=ch;b.onclick=()=>{b.blur();tecla(ch)};r.appendChild(b);keys[ch]=b});$("kb").appendChild(r)});
function desenha(){[...rows[tent].children].forEach((t,i)=>{t.textContent=cur[i]||"";t.classList.toggle("f",!!cur[i])})}
function msg(t){$("wmsg").textContent=t}
function tecla(k){
 if(fim)return;
 if(k==="⌫"||k==="Backspace"){cur=cur.slice(0,-1);desenha();return}
 if(k==="⏎"||k==="Enter"){enviar();return}
 if(/^[a-z]$/.test(k)&&cur.length<5){cur+=k;desenha();rows[tent].children[cur.length-1].classList.add("pop")}
}
function enviar(){
 if(cur.length<5){msg("Faltam letras.");Extra.erro(rows[tent]);return}
 if(!DICIONARIO.has(cur)&&!LISTA.includes(cur)){msg("Essa palavra não está na lista.");Extra.erro(rows[tent]);return}
 const res=Array(5).fill("no"),rest=[...ALVO];
 for(let i=0;i<5;i++)if(cur[i]===ALVO[i]){res[i]="ok";rest[i]=null}
 for(let i=0;i<5;i++)if(res[i]!=="ok"){const j=rest.indexOf(cur[i]);if(j>-1){res[i]="mid";rest[j]=null}}
 hist.push(res);palavras.push(cur);if(!repondo)setTimeout(guardaW,0);const rank={no:1,mid:2,ok:3};
 [...rows[tent].children].forEach((t,i)=>{t.classList.remove("f","pop");t.style.animationDelay=(i*.12)+"s";t.classList.add(res[i],"vira");const k=keys[cur[i]];
  const atual=["ok","mid","no"].find(c=>k.classList.contains(c));
  if(!atual||rank[res[i]]>rank[atual]){k.classList.remove("ok","mid","no");k.classList.add(res[i])}});
 if(cur===ALVO){msg("Acertaste em "+(tent+1)+(tent?" tentativas!":" tentativa!"));fim=true;acabou(true);return}
 tent++;cur="";
 if(tent===6){msg("Era “"+ALVO.toUpperCase()+"”.");fim=true;acabou(false)}else msg("");
}
function acabou(win){
 if(!repondo){Extra.fim("wordle",win?7-(tent+1):0,{win,tentativas:tent+1});}
 let s={j:0,v:0,seq:0,ult:0};
 try{s=Object.assign(s,JSON.parse(localStorage.getItem("kira.w")||"{}"));
  if(s.pos!==pos){s.j++;if(win){s.v++;s.seq++}else s.seq=0;s.pos=pos;localStorage.setItem("kira.w",JSON.stringify(s))}}catch(e){}
 $("wst").textContent=s.j?"Jogos "+s.j+" · Vitórias "+s.v+" · Sequência "+s.seq:"";
 $("wend").hidden=false;
 $("wshare").onclick=()=>Extra.partilhar({jogo:"Wordle da Kira",destaque:(win?tent+1:"X")+"/6",grelha:hist});
}
let palavras=[],repondo=false;
function guardaW(){try{localStorage.setItem("kira.wd",JSON.stringify({pos,alvo:ALVO,palavras}))}catch(e){}}
try{const g=JSON.parse(localStorage.getItem("kira.wd"));if(g&&g.pos===pos&&g.alvo===ALVO){repondo=true;g.palavras.forEach(w=>{cur=w;desenha();enviar()});repondo=false}}catch(e){repondo=false}
function novaPalavra(){
 pos++;ALVO=palavraEm(pos);try{localStorage.setItem("kira.pos",pos)}catch(e){}
 cur="";tent=0;fim=false;hist=[];palavras=[];guardaW();
 rows.forEach(d=>[...d.children].forEach(t=>{t.className="t";t.textContent="";t.style.animationDelay=""}));
 Object.values(keys).forEach(k=>k.classList.remove("ok","mid","no"));
 $("wend").hidden=true;msg("");
}
$("wnovo").onclick=e=>{e.currentTarget.blur();novaPalavra()};
addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if($("wordle").hidden)return;if(e.key==="Enter"){if(e.target.closest&&e.target.closest("button:not(.k),a"))return;e.preventDefault()}tecla(e.key.length===1?e.key.toLowerCase():e.key)});

/* ---- Memória ---- */
const FOTOS=["img/foto0.jpg", "img/foto1.jpg", "img/foto2.jpg", "img/foto3.jpg"];
const SIM=["✿","★","♥","♪"].concat(FOTOS.map((_,i)=>"f"+i));
let mm,mflip,mlock,mmatch;
function memIni(){const c=[...SIM,...SIM].sort(()=>Math.random()-.5);mm=0;mflip=[];mlock=false;mmatch=0;
 $("mg").innerHTML="";$("mmsg").textContent="Jogadas: 0";
 c.forEach(s=>{const b=document.createElement("button");b.className="mc";b.dataset.s=s;b.setAttribute("aria-label","carta");
  b.onclick=()=>{if(mlock||b.classList.contains("up"))return;b.classList.add("up");Extra.toque();mostra(b,s);mflip.push(b);
   if(mflip.length===2){mm++;$("mmsg").textContent="Jogadas: "+mm;const[a,d]=mflip;
    if(a.dataset.s===d.dataset.s){a.classList.add("done");d.classList.add("done");mflip=[];if(++mmatch===8)memFim()}
    else{mlock=true;setTimeout(()=>{[a,d].forEach(x=>{x.classList.remove("up");x.textContent="";x.style.backgroundImage=""});mflip=[];mlock=false},700)}}};
  $("mg").appendChild(b)})}
function mostra(b,s){if(s[0]==="f"&&s.length===2){b.style.backgroundImage="url("+FOTOS[+s[1]]+")";b.textContent=""}else b.textContent=s}
function memFim(){Extra.fim("memoria",mm,{});let best=mm;try{const o=+localStorage.getItem("kira.m")||0;best=o?Math.min(o,mm):mm;localStorage.setItem("kira.m",best)}catch(e){}
 $("mmsg").textContent="Completaste em "+mm+" jogadas. Recorde: "+best+"."}
$("mre").onclick=memIni;memIni();

/* ---- Bingo da live (edita as frases) ---- */
const BINGO=["Toma um susto","Cai de um prédio","Crise de riso","Espeta-se com o carro","Desmaia de fome ou sede","Acidente gravíssimo","Carro todo lixado","Põe alguém na ordem","É assaltada","Perde um documento","Muda de roupa","Fica sem gasolina","O chefe chama-a ao gabinete","Perde-se no mapa","Recebe uma queixa","Faz café para o departamento","Chega atrasada ao trabalho","Ouve uma fofoca no departamento","Conta uma fofoca","Leva uma multa","Esquece-se do que ia dizer","Alguém lhe pede um favor","Discute com um colega","Foge do trabalho para ir passear","Assina papéis sem ler","Diz «isto foi grave»","Canta no carro","Cai no rage bait","Faz rage bait a alguém","Perde a paciência com alguém","Grita ao microfone","Atropela alguém sem querer","Capota o carro","Bate num poste","Cai à água","O jogo crasha","Fica presa num bug"];
let bm;
const LINHAS=[...Array(5)].flatMap((_,r)=>[[0,1,2,3,4].map(c=>r*5+c),[0,1,2,3,4].map(c=>c*5+r)]).concat([[0,6,12,18,24],[4,8,12,16,20]]);
const DICA="Marca o que for acontecendo na live.";
function bingoIni(novo){let f,g=null;if(!novo)try{g=JSON.parse(localStorage.getItem("kira.b4"))}catch(e){}
 if(g&&g.f&&g.f.length===25){f=g.f;bm=g.bm}else{f=[...BINGO].sort(()=>Math.random()-.5).slice(0,24);f.splice(12,0,"Livre");bm=Array(25).fill(false);bm[12]=true}
 const linha=()=>LINHAS.some(l=>l.every(k=>bm[k]));let tinha=linha();
 const guarda=()=>{try{localStorage.setItem("kira.b4",JSON.stringify({f,bm}))}catch(e){}};guarda();
 $("bgrid").innerHTML="";$("bmsg").textContent=tinha?"BINGO!":DICA;
 f.forEach((t,i)=>{const b=document.createElement("button");b.className="bc"+(bm[i]?" on":"");b.textContent=t;
  b.onclick=()=>{if(i===12)return;bm[i]=!bm[i];b.classList.toggle("on",bm[i]);Extra.toque();guarda();const l=linha();$("bmsg").textContent=l?"BINGO!":DICA;if(l&&!tinha)Extra.fim("bingo",1,{});tinha=l};
  $("bgrid").appendChild(b)})}
$("bre").onclick=()=>bingoIni(true);bingoIni();

/* ---- Reflexos ---- */
let rtm;
function paraJogos(){clearInterval(rtm);if(typeof stimers!=="undefined"){stimers.forEach(clearTimeout);stimers=[];sbusy=true}}
function refIni(){paraJogos();let pts=0,tempo=20;const a=$("rarena");a.innerHTML="";
 const t=document.createElement("button");t.className="rt";t.setAttribute("aria-label","alvo");a.appendChild(t);
 const mov=()=>{t.style.left=Math.random()*(a.clientWidth-72)+"px";t.style.top=Math.random()*(a.clientHeight-72)+"px"};
 const upd=()=>{$("rmsg").textContent="Tempo: "+tempo+" · Pontos: "+pts};
 mov();upd();$("rre").textContent="Recomeçar";
 t.onclick=()=>{pts++;Extra.toque();mov();upd()};
 rtm=setInterval(()=>{tempo--;upd();if(tempo<=0){paraJogos();t.remove();Extra.fim("reflexos",pts,{});let best=pts;try{best=Math.max(pts,+localStorage.getItem("kira.r")||0);localStorage.setItem("kira.r",best)}catch(e){}
  $("rmsg").textContent="Fim! "+pts+" pontos. Recorde: "+best+"."}},1000)}
$("rre").onclick=refIni;

/* ---- Sequência ---- */
const CORES=["#c53a3a","#5f86b0","#e9c77b","#5aa37a"];
let sq=[],sp=0,sbusy=true,stimers=[];
CORES.forEach((c,k)=>{const b=document.createElement("button");b.className="sp";b.style.background=c;b.setAttribute("aria-label","cor "+(k+1));b.onclick=()=>pad(k);$("sg").appendChild(b)});
function beep(k){if(!Extra.som())return;try{const c=beep.c||(beep.c=new (window.AudioContext||window.webkitAudioContext)());const o=c.createOscillator(),g=c.createGain();o.frequency.value=[262,330,392,523][k];g.gain.value=.08;o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.25)}catch(e){}}
function flash(k){const b=$("sg").children[k];b.classList.add("lit");beep(k);setTimeout(()=>b.classList.remove("lit"),350)}
function seqIni(){paraJogos();sq=[];$("sre").textContent="Recomeçar";seqNext()}
function seqNext(){sq.push(Math.floor(Math.random()*4));sp=0;sbusy=true;$("smsg").textContent="Ronda "+sq.length+": olha com atenção";
 sq.forEach((k,i)=>stimers.push(setTimeout(()=>flash(k),700+i*650)));
 stimers.push(setTimeout(()=>{sbusy=false;$("smsg").textContent="Ronda "+sq.length+": a tua vez"},700+sq.length*650))}
function pad(k){if(sbusy)return;flash(k);
 if(k!==sq[sp]){sbusy=true;const n=sq.length-1;Extra.vibra(200);Extra.fim("seq",n,{});let best=n;try{best=Math.max(n,+localStorage.getItem("kira.s")||0);localStorage.setItem("kira.s",best)}catch(e){}
  $("smsg").textContent="Falhaste! Chegaste à ronda "+n+". Recorde: "+best+".";return}
 if(++sp===sq.length){sbusy=true;stimers.push(setTimeout(seqNext,800))}}
$("sre").onclick=seqIni;
