/* Cartas da Kira: livra-te das cartas todas. 2 jogadores (contra o robô ou online). Quem cria a sala baralha. */
(function(){
const {el,botao,registar}=Duelo;
const CORES=["vermelho","azul","amarelo","verde"];
const TXT={salta:"⦸",volta:"⇄",mais2:"+2",cor:"★",mais4:"+4",kira:"♛"};
const NOME={salta:"salta a vez",volta:"volta a jogar",mais2:"mais 2",cor:"muda a cor",mais4:"mais 4",kira:"carta especial Kira"};
// as cartas desenhadas só existem assim: vermelho e azul 0-5, amarelo e verde 6-9
const NUMS=[[0,1,2,3,4,5],[0,1,2,3,4,5],[6,7,8,9],[6,7,8,9]];
function baralho(){const d=[];for(let c=0;c<4;c++){for(const n of NUMS[c]){d.push({c,v:String(n)});if(n)d.push({c,v:String(n)})}
  for(const v of["salta","volta","mais2"])d.push({c,v},{c,v})}
 for(let i=0;i<4;i++)d.push({c:-1,v:"cor"},{c:-1,v:"mais4"});
 d.push({c:-1,v:"kira"},{c:-1,v:"kira"});
 for(let i=d.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}return d}
const serve=(k,s)=>k.c<0||k.c===s.cor||k.v===s.topo.v;
function inicio(){const d=baralho(),maos=[d.splice(0,7),d.splice(0,7)];
 const i=d.findIndex(k=>k.c>=0&&+k.v>=0);const topo=d.splice(i,1)[0];
 return{d,maos,topo,cor:topo.c,vez:0,tirou:false,pilha:[],v:null,aviso:"",n:0}}
function tira(s,quem,n){for(let i=0;i<n;i++){if(!s.d.length){s.d=s.pilha.sort(()=>Math.random()-.5);s.pilha=[]}if(s.d.length)s.maos[quem].push(s.d.pop())}}
/* ação: {a:"joga",i,cor} | {a:"tira"} | {a:"passa"} */
function age(s,quem,m){
 if(s.v!==null||s.vez!==quem)return false;
 const mao=s.maos[quem],outro=1-quem;
 if(m.a==="tira"){if(s.tirou)return false;tira(s,quem,1);s.tirou=true;s.aviso="Tirou uma carta.";const n=mao[mao.length-1];if(!n||!serve(n,s)){s.vez=outro;s.tirou=false}return true}
 if(m.a==="passa"){if(!s.tirou)return false;s.vez=outro;s.tirou=false;return true}
 const k=mao[m.i];if(m.a!=="joga"||!k||!serve(k,s))return false;
 if(k.c<0&&![0,1,2,3].includes(m.cor))return false;
 mao.splice(m.i,1);s.pilha.push(s.topo);s.topo=k;s.n++;s.cor=k.c<0?m.cor:k.c;s.tirou=false;s.aviso=k.c<0?"Cor escolhida: "+CORES[s.cor]+".":"";
 if(k.v==="mais2"||k.v==="kira")tira(s,outro,2);if(k.v==="mais4")tira(s,outro,4);
 if(!mao.length){s.v=quem;return true}
 // com 2 jogadores, salta, volta, +2 e +4 dão nova vez a quem jogou
 if(!["salta","volta","mais2","mais4","kira"].includes(k.v))s.vez=outro;
 return true}
function robo(s,dificil){const mao=s.maos[1];
 const cont=c=>mao.filter(k=>k.c===c).length,melhorCor=[0,1,2,3].sort((a,b)=>cont(b)-cont(a))[0];
 let pode=mao.map((k,i)=>({k,i})).filter(o=>serve(o.k,s));
 if(!pode.length)return s.tirou?{a:"passa"}:{a:"tira"};
 if(dificil){const aperto=s.maos[0].length<=3;const nota=o=>o.k.c<0?(aperto?10:-5):(["mais2","salta","volta"].includes(o.k.v)?(aperto?9:4):2)+cont(o.k.c)/10;pode.sort((a,b)=>nota(b)-nota(a))}
 else pode.sort(()=>Math.random()-.5);
 return{a:"joga",i:pode[0].i,cor:dificil?melhorCor:Math.random()*4|0}}
const vista=(s,q)=>({mao:s.maos[q],outras:s.maos[1-q].length,topo:s.topo,cor:s.cor,minha:s.vez===q&&s.v===null,tirou:s.tirou&&s.vez===q,v:s.v,aviso:s.aviso,n:s.n});

function carta(k,fn){const b=botao(k.v in TXT?TXT[k.v]:k.v,fn||null,"carta "+(k.c<0?"preta":CORES[k.c]));b.setAttribute("aria-label",(NOME[k.v]||k.v)+(k.c<0?"":" "+CORES[k.c]));if(!fn)b.tabIndex=-1;return b}
registar("cartas",ctx=>{
 const manda=ctx.modo==="robo"||ctx.eu===0;let s=manda?inicio():null,t=null,cena=null,morto=false,respondi=false,ult=null;
 const perf=window.Online&&Online.perfil&&Online.perfil();
 const meu={nome:(perf&&perf.nome)||"Tu",foto:(perf&&perf.avatar)||null};
 const gente=window.Cartas3D?Cartas3D.PESSOAS:[{nome:"Marta"}];
 let outro=ctx.modo==="robo"?{nome:gente[Math.random()*gente.length|0].nome,foto:null}:{nome:"Amigo",foto:null};
 const perfilMsg=()=>({t:"perfil",nome:meu.nome,foto:meu.foto});
 function recebePerfil(d){outro={nome:String(d.nome||"Amigo").slice(0,24),foto:/^https:\/\//.test(d.foto||"")?String(d.foto).slice(0,300):null};if(cena)cena.setOutro(outro)}
 function textos(v){
  const fim=v.v===null?null:v.v===ctx.eu?"Ganhaste!":"Ganhou "+outro.nome+".";
  const est=(v.minha?"É a tua vez.":"Vez de "+outro.nome+"...")+(v.aviso?" "+v.aviso:"")+(v.mao.length===1?" Última carta!":"");
  return{fim,est}}
 function mostra(v,escolher){
  ult=v;const tx=textos(v);
  if(cena){v.ok=v.mao.map(k=>serve(k,{cor:v.cor,topo:v.topo}));v.texto=tx.fim;cena.atualiza(v,tx.fim||tx.est)}
  else{
  const a=ctx.el;a.innerHTML="";
  a.appendChild(el("p","stats centro",outro.nome+" tem "+v.outras+(v.outras===1?" carta":" cartas")));
  const mesa=el("div","mesa");mesa.appendChild(carta(v.topo));
  const inf=el("div","mesa-info");inf.appendChild(el("span","chip-cor "+CORES[v.cor],"Cor: "+CORES[v.cor]));
  const bt=botao(v.tirou?"Passar":"Tirar carta",()=>faz({a:v.tirou?"passa":"tira"}),"mini");bt.disabled=!v.minha;inf.appendChild(bt);mesa.appendChild(inf);a.appendChild(mesa);
  if(escolher!=null){const d=el("div","again");d.appendChild(el("p","msg","Escolhe a cor:"));CORES.forEach((c,n)=>d.appendChild(botao(c,()=>faz({a:"joga",i:escolher,cor:n}),"carta-cor "+c)));a.appendChild(d)}
  const m=el("div","mao");v.mao.forEach((k,i)=>{const b=carta(k,()=>{if(k.c<0)mostra(v,i);else faz({a:"joga",i})});b.disabled=!v.minha||!serve(k,{cor:v.cor,topo:v.topo});m.appendChild(b)});a.appendChild(m)}
  if(v.v!==null)ctx.fim(tx.fim,{r:v.v===ctx.eu?"g":"p"});else ctx.estado(tx.est);
 }
 function atualiza(){
  mostra(vista(s,ctx.eu));
  if(ctx.modo==="online")ctx.enviar({t:"v",v:vista(s,1)});
  else if(s.v===null&&s.vez===1){clearTimeout(t);t=setTimeout(()=>{age(s,1,robo(s,ctx.dificil));atualiza()},1100)}
 }
 function faz(m){if(manda){if(age(s,ctx.eu,m))atualiza()}else ctx.enviar({t:"a",m})}
 if(window.Cartas3D)Cartas3D.criar({eu:meu,outro,
  onJoga:(i,k)=>{if(k.c<0)cena.escolheCor(c=>faz({a:"joga",i,cor:c}));else faz({a:"joga",i})},
  onTira:()=>faz({a:"tira"}),onPassa:()=>faz({a:"passa"}),
  onMenu:()=>document.getElementById("back").click(),onOutra:()=>ctx.outra(),onModo:()=>ctx.sair()
 }).then(c=>{if(morto){c.destroi();return}cena=c;cena.setOutro(outro);ctx.el.innerHTML="";if(ult)mostra(ult)}).catch(()=>{});
 if(ctx.modo==="online")ctx.enviar(perfilMsg());
 if(manda)atualiza();else{ctx.estado("A baralhar...");ctx.enviar({t:"pronto"})}
 return{parar:()=>{morto=true;clearTimeout(t);if(cena){cena.destroi();cena=null}},receber:d=>{
  if(d.t==="perfil"){recebePerfil(d);if(!respondi){respondi=true;ctx.enviar(perfilMsg())}return}
  if(manda){if(d.t==="a"&&d.m){if(age(s,1,d.m))atualiza()}else if(d.t==="pronto"){ctx.enviar(perfilMsg());ctx.enviar({t:"v",v:vista(s,1)})}}
  else if(d.t==="v")mostra(d.v)}};
});
window.RegrasCartas={inicio,age,robo,serve,baralho,CORES};
})();
