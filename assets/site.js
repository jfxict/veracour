const PRODUCTS=[
{id:'natural-selection-tee',name:'Natural Selection Tee',category:'Shirts',price:89,kind:'tee',tone:'white',desc:'A pure white heavyweight cotton tee with the handwritten Natural Selection statement printed on the front. The back is completely blank. An original study in individuality, instinct and choosing your own direction.',material:'100% premium cotton jersey · 320 GSM proposed · Relaxed oversized fit · Ribbed crew neckline · Black handwritten front graphic · Completely blank back. Final fabric and measurements subject to physical sample approval.'}
];
const FX={SGD:1,USD:.74,EUR:.68,GBP:.58,AUD:1.11};
const SYMBOL={SGD:'S$',USD:'US$',EUR:'€',GBP:'£',AUD:'A$'};
const getCurrency=()=>localStorage.getItem('veracour_currency')||'SGD';
const money=n=>SYMBOL[getCurrency()]+(Number(n)*FX[getCurrency()]).toFixed(2);
const MOCKUPS={'natural-selection-tee':'natural-selection-front-cutout.png'};
const art=(p)=>`<div class="product-art ${p.kind} ${p.tone} product-art-cutout"><span class="product-spotlight"></span><img src="assets/${MOCKUPS[p.id]||'natural-selection-front-cutout.png'}" alt="${p.name} front graphic mockup" loading="lazy"></div>`;
const card=p=>`<article class="product-card"><a href="product.html?id=${p.id}">${art(p)}<h3>${p.name.toUpperCase()}</h3><p>${money(p.price)}</p><small class="edition-label">COLLECTION  · LIMITED FIRST EDITION</small></a></article>`;
const getCart=()=>JSON.parse(localStorage.getItem('veracour_cart')||'[]').filter(x=>x.id==='natural-selection-tee');
const setCart=c=>{localStorage.setItem('veracour_cart',JSON.stringify(c));updateCount()};
function updateCount(){let n=getCart().reduce((s,x)=>s+x.qty,0);document.querySelectorAll('[data-cart-count]').forEach(e=>e.textContent=n)}
function add(p,size){let c=getCart(),i=c.findIndex(x=>x.id===p.id&&x.size===size);if(i>=0)c[i].qty++;else c.push({id:p.id,size,qty:1});setCart(c)}
function renderGrid(el,items){if(el)el.innerHTML=items.map(card).join('')}
renderGrid(document.querySelector('[data-featured-products]'),PRODUCTS.slice(0,4));
let currentFilter='All';
let shopRenderToken=0;
let shopFadeAnimation=null;
function shopItems(){
 let items=PRODUCTS.filter(p=>currentFilter==='All'||p.category===currentFilter);
 const sort=document.querySelector('[data-sort]')?.value;
 if(sort==='low')items.sort((a,b)=>a.price-b.price);
 if(sort==='high')items.sort((a,b)=>b.price-a.price);
 return items;
}
function syncFilterControls(){
 document.querySelectorAll('[data-filter]').forEach(x=>{
  const active=x.dataset.filter===currentFilter;
  x.classList.toggle('active',active);
  x.setAttribute('aria-pressed',String(active));
 });
}
function animateShopIn(grid){
 const cards=[...grid.querySelectorAll('.product-card')];
 if(!cards.length)return;
 cards.forEach((card,i)=>{
  card.animate([
   {opacity:0,transform:'translate3d(0,22px,0) scale(.985)',filter:'blur(5px)'},
   {opacity:1,transform:'translate3d(0,0,0) scale(1)',filter:'blur(0)'}
  ],{duration:680,delay:Math.min(i,7)*65,easing:'cubic-bezier(.2,.72,.18,1)',fill:'both'});
 });
}
async function drawShop(animate=true){
 const grid=document.querySelector('[data-product-grid]');if(!grid)return;
 const token=++shopRenderToken;
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(animate&&!reduce&&grid.children.length){
  if(shopFadeAnimation)shopFadeAnimation.cancel();
  shopFadeAnimation=grid.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(7px)'}],{duration:190,easing:'ease-in',fill:'forwards'});
  await shopFadeAnimation.finished.catch(()=>{});
  if(token!==shopRenderToken)return;
  shopFadeAnimation.cancel();shopFadeAnimation=null;
 }
 renderGrid(grid,shopItems());
 grid.style.opacity='1';grid.style.transform='none';
 if(animate&&!reduce)animateShopIn(grid);
}
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{
 const next=b.dataset.filter;
 if(!['All','Shirts','Polos','Pants'].includes(next)||next===currentFilter)return;
 currentFilter=next;syncFilterControls();
 const url=new URL(location.href);
 if(currentFilter==='All')url.searchParams.delete('category');else url.searchParams.set('category',currentFilter);
 history.replaceState({},'',url);
 drawShop(true);
}));
document.querySelector('[data-sort]')?.addEventListener('change',()=>drawShop(true));
const shopParams=new URLSearchParams(location.search);
if(shopParams.get('category')){currentFilter='All'}
syncFilterControls();
if(shopParams.get('sort')==='new'){const sortControl=document.querySelector('[data-sort]');if(sortControl)sortControl.value='featured';}
drawShop(false);
const params=new URLSearchParams(location.search),product=PRODUCTS.find(p=>p.id===params.get('id'))||PRODUCTS[0];
if(document.querySelector('[data-product-detail]')){document.title=product.name+' — VÉRACOUR';document.querySelector('[data-detail-name]').textContent=product.name;document.querySelector('[data-detail-price]').textContent=money(product.price);document.querySelector('[data-detail-description]').textContent=product.desc;document.querySelector('[data-detail-material]').textContent=product.material;document.querySelector('[data-detail-image]').className='detail-image garment-3d-viewer '+product.kind+' '+product.tone;
const stage=document.querySelector('[data-product-stage]');
const garmentRoot=document.querySelector('[data-detail-image]');
if(stage&&garmentRoot){
 garmentRoot.innerHTML='';garmentRoot.setAttribute('data-garment-3d','');garmentRoot.dataset.kind=product.kind;garmentRoot.dataset.tone=product.tone;garmentRoot.dataset.fallback='assets/'+(MOCKUPS[product.id]||'natural-selection-front-cutout.png');garmentRoot.dataset.backImage='assets/natural-selection-back-cutout.png';
 document.querySelectorAll('[data-view]').forEach(btn=>btn.addEventListener('click',()=>{
   garmentRoot.dispatchEvent(new CustomEvent('garment-view',{detail:{view:btn.dataset.view}}));
   document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x===btn));
 }));
}
const guideBtn=document.querySelector('[data-size-guide]');
guideBtn?.addEventListener('click',()=>{const panel=document.querySelector('[data-size-guide-panel]');panel.hidden=!panel.hidden;guideBtn.textContent=panel.hidden?'SIZE GUIDE ↗︎':'CLOSE GUIDE ×'});

