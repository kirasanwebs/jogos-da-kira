(function(){
const TESTE = false;
if (TESTE && !location.search.includes("mudar")) return;
const d = {};
for (let i = 0; i < localStorage.length; i++) {
  const k = localStorage.key(i);
  if (k.startsWith("kira.")) d[k] = localStorage.getItem(k);
}
location.replace("https://cantinhodakira.pages.dev/#importar=" + encodeURIComponent(JSON.stringify(d)));
})();
