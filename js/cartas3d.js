/* Mesa 3D das Cartas da Kira (three.js). Ocupa o ecrã todo. Se falhar, o jogo usa o ecrã simples. */
window.Cartas3D=(function(){
const CDN="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
const CORES=["vermelho","azul","amarelo","verde"],HEX=["#c53a3a","#3b7ddd","#e5b53c","#3f9a5c"];
const CW=1.5,CH=2.085;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function carregaThree(){return window.THREE?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement("script");s.src=CDN;s.onload=ok;s.onerror=()=>{s.remove();no(new Error("three"))};document.head.appendChild(s)})}
const chaveDe=k=>k.c>=0&&/^\d$/.test(k.v)?CORES[k.c]+"-"+k.v:k.v;

/* pessoas normais (desenhadas) para os robôs e para quem não tem foto */
const PESSOAS=[
 {nome:"Marta",pele:"#f1c6a0",cab:"#4a2c1a",est:"longo",roupa:"#e0668a",fundo:"#f8d3ee"},
 {nome:"Tiago",pele:"#d9a37a",cab:"#1d1d1d",est:"curto",roupa:"#3b7ddd",fundo:"#c9dcf5"},
 {nome:"Inês",pele:"#f6d2b4",cab:"#c98b3c",est:"longo",roupa:"#5aa37a",fundo:"#c7f6cd"},
 {nome:"Rui",pele:"#8d5a3b",cab:"#111111",est:"barba",roupa:"#e5b53c",fundo:"#f9f6b4"},
 {nome:"Sofia",pele:"#c68b64",cab:"#2b1b12",est:"coque",roupa:"#8a4fbf",fundo:"#e6d6f7"},
 {nome:"Bruno",pele:"#efc09a",cab:"#7a4a2a",est:"barba",roupa:"#c53a3a",fundo:"#f7d5cf"}];
function avatar(p){
 const hair={longo:`<path d="M24 62C20 24 40 12 60 12s40 12 36 50c-2 14-6 26-6 26H30s-4-12-6-26z" fill="${p.cab}"/>`,
  curto:`<path d="M28 52c-4-26 10-38 32-38s36 12 32 38c-6-14-18-20-32-20s-26 6-32 20z" fill="${p.cab}"/>`,
  barba:`<path d="M28 52c-4-26 10-38 32-38s36 12 32 38c-6-14-18-20-32-20s-26 6-32 20z" fill="${p.cab}"/>`,
  coque:`<circle cx="60" cy="14" r="13" fill="${p.cab}"/><path d="M28 54c-4-26 10-36 32-36s36 10 32 36c-6-14-18-20-32-20s-26 6-32 20z" fill="${p.cab}"/>`}[p.est];
 const barba=p.est==="barba"?`<path d="M38 66c2 22 12 28 22 28s20-6 22-28c-6 10-14 12-22 12s-16-2-22-12z" fill="${p.cab}" opacity=".9"/>`:"";
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="${p.fundo}"/>
 ${p.est==="longo"?hair:""}<ellipse cx="60" cy="122" rx="44" ry="30" fill="${p.roupa}"/><rect x="50" y="76" width="20" height="18" rx="8" fill="${p.pele}"/>
 <ellipse cx="60" cy="56" rx="24" ry="28" fill="${p.pele}"/>${p.est!=="longo"?hair:`<path d="M36 52c4-16 14-22 24-22s20 6 24 22c-8-8-16-10-24-10s-16 2-24 10z" fill="${p.cab}"/>`}
 ${barba}<circle cx="51" cy="58" r="3" fill="#2b2118"/><circle cx="69" cy="58" r="3" fill="#2b2118"/><path d="M51 72c5 5 13 5 18 0" stroke="#7a3b30" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
 return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg)}