let chosen='';let sizes=document.querySelector('[data-sizes]');sizes.innerHTML=['XS','S','M','L','XL','XXL'].map(s=>`<button class="size-option" data-size="${s}"><span>${s}</span></button>`).join('');sizes.addEventListener('click',e=>{let b=e.target.closest('[data-size]');if(!b)return;chosen=b.dataset.size;sizes.querySelectorAll('button').forEach(x=>x.classList.toggle('selected',x===b));document.querySelector('[data-size-note]').textContent='Selected size: '+chosen;document.querySelector('[data-add-to-bag]').disabled=false});document.querySelector('[data-add-to-bag]').addEventListener('click',()=>{if(!chosen)return;add(product,chosen);let b=document.querySelector('[data-add-to-bag]');b.textContent='ADDED TO BAG ✓';setTimeout(()=>b.textContent='ADD TO BAG　↗︎',1400)})}
function drawBag(){let el=document.querySelector('[data-bag-content]');if(!el)return;let c=getCart();if(!c.length){el.innerHTML='<div class="empty-bag"><p>Your bag is currently empty.</p><a class="text-link" href="collections.html">DISCOVER THE COLLECTION ↗︎</a></div>';return}let total=0;let rows=c.map((x,i)=>{let p=PRODUCTS.find(p=>p.id===x.id);if(!p)return '';total+=p.price*x.qty;return `<div class="bag-row"><div class="bag-thumb" data-bag-tee role="img" aria-label="${p.name}, rotating 3D view"></div><div><h3>${p.name}</h3><p>Size ${x.size}</p><p>${money(p.price)} each</p></div><div class="quantity"><button data-qty="${i}" data-change="-1">−</button>${x.qty}<button data-qty="${i}" data-change="1">+</button></div><div class="line-price">${money(p.price*x.qty)}<br><button class="remove" data-remove="${i}">Remove</button></div></div>`}).join('');el.innerHTML=rows+`<div class="bag-summary"><div><span>Subtotal</span><strong>${money(total)}</strong></div><small style="color:#888;line-height:1.6">Shipping and taxes are calculated at checkout. Checkout integration is not yet connected.</small><button class="button button-dark" data-checkout style="margin-top:20px">PROCEED TO CHECKOUT ↗︎</button></div>`;el.querySelectorAll('[data-qty]').forEach(b=>b.onclick=()=>{let i=+b.dataset.qty;c[i].qty+=+b.dataset.change;if(c[i].qty<=0)c.splice(i,1);setCart(c);drawBag()});el.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{c.splice(+b.dataset.remove,1);setCart(c);drawBag()});el.querySelector('[data-checkout]').onclick=()=>alert('Checkout is a prototype placeholder. Connect a payment provider and configure shipping, tax and policies before accepting orders.')};
drawBag();updateCount();
document.querySelector('.menu-toggle')?.addEventListener('click',()=>document.querySelector('.header nav')?.classList.toggle('open'));
document.querySelector('[data-search-open]')?.addEventListener('click',()=>{let p=document.querySelector('.search-panel');if(p)p.hidden=false;document.querySelector('[data-search-input]')?.focus()});
document.querySelector('[data-search-close]')?.addEventListener('click',()=>document.querySelector('.search-panel').hidden=true);
document.querySelector('[data-search-input]')?.addEventListener('input',e=>{let q=e.target.value.toLowerCase();let found=PRODUCTS.filter(p=>p.name.toLowerCase().includes(q));document.querySelector('[data-search-results]').innerHTML=found.map(p=>`<p><a href="product.html?id=${p.id}">${p.name} — ${money(p.price)}</a></p>`).join('')});
document.querySelectorAll('[data-newsletter]').forEach(form=>form.addEventListener('submit',e=>{
  e.preventDefault();const field=form.querySelector('input[type="email"],input[name="email"]');const email=(field&&field.value||'').trim().toLowerCase();if(!email)return;
  const list=JSON.parse(localStorage.getItem('veracour_newsletter_local')||'[]');
  if(!list.includes(email)){list.push(email);localStorage.setItem('veracour_newsletter_local',JSON.stringify(list))}
  const msg=form.parentElement.querySelector('[data-newsletter-message]')||document.querySelector('[data-newsletter-message]');
  if(msg)msg.textContent='Thank you — your address has been saved in this browser. Email delivery will activate when a mailing provider is connected.';
  form.reset();
}));
document.querySelector('[data-contact-form]')?.addEventListener('submit',e=>{e.preventDefault();let d=new FormData(e.target),subject=encodeURIComponent(d.get('subject')+' — VÉRACOUR'),body=encodeURIComponent('Name: '+d.get('name')+'\nEmail: '+d.get('email')+'\n\n'+d.get('message'));location.href='mailto:YOUR-EMAIL@example.com?subject='+subject+'&body='+body});

