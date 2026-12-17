/* Cartas da Kira: livra-te das cartas todas. 2 jogadores (contra o robô ou online). Quem cria a sala baralha. */
(function(){
const {el,botao,registar}=Duelo;
const CORES=["vermelho","azul","amarelo","verde"];
const TXT={salta:"⦸",volta:"⇄",mais2:"+2",cor:"★",mais4:"+4"};
const NOME={salta:"salta a vez",volta:"volta a jogar",mais2:"mais 2",cor:"muda a cor",mais4:"mais 4"};
function baralho(){const d=[];for(let c=0;c<4;c++){d.push({c,v:"0"});for(const v of["1","2","3","4","5","6","7","8","9","salta","volta","mais2"])d.push({c,v},{c,v})}
 for(let i=0;i<4;i++)d.push({c:-1,v:"cor"},{c:-1,v:"mais4"});
 for(let i=d.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}return d}
const serve=(k,s)=>k.c<0||k.c===s.cor||k.v===s.topo.v;
function inicio(){const d=baralho(),maos=[d.splice(0,7),d.splice(0,7)];
 const i=d.findIndex(k=>k.c>=0&&+k.v>=0);const topo=d.splice(i,1)[0];
 return{d,maos,topo,cor:topo.c,vez:0,tirou:false,pilha:[],v:null,aviso:""}}
function tira(s,quem,n){for(let i=0;i<n;i++){if(!s.d.length){s.d=s.pilha.sort(()=>Math.random()-.5);s.pilha=[]}if(s.d.length)s.maos[quem].push(s.d.pop())}}
/* ação: {a:"joga",i,cor} | {a:"tira"} | {a:"passa"} */
function age(s,quem,m){
 if(s.v!==null||s.vez!==quem)return false;
 const mao=s.maos[quem],outro=1-quem;
 if(m.a==="tira"){if(s.tirou)return false;tira(s,quem,1);s.tirou=true;s.aviso="Tirou uma carta.";const n=mao[mao.length-1];if(!n||!serve(n,s)){s.vez=outro;s.tirou=false}return true}
 if(m.a==="passa"){if(!s.tirou)return false;s.vez=outro;s.tirou=false;return true}
 const k=mao[m.i];if(m.a!=="joga"||!k||!serve(k,s))return false;
 if(k.c<0&&![0,1,2,3].includes(m.cor))return false;
 mao.splice(m.i,1);s.pilha.push(s.topo);s.topo=k;s.cor=k.c<0?m.cor:k.c;s.tirou=false;s.aviso=k.c<0?"Cor escolhida: "+CORES[s.cor]+".":"";
 if(k.v==="mais2")tira(s,outro,2);if(k.v==="mais4")tira(s,outro,4);
 if(!mao.length){s.v=quem;return true}
 // com 2 jogadores, salta, volta, +2 e +4 dão nova vez a quem jogou
 if(!["salta","volta","mais2","mais4"].includes(k.v))s.vez=outro;
 return true}
function robo(s,dificil){const mao=s.maos[1];
 const cont=c=>mao.filter(k=>k.c===c).length,melhorCor=[0,1,2,3].sort((a,b)=>cont(b)-cont(a))[0];
 let pode=mao.map((k,i)=>({k,i})).filter(o=>serve(o.k,s));
 if(!pode.length)return s.tirou?{a:"passa"}:{a:"tira"};
 if(dificil){const aperto=s.maos[0].length<=3;const nota=o=>o.k.c<0?(aperto?10:-5):(["mais2","salta","volta"].includes(o.k.v)?(aperto?9:4):2)+cont(o.k.c)/10;pode.sort((a,b)=>nota(b)-nota(a))}
 else pode.sort(()=>Math.random()-.5);
 return{a:"joga",i:pode[0].i,cor:dificil?melhorCor:Math.random()*4|0}}
const vista=(s,q)=>({mao:s.maos[q],outras:s.maos[1-q].length,topo:s.topo,cor:s.cor,minha:s.vez===q&&s.v===null,tirou:s.tirou&&s.vez===q,v:s.v,aviso:s.aviso});

function carta(k,fn){const b=botao(k.v in TXT?TXT[k.v]:k.v,fn||null,"carta "+(k.c<0?"preta":CORES[k.c]));b.setAttribute("aria-label",(NOME[k.v]||k.v)+(k.c<0?"":" "+CORES[k.c]));if(!fn)b.tabIndex=-1;return b}
registar("cartas",ctx=>{
 const manda=ctx.modo==="robo"||ctx.eu===0;let s=manda?inicio():null,t=null;
 function mostra(v,escolher){
  const a=ctx.el;a.innerHTML="";
  const ele=ctx.modo==="robo"?"O robô":"O teu amigo";
  a.appendChild(el("p","stats centro",ele+" tem "+v.outras+(v.outras===1?" carta":" cartas")));
  const mesa=el("div","mesa");mesa.appendChild(carta(v.topo));
  const inf=el("div","mesa-info");inf.appendChild(el("span","chip-cor "+CORES[v.cor],"Cor: "+CORES[v.cor]));
  const bt=botao(v.tirou?"Passar":"Tirar carta",()=>faz({a:v.tirou?"passa":"tira"}),"mini");bt.disabled=!v.minha;inf.appendChild(bt);mesa.appendChild(inf);a.appendChild(mesa);
  if(escolher!=null){const d=el("div","again");d.appendChild(el("p","msg","Escolhe a cor:"));CORES.forEach((c,n)=>d.appendChild(botao(c,()=>faz({a:"joga",i:escolher,cor:n}),"carta-cor "+c)));a.appendChild(d)}
  const m=el("div","mao");v.mao.forEach((k,i)=>{const b=carta(k,()=>{if(k.c<0)mostra(v,i);else faz({a:"joga",i})});b.disabled=!v.minha||!serve(k,{cor:v.cor,topo:v.topo});m.appendChild(b)});a.appendChild(m);
  if(v.v!==null)ctx.fim(v.v===ctx.eu?"Ganhaste!":ctx.modo==="robo"?"Ganhou o robô.":"Ganhou o teu amigo.",{r:v.v===ctx.eu?"g":"p"});
  else ctx.estado((v.minha?"É a tua vez.":ctx.modo==="robo"?"A vez do robô...":"A vez do teu amigo.")+(v.aviso?" "+v.aviso:"")+(v.mao.length===1?" Última carta!":""));
 }
 function atualiza(){
  mostra(vista(s,ctx.eu));
  if(ctx.modo==="online")ctx.enviar({t:"v",v:vista(s,1)});
  else if(s.v===null&&s.vez===1){clearTimeout(t);t=setTimeout(()=>{age(s,1,robo(s,ctx.dificil));atualiza()},800)}
 }
 function faz(m){if(manda){if(age(s,ctx.eu,m))atualiza()}else ctx.enviar({t:"a",m})}
 if(manda)atualiza();else{ctx.estado("A baralhar...");ctx.enviar({t:"pronto"})}
 return{parar:()=>clearTimeout(t),receber:d=>{
  if(manda){if(d.t==="a"&&d.m){if(age(s,1,d.m))atualiza()}else if(d.t==="pronto")ctx.enviar({t:"v",v:vista(s,1)})}
  else if(d.t==="v")mostra(d.v)}};
});
window.RegrasCartas={inicio,age,robo};
})();
