/* Mural da Kira: um desenho partilhado por toda a gente (só online). Precisa de functions/api/mural.js */
(function(){
const N=96,TOTAL=N*N,MAXPX=1500;
const sec=document.getElementById("mural");
const {el,botao}=Duelo;
const CORES=["#000000","#777777","#d4d4d4","#ffffff","#c53a3a","#ff6b81","#d9824a","#e5b53c","#f9f6b4","#5aa37a","#c7f6cd","#5f86b0","#9ea2f4","#8a4fbf","#f8d3ee","#8a5a3b"];
const FERR={lapis:["✏️ Lápis",1],marcador:["🖊️ Marcador",4],texto:["🖍️ Marca-texto",9],borracha:["🧽 Borracha",7]};
const tam={lapis:1,marcador:4,texto:9,borracha:7};
let px=new Uint16Array(TOTAL).fill(0xfff),pend=new Map(),voo=new Map(),timer=null,aberto=false,ferr="lapis",cor="#e5b53c",offline=false;
let cv,ctx2,msg,base=null,ultimo=null,desenhando=false,tinha=null;
const entrou=()=>!!window.__teste||!!(window.Online&&Online.entrou&&Online.entrou());
const rgb12=h=>{const n=parseInt(h.slice(1),16);return(Math.round((n>>16&255)/17)<<8)|(Math.round((n>>8&255)/17)<<4)|Math.round((n&255)/17)};
const mistura=(a,b,t)=>{let r=0;for(const s of[8,4,0]){const x=a>>s&15,y=b>>s&15;r|=Math.round(x+(y-x)*t)<<s}return r};
function pinta(){const im=ctx2.createImageData(N,N),d=im.data;for(let i=0;i<TOTAL;i++){const c=px[i];d[i*4]=(c>>8&15)*17;d[i*4+1]=(c>>4&15)*17;d[i*4+2]=(c&15)*17;d[i*4+3]=255}ctx2.putImageData(im,0,0)}
function poe(i,c){if(px[i]===c)return;px[i]=c;pend.set(i,c)}
function carimba(x,y){const s=tam[ferr],c=rgb12(cor),r=s/2,k=Math.ceil(r);
 for(let dy=-k;dy<=k;dy++)for(let dx=-k;dx<=k;dx++){
  if(s>1&&dx*dx+dy*dy>r*r)continue;if(s===1&&(dx||dy))continue;
  const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=N||Y>=N)continue;const i=Y*N+X;
  if(ferr==="borracha")poe(i,0xfff);
  else if(ferr==="texto"){if(!base.has(i)){base.set(i,px[i]);poe(i,mistura(px[i],c,.4))}}
  else poe(i,c)}}
function linha(x0,y0,x1,y1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let k=0;k<=n;k++)carimba(Math.round(x0+(x1-x0)*k/n),Math.round(y0+(y1-y0)*k/n));pinta()}
const ponto=e=>{const r=cv.getBoundingClientRect();return[Math.min(N-1,Math.max(0,Math.floor((e.clientX-r.left)/r.width*N))),Math.min(N-1,Math.max(0,Math.floor((e.clientY-r.top)/r.height*N)))]};

async function le(){try{const r=await fetch("/api/mural",{cache:"no-store"});if(!r.ok)throw 0;const j=await r.json();if(!aberto)return;
  for(let i=0;i<TOTAL;i++)px[i]=parseInt(j.d.substr(i*3,3),16);
  voo.forEach((c,i)=>px[i]=c);pend.forEach((c,i)=>px[i]=c);pinta();offline=false;estado()}
 catch(e){if(aberto){offline=true;msg.textContent="O mural está desligado de momento."}}}
async function envia(){if(voo.size||!pend.size||offline)return;
 if(!entrou()){pend.clear();return}
 const lote=[...pend].slice(0,MAXPX);lote.forEach(([i])=>pend.delete(i));voo=new Map(lote);
 try{let tk=null;try{tk=window.Online&&Online.token?await Online.token():null}catch(e){}
  const h={"content-type":"application/json"};if(tk)h.authorization="Bearer "+tk;
  const r=await fetch("/api/mural",{method:"POST",headers:h,body:JSON.stringify({p:lote})});
  if(r.status===401){msg.textContent="A tua sessão acabou. Entra outra vez com a Twitch ou o Discord.";le();voo=new Map();return}
  if(r.status===503){msg.textContent="O mural ainda não está pronto para guardar desenhos.";le();voo=new Map();return}
  if(!r.ok&&r.status!==429)throw 0;if(r.status===429)throw 0}
 catch(e){lote.forEach(([i,c])=>{if(!pend.has(i))pend.set(i,c)})}
 voo=new Map()}
