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
