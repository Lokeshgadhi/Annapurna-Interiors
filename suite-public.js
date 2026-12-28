(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!=null)x.textContent=text;if(cls)x.className=cls;return x};
  const rupees=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2});
  const wa=text=>'https://wa.me/917981058016?text='+encodeURIComponent(text);
  function whatsapp(link,text){link.href=wa(text);link.target='_blank';link.rel='noopener noreferrer'}
  const validAsset=s=>typeof s==='string'&&/^\/(?:images|kitchen|wardrobe|tv-unit|dining-area)\/[a-z0-9_-]+\.(?:webp|jpe?g|png)$/i.test(s);
  async function portfolio(){
    const grid=$('portfolio-projects');if(!grid)return;
    const content=window.loadAnnapurnaContent ? await window.loadAnnapurnaContent() : window.annapurnaContent;
    const projects=(content?.projects||[]).filter(p=>p.approved===true&&p.title&&p.scope&&p.location&&validAsset(p.image));
    const filter=$('portfolio-filter');[...new Set(projects.map(p=>p.category).filter(Boolean))].forEach(c=>{const opt=el('option',c);opt.value=c;filter.append(opt)});
    const render=()=>{grid.replaceChildren();const selected=projects.filter(p=>!filter.value||p.category===filter.value);$('portfolio-empty').hidden=projects.length>0;filter.disabled=!projects.length;
      for(const p of selected){const card=el('article',null,'image-card');const img=el('img');img.src=p.image;img.alt=p.title;img.width=p.width||800;img.height=p.height||600;img.loading='lazy';const copy=el('div');copy.append(el('h3',p.title),el('p',p.location+' • '+p.scope),el('p',p.description||''));if(p.materials)copy.append(el('p','Materials: '+String(p.materials)));if(p.duration)copy.append(el('p','Timeline: '+String(p.duration)));
        if(Array.isArray(p.gallery)){const photos=el('div',null,'case-gallery');for(const source of p.gallery.filter(validAsset).slice(0,12)){const a=el('a');a.href=source;a.target='_blank';a.rel='noopener noreferrer';const image=el('img');image.src=source;image.alt=p.title+' detail';image.width=800;image.height=600;image.loading='lazy';a.append(image);photos.append(a)}copy.append(photos)}
        const a=el('a','Discuss a similar project →','text-link');a.href='/book-consultation';copy.append(a);card.append(img,copy);grid.append(card)}
      if(projects.length&&!selected.length)grid.append(el('p','No approved projects match this filter.','muted'));
    };filter.addEventListener('change',render);render();
  }
  function quotes(){
    const lines=$('quote-lines');if(!lines)return;let counter=0;
    let result;
    const update=()=>{const data=[...lines.querySelectorAll('.quote-line')].map(row=>Object.fromEntries([...row.querySelectorAll('[data-field]')].map(input=>[input.dataset.field,input.value])));
      result=SuiteMath.estimate(data,$('quote-discount').value,$('quote-tax').value);
      const breakdown=$('quote-breakdown');breakdown.replaceChildren();result.items.forEach(i=>{const row=el('div',null,'quote-break-row');row.append(el('span',(i.label||'Item')+(i.valid?' • '+i.area+' sq ft':' • incomplete')),el('strong',i.valid?rupees.format(i.amount):'—'));breakdown.append(row)});
      $('quote-project-preview').textContent=$('quote-project').value;$('quote-subtotal').textContent=rupees.format(result.subtotal);$('quote-discount-total').textContent=rupees.format(result.discount);$('quote-tax-total').textContent=rupees.format(result.tax);$('quote-total').textContent=rupees.format(result.total);$('print-quote').disabled=!result.valid;$('quote-error').textContent=result.valid?'All item measurements and rates entered.':'Enter valid measurements and rates; discount must not exceed subtotal.';
      const link=$('share-quote');if(result.valid){const brief=result.items.map(i=>i.label+' '+i.area+' sq ft: '+rupees.format(i.amount)).join('; ');whatsapp(link,'Hi Annapurna Interiors, please confirm this indicative estimate'+($('quote-project').value?' for '+$('quote-project').value:'')+'. '+brief+'. Discount '+rupees.format(result.discount)+', tax entered '+rupees.format(result.tax)+', total '+rupees.format(result.total)+'.')}else{link.href='/book-consultation';link.removeAttribute('target');link.removeAttribute('rel')}
    };
    const add=()=>{if(lines.children.length>=20)return;counter++;const n=counter,row=el('div',null,'quote-line'),head=el('div',null,'quote-line-head'),remove=el('button','Remove');remove.type='button';head.append(el('strong','Item '+n),remove);row.append(head);
      const inputField=(caption,key,attrs,wide=false)=>{const label=el('label',caption,wide?'line-wide':null);const input=el(attrs.options?'select':'input');input.id='q-'+n+'-'+key;label.htmlFor=input.id;input.dataset.field=key;if(attrs.options){for(const val of attrs.options){const o=el('option',val);o.value=val;input.append(o)}}else Object.entries(attrs).forEach(([k,v])=>input.setAttribute(k,v));label.append(input);row.append(label);return input};
      const category=inputField('Item / scope','label',{options:['Wardrobe panel','Wardrobe box','Kitchen panel','Kitchen box','TV unit','Dressing table','Dining storage','Other']},true);
      inputField('Width (feet)','width',{type:'number',min:'.01',max:'100',step:'.01',placeholder:'0.00'});inputField('Height (feet)','height',{type:'number',min:'.01',max:'100',step:'.01',placeholder:'0.00'});inputField('Quantity','qty',{type:'number',min:'1',max:'100',step:'1',value:'1'});const rate=inputField('Rate per sq ft (₹)','rate',{type:'number',min:'0',max:'1000000',step:'.01',placeholder:'Enter agreed rate'});
      const defaults=window.annapurnaQuoteRates||{};const useDefault=()=>{const key=category.value.toLowerCase().includes('panel')?'panel':category.value.toLowerCase().includes('box')?'box':'';if(key&&Number.isFinite(defaults[key]))rate.value=String(defaults[key]);else rate.value='';update()};category.addEventListener('change',useDefault);
      remove.addEventListener('click',()=>{if(lines.children.length>1){row.remove();update()}});lines.append(row);useDefault();
    };
    $('share-quote').addEventListener('click',()=>{if(result?.valid)window.suiteAnalytics?.('quote_whatsapp')});$('quote-form').addEventListener('submit',e=>e.preventDefault());$('quote-form').addEventListener('input',update);$('add-line').addEventListener('click',add);$('print-quote').addEventListener('click',()=>{if(result?.valid){window.suiteAnalytics?.('quote_print');window.print()}});add();
  }
  function materials(){
    const list=$('material-list');if(!list)return;const inputs=[...document.querySelectorAll('[name=material-choice]')];const update=()=>{const choices=inputs.filter(i=>i.checked).map(i=>i.value);list.textContent=choices.length?choices.join(' • '):'Select options above to prepare a discussion list.';for(const id of ['material-share','material-share-bottom'])whatsapp($(id),'Hi Annapurna Interiors, I would like to discuss material options'+(choices.length?': '+choices.join(', '):'.'))};inputs.forEach(i=>i.addEventListener('change',update));$('material-share').addEventListener('click',()=>window.suiteAnalytics?.('material_shortlist'));$('material-share-bottom').addEventListener('click',()=>window.suiteAnalytics?.('material_shortlist'));update();
  }
  function booking(){
    const form=$('booking-form');if(!form)return;const status=$('book-status'),button=form.querySelector('button[type=submit]');let key=crypto.randomUUID();const today=()=>{const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(p=>[p.type,p.value]));return parts.year+'-'+parts.month+'-'+parts.day};$('book-date').min=today();
    const brief=()=> 'Consultation request: '+$('book-date').value+'; '+$('book-time').value+' IST; '+$('book-mode').value+'; locality: '+$('book-locality').value+'. '+$('book-message').value;
    form.addEventListener('input',()=>whatsapp($('booking-whatsapp'),'Hi Annapurna Interiors, '+brief()+' Project: '+$('book-project').value));
    form.addEventListener('submit',async e=>{e.preventDefault();if(button.disabled)return;const data=Object.fromEntries(new FormData(form));if(data.date<today()||!(/^(?:91)?[6-9]\d{9}$/.test(data.phone.replace(/\D/g,'')))){status.textContent='Please enter a future or current date and a valid Indian mobile number.';return}button.disabled=true;status.textContent='Sending request…';
      try{const res=await fetch('/api/leads',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:data.name,email:data.email,phone:data.phone,project:data.project,website:data.website,consent:form.elements.consent.checked,message:brief().slice(0,1500),source_page:'/book-consultation',idempotency_key:key})});const body=await res.json();if(!res.ok||!body.success)throw new Error('not saved');status.textContent='Request saved. Reference: '+body.reference+'. Our team will confirm availability.';window.suiteAnalytics?.('consultation_request');form.reset();key=crypto.randomUUID();$('book-date').min=today();whatsapp($('booking-whatsapp'),'Hi Annapurna Interiors, I would like to request a consultation.');}catch{status.textContent='Request could not be saved. Your entries remain; please try again or request via WhatsApp.';}finally{button.disabled=false}});
  }
  function designer(){
    const form=$('design-form');if(!form)return;let url;const image=$('design-image');$('design-photo').addEventListener('change',()=>{if(url)URL.revokeObjectURL(url);const file=$('design-photo').files[0];if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024){image.hidden=true;image.removeAttribute('src');$('design-preview-text').hidden=false;$('design-preview-text').textContent=file?'Please choose a JPG, PNG or WebP image under 10 MB.':'Choose a room photo to preview it privately.';return}url=URL.createObjectURL(file);image.src=url;image.hidden=false;$('design-preview-text').hidden=true;});
    form.addEventListener('submit',e=>{e.preventDefault();const brief='Room: '+$('design-room').value+'. Style: '+$('design-style').value+'. Palette: '+$('design-palette').value+'. Requirements: '+($('design-notes').value||'Discuss with designer');$('design-result').textContent=brief;window.suiteAnalytics?.('design_brief');whatsapp($('design-share'),'Hi Annapurna Interiors, I would like to request a design concept. '+brief+' I can share a reference photo separately.')});
    addEventListener('pagehide',()=>{if(url)URL.revokeObjectURL(url)});
  }
  portfolio();quotes();materials();booking();designer();
})();
