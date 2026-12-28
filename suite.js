(() => {
  const menu=document.querySelector('.suite-mobile-menu'),nav=document.getElementById('suite-nav');
  if(menu&&nav){menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);});nav.querySelectorAll('a').forEach(a=>{if(a.pathname===location.pathname)a.setAttribute('aria-current','page');a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');nav.classList.remove('open');});});}
})();
