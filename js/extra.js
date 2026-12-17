/* Perfil, conquistas, som, tema, confetti e imagem para partilhar */
(function(){
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const ler=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}};
const gravar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const P=Object.assign({xp:0,jogos:{},med:[],dias:[]},ler("kira.perfil",{}));
let som=ler("kira.som",true);
const MED=[
 ["primeiro","🎮 Primeiro jogo","Termina um jogo"],
 ["wordle","🟩 Palavreado","Ganha um Wordle"],
 ["genio","🧠 Génio","Wordle em 3 tentativas ou menos"],
 ["memoria","🃏 Boa memória","Memória em 14 jogadas ou menos"],
 ["reflexos","⚡ Relâmpago","20 pontos nos Reflexos"],
 ["seq","🎵 Maestro","Ronda 8 na Sequência"],
 ["bingo","🔥 BINGO!","Faz uma linha no bingo"],
 ["todos","🏆 Completista","Joga os 5 jogos"],
 ["fiel","💖 Fã fiel","Joga em 5 dias diferentes"]];
const NOME={wordle:"Wordle da Kira",memoria:"Memória",reflexos:"Reflexos",seq:"Sequência",bingo:"Bingo da live",blocos:"Blocos da Kira",cartas:"Cartas da Kira",linha:"4 em linha"};
function vibra(ms){if(navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}}
function aviso(t){const d=el("div","toast",t);document.getElementById("toasts").appendChild(d);setTimeout(()=>d.remove(),3200)}
function confetti(){const c=["#c53a3a","#5f86b0","#e9c77b","#5aa37a"];for(let i=0;i<60;i++){const d=el("i","conf");d.style.left=Math.random()*100+"vw";d.style.background=c[i%4];d.style.animationDelay=Math.random()*.5+"s";document.body.appendChild(d);setTimeout(()=>d.remove(),2800)}}
function perfil(){const box=document.getElementById("perfil");const aberto=box.querySelector("details")?.open;box.textContent="";
 const nivel=Math.floor(P.xp/100)+1,h=el("div","ph1");h.append(el("span","","Nível "+nivel),el("span","score",P.xp+" XP"));
 const bar=el("div","xp"),i=el("i");i.style.width=(P.xp%100)+"%";bar.appendChild(i);
 const d=el("details");d.open=!!aberto;d.appendChild(el("summary","","Conquistas "+P.med.length+"/"+MED.length));
 const g=el("div","meds");MED.forEach(([id,n,t])=>{const m=el("div","med"+(P.med.includes(id)?"":" off"));m.append(el("b","",n),el("span","",t));g.appendChild(m)});d.appendChild(g);
 const l=el("div","login");l.id="login";box.append(h,bar,d,l);window.Online&&Online.desenhaLogin()}
function da(id){if(P.med.includes(id))return;P.med.push(id);aviso("Conquista: "+MED.find(m=>m[0]===id)[1])}
function fim(jogo,pts,info){
 const hoje=new Date().toDateString();if(!P.dias.includes(hoje))P.dias.push(hoje);
 P.jogos[jogo]=(P.jogos[jogo]||0)+1;P.xp+=jogo==="wordle"?(info.win?50:10):20;
 da("primeiro");
 if(jogo==="wordle"&&info.win){da("wordle");if(info.tentativas<=3)da("genio");confetti()}
 if(jogo==="memoria"){if(pts<=14)da("memoria");confetti()}
 if(jogo==="reflexos"&&pts>=20)da("reflexos");
 if(jogo==="seq"&&pts>=8)da("seq");
 if(jogo==="bingo"){da("bingo");confetti();vibra([80,60,80])}
 if(["wordle","memoria","reflexos","seq","bingo"].every(j=>P.jogos[j]))da("todos");
 if(P.dias.length>=5)da("fiel");
 gravar("kira.perfil",P);perfil();
 if(jogo!=="bingo"&&pts>0&&window.Online)Online.enviar(jogo,pts);
 if(jogo!=="wordle"&&jogo!=="bingo"&&pts>0){const un={memoria:" jogadas",reflexos:" pontos",seq:" rondas",blocos:" pontos",cartas:" vitórias seguidas",linha:" vitórias seguidas"}[jogo];botao(jogo,{jogo:NOME[jogo],destaque:pts+un})}
}
function botao(jogo,dados){const s=document.getElementById(jogo);s.querySelector(".part")?.remove();const w=el("div","again part"),b=el("button","go","Partilhar imagem");b.onclick=()=>partilhar(dados);w.appendChild(b);s.appendChild(w)}
async function partilhar({jogo,destaque,grelha}){
 const c=document.createElement("canvas");c.width=1080;c.height=1350;const x=c.getContext("2d");
 await document.fonts?.ready;
 const g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,"#fffaf1");g.addColorStop(1,"#f0d9bd");x.fillStyle=g;x.fillRect(0,0,1080,1350);
 const img=new Image();img.src="img/kira.jpg";try{await img.decode();x.save();x.beginPath();x.arc(540,220,140,0,7);x.clip();x.drawImage(img,400,60,280,420);x.restore()}catch(e){}
 x.textAlign="center";x.fillStyle="#2b2118";x.font="800 70px 'Bricolage Grotesque',sans-serif";x.fillText(jogo,540,470);
 x.fillStyle="#c53a3a";x.font="800 110px 'Bricolage Grotesque',sans-serif";x.fillText(destaque,540,610);
 if(grelha){const cor={ok:"#5aa37a",mid:"#e5b53c",no:"#9a8f84"};grelha.forEach((r,j)=>r.forEach((v,i)=>{x.fillStyle=cor[v];x.beginPath();x.roundRect?x.roundRect(305+i*96,660+j*96,84,84,18):x.rect(305+i*96,660+j*96,84,84);x.fill()}))}
 x.fillStyle="#7a6a58";x.font="700 40px 'DM Sans',sans-serif";x.fillText("twitch.tv/its_kirasan",540,1300);
 c.toBlob(async blob=>{if(!blob)return aviso("Não deu para criar a imagem");
  const f=new File([blob],"jogos-da-kira.png",{type:"image/png"});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==="AbortError")return}}
  const a=el("a");a.href=URL.createObjectURL(blob);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);aviso("Imagem guardada")},"image/png")}
const bs=document.getElementById("bsom"),bt=document.getElementById("btema");
function icones(){bs.textContent=som?"🔊":"🔇";bs.setAttribute("aria-label",som?"Desligar som":"Ligar som");bt.textContent=escuro()?"☀️":"🌙";bt.setAttribute("aria-label","Mudar tema")}
function escuro(){const t=document.documentElement.dataset.theme;return t?t==="dark":matchMedia("(prefers-color-scheme:dark)").matches}
const tema=ler("kira.tema",null);if(tema)document.documentElement.dataset.theme=tema;
bs.onclick=()=>{som=!som;gravar("kira.som",som);icones()};
bt.onclick=()=>{const t=escuro()?"light":"dark";document.documentElement.dataset.theme=t;gravar("kira.tema",t);icones()};
icones();
window.Extra={fim,partilhar,aviso,perfil,vibra,som:()=>som,toque:()=>vibra(15),
 erro(r){vibra(120);r.classList.remove("abana");void r.offsetWidth;r.classList.add("abana")},
 abrir(g){document.querySelectorAll(".part").forEach(e=>e.remove());window.Online&&Online.ranking(g)}};
perfil();
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
})();
