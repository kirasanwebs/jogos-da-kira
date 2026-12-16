/* Roleta da Kira (Wheel of Madness) - com páginas */
(function(){
/* ====== EDITA AQUI ======
   Cada página tem uma lista de opções: ["Nome na roleta","Explicação que aparece","#cor"]
   Podes pôr as opções que quiseres (de 2 a 12). */
const PAGINAS=[
 {nome:"Página 1",itens:[
  ["Desafio aleatório","Desafia a Kira a algo.","#d9c6f7"],
  ["Discutir","A Megan tem de arranjar um motivo de discussão com alguém.","#f8d3ee"],
  ["Controla por 5 min","Durante 5 min podes escolher tudo o que a Megan vai fazer / dizer.","#9ea2f4"],
  ["Próximo destino","Escolhe a próxima ação da Megan / para onde ela vai.","#d9c6f7"],
  ["Kira’s mercy","A Kira pode escolher trocar alguma consequência já pedida.","#f8d3ee"],
  ["Declaração","A Megan tem de fazer uma declaração para alguém.","#f9f6b4"],
  ["Veste a Megan","Escolhe como a Megan se vai vestir nesse dia.","#c7f6cd"],
  ["Pergunta à Kira","Tens direito a perguntar uma coisa à tua escolha à Kira.","#a9aef6"]]},
 {nome:"Página 2",quebra:true,itens:[
  ["Falar a cantar (1 min)","Durante 1 minuto tudo o que falar tem que ser a cantar.","#d9c6f7"],
  ["Sem rir (3 min, recomeça se rir)","Não posso rir durante 3 minutos. Se perder o tempo, recomeça.","#f8d3ee"],
  ["Proibido dizer “não” (3 min)","Não posso dizer não durante 3 minutos.","#9ea2f4"],
  ["Falar em rima (3 min)","Durante 3 minutos tenho que falar em rima.","#f9f6b4"],
  ["Palavra do chat em tudo (5 min)","O chat escolhe uma palavra que tenho que incluir em todas as conversas durante 5 minutos.","#c7f6cd"],
  ["Desafio aleatório","Desafio aleatório.","#a9aef6"]]}
];
/* ========================= */
const cv=document.getElementById("rwheel"),sec=document.getElementById("roleta");
if(!cv||!sec)return;
const ctx=cv.getContext("2d"),W=cv.width,C=W/2,R=C-4;
const card=document.getElementById("rcard"),btn=document.getElementById("rbtn");
const pBtns=[...sec.querySelectorAll("[data-pg]")],prev=document.getElementById("rprev"),next=document.getElementById("rnext");
let pag=0,S=PAGINAS[0].itens,N=S.length,A=2*Math.PI/N,STEP=360/N,rot=0,busy=false;
function draw(){
 ctx.clearRect(0,0,W,W);
 for(let i=0;i<N;i++){
  const a0=-Math.PI/2+i*A,a1=a0+A;
  ctx.beginPath();ctx.moveTo(C,C);ctx.arc(C,C,R,a0,a1);ctx.closePath();ctx.fillStyle=S[i][2];ctx.fill();
  ctx.strokeStyle="rgba(255,255,255,.35)";ctx.lineWidth=2;ctx.stroke();
  ctx.save();ctx.translate(C,C);ctx.rotate(a0+A/2);ctx.fillStyle="#4a3d5c";ctx.textAlign="right";ctx.textBaseline="middle";
  const fam=" Quicksand,'DM Sans',system-ui,sans-serif",t=S[i][0];
  if(PAGINAS[pag].quebra){
   const m=t.match(/^(.*?)\s*(\(.*\))?$/),partes=[[m[1],44]];if(m[2])partes.push([m[2],30]);
   const L=[];partes.forEach(([x,f])=>{ctx.font="500 "+f+"px"+fam;let l="";x.split(" ").forEach(w=>{const c=l?l+" "+w:w;if(l&&ctx.measureText(c).width>R*.6){L.push([l,f]);l=w}else l=c});L.push([l,f])});
   const h=L.reduce((a,b)=>a+b[1]*1.18,0);let y=-h/2;
   L.forEach(([x,f])=>{ctx.font="500 "+f+"px"+fam;y+=f*.59;ctx.fillText(x,R-34,y,R*.62);y+=f*.59});
  }else{
   ctx.font="500 "+(t.length<=8?60:(N>8?34:42))+"px"+fam;ctx.fillText(t,R-34,0,R*.52)}
  ctx.restore();
 }
}
function reset(){
 document.getElementById("rnome").textContent="Gira a roleta";
 document.getElementById("rdesc").textContent="Clica na roleta ou no botão (ou Ctrl+Enter). Aqui aparece o que calhou e o que significa.";
 card.classList.remove("pop");card.classList.add("vazio");
}
function vai(n){
 if(busy||n<0||n>=PAGINAS.length||n===pag)return;
 pag=n;S=PAGINAS[n].itens;N=S.length;A=2*Math.PI/N;STEP=360/N;rot=0;
 cv.getAnimations().forEach(a=>a.cancel());cv.style.transform="none";
 draw();reset();pinta();
 sec.querySelector(".rstage").classList.remove("troca");void sec.offsetWidth;sec.querySelector(".rstage").classList.add("troca");
}
function pinta(){
 pBtns.forEach(b=>{const on=+b.dataset.pg===pag;b.classList.toggle("sel",on);b.setAttribute("aria-current",on?"page":"false");b.disabled=busy});
 prev.disabled=busy||pag===0;next.disabled=busy||pag===PAGINAS.length-1;
}
draw();pinta();
if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load("500 42px Quicksand"),document.fonts.load("500 60px Quicksand")]).then(draw).catch(function(){});
function spin(){
 if(busy)return;busy=true;btn.disabled=true;pinta();
 const idx=Math.floor(Math.random()*N);
 const target=((90-(idx*STEP+STEP/2+(Math.random()*STEP*.66-STEP*.33)))%360+360)%360;
 const cur=((rot%360)+360)%360;
 const start=rot,end=rot+360*(6+Math.floor(Math.random()*3))+((target-cur+360)%360),dur=6500;
 let done=false;
 function fim(){if(done)return;done=true;
  const ang=((90-rot)%360+360)%360,i=Math.floor(ang/STEP)%N;
  document.getElementById("rnome").textContent=S[i][0];
  document.getElementById("rdesc").textContent=S[i][1];
  card.classList.remove("vazio","pop");void card.offsetWidth;card.classList.add("pop");
  busy=false;btn.disabled=false;pinta();
  if(window.Extra&&Extra.vibra)Extra.vibra(60)}
 rot=end;
 const an=cv.animate([{transform:"rotate("+start+"deg)"},{transform:"rotate("+end+"deg)"}],{duration:dur,easing:"cubic-bezier(.12,.62,.08,1)"});
 cv.style.transform="rotate("+end+"deg)";
 an.onfinish=fim;
}
cv.addEventListener("click",spin);btn.addEventListener("click",spin);
pBtns.forEach(b=>b.addEventListener("click",()=>vai(+b.dataset.pg)));
prev.addEventListener("click",()=>vai(pag-1));next.addEventListener("click",()=>vai(pag+1));
document.addEventListener("keydown",e=>{
 if(sec.hidden)return;
 if(e.ctrlKey&&e.key==="Enter")spin();
 else if((e.key==="Enter"||e.key===" ")&&document.activeElement===cv){e.preventDefault();spin()}
 else if(e.key==="ArrowLeft"&&!e.ctrlKey&&!e.altKey&&!e.metaKey)vai(pag-1);
 else if(e.key==="ArrowRight"&&!e.ctrlKey&&!e.altKey&&!e.metaKey)vai(pag+1)});
})();
