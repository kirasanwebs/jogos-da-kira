/* Base dos jogos novos: escolher robô ou sala online (ligação direta entre os dois jogadores, via PeerJS) */
window.Duelo=(function(){
const PEER="https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js";
const jogos={},opcoes={};let ativo=null;
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const botao=(txt,fn,cls)=>{const b=el("button",cls||"go",txt);b.type="button";b.onclick=fn;return b};
function carregaPeer(){return window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=el("script");s.src=PEER;s.onload=ok;s.onerror=()=>{s.remove();no()};document.head.appendChild(s)})}
const codigo=()=>Array.from({length:5},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.random()*32|0]).join("");

const extras={};
function parar(){if(!ativo)return;const a=ativo;ativo=null;a.vivo=false;if(a.jogo)a.jogo.parar();if(a.fim)try{a.fim()}catch(e){}if(a.peer)a.peer.destroy()}

function lobby(id,aviso){
 parar();const sec=document.getElementById(id);sec.innerHTML="";
 const s=ativo={vivo:true};
 const caixa=el("div","card lobby");sec.appendChild(caixa);
 if(aviso)caixa.appendChild(el("p","msg",aviso));
 caixa.appendChild(el("h2",null,"Contra o robô"));
 const r=el("div","again");r.appendChild(botao("Fácil",()=>comeca(id,{modo:"robo",dificil:false,eu:0})));r.appendChild(botao("Difícil",()=>comeca(id,{modo:"robo",dificil:true,eu:0})));caixa.appendChild(r);
 if(opcoes[id].local){caixa.appendChild(el("h2",null,"Sem robô"));caixa.appendChild(el("p","msg","Joga sozinho contra ti, ou com alguém ao lado, no mesmo ecrã."));
  const l=el("div","again");l.appendChild(botao("Dois no mesmo ecrã",()=>comeca(id,{modo:"local",dificil:false,eu:0})));caixa.appendChild(l)}
 caixa.appendChild(el("h2",null,"Online com um amigo"));
 const info=el("p","msg");
 const c=el("div","again");c.appendChild(botao("Criar sala",()=>criar(id,info)));caixa.appendChild(c);
 const f=el("form","procura");const inp=el("input");inp.placeholder="Código da sala";inp.maxLength=5;inp.autocomplete="off";inp.setAttribute("aria-label","Código da sala");
 const ent=el("button","mini","Entrar");f.appendChild(inp);f.appendChild(ent);
 f.onsubmit=e=>{e.preventDefault();const k=inp.value.trim().toUpperCase();if(k.length===5)entrar(id,k,info);else info.textContent="O código tem 5 letras ou números."};
 caixa.appendChild(f);caixa.appendChild(info);
 if(extras[id])extras[id](caixa,s);
}
function novaLigacao(info,fazer){
 const s=ativo;if(s.peer){s.peer.destroy();s.peer=null}
 info.textContent="A ligar...";
 carregaPeer().then(()=>{if(s.vivo)fazer(s)}).catch(()=>{info.textContent="Não consegui ligar. Vê a internet e tenta outra vez."});
}
function liga(id,s,con,eu){
 con.on("open",()=>{if(!s.vivo)return;s.con=con;comeca(id,{modo:"online",eu,dificil:false},s)});
 con.on("data",d=>{if(!s.vivo||!s.jogo||!d)return;if(d.t==="novo")comeca(id,s.op,s);else s.jogo.receber(d)});
 con.on("close",()=>{if(s.vivo)lobby(id,"O outro jogador saiu.")});
}
function criar(id,info){novaLigacao(info,s=>{
 const k=codigo(),p=s.peer=new Peer("kirajogos-"+id+"-"+k);
 p.on("open",()=>{info.textContent="Código da sala: "+k+". Envia-o ao teu amigo e espera aqui."});
 p.on("connection",con=>{if(s.ocupada){con.on("open",()=>con.close());return}s.ocupada=true;liga(id,s,con,0)});
 p.on("error",()=>{if(!s.con)info.textContent="Não deu para criar a sala. Tenta outra vez."});
})}
function entrar(id,k,info){novaLigacao(info,s=>{
 const p=s.peer=new Peer();
 p.on("open",()=>liga(id,s,p.connect("kirajogos-"+id+"-"+k,{reliable:true}),1));
 p.on("error",()=>{if(!s.con)info.textContent="Não encontrei essa sala."});
})}
/* Ranking de Cartas e 4 em linha: vitórias seguidas (contra o robô só no Difícil; online conta sempre; no mesmo ecrã não conta). */
function registo(id,r,op){if(!window.Extra)return;
 if(id==="cartas"||id==="linha"){
  if(op.modo==="robo"&&!op.dificil){Extra.fim(id,0,{});return}
  const k="kira.seq."+id;let s=0;try{s=+localStorage.getItem(k)||0}catch(e){}
  if(r.r==="g")s++;else if(r.r==="p")s=0;
  try{localStorage.setItem(k,s)}catch(e){}
  Extra.fim(id,r.r==="g"?s:0,{})}}
function comeca(id,op,s){
 s=s||ativo;if(s.jogo)s.jogo.parar();s.op=op;let contado=false;
 const sec=document.getElementById(id);sec.innerHTML="";
 const msg=el("p","msg"),area=el("div"),fundo=el("div","again");sec.append(msg,area,fundo);
 const ctx={el:area,modo:op.modo,eu:op.eu,dificil:op.dificil,
  estado:t=>{msg.textContent=t},
  enviar:m=>{if(s.con&&s.con.open)s.con.send(m)},
  fim:(t,r)=>{msg.textContent=t;if(window.Extra&&Extra.vibra)Extra.vibra(80);if(r&&(op.modo==="robo"||op.modo==="online")&&!contado){contado=true;registo(id,r,op)}}};
 fundo.appendChild(botao("Jogar outra vez",()=>{ctx.enviar({t:"novo"});comeca(id,op,s)}));
 fundo.appendChild(botao("Mudar de modo",()=>lobby(id),"mini cinza"));
 ctx.outra=()=>fundo.children[0].click();ctx.sair=()=>fundo.children[1].click();
 s.jogo=jogos[id](ctx);
}
function registar(id,fabrica,opc){jogos[id]=fabrica;opcoes[id]=opc||{}}
document.querySelectorAll(".gc[data-duelo]").forEach(b=>b.addEventListener("click",()=>lobby(b.dataset.g)));
document.getElementById("back").addEventListener("click",parar);
return{registar,el,botao,parar,carregaPeer,sessao:()=>ativo,extra:(id,f)=>{extras[id]=f}};
})();
