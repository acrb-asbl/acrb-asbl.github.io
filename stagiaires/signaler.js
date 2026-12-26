/* « Signaler une erreur » : bouton visible par tous, sur toutes les pages de la plateforme (demande de Karim, 25/11/2026).
   Le signalement part dans acrb_erreurs_site avec l'adresse de la page, la taille de l'écran, le navigateur et les erreurs
   JavaScript récentes. Il est ensuite vérifié automatiquement, corrigé et publié si l'erreur se confirme.
   Aucune bibliothèque : appel REST direct avec la clé publique, et le jeton de session s'il y en a un. */
(function(){
  if(window.SIGNALER)return;
  var SB="https://movoukcjirtjnqjgwndw.supabase.co",CLE="sb_publishable_jVXX4nAfC5F0wzj_FedaAQ_WhzzN_O6",JS=[];
  window.addEventListener("error",function(e){if(JS.length<8)JS.push(String((self.ACRB_DS?ACRB_DS.h(e):e.message)||"erreur")+(e.filename?" @ "+e.filename.split("/").pop()+":"+e.lineno:""));});
  window.addEventListener("unhandledrejection",function(e){if(JS.length<8)JS.push("promesse : "+String(e.reason&&e.reason.message||e.reason||""));});
  function jeton(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k)){var t=JSON.parse(localStorage.getItem(k));if(t&&t.access_token&&(!t.expires_at||t.expires_at*1000>Date.now()))return t;}}}catch(e){}return null;}
  function ecran(){var a=document.querySelector(".nv .r1 a.on"),b=document.querySelector(".nv .r2 a.on");return a?(a.textContent.replace(/\s*\d+$/,"").trim()+(b?" › "+b.textContent.trim():"")):"";}
  var CSS='#sg_btn{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:59;display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:7px 12px;border:1px solid rgba(0,0,0,.15);border-radius:999px;background:#fff;color:#1d1a16;font:700 13px/1.1 "Libre Franklin","Segoe UI",Arial,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.15);cursor:pointer;white-space:nowrap}'+
    '@media(max-width:720px){#sg_btn{width:44px;height:44px;min-height:44px;padding:0;justify-content:center;font-size:18px;box-shadow:0 2px 8px rgba(0,0,0,.18)}#sg_btn .sg_t{display:none}}'+
    '#sg_btn:hover{background:#fff6e5}#sg_btn[hidden],#sg_pan[hidden]{display:none}'+
    '#sg_pan{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:62;width:min(400px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;background:#fff;border:1px solid #ddd;border-top:4px solid #c99a3a;border-radius:10px;padding:14px;box-shadow:0 10px 32px rgba(0,0,0,.25);font:15px/1.4 "Source Sans 3","Segoe UI",Arial,sans-serif;color:#1d1a16;box-sizing:border-box}'+
    'html.sg_ouvert body{padding-bottom:var(--sg-h,45vh)!important}@media (max-width:600px){#sg_pan{left:8px;right:8px;width:auto;max-height:46vh}#sg_pan p{display:none}#sg_pan textarea{min-height:64px;height:64px}}#sg_pan h3{margin:0 0 4px;font:800 17px "Libre Franklin","Segoe UI",Arial,sans-serif}#sg_pan p{margin:0 0 10px;font-size:14px;color:#5f5a52}'+
    '#sg_pan textarea,#sg_pan input{display:block;width:100%;box-sizing:border-box;padding:10px;border:1px solid #c6c1b8;border-radius:6px;font:16px "Source Sans 3","Segoe UI",Arial,sans-serif;margin:0 0 8px;min-height:44px}#sg_pan textarea{min-height:110px;resize:vertical}'+
    '#sg_pan .sg_r{display:flex;gap:8px;flex-wrap:wrap}#sg_pan .sg_r button{min-height:44px;padding:10px 14px;border-radius:6px;border:1px solid #1d1a16;background:#1d1a16;color:#fff;font:700 15px "Libre Franklin","Segoe UI",Arial,sans-serif;cursor:pointer}#sg_pan .sg_r button.o{background:#fff;color:#1d1a16}'+
    '#sg_ok{margin-top:8px;font-size:14.5px;font-weight:600}#sg_ok.ok{color:#1f7a45}#sg_ok.bad{color:#b23a2b}.sg_place{height:60px}#sg_pan.sg_inline{position:relative;left:auto;bottom:auto;width:auto;max-width:560px;margin:10px auto;box-shadow:none;z-index:1}#sg_btn.sg_dock{position:static;width:34px;height:34px;min-height:34px;padding:0;justify-content:center;box-shadow:none;flex:none;font-size:15px}#sg_btn.sg_dock .sg_t{display:none}@media print{#sg_btn,#sg_pan,.sg_place{display:none}}';
  function $(i){return document.getElementById(i);}
  var TX={fr:["⚠ Signaler une erreur","Vous voyez quelque chose qui ne marche pas ou qui s’affiche mal sur cette page ? Dites-le ici : l’erreur est vérifiée automatiquement puis corrigée."],
    nl:["⚠ Een fout melden","Werkt er iets niet of wordt iets slecht weergegeven op deze pagina? Meld het hier: de fout wordt automatisch nagekeken en verbeterd."],
    en:["⚠ Report an error","Something not working or displayed badly on this page? Tell us here: the error is checked automatically, then fixed."],
    tr:["⚠ Hata bildir","Bu sayfada çalışmayan veya kötü görünen bir şey mi var? Buradan bildirin: hata otomatik olarak kontrol edilir, sonra düzeltilir."],
    ar:["⚠ الإبلاغ عن خطأ","هل هناك شيء لا يعمل أو يظهر بشكل سيئ في هذه الصفحة؟ أخبرنا هنا: يُفحص الخطأ تلقائياً ثم يُصلَح."],
    ur:["⚠ غلطی کی اطلاع دیں","اس صفحے پر کچھ کام نہیں کر رہا یا ٹھیک نظر نہیں آ رہا؟ یہاں بتائیں: غلطی خود بخود جانچی جاتی ہے، پھر درست کی جاتی ہے۔"]};
  var PAN={fr:["Signaler une erreur","Dites ce qui ne va pas sur cette page : un bouton qui ne marche pas, un texte faux, quelque chose de coupé ou mal affiché. L’adresse de la page et la taille de votre écran sont jointes automatiquement.","Ex. : le bouton « Envoyer » ne fait rien / le prix affiché est faux / le menu est coupé à droite…","Votre adresse ou téléphone (facultatif)","Envoyer","Fermer","Décrivez l’erreur en quelques mots.","Merci. Signalement n° {n} reçu à {h}. Il est vérifié automatiquement ; si l’erreur se confirme, elle est corrigée et mise en ligne.","Non envoyé : ","Envoi…"],
    nl:["Een fout melden","Zeg wat er misloopt op deze pagina: een knop die niet werkt, een foute tekst, iets dat afgesneden of slecht weergegeven is. Het adres van de pagina en de grootte van uw scherm worden automatisch meegestuurd.","Bv.: de knop « Verzenden » doet niets / de prijs klopt niet / het menu is rechts afgesneden…","Uw e-mailadres of telefoon (niet verplicht)","Verzenden","Sluiten","Beschrijf de fout in een paar woorden.","Dank u. Melding nr. {n} ontvangen om {h}. Ze wordt automatisch nagekeken; als de fout bevestigd wordt, wordt ze verbeterd en online gezet.","Niet verzonden: ","Verzenden…"],
    en:["Report an error","Tell us what is wrong on this page: a button that does not work, wrong text, something cut off or badly displayed. The page address and your screen size are attached automatically.","E.g.: the “Send” button does nothing / the price shown is wrong / the menu is cut off on the right…","Your email or phone (optional)","Send","Close","Describe the error in a few words.","Thank you. Report no. {n} received at {h}. It is checked automatically; if the error is confirmed, it is fixed and put online.","Not sent: ","Sending…"],
    tr:["Hata bildir","Bu sayfada neyin yanlış olduğunu söyleyin: çalışmayan bir düğme, yanlış bir metin, kesik veya kötü görünen bir şey. Sayfa adresi ve ekran boyutunuz otomatik olarak eklenir.","Örn.: « Gönder » düğmesi hiçbir şey yapmıyor / gösterilen fiyat yanlış / menü sağda kesik…","E-posta veya telefonunuz (isteğe bağlı)","Gönder","Kapat","Hatayı birkaç kelimeyle anlatın.","Teşekkürler. {n} numaralı bildirim saat {h}'de alındı. Otomatik olarak kontrol edilir; hata doğrulanırsa düzeltilip yayına alınır.","Gönderilemedi: ","Gönderiliyor…"],
    ar:["الإبلاغ عن خطأ","قل لنا ما الخطأ في هذه الصفحة: زر لا يعمل، نص خاطئ، شيء مقطوع أو يظهر بشكل سيئ. يُرفق عنوان الصفحة وحجم شاشتك تلقائياً.","مثال: زر « إرسال » لا يفعل شيئاً / السعر المعروض خاطئ / القائمة مقطوعة على اليمين…","بريدك أو هاتفك (اختياري)","إرسال","إغلاق","صف الخطأ ببضع كلمات.","شكراً. استُلم البلاغ رقم {n} الساعة {h}. يُفحص تلقائياً؛ وإذا تأكد الخطأ يُصلَح ويُنشر.","لم يُرسل: ","جارٍ الإرسال…"],
    ur:["غلطی کی اطلاع دیں","بتائیں اس صفحے پر کیا غلط ہے: کوئی بٹن جو کام نہیں کرتا، غلط عبارت، کچھ کٹا ہوا یا ٹھیک نظر نہ آنے والا۔ صفحے کا پتہ اور آپ کی اسکرین کا سائز خود بخود شامل ہو جاتے ہیں۔","مثلاً: « بھیجیں » کا بٹن کچھ نہیں کرتا / دکھائی گئی قیمت غلط ہے / مینو دائیں طرف کٹا ہوا ہے…","آپ کا ای میل یا فون (اختیاری)","بھیجیں","بند کریں","غلطی چند الفاظ میں بیان کریں۔","شکریہ۔ اطلاع نمبر {n} {h} بجے موصول ہوئی۔ یہ خود بخود جانچی جاتی ہے؛ غلطی ثابت ہو تو درست کر کے آن لائن کر دی جاتی ہے۔","نہیں بھیجا گیا: ","بھیجا جا رہا ہے…"]};
  // 28/11 (demande 18) : les explications d'aide du cadre suivent aussi la langue de la page
  var AID={fr:["Décrivez l’erreur avec vos mots : ce que vous avez fait, ce que vous attendiez, ce qui s’est passé.","Facultatif : laissez une adresse ou un numéro si vous voulez être prévenu de la correction.","Envoie le signalement. Il est vérifié automatiquement sur téléphone et sur ordinateur.","Ferme ce cadre sans rien envoyer."],
    nl:["Beschrijf de fout in uw eigen woorden: wat u deed, wat u verwachtte, wat er gebeurde.","Niet verplicht: laat een adres of nummer achter als u wilt weten wanneer de fout verbeterd is.","Verstuurt de melding. Ze wordt automatisch nagekeken op telefoon en computer.","Sluit dit venster zonder iets te versturen."],
    en:["Describe the error in your own words: what you did, what you expected, what happened.","Optional: leave an e-mail or phone number if you want to hear when it is fixed.","Sends the report. It is checked automatically on phone and computer.","Closes this box without sending anything."],
    tr:["Hatayı kendi kelimelerinizle anlatın: ne yaptınız, ne bekliyordunuz, ne oldu.","İsteğe bağlı: düzeltildiğinde haber almak istiyorsanız bir adres veya numara bırakın.","Bildirimi gönderir. Telefonda ve bilgisayarda otomatik olarak kontrol edilir.","Hiçbir şey göndermeden bu kutuyu kapatır."],
    ar:["صف الخطأ بكلماتك: ماذا فعلت، ماذا كنت تتوقع، ماذا حدث.","اختياري: اترك بريداً أو رقماً إذا أردت أن تعرف متى يُصلَح.","يرسل البلاغ. يُفحص تلقائياً على الهاتف والحاسوب.","يغلق هذا الإطار دون إرسال أي شيء."],
    ur:["غلطی اپنے الفاظ میں بیان کریں: آپ نے کیا کیا، کیا توقع تھی، کیا ہوا۔","اختیاری: اگر درستی کی اطلاع چاہتے ہیں تو ای میل یا نمبر چھوڑیں۔","اطلاع بھیجتا ہے۔ یہ فون اور کمپیوٹر پر خود بخود جانچی جاتی ہے۔","کچھ بھیجے بغیر یہ خانہ بند کرتا ہے۔"]};
  function T(i){return PAN[lg()][i];}
  function traduire(){var q=function(x){return document.querySelector(x);};q("#sg_pan h3").textContent=T(0);q("#sg_pan p").textContent=T(1);$("sg_txt").placeholder=T(2);if($("sg_contact"))$("sg_contact").placeholder=T(3);$("sg_go").textContent=T(4);$("sg_x").textContent=T(5);$("sg_pan").setAttribute("aria-label",T(0));var A=AID[lg()]||AID.fr;$("sg_txt").setAttribute("data-aide",A[0]);if($("sg_contact"))$("sg_contact").setAttribute("data-aide",A[1]);$("sg_go").setAttribute("data-aide",A[2]);$("sg_x").setAttribute("data-aide",A[3]);}
  function lg(){var l=(document.documentElement.lang||"fr").slice(0,2).toLowerCase();return TX[l]?l:"fr";}
  function libeller(){var b=$("sg_btn");if(!b)return;var t=TX[lg()];var mot=t[0].replace(/^\u26a0\s*/,"");if(b.getAttribute("aria-label")!==mot){b.innerHTML='<span aria-hidden="true">\u26a0</span><span class="sg_t"> '+mot+"</span>";b.setAttribute("aria-label",mot);}if(b.getAttribute("data-aide")!==t[1])b.setAttribute("data-aide",t[1]);}
  // Ne jamais recouvrir un autre bouton fixe (Demander une modification, aide « ? »…) : on se place au-dessus.
  var tic=0;
  function placer(){var b=$("sg_btn");if(!b||b.hidden||b.classList.contains("sg_dock"))return;b.style.bottom="";
    for(var k=0;k<3;k++){var r=b.getBoundingClientRect(),bouge=false;
      [].forEach.call(document.querySelectorAll("button,a[href]"),function(e){if(e===b||e.closest("#sg_pan")||!e.getClientRects().length)return;var z=e,fx=false;while(z&&z!==document.body){if(getComputedStyle(z).position==="fixed"){fx=true;break;}z=z.parentElement;}if(!fx)return;
        var q=e.getBoundingClientRect();if(q.width<2||q.height<2)return;if(q.left<r.right+6&&q.right>r.left-6&&q.top<r.bottom+6&&q.bottom>r.top-6){b.style.bottom=Math.round(innerHeight-q.top+8)+"px";bouge=true;r=b.getBoundingClientRect();}});
      if(!bouge)break;}}
  function surveiller(){if(tic)return;tic=requestAnimationFrame(function(){tic=0;libeller();placer();});}
  /* Ordre cerveau 1761 (29/11) : « ? » et « ⚠ » ne flottent plus sur le contenu, sur AUCUNE page. Ils se rangent dans une place prévue
     (#aide-place, #signaler-place) ; sinon dans la barre du haut de la page si elle est en ligne (flex) ; sinon dans une fine barre d'outils en tête de page. */
  function acrbOutils(){var o=document.getElementById("outils-place");if(o)return o;
    var cands=["body > .topbar .wrap","body > .topbar","body > .top .wrap","body > .top"];
    for(var i=0;i<cands.length;i++){var c=document.querySelector(cands[i]);if(!c||!c.getClientRects().length)continue;var cs=getComputedStyle(c),r=c.getBoundingClientRect();
      if(/flex/.test(cs.display)&&!/column/.test(cs.flexDirection)&&r.top<8&&r.height<70){o=document.createElement("span");o.id="outils-place";o.className="acrb-outils";c.appendChild(o);break;}}
    if(!o){o=document.createElement("div");o.id="outils-place";o.className="acrb-outils acrb-outils-barre";document.body.insertBefore(o,document.body.firstChild);}
    if(!document.getElementById("acrb-outils-st")){var s=document.createElement("style");s.id="acrb-outils-st";s.textContent=".acrb-outils{display:inline-flex;gap:6px;align-items:center;margin-left:auto;flex:none}.acrb-outils-barre{display:flex;justify-content:flex-end;padding:6px 12px 0;max-width:1200px;margin:0 auto}@media print{.acrb-outils{display:none}}";document.head.appendChild(s);}
    return o;}
  
  function init(){
    if(!document.body)return document.addEventListener("DOMContentLoaded",init);
    if($("sg_btn"))return;
    var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
    var t=jeton();
    document.body.insertAdjacentHTML("beforeend",'<div class="sg_place" aria-hidden="true"></div>'+
      '<button id="sg_btn" type="button" data-aide="Vous voyez quelque chose qui ne marche pas ou qui s’affiche mal sur cette page ? Dites-le ici : l’erreur est vérifiée automatiquement puis corrigée.">⚠ Signaler une erreur</button>'+
      '<div id="sg_pan" hidden role="dialog" aria-label="Signaler une erreur"><h3>Signaler une erreur</h3>'+
      '<p>Dites ce qui ne va pas sur cette page : un bouton qui ne marche pas, un texte faux, quelque chose de coupé ou mal affiché. L’adresse de la page et la taille de votre écran sont jointes automatiquement.</p>'+
      '<textarea id="sg_txt" data-aide="Décrivez l’erreur avec vos mots : ce que vous avez fait, ce que vous attendiez, ce qui s’est passé." placeholder="Ex. : le bouton « Envoyer » ne fait rien / le prix affiché est faux / le menu est coupé à droite…"></textarea>'+
      (t?'':'<input id="sg_contact" type="text" autocomplete="email" data-aide="Facultatif : laissez une adresse ou un numéro si vous voulez être prévenu de la correction." placeholder="Votre adresse ou téléphone (facultatif)">')+
      '<div class="sg_r"><button type="button" id="sg_go" data-aide="Envoie le signalement. Il est vérifié automatiquement sur téléphone et sur ordinateur.">Envoyer</button><button type="button" class="o" id="sg_x" data-aide="Ferme ce cadre sans rien envoyer.">Fermer</button></div><div id="sg_ok" role="status"></div></div>');
    /* Ordre cerveau 1721 : une page qui prévoit une place (#signaler-place, ex. le mode terrain) y range le bouton, qui ne flotte plus sur le contenu */
    var pl=$("signaler-place")||acrbOutils();if(pl){$("sg_btn").classList.add("sg_dock");pl.insertBefore($("sg_btn"),pl.querySelector(".aide-btn"));}
    libeller();placer();addEventListener("resize",surveiller);
    try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var t=ms[i].target;if(t.id==="sg_btn"||(t.closest&&t.closest("#sg_pan")))continue;surveiller();return;}}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","style","class","lang"]});}catch(e){}
    setTimeout(surveiller,1500);
    $("sg_btn").onclick=function(){traduire();
      /* 03/12 (Karim) : le cadre ne déplace pas la page. Il s'ouvre en bas de l'écran (moins de la moitié), et la page reçoit
         une marge du même montant : ce que l'utilisateur veut signaler reste sous ses yeux et tout bouton reste atteignable. */
      var pn=$("sg_pan");pn.classList.remove("sg_inline");if(pn.parentNode!==document.body)document.body.appendChild(pn);
      var y0=scrollY;pn.hidden=false;document.documentElement.style.setProperty("--sg-h",(pn.offsetHeight+16)+"px");document.documentElement.classList.add("sg_ouvert");if(Math.abs(scrollY-y0)>2)scrollTo({top:y0,behavior:"instant"});
      $("sg_btn").hidden=true;$("sg_ok").textContent="";$("sg_ok").className="";try{$("sg_txt").focus({preventScroll:true});}catch(e){$("sg_txt").focus();}};
    $("sg_x").onclick=function(){$("sg_pan").hidden=true;document.documentElement.classList.remove("sg_ouvert");$("sg_btn").hidden=false;placer();};
    $("sg_go").onclick=function(){
      var b=this,txt=$("sg_txt").value.trim(),ok=$("sg_ok");
      if(txt.length<5){ok.className="bad";ok.textContent=T(6);return;}
      b.disabled=true;b.textContent=T(9);ok.className="";ok.textContent="";
      var s=jeton(),h={"apikey":CLE,"Content-Type":"application/json","Authorization":"Bearer "+(s?s.access_token:CLE)};
      var ctx={largeur:innerWidth,hauteur:innerHeight,ratio:window.devicePixelRatio||1,navigateur:navigator.userAgent.slice(0,300),langue:navigator.language,ecran:ecran(),titre:document.title.slice(0,150),erreurs_js:JS.slice()};
      fetch(SB+"/rest/v1/rpc/acrb_erreur_signaler",{method:"POST",headers:h,body:JSON.stringify({p_url:(location.origin+location.pathname+location.search+(/token|code=|error/i.test(location.hash)?"":location.hash)).replace(/([?&])(access_token|refresh_token|code|token|g)=[^&#]*/gi,"$1$2=retire").slice(0,500),p_texte:txt,p_contexte:ctx,p_contact:$("sg_contact")?$("sg_contact").value:null})})
        .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j};});})
        .then(function(x){b.disabled=false;b.textContent=T(4);
          if(!x.ok){ok.className="bad";ok.textContent=T(8)+((x.j&&x.j.message)||"…");return;}
          ok.className="ok";ok.textContent="✓ "+T(7).replace("{n}",x.j).replace("{h}",new Date().toLocaleTimeString("fr-BE",{hour:"2-digit",minute:"2-digit"}));
          $("sg_txt").value="";if($("sg_contact"))$("sg_contact").value="";})
        .catch(function(){b.disabled=false;b.textContent=T(4);ok.className="bad";ok.textContent=T(8)+"—";});
    };
  }
  window.SIGNALER={init:init};init();
})();