function estado(){if(!msg||offline)return;msg.textContent=entrou()?"Desenha no mural. Toda a gente vê o mesmo desenho.":"Todos podem ver o mural, mas só desenha quem entrou com a Twitch ou o Discord."}
function refresca(){if(!aberto)return;const on=entrou();if(on===tinha)return;tinha=on;sec.classList.toggle("mural-off",!on);estado()}

function abrir(){
 fechar();aberto=true;offline=false;sec.innerHTML="";
 msg=el("p","msg","A carregar o mural...");cv=el("canvas","mural");cv.width=cv.height=N;cv.setAttribute("aria-label","mural partilhado");ctx2=cv.getContext("2d");
 cv.onpointerdown=e=>{if(offline)return;if(!entrou()){msg.textContent="Para desenhar, entra com a Twitch ou o Discord.";return}e.preventDefault();cv.setPointerCapture(e.pointerId);desenhando=true;base=new Map();const[x,y]=ponto(e);ultimo=[x,y];linha(x,y,x,y)};
 cv.onpointermove=e=>{if(!desenhando)return;const[x,y]=ponto(e);if(x===ultimo[0]&&y===ultimo[1])return;linha(ultimo[0],ultimo[1],x,y);ultimo=[x,y]};
 const fimT=()=>{desenhando=false;base=null};cv.onpointerup=fimT;cv.onpointercancel=fimT;
 const caixa=el("div","mural-caixa");caixa.appendChild(cv);
 // ferramentas
 const barra=el("div","ferr"),bt={};
 Object.entries(FERR).forEach(([k,[n]])=>{const b=botao(n,()=>{ferr=k;Object.entries(bt).forEach(([q,x])=>x.classList.toggle("sel",q===k));sl.value=tam[k];nv.textContent=tam[k]},"mini ferr-b"+(k===ferr?" sel":""));bt[k]=b;barra.appendChild(b)});
 const lt=el("label","tamanho"),sl=el("input"),nv=el("b",null,tam[ferr]);lt.append("Tamanho ",sl,nv);sl.type="range";sl.min=1;sl.max=16;sl.value=tam[ferr];sl.oninput=()=>{tam[ferr]=+sl.value;nv.textContent=sl.value};
 const lc=el("label","corpick"),ic=el("input");ic.type="color";ic.value=cor;ic.setAttribute("aria-label","escolher cor");ic.oninput=()=>{cor=ic.value;[...pal.children].forEach(x=>x.classList.remove("sel"))};lc.append("Cor ",ic);
 const pal=el("div","paleta");CORES.forEach((c,n)=>{const b=botao("",()=>{cor=c;ic.value=c;[...pal.children].forEach((x,k)=>x.classList.toggle("sel",k===n))},"tinta");b.style.background=c;b.setAttribute("aria-label","cor "+(n+1));pal.appendChild(b)});
 const opc=el("div","ferr");opc.append(lt,lc);
 const lg=el("div","ferr mural-login");lg.append(botao("Entrar com Twitch",()=>window.Online&&Online.entrar&&Online.entrar("twitch"),"mini tw"),botao("Entrar com Discord",()=>window.Online&&Online.entrar&&Online.entrar("discord"),"mini dc"));
 sec.append(msg,caixa,lg,barra,opc,pal);tinha=null;refresca();
 pinta();le();timer=setInterval(()=>{if(!document.hidden&&!desenhando)le()},4000);env=setInterval(()=>{refresca();envia()},600)}
let env=null;
function fechar(){aberto=false;clearInterval(timer);clearInterval(env);envia()}
document.querySelector('.gc[data-g="mural"]').addEventListener("click",()=>{Duelo.parar();abrir()});
document.getElementById("back").addEventListener("click",fechar);
})();
