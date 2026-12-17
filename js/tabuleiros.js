/* Jogo do galo, 4 em linha e xadrez */
(function(){
const {el,botao,registar}=Duelo;
const acaso=a=>a[Math.random()*a.length|0];

/* Lógica comum de um jogo por turnos. regras: {inicio, jogadas(s), joga(s,m), fim(s), robo(s,dificil), desenha(area,s,ctx,jogar,ultimo)} */
function porTurnos(ctx,R){
 let s=R.inicio(),ultimo=null,t=null,acabou=false;
 const local=ctx.modo==="local",minha=()=>!acabou&&(local||s.vez===ctx.eu);
 function pinta(){
  R.desenha(ctx.el,s,ctx,m=>{if(!minha())return;aplica(m);ctx.enviar({t:"j",m})},ultimo,minha());
  const f=R.fim(s);
  if(f){acabou=true;ctx.fim(f.v===null?"Empate"+(f.porque?" ("+f.porque+")":"")+".":local?"Ganhou "+R.nomes[f.v]+"!":f.v===ctx.eu?"Ganhaste!":ctx.modo==="robo"?"Ganhou o robô.":"Ganhou o teu amigo.",{r:f.v===null?"e":f.v===ctx.eu?"g":"p"})}
  else if(local)ctx.estado("Joga "+R.nomes[s.vez]+(R.extra?R.extra(s):""));
  else ctx.estado((s.vez===ctx.eu?"É a tua vez":ctx.modo==="robo"?"O robô está a pensar...":"A vez do teu amigo")+(R.extra?R.extra(s):"")+" · És "+R.nomes[ctx.eu]);
 }
 function aplica(m){
  s=R.joga(s,m);ultimo=m;pinta();
  if(ctx.modo==="robo"&&!acabou&&s.vez!==ctx.eu)t=setTimeout(()=>aplica(R.robo(s,ctx.dificil)),350);
 }
 pinta();
 return{parar:()=>clearTimeout(t),
  receber:d=>{if(d.t!=="j"||acabou||s.vez===ctx.eu)return;const m=R.jogadas(s).find(x=>JSON.stringify(x)===JSON.stringify(d.m));if(m!==undefined)aplica(m)}};
}
/* minimax com cortes alfa-beta, do ponto de vista de quem joga */
function negamax(R,s,prof,a,b){
 const f=R.fim(s);if(f)return f.v===null?0:(f.v===s.vez?1:-1)*(100000+prof);
 if(!prof)return R.valor(s);
 for(const m of R.jogadas(s,true)){const v=-negamax(R,R.joga(s,m),prof-1,-b,-a);if(v>a){a=v;if(a>=b)break}}
 return a;
}
function melhor(R,s,prof){
 let top=-Infinity,esc=[];
 for(const m of R.jogadas(s,true)){const v=-negamax(R,R.joga(s,m),prof-1,-Infinity,top===-Infinity?Infinity:-(top-1));
  if(v>top){top=v;esc=[m]}else if(v===top)esc.push(m)}
 return acaso(esc);
}

/* ---- Jogo do galo ---- */
const L3=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const galo={nomes:["X","O"],
 inicio:()=>({b:Array(9).fill(null),vez:0}),
 jogadas:s=>s.b.map((v,i)=>v===null?i:-1).filter(i=>i>=0),
 joga:(s,m)=>{const b=s.b.slice();b[m]=s.vez;return{b,vez:1-s.vez}},
 fim:s=>{for(const[a,b,c]of L3)if(s.b[a]!==null&&s.b[a]===s.b[b]&&s.b[a]===s.b[c])return{v:s.b[a]};return s.b.includes(null)?null:{v:null}},
 valor:()=>0,
 robo:(s,d)=>d||Math.random()<.35?melhor(galo,s,9):acaso(galo.jogadas(s)),
 desenha(area,s,ctx,jogar,ult,minha){
  area.innerHTML="";const g=el("div","tab galo");
  s.b.forEach((v,i)=>{const b=botao(v===null?"":["✕","◯"][v],()=>jogar(i),"casa"+(v===null?"":" p"+v));b.disabled=!minha||v!==null;b.setAttribute("aria-label","casa "+(i+1));g.appendChild(b)});
  area.appendChild(g)}};
registar("galo",ctx=>porTurnos(ctx,galo));

/* ---- 4 em linha (6 linhas x 7 colunas) ---- */
const J4=[];
for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){
 const q=[0,1,2,3].map(k=>[r+dr*k,c+dc*k]);if(q.every(([y,x])=>y>=0&&y<6&&x>=0&&x<7))J4.push(q.map(([y,x])=>y*7+x))}
const linha={nomes:["o vermelho","o amarelo"],
 inicio:()=>({b:Array(42).fill(null),vez:0}),
 jogadas:s=>[3,2,4,1,5,0,6].filter(c=>s.b[c]===null),
 joga:(s,c)=>{const b=s.b.slice();for(let r=5;r>=0;r--)if(b[r*7+c]===null){b[r*7+c]=s.vez;break}return{b,vez:1-s.vez}},
 fim:s=>{for(const q of J4){const v=s.b[q[0]];if(v!==null&&s.b[q[1]]===v&&s.b[q[2]]===v&&s.b[q[3]]===v)return{v}}return s.b.includes(null)?null:{v:null}},
 valor:s=>{let t=0;for(const q of J4){let m=0,o=0;for(const i of q){if(s.b[i]===s.vez)m++;else if(s.b[i]!==null)o++}if(!o)t+=[0,1,6,40][m]||0;if(!m)t-=[0,1,6,40][o]||0}return t},
 robo:(s,d)=>melhor(linha,s,d?7:2),
 desenha(area,s,ctx,jogar,ult,minha){
  area.innerHTML="";const g=el("div","tab linha4");
  s.b.forEach((v,i)=>{const c=i%7,b=botao("",()=>jogar(c),"furo"+(v===null?"":" p"+v));b.disabled=!minha||s.b[c]!==null;b.setAttribute("aria-label","coluna "+(c+1)+(v===null?", vazio":v?", amarelo":", vermelho"));g.appendChild(b)});
  area.appendChild(g)}};
registar("linha",ctx=>porTurnos(ctx,linha),{local:true});

/* ---- Xadrez ---- */
// tabuleiro de 64 casas, índice 0 = a8. Maiúsculas = brancas. vez: 0 brancas, 1 pretas.
const cor=p=>p===""?-1:p===p.toUpperCase()?0:1;
const DIR={n:[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],b:[[1,1],[1,-1],[-1,1],[-1,-1]],r:[[1,0],[-1,0],[0,1],[0,-1]]};
DIR.q=DIR.k=DIR.b.concat(DIR.r);
const dentro=(x,y)=>x>=0&&x<8&&y>=0&&y<8;
function atacada(b,i,por){
 const x=i%8,y=i>>3,P=c=>por?c:c.toUpperCase();
 const py=y+(por?-1:1);for(const dx of[-1,1])if(dentro(x+dx,py)&&b[py*8+x+dx]===P("p"))return true;
 for(const[dx,dy]of DIR.n)if(dentro(x+dx,y+dy)&&b[(y+dy)*8+x+dx]===P("n"))return true;
 for(const[dx,dy]of DIR.k)if(dentro(x+dx,y+dy)&&b[(y+dy)*8+x+dx]===P("k"))return true;
 for(const[tipo,dirs]of[["b",DIR.b],["r",DIR.r]])for(const[dx,dy]of dirs){let X=x+dx,Y=y+dy;while(dentro(X,Y)){const p=b[Y*8+X];if(p){if(p===P(tipo)||p===P("q"))return true;break}X+=dx;Y+=dy}}
 return false;
}
const emXeque=(b,c)=>atacada(b,b.indexOf(c?"k":"K"),1-c);
function pseudo(s){
 const{b,vez}=s,out=[];
 for(let i=0;i<64;i++){const p=b[i];if(cor(p)!==vez)continue;const x=i%8,y=i>>3,t=p.toLowerCase();
  const add=(j,extra)=>out.push(Object.assign({de:i,para:j},extra));
  if(t==="p"){const d=vez?1:-1,ini=vez?1:6,ult=vez?7:0,Y=y+d;
   const addP=(j,e)=>{if((j>>3)===ult)for(const pr of["q","r","b","n"])add(j,Object.assign({pr},e));else add(j,e)};
   if(!b[Y*8+x]){addP(Y*8+x);if(y===ini&&!b[(y+2*d)*8+x])add((y+2*d)*8+x,{duplo:1})}
   for(const dx of[-1,1])if(dentro(x+dx,Y)){const j=Y*8+x+dx;if(cor(b[j])===1-vez)addP(j);else if(j===s.ep)add(j,{ep:1})}
  }else{const longe=t==="b"||t==="r"||t==="q";
   for(const[dx,dy]of DIR[t]){let X=x+dx,Y=y+dy;while(dentro(X,Y)){const j=Y*8+X;if(cor(b[j])===vez)break;add(j);if(b[j]||!longe)break;X+=dx;Y+=dy}}
   if(t==="k"){const base=vez?0:56;if(i===base+4&&!atacada(b,i,1-vez)){
     const[curto,longo]=vez?["k","q"]:["K","Q"],torre=vez?"r":"R";
     if(s.roque.includes(curto)&&b[base+7]===torre&&!b[base+5]&&!b[base+6]&&!atacada(b,base+5,1-vez))add(base+6,{rq:1});
     if(s.roque.includes(longo)&&b[base]===torre&&!b[base+1]&&!b[base+2]&&!b[base+3]&&!atacada(b,base+3,1-vez))add(base+2,{rq:1})}}
  }}
 return out;
}
function mover(s,m){
 const b=s.b.slice(),p=b[m.de],cap=b[m.para];b[m.de]="";b[m.para]=m.pr?(s.vez?m.pr:m.pr.toUpperCase()):p;
 if(m.ep)b[m.para+(s.vez?-8:8)]="";
 if(m.rq){const base=m.para&~7,curto=(m.para&7)===6;b[base+(curto?5:3)]=b[base+(curto?7:0)];b[base+(curto?7:0)]=""}
 let roque=s.roque;
 if(p==="K")roque=roque.replace(/[KQ]/g,"");if(p==="k")roque=roque.replace(/[kq]/g,"");
 for(const[i,l]of[[63,"K"],[56,"Q"],[7,"k"],[0,"q"]])if(m.de===i||m.para===i)roque=roque.replace(l,"");
 const meio=p.toLowerCase()==="p"||cap||m.ep?0:s.meio+1;
 return{b,vez:1-s.vez,roque,ep:m.duplo?(m.de+m.para)/2:-1,meio,hist:s.hist};
}
const legais=s=>pseudo(s).filter(m=>!emXeque(mover(s,m).b,s.vez));
const chave=s=>s.b.map(p=>p||".").join("")+s.vez+s.roque+s.ep;
const VAL={p:100,n:320,b:330,r:500,q:900,k:0};
const xadrez={nomes:["as brancas","as pretas"],
 inicio(){const b=("rnbqkbnr"+"pppppppp"+" ".repeat(32)+"PPPPPPPP"+"RNBQKBNR").split("").map(c=>c===" "?"":c);
  const s={b,vez:0,roque:"KQkq",ep:-1,meio:0,hist:[]};s.hist=[chave(s)];return s},
 jogadas(s,ordenar){const l=legais(s);if(ordenar)l.sort((a,b)=>(VAL[(s.b[b.para]||" ").toLowerCase()]||0)-(VAL[(s.b[a.para]||" ").toLowerCase()]||0));return l},
 joga(s,m){const n=mover(s,m);n.hist=n.meio?s.hist.concat(chave(n)):[chave(n)];return n},
 fim(s){
  if(!legais(s).length)return emXeque(s.b,s.vez)?{v:1-s.vez}:{v:null,porque:"afogado"};
  if(s.meio>=100)return{v:null,porque:"50 jogadas"};
  const k=s.hist[s.hist.length-1];if(s.hist.filter(x=>x===k).length>=3)return{v:null,porque:"posição repetida"};
  const resto=s.b.filter(p=>p&&p.toLowerCase()!=="k").map(p=>p.toLowerCase());
  if(!resto.length||(resto.length===1&&"nb".includes(resto[0])))return{v:null,porque:"material insuficiente"};
  return null},
 valor(s){let t=0;for(let i=0;i<64;i++){const p=s.b[i];if(!p)continue;const c=cor(p),tp=p.toLowerCase(),x=i%8,y=i>>3;
   const centro=7-Math.abs(x-3.5)-Math.abs(y-3.5),avanco=c?y:7-y;
   let v=VAL[tp]+(tp==="p"?avanco*8+centro*3:tp==="n"||tp==="b"?centro*7:tp==="k"?-centro*4:centro*2);
   t+=c===s.vez?v:-v}return t},
 robo(s,d){if(!d&&Math.random()<.3)return acaso(legais(s));return melhor(xadrez,s,d?3:1)},
 extra:s=>emXeque(s.b,s.vez)?" (xeque!)":"",
 desenha(area,s,ctx,jogar,ult,minha){
  const fig={k:"♚",q:"♛",r:"♜",b:"♝",n:"♞",p:"♟"},nome={k:"rei",q:"dama",r:"torre",b:"bispo",n:"cavalo",p:"peão"};
  let sel=null,lista=minha?legais(s):[];
  const pintar=(promo)=>{area.innerHTML="";const g=el("div","tab xad");
   for(let k=0;k<64;k++){const i=ctx.eu?63-k:k,p=s.b[i],alvo=sel!==null&&lista.some(m=>m.de===sel&&m.para===i);
    const b=botao(p?fig[p.toLowerCase()]+"\uFE0E":"",()=>{
      if(alvo){const ms=lista.filter(m=>m.de===sel&&m.para===i);if(ms.length>1){pintar(ms);return}jogar(ms[0]);return}
      sel=lista.some(m=>m.de===i)?i:null;pintar()},
     "sq "+(((i>>3)+i)%2?"e":"c")+(p?" p"+cor(p):"")+(sel===i?" sel":"")+(alvo?" alvo":"")+(ult&&(ult.de===i||ult.para===i)?" ult":""));
    b.setAttribute("aria-label","abcdefgh"[i%8]+(8-(i>>3))+(p?" "+nome[p.toLowerCase()]+(cor(p)?" preto":" branco"):""));g.appendChild(b)}
   area.appendChild(g);
   if(promo){const d=el("div","again");d.appendChild(el("p","msg","Promover para:"));for(const m of promo)d.appendChild(botao(nome[m.pr],()=>jogar(m),"mini"));area.appendChild(d)}};
  pintar()}};
registar("xadrez",ctx=>porTurnos(ctx,xadrez));
window.Regras={galo,linha,xadrez,melhor};
})();