// Editorial scroll reveals; respects reduced-motion preferences.
if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  const revealEls=document.querySelectorAll('main section, .world-grid, .motion-strip');
  revealEls.forEach(el=>el.classList.add('reveal'));
  const revealObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target)}});
  },{threshold:.12});
  revealEls.forEach(el=>revealObserver.observe(el));
}else{
  document.querySelectorAll('.reveal').forEach(el=>el.classList.add('is-visible'));
}

// V4 global motion layer: reveal all page sections and add a subtle pointer ripple to controls.
(function(){
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealTargets=document.querySelectorAll('main section, main article, .product-card, .bag-row, .contact-form label');
  revealTargets.forEach((el,i)=>{el.classList.add('reveal');el.style.transitionDelay=(Math.min(i%4,3)*70)+'ms'});
  if(!reduce && 'IntersectionObserver' in window){
    const io=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('is-visible');io.unobserve(entry.target)}
    }),{threshold:.08,rootMargin:'0px 0px -35px 0px'});
    revealTargets.forEach(el=>io.observe(el));
  }else revealTargets.forEach(el=>el.classList.add('is-visible'));
  if(!reduce){
    document.querySelectorAll('.button,button,.filter,.size-option').forEach(el=>{
      el.addEventListener('pointerdown',ev=>{
        const rect=el.getBoundingClientRect();
        const dot=document.createElement('span');
        dot.className='vc-ripple';
        dot.style.left=(ev.clientX-rect.left)+'px';
        dot.style.top=(ev.clientY-rect.top)+'px';
        el.appendChild(dot);
        setTimeout(()=>dot.remove(),700);
      });
    });
  }
})();

