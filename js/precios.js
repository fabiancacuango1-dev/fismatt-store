/* Precios: Mensual/Anual, Docentes/Instituciones y el botón de cada plan.
   El chat lo abre js/sai.js (window.FismattAbrirChat). */
(function(){
  var raiz=document.body;
  function periodo(p){
    document.querySelectorAll('[data-periodo]').forEach(function(b){b.setAttribute('aria-checked',b.dataset.periodo===p?'true':'false')});
    document.querySelectorAll('.pr-precio').forEach(function(el){
      el.querySelector('.pr-num').textContent=el.dataset[p];
      el.querySelector('.pr-per').textContent=p==='anio'?'/año':'/mes';
    });
    document.querySelectorAll('[data-anio][data-mes]:not(.pr-precio)').forEach(function(el){el.textContent=el.dataset[p]});
    document.querySelectorAll('a[data-plan-enlace]').forEach(function(a){a.href='tienda.html?plan='+a.dataset.planEnlace+'&periodo='+p});
    raiz.dataset.periodo=p;
  }
  document.querySelectorAll('[data-periodo]').forEach(function(b){b.addEventListener('click',function(){periodo(b.dataset.periodo)})});
  function tab(t){
    document.querySelectorAll('[data-tab]').forEach(function(b){b.setAttribute('aria-selected',b.dataset.tab===t?'true':'false')});
    document.querySelectorAll('[data-panel]').forEach(function(s){s.hidden=s.dataset.panel!==t});
    document.querySelectorAll('[data-solo]').forEach(function(s){s.style.display=s.dataset.solo===t?'':'none'});
  }
  document.querySelectorAll('[data-tab]').forEach(function(b){b.addEventListener('click',function(){tab(b.dataset.tab)})});
  if(location.hash==='#instituciones')tab('instituciones');
  function chat(t){ if(window.FismattAbrirChat) window.FismattAbrirChat(t); else location.href='index.html#contacto'; }
  document.querySelectorAll('[data-chat-plan]').forEach(function(b){b.addEventListener('click',function(){
    var anual=raiz.dataset.periodo!=='mes';
    chat('Hola, quiero el plan '+b.dataset.chatPlan+' del SAI, '+(anual?'pago anual':'pago mensual')+'.');
  })});
  periodo(/[?&]periodo=mes/.test(location.search)?'mes':'anio');
})();
