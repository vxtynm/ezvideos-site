
/*
  GOOGLE ANALYTICS 4
  1. Em https://analytics.google.com crie uma propriedade e um fluxo de dados Web.
  2. Copie seu ID de medição G-XXXXXXXXXX.
  3. Substitua APENAS o valor de EZ_GA_MEASUREMENT_ID abaixo.
  4. Publique novamente o index.html e politica-de-privacidade.html.

  Não adicione outro script de Google Analytics fora deste controle, pois
  isso poderia rastrear pessoas que escolheram Recusar.
*/
(function(){
  'use strict';
  const EZ_GA_MEASUREMENT_ID = 'G-B3N6BXR5G9';
  const CONSENT_KEY = 'ezvideos_consent_analytics_v1';
  const banner = document.getElementById('ez-cookie-banner');
  const btnAccept = document.getElementById('ez-cookie-accept');
  const btnReject = document.getElementById('ez-cookie-reject');
  const prefs = document.getElementById('ez-privacy-preferences');
  const analyticsIdValid = /^G-[A-Z0-9]+$/.test(EZ_GA_MEASUREMENT_ID);
  let gaLoaded = false;
  let volatileChoice = null;
  function getChoice(){
    try { return localStorage.getItem(CONSENT_KEY); }
    catch(e) { return volatileChoice; }
  }
  function saveChoice(value){
    volatileChoice = value;
    try { localStorage.setItem(CONSENT_KEY,value); } catch(e) {}
  }
  let resumeCursorTimer = null;
  function showBanner(){
    clearTimeout(resumeCursorTimer);
    // Enquanto o banner estiver aberto, o círculo não aparece sobre os cookies.
    document.body.classList.add('ez-consent-pending');
    banner.setAttribute('aria-hidden','false');
    banner.classList.add('ez-cookie-visible');
  }
  function hideBanner(){
    banner.classList.remove('ez-cookie-visible');
    banner.setAttribute('aria-hidden','true');
    // Mantém o círculo oculto até terminar a animação de saída do banner.
    clearTimeout(resumeCursorTimer);
    resumeCursorTimer = setTimeout(function(){
      if(!banner.classList.contains('ez-cookie-visible')){
        document.body.classList.remove('ez-consent-pending');
      }
    },350);
  }
  function grantAnalytics(){
    if(!analyticsIdValid || gaLoaded) return;
    gaLoaded = true;
    gtag('consent','update',{analytics_storage:'granted'});
    gtag('js', new Date());
    gtag('config', EZ_GA_MEASUREMENT_ID, {send_page_view:true});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(EZ_GA_MEASUREMENT_ID);
    document.head.appendChild(script);
  }
  function clearGaCookies(){
    // Alguns contextos (modo de privacidade rígido / prévias) bloqueiam document.cookie.
    try {
      const host = location.hostname;
      const domains = ['', host, '.'+host, '.ezvideos.com.br'];
      const names = document.cookie.split(';').map(function(x){return x.split('=')[0].trim()}).filter(function(n){return /^_ga(?:_|$)/.test(n)});
      names.forEach(function(name){
        domains.forEach(function(domain){
          document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax' + (domain?'; domain='+domain:'');
        });
      });
    } catch(e) {}
  }
  function setChoice(choice){
    const prior = getChoice();
    saveChoice(choice);
    hideBanner();
    if(choice === 'accepted') grantAnalytics();
    else {
      gtag('consent','update',{analytics_storage:'denied'});
      clearGaCookies();
      // Uma tag já carregada não pode ser descarregada; recarregue para bloquear novas requisições.
      if(gaLoaded) window.location.reload();
    }
  }
  btnAccept.addEventListener('click',function(){setChoice('accepted')});
  btnReject.addEventListener('click',function(){setChoice('rejected')});
  if(prefs) prefs.addEventListener('click',function(){showBanner();btnReject.focus()});
  if(getChoice() === 'accepted') grantAnalytics();
  else if(getChoice() !== 'rejected') showBanner();
})();