;

// Currency selector: indicative display conversion only; checkout/base prices remain SGD.
(function(){
 const select=document.querySelector('[data-currency]');
 const applyCurrency=()=>{
   const currency=localStorage.getItem('veracour_currency')||'SGD';
   if(select)select.value=currency;
   window.__vcCurrency=currency;
   drawShop();
   renderGrid(document.querySelector('[data-featured-products]'),PRODUCTS.slice(0,4));
   drawBag();
   const detailPrice=document.querySelector('[data-detail-price]');
   if(detailPrice)detailPrice.textContent=money(product.price);
 };
 if(select)select.addEventListener('change',()=>{localStorage.setItem('veracour_currency',select.value);applyCurrency()});
 applyCurrency();
})();


// Order tracking form is interactive, but live carrier lookup requires a connected order system.
document.querySelector('[data-track-form]')?.addEventListener('submit',e=>{
 e.preventDefault();const out=document.querySelector('[data-track-message]');
 out.textContent='Your reference has been received in this demo. Live tracking is not connected yet; connect the store order database and carrier API to retrieve real status.';
});

/* V13 — consistent page-to-page transition across the House website */
(function(){
  if(document.querySelector('.vc-page-transition'))return;
  const veil=document.createElement('div');
  veil.className='vc-page-transition';
  veil.setAttribute('aria-hidden','true');
  document.body.appendChild(veil);

  let navigating=false;
  const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go=(url)=>{
    if(navigating)return;
    navigating=true;
    document.body.classList.add('vc-leaving');
    window.setTimeout(()=>{window.location.href=url},reduced?0:390);
  };

  document.addEventListener('click',function(event){
    const anchor=event.target.closest('a[href]');
    if(!anchor)return;
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    if(anchor.target==='_blank'||anchor.hasAttribute('download'))return;
    if(anchor.dataset.noTransition!==undefined)return;
    const raw=anchor.getAttribute('href');
    if(!raw||raw.startsWith('#')||raw.startsWith('mailto:')||raw.startsWith('tel:')||raw.startsWith('javascript:'))return;
    let target;
    try{target=new URL(raw,window.location.href)}catch(e){return}
    if(target.origin!==window.location.origin)return;
    if(target.pathname===window.location.pathname&&target.search===window.location.search){
      if(target.hash)return;
    }
    event.preventDefault();
    go(target.href);
  });

  // Restore a clean state when the browser returns from its back/forward cache.
  window.addEventListener('pageshow',()=>{
    navigating=false;
    document.body.classList.remove('vc-leaving');
  });
})();

/* Journal story reveal: staggered as each editorial passage enters view. */
(function(){
 const items=document.querySelectorAll('.story-reveal');
 if(!items.length)return;
 if(!('IntersectionObserver' in window)){items.forEach(el=>el.classList.add('is-visible'));return;}
 const observer=new IntersectionObserver((entries)=>{
   entries.forEach((entry)=>{
     if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}
   });
 },{threshold:.16,rootMargin:'0px 0px -7% 0px'});
 items.forEach((el,i)=>{el.style.transitionDelay=(Math.min(i,3)*90)+'ms';observer.observe(el);});
})();

