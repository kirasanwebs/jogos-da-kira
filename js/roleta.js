/* Roleta da Kira (Wheel of Madness) */
(function(){
const S=[
["Desafio aleatório","Desafia a Kira a algo.","#d9c6f7"],
["Discutir","A Megan tem de arranjar um motivo de discussão com alguém.","#f8d3ee"],
["Controla por 5 min","Durante 5 min podes escolher tudo o que a Megan vai fazer / dizer.","#9ea2f4"],
["Próximo destino","Escolhe a próxima ação da Megan / para onde ela vai.","#d9c6f7"],
["Kira’s mercy","A Kira pode escolher trocar alguma consequência já pedida.","#f8d3ee"],
["Declaração","A Megan tem de fazer uma declaração para alguém.","#f9f6b4"],
["Veste a Megan","Escolhe como a Megan se vai vestir nesse dia.","#c7f6cd"],
["Pergunta à Kira","Tens direito a perguntar uma coisa à tua escolha à Kira.","#a9aef6"]];
const cv=document.getElementById("rwheel"),sec=document.getElementById("roleta");
if(!cv||!sec)return;
const ctx=cv.getContext("2d"),W=cv.width,C=W/2,R=C-4,N=S.length,A=2*Math.PI/N;
function draw(){
 ctx.clearRect(0,0,W,W);
 for(let i=0;i<N;i++){
  const a0=-Math.PI/2+i*A,a1=a0+A;
  ctx.beginPath();ctx.moveTo(C,C);ctx.arc(C,C,R,a0,a1);ctx.closePath();ctx.fillStyle=S[i][2];ctx.fill();
  ctx.strokeStyle="rgba(255,255,255,.35)";ctx.lineWidth=2;ctx.stroke();
  ctx.save();ctx.translate(C,C);ctx.rotate(a0+A/2);ctx.fillStyle="#4a3d5c";ctx.textAlign="right";ctx.textBaseline="middle";
  ctx.font=(S[i][0]==="Discutir"?"500 60px":"500 42px")+" Quicksand,'DM Sans',system-ui,sans-serif";
  ctx.fillText(S[i][0],R-34,0,R*.52);ctx.restore();
 }
}
draw();if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load("500 42px Quicksand"),document.fonts.load("500 60px Quicksand")]).then(draw).catch(function(){});
let rot=0,busy=false;const card=document.getElementById("rcard"),btn=document.getElementById("rbtn"),ptr=document.getElementById("rptr");
function spin(){
 if(busy)return;busy=true;btn.disabled=true;
 const idx=Math.floor(Math.random()*N);
 const target=((90-(idx*45+22.5+(Math.random()*30-15)))%360+360)%360;
 const cur=((rot%360)+360)%360;
 const start=rot,end=rot+360*(6+Math.floor(Math.random()*3))+((target-cur+360)%360),dur=6500;
 let done=false;
 function fim(){if(done)return;done=true;
  const ang=((90-rot)%360+360)%360,i=Math.floor(ang/45)%N;
  document.getElementById("rnome").textContent=S[i][0];
  document.getElementById("rdesc").textContent=S[i][1];
  card.classList.remove("vazio","pop");void card.offsetWidth;card.classList.add("pop");
  busy=false;btn.disabled=false;
  if(window.Extra&&Extra.vibra)Extra.vibra(60)}
 rot=end;
 const an=cv.animate([{transform:"rotate("+start+"deg)"},{transform:"rotate("+end+"deg)"}],{duration:dur,easing:"cubic-bezier(.12,.62,.08,1)"});
 cv.style.transform="rotate("+end+"deg)";
 an.onfinish=fim;
}
cv.addEventListener("click",spin);btn.addEventListener("click",spin);
document.addEventListener("keydown",e=>{
 if(sec.hidden)return;
 if(e.ctrlKey&&e.key==="Enter")spin();
 else if((e.key==="Enter"||e.key===" ")&&document.activeElement===cv){e.preventDefault();spin()}});
})();
