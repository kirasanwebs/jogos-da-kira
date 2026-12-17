/* Blocos da Kira: arrasta as peças para o tabuleiro, limpa linhas e colunas e faz pontos (como o Block Blast). */
(function(){
const {el,botao}=Duelo;
const sec=document.getElementById("blocos");
const N=8,COR=["","#5f86b0","#e5b53c","#9e7cc4","#5aa37a","#c53a3a","#d9824a","#e08fb0","#8a6fb8"];
const roda=m=>m[0].map((_,i)=>m.map(r=>r[i]).reverse());
const BASE=[[[1]],[[1,1]],[[1,1,1]],[[1,1,1,1]],[[1,1,1,1,1]],[[1,1],[1,1]],[[1,1,1],[1,1,1],[1,1,1]],[[1,1,1],[1,1,1]],
 [[1,0],[1,1]],[[1,0,0],[1,0,0],[1,1,1]],[[1,1,1],[0,1,0]],[[0,1,1],[1,1,0]],[[1,1,0],[0,1,1]],[[1,0],[1,0],[1,1]],[[0,1],[0,1],[1,1]]];
const PECAS=[];BASE.forEach((m,b)=>{let p=m;const v=new Set();for(let r=0;r<4;r++){const k=JSON.stringify(p);if(!v.has(k)){v.add(k);PECAS.push({m:p,c:1+b%8})}p=roda(p)}});
let g,band,pts,combo,melhor=0,acabou,ocupado,msg,tab,faixa,cels=[],slots=[],arrasta=null,flash=null;
try{melhor=+localStorage.getItem("kira.bb")||0}catch(e){}
const vazio=()=>Array.from({length:N},()=>Array(N).fill(0));
const cabe=(m,x,y)=>m.every((r,j)=>r.every((v,i)=>!v||(x+i>=0&&x+i<N&&y+j>=0&&y+j<N&&!g[y+j][x+i])));
const cabeEmAlgum=m=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(cabe(m,x,y))return true;return false};
function sorteia(){let t;for(let k=0;k<40;k++){t=[0,1,2].map(()=>PECAS[Math.random()*PECAS.length|0]);if(t.some(p=>cabeEmAlgum(p.m)))break}return t}

function pintaTab(prev){
 const pre=new Map();if(prev)prev.m.forEach((r,j)=>r.forEach((v,i)=>{if(v)pre.set((prev.y+j)*N+prev.x+i,prev.c)}));
 cels.forEach((d,k)=>{const y=k/N|0,x=k%N,v=g[y][x],p=pre.get(k),f=flash&&flash.has(k);
  d.className="bb-c"+(f?" fl":"")+(p&&!v?" pre":"");
  const c=f?flash.get(k):p&&!v?p:v;d.style.background=c?COR[c]:""})}
function pintaBanda(){slots.forEach((s,i)=>{s.innerHTML="";const p=band[i];s.classList.toggle("vaz",!p);if(!p)return;
  const d=el("div","bb-p");d.style.gridTemplateColumns="repeat("+p.m[0].length+",16px)";
  p.m.forEach(r=>r.forEach(v=>{const c=el("i");if(v)c.style.background=COR[p.c];d.appendChild(c)}));s.appendChild(d)})}
function info(){msg.textContent=acabou?"Sem jogadas! Pontos: "+pts+". Recorde: "+melhor+".":"Pontos: "+pts+" · Recorde: "+melhor+(combo>1?" · Combo x"+combo:"")}

function coloca(i,x,y){const p=band[i];let n=0;
 p.m.forEach((r,j)=>r.forEach((v,k)=>{if(v){g[y+j][x+k]=p.c;n++}}));pts+=n;
 const lim=new Map(),cheias=[];
 for(let a=0;a<N;a++){if(g[a].every(v=>v))cheias.push(...g[a].map((_,b)=>a*N+b));if(g.every(r=>r[a]))cheias.push(...g.map((_,b)=>b*N+a))}
 const linhas=(()=>{let c=0;for(let a=0;a<N;a++){if(g[a].every(v=>v))c++;if(g.every(r=>r[a]))c++}return c})();
 cheias.forEach(k=>lim.set(k,g[k/N|0][k%N]));
 if(linhas){combo++;pts+=linhas*(linhas+1)*5*combo;Extra.toque&&Extra.toque()}else combo=0;
 band[i]=null;if(band.every(q=>!q))band=sorteia();
 if(lim.size){ocupado=true;flash=lim;pintaTab();pintaBanda();info();
  setTimeout(()=>{lim.forEach((c,k)=>{g[k/N|0][k%N]=0});flash=null;ocupado=false;depois()},260)}
 else depois()}
function depois(){pintaTab();pintaBanda();
 if(!band.some(q=>q&&cabeEmAlgum(q.m))){acabou=true;if(pts>melhor){melhor=pts;try{localStorage.setItem("kira.bb",melhor)}catch(e){}}info();Extra.fim("blocos",pts,{});return}
 info()}

function ghost(p,cs){const d=el("div","bb-g");d.style.gridTemplateColumns="repeat("+p.m[0].length+","+cs+"px)";
 p.m.forEach(r=>r.forEach(v=>{const c=el("i");c.style.width=c.style.height=cs+"px";if(v)c.style.background=COR[p.c];d.appendChild(c)}));return d}
function mexe(e){const a=arrasta;if(!a)return;const m=a.p.m,cs=a.cs,w=m[0].length,h=m.length;
 const L=e.clientX-w*cs/2,T=e.clientY-h*cs/2-(e.pointerType==="mouse"?cs*.3:cs*2);
 a.g.style.transform="translate("+L+"px,"+T+"px)";
 const r=tab.getBoundingClientRect(),x=Math.round((L-r.left)/cs),y=Math.round((T-r.top)/cs);
 a.alvo=cabe(m,x,y)?{x,y}:null;pintaTab(a.alvo?{m,x,y,c:a.p.c}:null)}
function solta(){const a=arrasta;if(!a)return;arrasta=null;a.g.remove();a.s.classList.remove("pega");
 if(a.alvo&&!ocupado)coloca(a.i,a.alvo.x,a.alvo.y);else pintaTab()}

function novo(){g=vazio();band=sorteia();pts=0;combo=0;acabou=false;ocupado=false;flash=null;pintaTab();pintaBanda();info()}
function abrir(){
 sec.innerHTML="";msg=el("p","msg");tab=el("div","bb-tab");tab.setAttribute("aria-label","tabuleiro");cels=[];
 for(let k=0;k<N*N;k++){const d=el("div","bb-c");cels.push(d);tab.appendChild(d)}
 faixa=el("div","bb-band");slots=[];
 for(let i=0;i<3;i++){const s=el("div","bb-slot");s.setAttribute("aria-label","peça "+(i+1));slots.push(s);faixa.appendChild(s);
  s.onpointerdown=e=>{if(acabou||ocupado||!band[i]||arrasta)return;e.preventDefault();s.setPointerCapture(e.pointerId);s.classList.add("pega");
   const cs=tab.getBoundingClientRect().width/N*.92/1,gh=ghost(band[i],cs*1.0);document.body.appendChild(gh);
   arrasta={i,p:band[i],cs:tab.getBoundingClientRect().width/N,g:gh,s,alvo:null};gh.firstChild&&0;mexe(e)};
  s.onpointermove=mexe;s.onpointerup=solta;s.onpointercancel=solta}
 const f=el("div","again");f.appendChild(botao("Recomeçar",novo));
 sec.append(msg,tab,faixa,f);novo()}
document.querySelector('.gc[data-g="blocos"]').addEventListener("click",abrir);
document.getElementById("back").addEventListener("click",()=>{if(arrasta){arrasta.g.remove();arrasta=null}});
})();
