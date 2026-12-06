(function(){
  // nome (minúsculas) -> imagem do emblema
  var B={
    'leoooxz81':'img/badge-criador.svg',
    'its_kirasan':'img/badge-kira.svg'
  };
  function scan(root){
    var els=(root.nodeType===1?[root]:[]).concat([].slice.call((root.querySelectorAll?root.querySelectorAll('*'):[])));
    els.forEach(function(el){
      if(el.children.length||/^(SCRIPT|STYLE|OPTION|TEXTAREA|INPUT|TITLE)$/.test(el.tagName))return;
      var t=(el.textContent||'').trim().replace(/^@/,'').toLowerCase();
      if(!B[t])return;
      var s=document.createElement('span');
      s.className='bdg';s.setAttribute('aria-hidden','true');
      var i=document.createElement('img');i.src=B[t];i.alt='';
      s.appendChild(i);el.appendChild(s);
    });
  }
  function go(){
    scan(document.body);
    new MutationObserver(function(ms){
      ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1)scan(n);});});
    }).observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
