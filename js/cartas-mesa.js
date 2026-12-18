/* Mesa grande das Cartas da Kira: de 3 a 20 jogadores, com bots e amigos online (quem cria a mesa é o anfitrião). */
(function(){
const {el,botao}=Duelo,R=window.RegrasCartas,MAX=20;
const CORES=R.CORES,NOMES=["Marta","Tiago","Inês","Rui","Sofia","Bruno","Carla","Hugo","Beatriz","Nuno","Diana","Pedro","Rita","André","Joana","Miguel","Leonor","Filipe","Sara","Diogo","Ana","João","Teresa"];

/* ---------- regras para N jogadores (quem cria a mesa é que as aplica) ---------- */
const prox=(s,q,p)=>(((q+s.dir*(p||1))%s.N)+s.N)%s.N;
function tira(s,q,n){for(let i=0;i<n;i++){if(!s.d.length){s.d=s.pilha.sort(()=>Math.random()-.5);s.pilha=[]}if(s.d.length)s.maos[q].push(s.d.pop())}}
function inicio(N){
 const copias=Math.ceil((N*7+30)/72);let d=[];for(let i=0;i<copias;i++)d=d.concat(R.baralho());d.sort(()=>Math.random()-.5);
 const maos=Array.from({length:N},()=>d.splice(0,7));
 const i=d.findIndex(k=>k.c>=0&&/^\d$/.test(k.v)),topo=d.splice(i,1)[0];
 return{N,d,maos,topo,cor:topo.c,vez:0,dir:1,tirou:false,pilha:[],v:null,aviso:"",n:0,ult:-1}}
function age(s,q,m){
 if(s.v!==null||s.vez!==q||!m)return false;
 const mao=s.maos[q];
 if(m.a==="tira"){if(s.tirou)return false;tira(s,q,1);s.tirou=true;const n=mao[mao.length-1];if(!n||!R.serve(n,s)){s.vez=prox(s,q);s.tirou=false}return true}
 if(m.a==="passa"){if(!s.tirou)return false;s.vez=prox(s,q);s.tirou=false;return true}
 const k=mao[m.i];if(m.a!=="joga"||!k||!R.serve(k,s))return false;
 if(k.c<0&&![0,1,2,3].includes(m.cor))return false;
 mao.splice(m.i,1);s.pilha.push(s.topo);s.topo=k;s.cor=k.c<0?m.cor:k.c;s.tirou=false;s.n++;s.ult=q;
 s.aviso=k.c<0?"Cor escolhida: "+CORES[s.cor]+".":"";
 if(!mao.length){s.v=q;return true}
 const alvo=prox(s,q);
 if(k.v==="volta"){s.dir=-s.dir;s.vez=s.N===2?q:prox(s,q)}
 else if(k.v==="salta")s.vez=prox(s,q,2);
 else if(k.v==="mais2"||k.v==="kira"){tira(s,alvo,2);s.vez=prox(s,q,2)}
 else if(k.v==="mais4"){tira(s,alvo,4);s.vez=prox(s,q,2)}
 else s.vez=alvo;
 return true}
function bot(s,q){const mao=s.maos[q];
 const pode=mao.map((k,i)=>({k,i})).filter(o=>R.serve(o.k,s));
 if(!pode.length)return s.tirou?{a:"passa"}:{a:"tira"};
 const seg=s.maos[prox(s,q)].length,cont=c=>mao.filter(k=>k.c===c).length,melhor=[0,1,2,3].sort((a,b)=>cont(b)-cont(a))[0];
 const nota=o=>{const k=o.k;let n=k.c>=0?cont(k.c)/10:0;if(k.c<0)n+=seg<=2?8:-4;else if(["mais2","salta","volta"].includes(k.v))n+=seg<=3?6:2;return n};
 pode.sort((a,b)=>nota(b)-nota(a));return{a:"joga",i:pode[0].i,cor:melhor}}
const vista=(s,q)=>({n:s.n,topo:s.topo,cor:s.cor,vez:s.vez,dir:s.dir,v:s.v,aviso:s.aviso,ult:s.ult,me:q,N:s.N,mao:s.maos[q],cont:s.maos.map(m=>m.length),tirou:s.tirou&&s.vez===q});

/* ---------- uma mesa a jogar ---------- */
function perfilMeu(){const p=window.Online&&Online.perfil&&Online.perfil();return{nome:(p&&p.nome)||"Tu",foto:(p&&p.avatar)||null}}
const fotoOk=f=>/^https:\/\//.test(f||"")?String(f).slice(0,300):null;
const nomeOk=n=>String(n||"Jogador").slice(0,20);

function abreMesa(sec,sessao,cfg){
 // cfg: {papel:"host"|"guest",seats:[{nome,foto,tipo}],me,conns?,hostConn?}
 const seats=cfg.seats,me=cfg.me,host=cfg.papel==="host";let s=null,t=null,cena=null,morto=false,ultV=null;
 sec.innerHTML="";sec.appendChild(el("p","msg","A mesa está aberta. Se não a vês, carrega em Menu e entra outra vez."));
 const N=seats.length,atraso=N>12?350:N>6?550:900;
 function paraCena(v){
  const outros=[];for(let k=1;k<v.N;k++){const i=(v.me+k)%v.N;outros.push({nome:seats[i].nome,foto:seats[i].foto,n:v.cont[i],vez:v.vez===i&&v.v===null,idx:i})}
  const ven=v.v===null?null:v.v===v.me?"Ganhaste!":"Ganhou "+seats[v.v].nome+".";
  const minha=v.vez===v.me&&v.v===null;
  return{mao:v.mao,topo:v.topo,cor:v.cor,minha,tirou:v.tirou,v:v.v,aviso:v.aviso,n:v.n,dir:v.dir,outros,texto:ven,
   ult:v.ult===v.me?-1:outros.findIndex(o=>o.idx===v.ult),ok:v.mao.map(k=>R.serve(k,{cor:v.cor,topo:v.topo})),
   _est:ven||((minha?"É a tua vez.":"Vez de "+seats[v.vez].nome+"...")+(v.aviso?" "+v.aviso:"")+(v.mao.length===1?" Última carta!":""))}}
 function mostra(v){ultV=v;if(!cena)return;const c=paraCena(v);cena.atualiza(c,c._est)}
 function empurra(){if(!s||morto)return;
  seats.forEach((p,i)=>{const c=cfg.conns&&cfg.conns[i];if(p.tipo==="humano"&&c&&c.open)try{c.send({t:"v",v:vista(s,i)})}catch(e){}});
  mostra(vista(s,me));
  if(s.v===null&&seats[s.vez].tipo==="bot"){clearTimeout(t);t=setTimeout(()=>{if(morto||!s)return;age(s,s.vez,bot(s,s.vez));empurra()},atraso)}}
 function faz(m){if(host){if(age(s,me,m))empurra()}else if(cfg.hostConn&&cfg.hostConn.open)cfg.hostConn.send({t:"a",m})}
 function nova(){clearTimeout(t);s=inicio(N);empurra()}
 // ligações
 if(host){
  seats.forEach((p,i)=>{const c=cfg.conns[i];if(!c)return;
   c.on("data",d=>{if(!d||d.t!=="a"||!s||seats[i].tipo!=="humano")return;if(age(s,i,d.m))empurra()});
   c.on("close",()=>{if(morto||seats[i].tipo!=="humano")return;seats[i].tipo="bot";seats[i].nome=seats[i].nome+" (bot)";if(s)empurra()})});
 }else{
  cfg.hostConn.on("data",d=>{if(d&&d.t==="v")mostra(d.v);else if(d&&d.t==="nova"){}});
  cfg.hostConn.on("close",()=>{if(!morto){morto=true;if(cena)cena.destroi();cena=null;sec.innerHTML="";sec.appendChild(el("p","msg","A mesa fechou. Carrega em Menu para voltar."))}});
 }
 const meu=seats[me];
 Cartas3D.criar({multi:true,podeNova:host,eu:{nome:meu.nome,foto:meu.foto},
  onJoga:(i,k)=>{if(k.c<0)cena.escolheCor(c=>faz({a:"joga",i,cor:c}));else faz({a:"joga",i})},
  onTira:()=>faz({a:"tira"}),onPassa:()=>faz({a:"passa"}),
  onMenu:()=>document.getElementById("back").click(),onOutra:()=>{if(host)nova()},onModo:()=>document.getElementById("back").click()
 }).then(c=>{if(morto){c.destroi();return}cena=c;if(ultV)mostra(ultV)}).catch(()=>{sec.innerHTML="";sec.appendChild(el("p","msg","Não consegui abrir a mesa 3D. Vê a internet e tenta outra vez."))});
 sessao.fim=()=>{morto=true;clearTimeout(t);if(cena){cena.destroi();cena=null}if(cfg.conns)Object.values(cfg.conns).forEach(c=>{try{c.close()}catch(e){}});if(cfg.hostConn)try{cfg.hostConn.close()}catch(e){}};
 if(host)nova();
}

/* ---------- ecrã de escolha (aparece dentro do menu das Cartas) ---------- */
const codigo=()=>Array.from({length:5},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.random()*32|0]).join("");
function botsPara(n,usados){const livres=NOMES.filter(x=>!usados.includes(x)).sort(()=>Math.random()-.5);return Array.from({length:n},(_,i)=>({nome:livres[i]||"Bot "+(i+1),foto:null,tipo:"bot"}))}

Duelo.extra("cartas",(caixa,sessao)=>{
 const sec=document.getElementById("cartas");
 const cx=el("div","mesa-grande");caixa.appendChild(cx);
 cx.appendChild(el("h2",null,"Mesa grande (3 a "+MAX+" jogadores)"));
 cx.appendChild(el("p","msg","Joga numa mesa 3D com vários jogadores, com bots e/ou amigos online."));
 const linhaN=el("label","mg-n"),sl=el("input"),nv=el("b",null,"6");sl.type="range";sl.min=3;sl.max=MAX;sl.value=6;sl.oninput=()=>{nv.textContent=sl.value};
 linhaN.append("Jogadores à mesa: ",nv,el("br"),sl);cx.appendChild(linhaN);
 const info=el("p","msg");
 const b1=el("div","again");
 b1.appendChild(botao("Jogar contra bots",()=>{const N=+sl.value,eu=perfilMeu();
  abreMesa(sec,sessao,{papel:"host",me:0,conns:{},seats:[{nome:eu.nome,foto:eu.foto,tipo:"eu"},...botsPara(N-1,[eu.nome])]})}));
 b1.appendChild(botao("Criar mesa com amigos",()=>criaSala()));
 cx.appendChild(b1);
 const f=el("form","procura"),inp=el("input");inp.placeholder="Código da mesa";inp.maxLength=5;inp.autocomplete="off";inp.setAttribute("aria-label","Código da mesa");
 f.append(inp,el("button","mini","Entrar na mesa"));
 f.onsubmit=e=>{e.preventDefault();const k=inp.value.trim().toUpperCase();if(k.length===5)entra(k);else info.textContent="O código tem 5 letras ou números."};
 cx.append(f,info);

 /* anfitrião: sala de espera */
 function criaSala(){
  info.textContent="A ligar...";
  Duelo.carregaPeer().then(()=>{if(!sessao.vivo)return;
   if(sessao.peer){sessao.peer.destroy()}
   const k=codigo(),p=sessao.peer=new Peer("kirajogos-mesa-"+k),eu=perfilMeu(),gente=[];
   const lista=el("div","mg-lista"),cod=el("p","msg");cx.append(cod,lista);
   const nomes=()=>[eu.nome,...gente.map(g=>g.nome)];
   const mostraLista=()=>{lista.textContent="";nomes().forEach(n=>lista.appendChild(el("span","chip-cor azul",n)));
    gente.forEach(g=>{if(g.conn.open)g.conn.send({t:"sala",lista:nomes()})})};
   p.on("open",()=>{cod.textContent="Código da mesa: "+k+". Envia-o aos teus amigos e espera aqui. Os lugares vazios enchem com bots.";info.textContent="";mostraLista()});
   p.on("error",()=>{info.textContent="Não deu para criar a mesa. Tenta outra vez."});
   p.on("connection",con=>{
    let g=null;
    con.on("data",d=>{if(!d)return;
     if(d.t==="entrar"&&!g){if(gente.length+1>=MAX){con.on("open",()=>{});try{con.send({t:"cheia"})}catch(e){}setTimeout(()=>con.close(),300);return}
      let nome=nomeOk(d.nome);while(nomes().includes(nome))nome+="*";
      g={conn:con,nome,foto:fotoOk(d.foto)};gente.push(g);mostraLista()}});
    con.on("close",()=>{if(!g)return;const i=gente.indexOf(g);if(i>=0)gente.splice(i,1);if(sessao.vivo)mostraLista()});
   });
   const go=botao("Começar",()=>{
    const total=Math.max(gente.length+1,+sl.value),conns={};
    const seats=[{nome:eu.nome,foto:eu.foto,tipo:"eu"}];
    gente.forEach((g,i)=>{seats.push({nome:g.nome,foto:g.foto,tipo:"humano"});conns[i+1]=g.conn});
    seats.push(...botsPara(total-seats.length,seats.map(x=>x.nome)));
    const pub=seats.map(x=>({nome:x.nome,foto:x.foto,tipo:x.tipo==="bot"?"bot":"humano"}));
    gente.forEach((g,i)=>{if(g.conn.open)g.conn.send({t:"comecar",me:i+1,seats:pub})});
    abreMesa(sec,sessao,{papel:"host",me:0,seats,conns})},"go");
   const r=el("div","again");r.appendChild(go);cx.appendChild(r);
  }).catch(()=>{info.textContent="Não consegui ligar. Vê a internet e tenta outra vez."});
 }

 /* convidado */
 function entra(k){
  info.textContent="A ligar...";
  Duelo.carregaPeer().then(()=>{if(!sessao.vivo)return;
   if(sessao.peer)sessao.peer.destroy();
   const p=sessao.peer=new Peer(),eu=perfilMeu();
   p.on("error",()=>{info.textContent="Não encontrei essa mesa."});
   p.on("open",()=>{const con=p.connect("kirajogos-mesa-"+k,{reliable:true});
    con.on("open",()=>{con.send({t:"entrar",nome:eu.nome,foto:eu.foto});info.textContent="Estás na mesa. À espera que o anfitrião comece...";cx.textContent="";cx.append(el("h2",null,"Mesa "+k),info)});
    con.on("data",d=>{if(!d)return;
     if(d.t==="sala"&&Array.isArray(d.lista))info.textContent="Na mesa: "+d.lista.map(nomeOk).join(", ")+". À espera que o anfitrião comece...";
     else if(d.t==="cheia")info.textContent="A mesa está cheia.";
     else if(d.t==="comecar"&&Array.isArray(d.seats)){
      const seats=d.seats.slice(0,MAX).map(x=>({nome:nomeOk(x.nome),foto:fotoOk(x.foto),tipo:x.tipo==="bot"?"bot":"humano"}));
      abreMesa(sec,sessao,{papel:"guest",me:Math.max(0,Math.min(seats.length-1,d.me|0)),seats,hostConn:con})}});
    con.on("close",()=>{if(sessao.vivo&&!document.querySelector(".c3d"))info.textContent="A mesa fechou."})})
  }).catch(()=>{info.textContent="Não consegui ligar. Vê a internet e tenta outra vez."});
 }
});
window.RegrasMesa={inicio,age,bot,vista};
})();