/* Journal: restrained editorial reveals, with no flying or spinning typography. */
(function(){
 const stage=document.querySelector('[data-kinetic-stage]');
 if(!stage)return;
 const items=[...document.querySelectorAll('.kinetic-scroll-copy,.statement-type,.statement-caption,.kinetic-end .eyebrow,.kinetic-end h2,.kinetic-end .editorial-link')];
 if(!('IntersectionObserver' in window)){items.forEach(el=>el.classList.add('is-editorial-visible'));return;}
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add('is-editorial-visible');observer.unobserve(entry.target);}
 }),{threshold:.22});
 items.forEach(el=>observer.observe(el));
})();


/* V20 — restrained floating first-order yacht offer */
(function(){
 if(document.querySelector('.vc-first-order-offer'))return;
 const offer=document.createElement('aside');
 offer.className='vc-first-order-offer';
 offer.setAttribute('aria-label','First order offer');
 offer.innerHTML=`
   <button class="vc-offer-close" type="button" aria-label="Dismiss offer">×</button>
   <div class="vc-offer-film" role="img" aria-label="A white superyacht cruising at sea"><video muted loop playsinline ${matchMedia('(prefers-reduced-motion: reduce)').matches?'':'autoplay'} preload="metadata" poster="assets/veracour-superyacht-bw-poster.jpg" aria-hidden="true"><source src="assets/veracour-superyacht-bw.webm" type="video/webm"><source src="assets/veracour-superyacht-bw.mp4" type="video/mp4"></video></div>
   <div class="vc-offer-copy">
     <span class="vc-offer-kicker">A PRIVATE INVITATION</span>
     <strong>20% OFF</strong>
     <span class="vc-offer-detail">YOUR FIRST ORDER</span>
     <a href="collections.html" class="vc-offer-link">DISCOVER THE COLLECTION <span class="vc-arrow-icon" aria-hidden="true"><svg viewBox="0 0 20 20" focusable="false"><path d="M5 15 15 5M6 5h9v9"/></svg></span></a>
   </div>`;
 if(sessionStorage.getItem('vc_offer_dismissed')!=='1'){
   document.body.appendChild(offer);
   requestAnimationFrame(()=>offer.classList.add('is-visible'));
 }
 offer.querySelector('.vc-offer-close').addEventListener('click',()=>{
   offer.classList.remove('is-visible');
   sessionStorage.setItem('vc_offer_dismissed','1');
   setTimeout(()=>offer.remove(),420);
 });
})();


/* V26 — measured accordion transitions without text overlap */
(function(){
 const groups=document.querySelectorAll('.accordions details');
 groups.forEach(details=>{
   const summary=details.querySelector('summary');
   const panel=details.querySelector('.accordion-content');
   if(!summary||!panel)return;
   panel.style.height=details.open?'auto':'0px';
   summary.addEventListener('click',event=>{
     event.preventDefault();
     if(details.open){
       panel.style.height=panel.scrollHeight+'px';
       panel.offsetHeight;
       panel.style.height='0px';
       panel.style.opacity='0';
       panel.style.transform='translateY(-5px)';
       const finish=ev=>{
         if(ev.propertyName!=='height')return;
         details.open=false;
         panel.removeEventListener('transitionend',finish);
       };
       panel.addEventListener('transitionend',finish);
     }else{
       details.open=true;
       panel.style.height='0px';panel.style.opacity='0';
       panel.style.transform='translateY(-5px)';
       requestAnimationFrame(()=>{
         panel.style.height=panel.scrollHeight+'px';
         panel.style.opacity='1';panel.style.transform='translateY(0)';
       });
       const finish=ev=>{
         if(ev.propertyName!=='height')return;
         panel.style.height='auto';panel.removeEventListener('transitionend',finish);
       };
       panel.addEventListener('transitionend',finish);
     }
   });
 });
})();

/* V31 — yacht films: play only while on screen; reduced motion keeps the still poster frame */
(function(){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const seen=new WeakSet();
 const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;
   if(e.isIntersecting&&!reduce){v.muted=true;const p=v.play();if(p)p.catch(()=>{});}else v.pause();}),{threshold:.15}):null;
 const scan=()=>document.querySelectorAll('video.arrival-film,.vc-offer-film video').forEach(v=>{
   if(seen.has(v))return;seen.add(v);v.muted=true;v.removeAttribute('autoplay');v.pause();if(io)io.observe(v);});
 scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
})();
