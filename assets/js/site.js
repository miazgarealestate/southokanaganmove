(function(){
  document.documentElement.classList.add('js');
  var b=document.querySelector('.nav-toggle'),n=document.getElementById('nav');
  if(!b||!n)return;
  b.addEventListener('click',function(){
    var open=n.classList.toggle('open');
    b.setAttribute('aria-expanded',open?'true':'false');
  });
})();

(function(){
  // Guide inquiry: /contact/?guide=<slug>&t=<title> fills hidden fields, subject and a starter message.
  var f=document.querySelector('form.form');if(!f)return;
  var q=new URLSearchParams(location.search),g=(q.get('guide')||'').toLowerCase();
  if(!/^[a-z0-9-]{1,60}$/.test(g))return;
  var t=(q.get('t')||'').replace(/[^\w\s,.:&'()\/-]/g,'').slice(0,90);
  var set=function(n,v){var e=f.querySelector('[name="'+n+'"]');if(e)e.value=v;};
  set('guide',g);set('guide_title',t);
  set('_subject','Guide inquiry: '+(t||g)+' (southokanaganmove.ca)');
  var m=f.querySelector('textarea[name="message"]');
  if(m&&!m.value&&t)m.value='I read your guide "'+t+'" and have a question about ';
  var n=document.createElement('p');n.className='note';n.setAttribute('role','status');
  n.textContent='About the guide: '+(t||g);
  f.insertBefore(n,f.firstChild);
})();

(function(){
  // Lead source: records where a visitor came from (utm_* links, referring site, landing page) in hidden
  // form fields. Kept in sessionStorage for the tab only. No personal data is stored or sent anywhere else.
  var K='pm_attr',a=null;
  try{a=JSON.parse(sessionStorage.getItem(K)||'null');}catch(e){}
  if(!a){
    var q=new URLSearchParams(location.search),clean=function(v,n){return String(v||'').replace(/[\r\n\t]+/g,' ').slice(0,n);};
    a={};['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(function(p){if(q.get(p))a[p]=clean(q.get(p),80);});
    var host='';try{host=new URL(document.referrer).hostname;if(host===location.hostname)host='';}catch(e){}
    a.referrer_host=clean(host,80);a.landing_page=clean(location.pathname,120);
    a.lead_source=a.utm_source?a.utm_source+(a.utm_medium?' / '+a.utm_medium:''):(host?'referral: '+host:'direct');
    try{sessionStorage.setItem(K,JSON.stringify(a));}catch(e){}
  }
  var forms=document.querySelectorAll('form[action*="formspree.io"]');if(!forms.length)return;
  a.source_page=(location.pathname.replace(/^\/|\/$/g,'')||'home').slice(0,120);
  a.funnel='relocation';
  Array.prototype.forEach.call(forms,function(f){
    Object.keys(a).forEach(function(k){
      if(f.querySelector('[name="'+k+'"]'))return;
      var i=document.createElement('input');i.type='hidden';i.name=k;i.value=a[k];f.appendChild(i);
    });
  });
})();

(function(){
  // GA4 (dev). Inactive until GA4_ID is set (Pat creates the property; see setup session). No personal data is ever sent:
  // events carry only funnel, lead_source, source_page and guide slug. Honours Global Privacy Control / Do Not Track.
  var GA4_ID='';
  var gpc=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
  var send=function(){};
  if(/^G-[A-Z0-9]{6,12}$/.test(GA4_ID)&&!gpc){
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments);};
    var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+GA4_ID;document.head.appendChild(s);
    gtag('js',new Date());
    gtag('config',GA4_ID,{allow_google_signals:false,allow_ad_personalization_signals:false,send_page_view:true});
    send=function(n,p){gtag('event',n,p);};
  }
  var attr={};try{attr=JSON.parse(sessionStorage.getItem('pm_attr')||'{}')||{};}catch(e){}
  var base=function(){return {funnel:'relocation',lead_source:String(attr.lead_source||'direct').slice(0,80),landing_page:String(attr.landing_page||'').slice(0,120),source_page:(location.pathname.replace(/^\/|\/$/g,'')||'home').slice(0,120)};};
  var guide=(new URLSearchParams(location.search).get('guide')||'').toLowerCase();
  // Form submitted: remember it for this tab only (no field values), so the thank-you page can confirm.
  Array.prototype.forEach.call(document.querySelectorAll('form[action*="formspree.io"]'),function(f){
    f.addEventListener('submit',function(){
      var p=base();if(/^[a-z0-9-]{1,60}$/.test(guide))p.guide=guide;
      try{sessionStorage.setItem('pm_submitted',JSON.stringify(p));}catch(e){}
      send('generate_lead',p);
    });
  });
  // Formspree redirects to /contact/thank-you/ only after it accepted the submission: that is the confirmed lead.
  if(/^\/contact\/thank-you\/?$/.test(location.pathname)){
    var m=null;try{m=JSON.parse(sessionStorage.getItem('pm_submitted')||'null');sessionStorage.removeItem('pm_submitted');}catch(e){}
    if(m)send('lead_confirmed',m);
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href^="/contact"]');
    if(a)send('contact_click',{source_page:base().source_page,funnel:'relocation'});
  });
})();