function pessoa(nome){const q=PESSOAS.find(p=>p.nome===nome);if(q)return q;let h=0;for(const c of String(nome||"x"))h=(h*31+c.charCodeAt(0))>>>0;return PESSOAS[h%PESSOAS.length]}
const fotoDe=(foto,nome)=>/^https:\/\//.test(foto||"")?foto:avatar(pessoa(nome));

function montar(o){
 const T=window.THREE;
 const host=el("div","c3d"),cv=el("canvas","c3d-cv");host.appendChild(cv);
 const bmenu=el("button","c3d-b c3d-menu","← Menu"),baj=el("button","c3d-b c3d-aj","?");bmenu.type=baj.type="button";baj.setAttribute("aria-label","Explicação das cartas");
 const mk=(cls,top)=>{const d=el("div","c3d-av "+cls),n=el("b"),s=el("span","av"),i=el("img");i.alt="";i.referrerPolicy="no-referrer";s.appendChild(i);d.append(n,s);if(top){d.appendChild(el("em"))}return{d,n,i,e:d.querySelector("em")}};
 const op=mk("c3d-op",true),eu=mk("c3d-eu",false);if(o.multi)op.d.style.display="none";
 const st=el("div","c3d-st"),bpassa=el("button","c3d-b c3d-passa","Passar a vez"),modal=el("div","c3d-modal");bpassa.type="button";bpassa.hidden=true;modal.hidden=true;
 const dica=el("div","c3d-dica");
 host.append(bmenu,baj,op.d,eu.d,st,dica,bpassa,modal);document.body.appendChild(host);
 const pessoas=(x,alvo)=>{alvo.n.textContent=x.nome;alvo.i.src=fotoDe(x.foto,x.nome);alvo.i.onerror=()=>{alvo.i.onerror=null;alvo.i.src=avatar(pessoa(x.nome))}};
 pessoas(o.eu,eu);if(o.outro)pessoas(o.outro,op);

 const renderer=new T.WebGLRenderer({canvas:cv,antialias:true});
 renderer.outputEncoding=T.sRGBEncoding;renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
 const scene=new T.Scene();scene.background=new T.Color(0x150c24);scene.fog=new T.Fog(0x150c24,26,48);
 const cam=new T.PerspectiveCamera(50,1,1,80);
 scene.add(new T.HemisphereLight(0xffffff,0x40305a,.9));
 const sol=new T.DirectionalLight(0xfff0dd,.7);sol.position.set(4,12,6);scene.add(sol);
 // chão e mesa
 const chao=new T.Mesh(new T.PlaneGeometry(80,80),new T.MeshStandardMaterial({color:0x1d1233,roughness:1}));chao.rotation.x=-Math.PI/2;chao.position.y=-2.4;scene.add(chao);
 const feltro=document.createElement("canvas");feltro.width=feltro.height=1024;{const x=feltro.getContext("2d"),g=x.createRadialGradient(512,512,40,512,512,512);g.addColorStop(0,"#3f9a73");g.addColorStop(1,"#1d5a45");x.fillStyle=g;x.fillRect(0,0,1024,1024);
  x.strokeStyle="rgba(255,255,255,.12)";x.lineWidth=6;x.beginPath();x.arc(512,512,430,0,7);x.stroke();
  x.save();x.translate(250,512);x.rotate(-Math.PI/2);x.fillStyle="rgba(255,255,255,.10)";x.font="italic 800 64px sans-serif";x.textAlign="center";x.fillText("its_kirasan",0,0);x.restore()}
 const ft=new T.CanvasTexture(feltro);ft.encoding=T.sRGBEncoding;
 const topo=new T.Mesh(new T.CylinderGeometry(11,11,.5,72),[new T.MeshStandardMaterial({color:0x4a2d1c,roughness:.6}),new T.MeshStandardMaterial({map:ft,roughness:.95}),new T.MeshStandardMaterial({color:0x4a2d1c})]);topo.position.y=-.25;scene.add(topo);
 const aro=new T.Mesh(new T.TorusGeometry(11,.45,20,90),new T.MeshStandardMaterial({color:0x6b4128,roughness:.5}));aro.rotation.x=Math.PI/2;scene.add(aro);
 const pe=new T.Mesh(new T.CylinderGeometry(1.2,2.4,2.4,24),new T.MeshStandardMaterial({color:0x3a2316}));pe.position.y=-1.7;scene.add(pe);

 // texturas
 const ld=new T.TextureLoader(),TEX={};
 const tex=n=>TEX[n]||(TEX[n]=(()=>{const t=ld.load("img/cartas/"+n+".webp");t.encoding=T.sRGBEncoding;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t})());
 const cn=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};
 const rr=(x,a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
 const costas=cn(200,278,(x,w,h)=>{rr(x,2,2,w-4,h-4,22);x.fillStyle="#fff";x.fill();rr(x,12,12,w-24,h-24,16);x.fillStyle="#1b1226";x.fill();
  x.save();x.translate(w/2,h/2);x.rotate(-.5);x.scale(1,1.55);x.beginPath();x.arc(0,0,58,0,7);x.fillStyle="#c53a3a";x.fill();x.restore();
  x.fillStyle="#f6d46b";x.font="italic 800 46px sans-serif";x.textAlign="center";x.textBaseline="middle";x.strokeStyle="#1b1226";x.lineWidth=6;x.strokeText("KIRA",w/2,h/2);x.fillText("KIRA",w/2,h/2);
  x.font="700 22px sans-serif";x.fillStyle="#fff";x.fillText("♛",w/2,34);x.fillText("♛",w/2,h-34)});
 // cartas pretas de ação: a cor vai pintada na própria carta (moldura), para não haver peças soltas por cima
 const CP={};
 function faceTex(k){const n=chaveDe(k);
  if(k.c>=0&&/^(salta|volta|mais2)$/.test(k.v)){const kk=n+"#"+k.c;if(CP[kk])return CP[kk];
   const c=document.createElement("canvas");c.width=200;c.height=278;const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;CP[kk]=t;
   const im=new Image();im.onload=()=>{const x=c.getContext("2d");x.drawImage(im,0,0,200,278);x.globalCompositeOperation="source-atop";x.lineWidth=20;x.strokeStyle=HEX[k.c];rr(x,7,7,186,264,18);x.stroke();t.needsUpdate=true};im.src="img/cartas/"+n+".webp";return t}
  return tex(n)}
 const geo=new T.PlaneGeometry(CW,CH);
 function carta(k){const g=new T.Group();g.rotation.order="YXZ";
  const m=new T.MeshBasicMaterial({map:k?faceTex(k):costas,alphaTest:.5});
  const f=new T.Mesh(geo,m);f.position.z=.004;g.add(f);
  const b=new T.Mesh(geo,new T.MeshBasicMaterial({map:costas,alphaTest:.5}));b.rotation.y=Math.PI;b.position.z=-.004;g.add(b);
  g.userData={m,f,k,t:{p:new T.Vector3(),rx:0,ry:0,rz:0,s:1}};scene.add(g);return g}
 const poe=(g,p,rx,ry,rz,s,logo)=>{const t=g.userData.t;t.p.set(p[0],p[1],p[2]);t.rx=rx;t.ry=ry;t.rz=rz;t.s=s||1;if(logo){g.position.copy(t.p);g.rotation.set(rx,ry,rz);g.scale.setScalar(t.s)}};
 const dispoe=g=>{scene.remove(g);g.traverse(m=>{if(m.material&&m.material.dispose)m.material.dispose()})};

 const BAR=[-2.4,0,.9],DES=[2.2,0,.9],PRATO=Math.PI/2,ESC=1.3;
 // baralho e pilha
 const baralho=[];for(let i=0;i<9;i++){const g=carta(null);poe(g,[BAR[0],.04+i*.05,BAR[2]],PRATO,(i*37%7-3)*.02,0,ESC,true);baralho.push(g)}
 const anelCor=new T.Mesh(new T.RingGeometry(2.15,2.6,56),new T.MeshBasicMaterial({color:0xc53a3a,transparent:true,opacity:.9,side:T.DoubleSide}));anelCor.rotation.x=-Math.PI/2;anelCor.position.set(DES[0],.012,DES[2]);scene.add(anelCor);
 const hit=new T.Mesh(new T.PlaneGeometry(3,3.9),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));hit.rotation.x=-Math.PI/2;hit.position.set(BAR[0],.5,BAR[2]);scene.add(hit);
 const brilho=new T.Mesh(new T.RingGeometry(1.95,2.3,4,1,Math.PI/4),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0}));brilho.rotation.x=-Math.PI/2;brilho.position.set(BAR[0],.02,BAR[2]);brilho.scale.set(1.0,1.15,1);scene.add(brilho);

 let barraM=null,seatsM=[],larguraMao=11,zMao=5.6,mao=[],adv=[],pilha=[],gone=[],ult=null,topoN=-99,hov=-1,sel=-1,jogavel=false,piscaBar=false,fim=false,vivo=true;
 const rnd=()=>Math.random()-.5;
 function layoutMao(){const n=mao.length;
  mao.forEach((c,i)=>{const f=n>1?i/(n-1)-.5:0,W=Math.min(larguraMao,n*1.5),h=i===hov||i===sel;
   const x=f*W,y=1.25-Math.abs(f)*.4+(h?.55:0),z=zMao+f*f*2+(h?.6:0);
   poe(c.g,[x,y+i*.02,z],-1.0-(h?.1:0),0,-f*.5,h?1.3:1.1)})}
 function layoutAdv(){const n=adv.length,W=Math.min(7,n*.8);adv.forEach((g,i)=>{const f=n>1?i/(n-1)-.5:0;poe(g,[-f*W,1.0-Math.abs(f)*.3+i*.01,-4.1-f*f*1.2],.9,Math.PI,f*.45,.95)})}
 const vec=new T.Vector3();
 let rxS=8.6,rzS=7,ZC=1;
 function lugar(k,M){const t=(k+.5)/M,a=Math.PI*(1.04-1.08*t),sa=Math.sin(a),ca=Math.cos(a);
  const x=rxS*ca,z=ZC-rzS*sa,tx=-rxS*sa,tz=-rzS*ca,l=Math.hypot(tx,tz);
  const arco=Math.PI*(rxS+rzS)/2*1.08/M,esc=Math.min(.75,Math.max(.3,arco*.4));
  return{x,z,tx:tx/l,tz:tz/l,ry:Math.atan2(-tz/l,tx/l),esc,ax:x*1.14,az:ZC+(z-ZC)*1.14}}
 function seatCartas(s,n,M){const cap=M>12?3:M>6?4:6,alvo=Math.min(n,cap),L=s.L;
  while(s.g.length>alvo)dispoe(s.g.pop());
  while(s.g.length<alvo){const g=carta(null);poe(g,[BAR[0],.5,BAR[2]],PRATO,0,0,1,true);s.g.push(g)}
  s.g.forEach((g,j)=>{const m=(alvo-1)/2,o=(j-m)*L.esc*.55;poe(g,[L.x+L.tx*o,.06+j*.02,L.z+L.tz*o],PRATO,L.ry+(j-m)*.1,0,L.esc)})}
 function sentos(v){const M=v.outros.length;
  if(!barraM){barraM=el("div","c3d-outros");host.appendChild(barraM)}
  while(seatsM.length>M){const s=seatsM.pop();s.g.forEach(dispoe);s.d.remove()}
  while(seatsM.length<M){const s=mk("c3d-sx",false);s.d.classList.add("c3d-sx");s.e=el("em");s.d.appendChild(s.e);s.g=[];s.pos=new T.Vector3();s.nome=null;barraM.appendChild(s.d);seatsM.push(s)}
  barraM.dataset.m=M<=6?"s":M<=12?"m":"l";
  v.outros.forEach((p,k)=>{const s=seatsM[k];s.L=lugar(k,M);s.pos.set(s.L.x,.4,s.L.z);s.anc=new T.Vector3(s.L.ax,1.1,s.L.az);
   if(s.nome!==p.nome||s.foto!==p.foto){s.nome=p.nome;s.foto=p.foto;pessoas(p,s)}
   s.e.textContent=p.n;s.e.title=p.n+(p.n===1?" carta":" cartas");s.d.classList.toggle("vez",!!p.vez);seatCartas(s,p.n,M)})}
 function projeta(){if(!seatsM.length)return;const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;
  for(const s of seatsM){if(!s.anc)continue;vec.copy(s.anc).project(cam);s.d.style.transform="translate("+((vec.x*.5+.5)*w)+"px,"+((-vec.y*.5+.5)*h)+"px) translate(-50%,-50%)"}}
 function atualiza(v,txt){ult=v;
  const ordem=v.mao.map((k,i)=>({k,i,ok:v.ok[i]})).sort((a,b)=>(a.k.c<0)-(b.k.c<0)||a.k.c-b.k.c||(+a.k.v||99)-(+b.k.v||99)||(a.k.v<b.k.v?-1:1));
  const velhos=mao.slice(),novos=[];
  ordem.forEach(it=>{const j=velhos.findIndex(c=>c.k.c===it.k.c&&c.k.v===it.k.v);let g;
   if(j>=0)g=velhos.splice(j,1)[0].g;
   else{g=carta(it.k);poe(g,[BAR[0],.5,BAR[2]],PRATO,0,0,1,true)}
   novos.push({g,k:it.k,i:it.i,ok:it.ok})});
  gone=velhos;mao=novos;
  if(o.multi&&v.outros)sentos(v);
  if(v.v===null&&fim){fim=false;modal.hidden=true;modal.textContent=""}
  const mudou=v.n!==topoN,primeira=topoN===-99;topoN=v.n;
  if(mudou){let g=null;const j=gone.findIndex(c=>c.k.c===v.topo.c&&c.k.v===v.topo.v);
   if(j>=0)g=gone.splice(j,1)[0].g;
   else{g=carta(v.topo);const a=adv[adv.length-1],sa=o.multi?seatsM[v.ult]:null;if(sa&&!primeira){poe(g,[sa.pos.x,.6,sa.pos.z],-PRATO,rnd(),0,sa.L.esc,true)}else if(a&&!primeira){poe(g,[a.position.x,a.position.y,a.position.z],.9,Math.PI,0,1,true);dispoe(adv.pop())}else poe(g,primeira?[DES[0],.05,DES[2]]:[0,1,-5],PRATO,0,0,ESC,primeira)}
   pilha.push(g);poe(g,[DES[0]+rnd()*.3,.05+pilha.length*.08,DES[2]+rnd()*.3],-PRATO,rnd()*.7,0,ESC);
   while(pilha.length>5)dispoe(pilha.shift());
   pilha.forEach((c,i)=>{c.userData.t.p.y=.05+i*.09})}
  gone.forEach(c=>dispoe(c.g));gone=[];
  if(!o.multi){const alvo=Math.min(v.outras,15);
  while(adv.length>alvo)dispoe(adv.pop());
  while(adv.length<alvo){const g=carta(null);poe(g,[BAR[0],.5,BAR[2]],PRATO,0,0,1,primeira?false:true);adv.push(g)}
  op.e.textContent=v.outras+(v.outras===1?" carta":" cartas")}
  layoutMao();layoutAdv();
  anelCor.material.color.set(HEX[v.cor]);
  jogavel=v.minha&&v.v===null;op.d.classList.toggle("vez",!v.minha&&v.v===null);eu.d.classList.toggle("vez",jogavel);
  const temJogada=v.ok.some(Boolean);piscaBar=jogavel&&!v.tirou&&!temJogada;
  bpassa.hidden=!(jogavel&&v.tirou);
  st.textContent="";const dot=el("i","dot");dot.style.background=HEX[v.cor];st.append(dot,(v.dir?(v.dir===1?"↻ ":"↺ "):"")+(txt||""));
  dica.textContent="";
  if(v.v!==null)acabou(v);
  mao.forEach(c=>{c.g.userData.m.color.setScalar(jogavel&&!c.ok?.5:1)})}
 function acabou(v){if(fim)return;fim=true;modal.textContent="";modal.hidden=false;const f=el("div","c3d-fim");
  f.append(el("h2",null,v.texto||""),(()=>{const r=el("div","c3d-ac");
   if(o.multi){if(o.podeNova){const a=el("button","c3d-b","Nova partida");a.type="button";a.onclick=()=>o.onOutra();r.appendChild(a)}else r.appendChild(el("p","c3d-p","À espera de quem criou a mesa..."));const b=el("button","c3d-b cinza","Sair");b.type="button";b.onclick=()=>o.onMenu();r.appendChild(b);return r}
   const a=el("button","c3d-b","Jogar outra vez"),b=el("button","c3d-b cinza","Mudar de modo");a.type=b.type="button";a.onclick=()=>o.onOutra();b.onclick=()=>o.onModo();r.append(a,b);return r})());modal.appendChild(f)}
 function escolheCor(fn){modal.textContent="";modal.hidden=false;const f=el("div","c3d-fim");f.appendChild(el("h2",null,"Escolhe a cor"));const r=el("div","c3d-ac");
  CORES.forEach((n,c)=>{const b=el("button","c3d-cor",n);b.type="button";b.style.background=HEX[c];b.onclick=()=>{modal.hidden=true;modal.textContent="";fn(c)};r.appendChild(b)});
  const x=el("button","c3d-b cinza","Cancelar");x.type="button";x.onclick=()=>{modal.hidden=true;modal.textContent=""};r.appendChild(x);f.appendChild(r);modal.appendChild(f)}
 function ajuda(){modal.textContent="";modal.hidden=false;const f=el("div","c3d-fim c3d-ajuda");f.appendChild(el("h2",null,"Como jogar"));
  const L=[["mais2","+2","O adversário compra 2 cartas e perde a vez. Jogas outra vez."],["salta","⦸ Salta","O adversário perde a vez. Jogas outra vez."],["volta","⇄ Volta","Com 2 jogadores funciona como o Salta."],["cor","★ Muda a cor","Podes jogá-la sempre e escolhes a cor."],["mais4","+4","Escolhes a cor e o adversário compra 4 cartas e perde a vez."],["kira","Carta especial Kira","Quando jogares esta carta, podes escolher uma cor, fazer o próximo jogador comprar 2 cartas e saltar a sua vez."]];
  f.appendChild(el("p","c3d-p","Joga uma carta com a mesma cor ou o mesmo número da carta do meio. Se não puderes, clica no baralho e compra uma. Ganha quem ficar sem cartas."));
  const g=el("div","c3d-lista");L.forEach(([n,t,d])=>{const li=el("div","c3d-li"),im=el("img");im.src="img/cartas/"+n+".webp";im.alt="";const tx=el("div");tx.append(el("b",null,t),el("span",null,d));li.append(im,tx);g.appendChild(li)});f.appendChild(g);
  const x=el("button","c3d-b","Percebi");x.type="button";x.onclick=()=>{modal.hidden=true;modal.textContent=""};f.appendChild(x);modal.appendChild(f)}
 baj.onclick=ajuda;bmenu.onclick=()=>o.onMenu();bpassa.onclick=()=>o.onPassa();

 // rato e toque
 const olho=new T.Vector3(0,.4,1.9);
 const ray=new T.Raycaster(),pt=new T.Vector2();let px=0;
 function aponta(e){const r=cv.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);px=pt.x;ray.setFromCamera(pt,cam);
  const h=ray.intersectObjects(mao.map(c=>c.g.userData.f),false)[0];if(h){const i=mao.findIndex(c=>c.g.userData.f===h.object);return{tipo:"c",i}}
  if(ray.intersectObject(hit,false)[0])return{tipo:"b"};return null}
 cv.addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;const a=aponta(e);const n=a&&a.tipo==="c"?a.i:-1;cv.style.cursor=a&&(a.tipo==="b"||(a.tipo==="c"&&mao[a.i].ok&&jogavel))?"pointer":"default";if(n!==hov){hov=n;layoutMao()}});
 cv.addEventListener("pointerleave",()=>{if(hov!==-1){hov=-1;layoutMao()}});
 cv.addEventListener("pointerdown",e=>{if(!modal.hidden||fim)return;const a=aponta(e);if(!a)return void(sel!==-1&&(sel=-1,layoutMao()));
  if(a.tipo==="b"){if(jogavel&&ult&&!ult.tirou)o.onTira();return}
  const c=mao[a.i];if(e.pointerType==="touch"&&sel!==a.i){sel=a.i;layoutMao();return}
  sel=-1;if(!jogavel)return;if(!c.ok){dica.textContent="Essa carta não serve. Tem de ter a mesma cor ou número.";setTimeout(()=>{dica.textContent=""},2200);return}
  o.onJoga(c.i,c.k)});

 function tamanho(){const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;
  const land=cam.aspect>=1.1;cam.fov=land?50:64;cam.position.set(0,land?9.6:9.4,land?12.2:11.6);
  const hf=2*Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect),d=cam.position.distanceTo(new T.Vector3(0,1.25,land?5.6:6.9));
  const dz=cam.position.distanceTo(new T.Vector3(0,0,1)),meia=Math.tan(hf/2)*dz;rxS=Math.max(2.6,Math.min(8.6,meia*.74));rzS=land?7:5;ZC=land?1:-1.6;if(ult&&o.multi)sentos(ult);
  zMao=land?5.6:6.9;larguraMao=Math.min(11,2*Math.tan(hf/2)*d*.84);olho.set(0,.4,land?1.9:2.3);cam.updateProjectionMatrix();layoutMao()}
 addEventListener("resize",tamanho);tamanho();
 let ant=performance.now(),raf=0,tempo=0;
 function lerp(a,b,k){return a+(b-a)*k}
 function loop(now){if(!vivo)return;raf=requestAnimationFrame(loop);const dt=Math.min(.05,(now-ant)/1000);ant=now;tempo+=dt;const k=1-Math.exp(-dt*11);
  const cartas=[...baralho,...pilha,...mao.map(c=>c.g),...adv,...seatsM.flatMap(s=>s.g)];
  for(const g of cartas){const t=g.userData.t;g.position.x=lerp(g.position.x,t.p.x,k);g.position.y=lerp(g.position.y,t.p.y,k);g.position.z=lerp(g.position.z,t.p.z,k);
   g.rotation.x=lerp(g.rotation.x,t.rx,k);g.rotation.y=lerp(g.rotation.y,t.ry,k);g.rotation.z=lerp(g.rotation.z,t.rz,k);g.scale.setScalar(lerp(g.scale.x,t.s,k))}
  brilho.material.opacity=piscaBar?.35+.35*Math.sin(tempo*5):0;
  cam.position.x=lerp(cam.position.x,px*1.2,.03);cam.lookAt(olho);cam.updateMatrixWorld();renderer.render(scene,cam);if(o.multi)projeta()}
 raf=requestAnimationFrame(loop);
 return{atualiza,escolheCor,
  setEu:x=>pessoas(x,eu),setOutro:x=>pessoas(x,op),
  destroi(){vivo=false;cancelAnimationFrame(raf);removeEventListener("resize",tamanho);host.remove();try{renderer.dispose();renderer.forceContextLoss()}catch(e){}}}
}
function criar(o){return carregaThree().then(()=>montar(o))}
return{criar,avatar,pessoa,PESSOAS};
})();
