(() => {
  // Marketing pages only; never send names, contact details, key values, notes or uploaded images.
  if(!['annapurnainterior.in','www.annapurnainterior.in'].includes(location.hostname))return;
  window.dataLayer=window.dataLayer||[];
  window.gtag=function(){window.dataLayer.push(arguments)};
  const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id=G-N0H3NL65C2';document.head.append(script);
  gtag('js',new Date());gtag('config','G-N0H3NL65C2',{page_location:location.origin+location.pathname});
  const events=new Set(['quote_print','quote_whatsapp','material_shortlist','design_brief','consultation_request','planning_tool_click','whatsapp_click','phone_click','instagram_click']);
  window.suiteAnalytics=event=>{if(events.has(event))gtag('event',event,{event_category:'planning',page_path:location.pathname})};
  document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;const href=a.getAttribute('href');if(/wa\.me\//.test(href))window.suiteAnalytics('whatsapp_click');else if(href.startsWith('tel:'))window.suiteAnalytics('phone_click');else if(/instagram\.com\//.test(href))window.suiteAnalytics('instagram_click')});
})();
