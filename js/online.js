/* Login (Supabase), ranking, amigos, notificações e aviso de live */
(function(){
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const $=id=>document.getElementById(id);
const C=window.CONFIG||{};const ligado=!!(C.SUPABASE_URL&&C.SUPABASE_KEY);
let db=null,user=null,eu=null,social={requests:[],friends:[],notes:[]},aba=null,jogo=null,menuJogo="wordle",soAmigos=false,pedido=0;
const JOGOS={wordle:"Wordle",memoria:"Memória",reflexos:"Reflexos",seq:"Sequência"};
const UN={wordle:" pts",memoria:" jogadas",reflexos:" pts",seq:" rondas"};
const FALTA="O login ainda não está ligado (falta o passo 3 do LEIA-ME).";
const botao=(t,c,f)=>{const b=el("button",c,t);b.type="button";b.onclick=f;return b};

/* ---- emblemas: vêm da conta (coluna badge no Supabase), nunca do nome ---- */
const EMBLEMAS={kira:"img/badge-kira.svg",criador:"img/badge-criador.svg"};
const ALT={kira:"verificado",criador:"criador"};
let emb={};
function ico(id){const k=id&&emb[id];if(!k||!EMBLEMAS[k])return null;const s=el("span","bdg"),i=el("img");i.src=EMBLEMAS[k];i.alt=ALT[k];s.style.cssText="display:inline-block;width:1.15em;height:1.15em;margin-left:.35em;vertical-align:-.2em;line-height:0";i.style.cssText="display:block;width:100%;height:100%;max-width:none;margin:0;padding:0;border:0;border-radius:0;background:none";s.appendChild(i);return s}
async function carregaEmblemas(){try{const{data}=await db.rpc("badges");if(Array.isArray(data)){emb={};data.forEach(x=>{emb[x.user_id]=x.badge})}}catch(e){}}

async function rpc(n,a){const{data,error}=await db.rpc(n,a);if(error){Extra.aviso("Algo correu mal. Tenta outra vez.");throw error}return data}
async function entrar(p){if(!db)return Extra.aviso(ligado?"A ligar, tenta outra vez.":FALTA);
 const{error}=await db.auth.signInWithOAuth({provider:p,options:{redirectTo:location.origin+location.pathname}});if(error)Extra.aviso("Não deu para entrar")}
function botoesLogin(l){l.append(botao("Entrar com Twitch","mini tw",()=>entrar("twitch")),botao("Entrar com Discord","mini dc",()=>entrar("discord")))}
function desenhaLogin(){const l=$("login");if(!l)return;l.textContent="";
 if(user){const o=el("span","score","Olá, "+(eu?.name||"jogador")),b=ico(user.id);if(b)o.append(b);l.append(o,botao("Amigos","mini",()=>abre("amigos")),botao("Sair","mini cinza",()=>db.auth.signOut()))}else botoesLogin(l)}

/* ---- topo: sessão e sininho ---- */
function topo(){const n=social.requests.length+social.notes.filter(x=>!x.seen).length;
 $("bsino").querySelector("b").textContent=n>9?"9+":n;$("bsino").querySelector("b").hidden=!n;$("bsino").setAttribute("aria-label","Notificações"+(n?" ("+n+" novas)":""));
 $("bconta").textContent=user?"👥 Amigos":"Iniciar sessão"}
$("bsino").onclick=()=>abre("sino");$("bconta").onclick=()=>abre(user?"amigos":"entrar");

/* ---- painel ---- */
function fecha(){aba=null;$("painel").hidden=true}
$("painel").onclick=e=>{if(e.target===$("painel"))fecha()};
addEventListener("keydown",e=>{if(e.key==="Escape"&&aba)fecha()});
async function abre(a){aba=a;$("painel").hidden=false;desenhaPainel();
 if(user){await atualiza();if(aba==="sino"&&social.notes.some(x=>!x.seen)){await rpc("mark_seen");social.notes.forEach(x=>x.seen=true);topo()}}}
function linha(texto,...bs){let id=null;if(Array.isArray(texto)){id=texto[1];texto=texto[0]}
 const d=el("div","lin"),s=el("span","",texto),b=ico(id);if(b)s.append(b);d.append(s,...bs);return d}
function desenhaPainel(){if(!aba)return;const p=$("folha");
 const antigo=p.querySelector("input"),q=antigo?.value||"",res=p.querySelector("#res"),foco=antigo&&document.activeElement===antigo;p.textContent="";
 const h=el("div","ph1");h.append(el("h2","",{sino:"🔔 Notificações",amigos:"👥 Amigos",entrar:"Iniciar sessão"}[aba]),botao("✕","ic",fecha));p.appendChild(h);
 if(!user){p.appendChild(el("p","stats",aba==="entrar"?"Entra para apareceres no ranking e adicionares amigos.":"Inicia sessão para veres pedidos e notificações."));const l=el("div","login");botoesLogin(l);p.appendChild(l);if(!ligado)p.appendChild(el("p","stats",FALTA));return}
 if(aba==="entrar")aba="amigos";
 if(aba==="sino"){
  p.appendChild(el("h3","","Pedidos de amizade"));
  if(!social.requests.length)p.appendChild(el("p","stats","Sem pedidos."));
  social.requests.forEach(r=>{const resp=async ok=>{await rpc("answer_request",{p_from:r.id,p_accept:ok});Extra.aviso(ok?"Agora são amigos!":"Pedido recusado");await atualiza();tabela()};
   p.appendChild(linha([r.name,r.id],botao("Aceitar","mini ok",()=>resp(true)),botao("Recusar","mini cinza",()=>resp(false))))});
  p.appendChild(el("h3","","Novidades"));
  if(!social.notes.length)p.appendChild(el("p","stats","Nada de novo."));
  social.notes.forEach(n=>p.appendChild(el("div","lin"+(n.seen?"":" nova"),n.type==="aceite"?"🤝 "+n.name+" aceitou o teu pedido.":"🏁 "+n.name+" ultrapassou-te em "+(JOGOS[n.game]||n.game)+".")));
  return}
 p.appendChild(el("p","stats","O teu código: "+(eu?.code||"...")+" (dá-o a quem te quiser adicionar)"));
 const f=el("form","procura"),i=el("input"),r=res||el("div");r.id="res";i.placeholder="Nome ou código";i.maxLength=40;i.value=q;i.setAttribute("aria-label","Procurar pessoas");
 const b=el("button","mini","Procurar");f.append(i,b);
 f.onsubmit=async e=>{e.preventDefault();if(i.value.trim().length<2)return Extra.aviso("Escreve pelo menos 2 letras");const lista=await rpc("find_people",{p_q:i.value});r.textContent="";
  if(!lista.length)r.appendChild(el("p","stats","Ninguém encontrado."));lista.forEach(x=>r.appendChild(linha([x.name+" · "+x.code,x.id],adicionar(x.id))))};
 p.append(f,r,el("h3","","Os meus amigos ("+social.friends.length+")"));
 if(!social.friends.length)p.appendChild(el("p","stats","Ainda não tens amigos aqui."));
 social.friends.forEach(x=>p.appendChild(linha([x.name,x.id],botao("Remover","mini cinza",async()=>{if(!confirm("Remover "+x.name+"?"))return;await rpc("remove_friend",{p_id:x.id});await atualiza();tabela()}))));
 if(foco)i.focus()}
function adicionar(id){if(social.friends.some(f=>f.id===id))return el("span","score","Amigo ✓");
 const b=botao("Adicionar","mini",async()=>{b.disabled=true;const r=await rpc("send_request",{p_to:id});b.textContent={enviado:"Enviado ✓",pendente:"Já enviado",aceite:"Amigos ✓",amigos:"Amigos ✓"}[r];atualiza()});return b}
async function atualiza(){if(!user)return;const{data,error}=await db.rpc("social");if(error||!user)return;
 const mudou=JSON.stringify(data)!==JSON.stringify(social);
 if(data.requests.length>social.requests.length&&aba!=="sino")Extra.aviso("🔔 Tens um pedido de amizade");
 social=data;topo();if(mudou)desenhaPainel()}

/* ---- tabela do ranking ---- */
function tabela(){const box=$("lb"),g=jogo||menuJogo,n=++pedido;
 if(jogo&&!UN[jogo]){box.hidden=true;return}box.hidden=false;
 const cab=()=>{box.textContent="";box.appendChild(el("h2","","🏆 Ranking"));
  if(!jogo){const t=el("div","abas");Object.entries(JOGOS).forEach(([k,v])=>t.appendChild(botao(v,"aba"+(k===g?" sel":""),()=>{menuJogo=k;tabela()})));box.appendChild(t)}
  const t=el("div","abas");[["Global",false],["Amigos",true]].forEach(([v,a])=>t.appendChild(botao(v,"aba"+(a===soAmigos?" sel":""),()=>{soAmigos=a;tabela()})));box.appendChild(t)};
 cab();
 if(!db)return void box.appendChild(el("p","stats",ligado?"A ligar...":"O ranking aparece aqui depois de ligares o Supabase."));
 if(soAmigos&&!user)return void box.appendChild(el("p","stats","Inicia sessão para veres o ranking dos amigos."));
 box.appendChild(el("p","stats","A carregar..."));
 const q=soAmigos?db.rpc("friends_ranking",{p_game:g}):db.from("scores").select("user_id,name,score").eq("game",g).order("score",{ascending:g==="memoria"}).order("updated_at").limit(10);
 q.then(({data,error})=>{if(n!==pedido)return;cab();
  if(error)return void box.appendChild(el("p","stats","O ranking está indisponível."));
  if(!data.length)return void box.appendChild(el("p","stats","Ainda não há pontuações."));
  const tb=el("table"),hd=tb.insertRow();["#","Jogador","Resultado",""].forEach(x=>hd.appendChild(el("th","",x)));
  data.forEach((r,i)=>{const tr=tb.insertRow();if(r.user_id===user?.id)tr.className="eu";[["🥇","🥈","🥉"][i]||i+1,r.name,r.score+UN[g]].forEach((x,k)=>{const c=tr.insertCell();c.textContent=x;if(k===1){const b=ico(r.user_id);if(b)c.append(b)}});
   const c=tr.insertCell();if(user&&r.user_id!==user.id&&!social.friends.some(f=>f.id===r.user_id))c.appendChild(adicionar(r.user_id))});
  box.appendChild(tb)})}
function ranking(g){jogo=g;tabela()}
async function enviar(g,pts){if(!db||!user)return;const{error}=await db.rpc("submit_score",{p_game:g,p_score:pts});if(error)Extra.aviso("Não deu para guardar no ranking");else tabela()}
window.Online={desenhaLogin,ranking,enviar};

async function sessao(u){if((u?.id||null)===(user?.id||null))return;user=u;eu=null;social={requests:[],friends:[],notes:[]};$("folha").textContent="";topo();Extra.perfil();
 if(user){const{data}=await db.rpc("sync_profile");eu=data;if(eu&&eu.badge)emb[eu.id]=eu.badge;Extra.perfil();await atualiza()}desenhaLogin();desenhaPainel();tabela()}
topo();desenhaLogin();tabela();
if(ligado){const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
 s.onload=()=>{db=supabase.createClient(C.SUPABASE_URL,C.SUPABASE_KEY);db.auth.onAuthStateChange((_,ses)=>setTimeout(()=>sessao(ses?.user||null),0));tabela();carregaEmblemas().then(()=>{desenhaLogin();tabela();desenhaPainel()})};
 s.onerror=()=>Extra.aviso("Sem ligação ao servidor");document.head.appendChild(s);
 setInterval(()=>{if(!document.hidden)atualiza()},30000)}
async function live(){try{const r=await fetch("api/live");if(!r.ok)return;const d=await r.json();const a=$("live");
 a.classList.toggle("on",!!d.live);a.querySelector("span").textContent=d.live?"Kira está em live!":"Kira offline · ver canal"}catch(e){}}
if(location.protocol.startsWith("http")){live();setInterval(()=>{if(!document.hidden)live()},90000)}
})();
