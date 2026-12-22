/* Règles d'aide propres à Shopping Brabant (demande 18, 28/11/2026), lues par aide_portail.js : cartes de commerces,
   balade, catégories, filtres, carte et langues. Huit langues, comme le site (fr, nl, en, ar, de, es, it, tr ; demande 89). */
window.AIDE_REGLES=function(e,l){
  var X={
    fr:{fiche:"Ouvre la fiche de « %s » : adresse, horaires, téléphone et plan.",fiche0:"Ouvre la fiche de ce commerce : adresse, horaires, téléphone et plan.",
        balade:"Dans la balade, place la vue devant « %s ».",prec:"Recule d'un commerce dans la balade.",suiv:"Avance d'un commerce dans la balade.",
        cat:"Filtre la liste : n'affiche que les commerces « %s ».",tout:"Affiche de nouveau tous les commerces.",
        ouvert:"N'affiche que les commerces ouverts en ce moment, d'après leurs horaires.",plus:"Affiche la suite de la liste des commerces.",
        cherche:"Tapez une enseigne, un numéro de rue ou un article (par exemple « robe » ou « 93 »), puis lancez la recherche.",lance:"Lance la recherche avec le mot tapé.",
        rue:"Choisissez une rue : la liste et la carte ne montrent plus que ses commerces.",fr:"Affiche le site en français.",nl:"Affiche le site en néerlandais.",en:"Affiche le site en anglais.",
        zin:"Agrandit la carte.",zout:"Éloigne la carte.",credit:"Ouvre le site des auteurs de la carte, dans un nouvel onglet.",gmaps:"Ouvre l'itinéraire dans Google Maps.",
        haut:"Revient en haut de l'annuaire.",nl_ok:"Inscrit votre adresse aux nouvelles du quartier ; une confirmation s'affiche à côté.",espace:"Ouvre votre espace commerçant : votre fiche, vos photos, vos horaires.",pres:"Classe les commerces du plus proche au plus loin de vous (votre position est demandée une fois, elle n'est pas enregistrée).",curseur:"Faites glisser pour avancer dans la rue, de la gare du Nord à la place Liedts.",tous:"Cochez pour voir aussi les entreprises sans vitrine (grossistes, bureaux, sièges).",svf:"Ouvre la fiche du commerce devant lequel vous êtes dans la balade.",ar:"Affiche le site en arabe (lecture de droite à gauche).",de:"Affiche le site en allemand.",es:"Affiche le site en espagnol.",it:"Affiche le site en italien.",tr:"Affiche le site en turc.",langsel:"Choisissez la langue du site : français, néerlandais, anglais, arabe, allemand, espagnol, italien ou turc."},
    nl:{fiche:"Opent de fiche van « %s »: adres, openingsuren, telefoon en kaart.",fiche0:"Opent de fiche van deze winkel: adres, openingsuren, telefoon en kaart.",
        balade:"Plaatst het zicht in de wandeling voor « %s ».",prec:"Eén winkel terug in de wandeling.",suiv:"Eén winkel verder in de wandeling.",
        cat:"Filtert de lijst: toont alleen de winkels « %s ».",tout:"Toont opnieuw alle winkels.",
        ouvert:"Toont alleen de winkels die nu open zijn, volgens hun openingsuren.",plus:"Toont het vervolg van de lijst met winkels.",
        cherche:"Typ een winkelnaam, een huisnummer of een artikel (bijvoorbeeld « jurk » of « 93 ») en start de zoekopdracht.",lance:"Start de zoekopdracht met het getypte woord.",
        rue:"Kies een straat: de lijst en de kaart tonen alleen nog haar winkels.",fr:"Toont de site in het Frans.",nl:"Toont de site in het Nederlands.",en:"Toont de site in het Engels.",
        zin:"Zoomt in op de kaart.",zout:"Zoomt uit op de kaart.",credit:"Opent de site van de makers van de kaart, in een nieuw tabblad.",gmaps:"Opent de route in Google Maps.",
        haut:"Gaat terug naar het begin van de gids.",nl_ok:"Schrijft uw adres in voor het buurtnieuws; een bevestiging verschijnt ernaast.",espace:"Opent uw handelaarsruimte: uw fiche, foto's en openingsuren.",pres:"Rangschikt de winkels van dichtbij naar ver van u (uw positie wordt één keer gevraagd en niet bewaard).",curseur:"Schuif om door de straat te wandelen, van het Noordstation tot het Liedtsplein.",tous:"Vink aan om ook bedrijven zonder etalage te zien (groothandels, kantoren, zetels).",svf:"Opent de fiche van de winkel waar u in de wandeling voor staat.",ar:"Toont de site in het Arabisch (van rechts naar links).",de:"Toont de site in het Duits.",es:"Toont de site in het Spaans.",it:"Toont de site in het Italiaans.",tr:"Toont de site in het Turks.",langsel:"Kies de taal van de site: Frans, Nederlands, Engels, Arabisch, Duits, Spaans, Italiaans of Turks."},
    en:{fiche:"Opens the page of « %s »: address, opening hours, phone and map.",fiche0:"Opens this shop's page: address, opening hours, phone and map.",
        balade:"In the walk, moves the view in front of « %s ».",prec:"Goes back one shop in the walk.",suiv:"Goes forward one shop in the walk.",
        cat:"Filters the list: shows only « %s » shops.",tout:"Shows all shops again.",
        ouvert:"Shows only the shops open right now, according to their hours.",plus:"Shows more shops from the list.",
        cherche:"Type a shop name, a street number or an item (for example « dress » or « 93 »), then search.",lance:"Searches with the word you typed.",
        rue:"Choose a street: the list and the map then show only its shops.",fr:"Shows the site in French.",nl:"Shows the site in Dutch.",en:"Shows the site in English.",
        zin:"Zooms in on the map.",zout:"Zooms out of the map.",credit:"Opens the map makers' website in a new tab.",gmaps:"Opens the route in Google Maps.",
        haut:"Goes back to the top of the guide.",nl_ok:"Signs your address up for neighbourhood news; a confirmation appears next to it.",espace:"Opens your shopkeeper area: your page, photos and opening hours.",pres:"Sorts shops from nearest to farthest from you (your position is asked once and not stored).",curseur:"Slide to walk along the street, from the North station to Place Liedts.",tous:"Tick to also see businesses without a shopfront (wholesalers, offices, head offices).",svf:"Opens the page of the shop you are standing in front of in the walk.",ar:"Shows the site in Arabic (right to left).",de:"Shows the site in German.",es:"Shows the site in Spanish.",it:"Shows the site in Italian.",tr:"Shows the site in Turkish.",langsel:"Choose the site language: French, Dutch, English, Arabic, German, Spanish, Italian or Turkish."},
    de:{fiche:"Öffnet den Eintrag von « %s »: Adresse, Öffnungszeiten, Telefon und Karte.",fiche0:"Öffnet den Eintrag dieses Geschäfts: Adresse, Öffnungszeiten, Telefon und Karte.",
        balade:"Stellt die Ansicht im Rundgang vor « %s ».",prec:"Ein Geschäft zurück im Rundgang.",suiv:"Ein Geschäft weiter im Rundgang.",
        cat:"Filtert die Liste: zeigt nur Geschäfte « %s ».",tout:"Zeigt wieder alle Geschäfte.",
        ouvert:"Zeigt nur die Geschäfte, die laut ihren Öffnungszeiten jetzt geöffnet sind.",plus:"Zeigt weitere Geschäfte der Liste.",
        cherche:"Geben Sie einen Geschäftsnamen, eine Hausnummer oder einen Artikel ein (zum Beispiel « Kleid » oder « 93 ») und starten Sie die Suche.",lance:"Startet die Suche mit dem eingegebenen Wort.",
        rue:"Wählen Sie eine Straße: Liste und Karte zeigen dann nur noch ihre Geschäfte.",fr:"Zeigt die Website auf Französisch.",nl:"Zeigt die Website auf Niederländisch.",en:"Zeigt die Website auf Englisch.",ar:"Zeigt die Website auf Arabisch (von rechts nach links).",de:"Zeigt die Website auf Deutsch.",es:"Zeigt die Website auf Spanisch.",it:"Zeigt die Website auf Italienisch.",tr:"Zeigt die Website auf Türkisch.",langsel:"Wählen Sie die Sprache der Website: Französisch, Niederländisch, Englisch, Arabisch, Deutsch, Spanisch, Italienisch oder Türkisch.",
        zin:"Vergrößert die Karte.",zout:"Verkleinert die Karte.",credit:"Öffnet die Website der Kartenersteller in einem neuen Tab.",gmaps:"Öffnet die Route in Google Maps.",
        haut:"Zurück zum Anfang des Verzeichnisses.",nl_ok:"Meldet Ihre Adresse für die Neuigkeiten aus dem Viertel an; daneben erscheint eine Bestätigung.",espace:"Öffnet Ihren Händlerbereich: Ihr Eintrag, Ihre Fotos und Öffnungszeiten.",pres:"Sortiert die Geschäfte von nah nach fern (Ihr Standort wird einmal abgefragt und nicht gespeichert).",curseur:"Schieben, um die Straße entlangzugehen, vom Nordbahnhof bis zum Place Liedts.",tous:"Ankreuzen, um auch Unternehmen ohne Schaufenster zu sehen (Großhändler, Büros, Sitze).",svf:"Öffnet den Eintrag des Geschäfts, vor dem Sie im Rundgang stehen."},
    es:{fiche:"Abre la ficha de « %s »: dirección, horario, teléfono y mapa.",fiche0:"Abre la ficha de esta tienda: dirección, horario, teléfono y mapa.",
        balade:"En el paseo, coloca la vista frente a « %s ».",prec:"Retrocede una tienda en el paseo.",suiv:"Avanza una tienda en el paseo.",
        cat:"Filtra la lista: solo muestra las tiendas « %s ».",tout:"Vuelve a mostrar todas las tiendas.",
        ouvert:"Solo muestra las tiendas abiertas en este momento, según su horario.",plus:"Muestra más tiendas de la lista.",
        cherche:"Escriba un nombre de tienda, un número de calle o un artículo (por ejemplo « vestido » o « 93 ») y lance la búsqueda.",lance:"Busca con la palabra escrita.",
        rue:"Elija una calle: la lista y el mapa solo mostrarán sus tiendas.",fr:"Muestra el sitio en francés.",nl:"Muestra el sitio en neerlandés.",en:"Muestra el sitio en inglés.",ar:"Muestra el sitio en árabe (de derecha a izquierda).",de:"Muestra el sitio en alemán.",es:"Muestra el sitio en español.",it:"Muestra el sitio en italiano.",tr:"Muestra el sitio en turco.",langsel:"Elija el idioma del sitio: francés, neerlandés, inglés, árabe, alemán, español, italiano o turco.",
        zin:"Acerca el mapa.",zout:"Aleja el mapa.",credit:"Abre el sitio de los autores del mapa en una pestaña nueva.",gmaps:"Abre la ruta en Google Maps.",
        haut:"Vuelve al principio del directorio.",nl_ok:"Inscribe su dirección en las noticias del barrio; al lado aparece una confirmación.",espace:"Abre su espacio de comerciante: su ficha, sus fotos y su horario.",pres:"Ordena las tiendas de la más cercana a la más lejana (su ubicación se pide una vez y no se guarda).",curseur:"Deslice para recorrer la calle, de la estación del Norte a la place Liedts.",tous:"Marque para ver también las empresas sin escaparate (mayoristas, oficinas, sedes).",svf:"Abre la ficha de la tienda frente a la que se encuentra en el paseo."},
    it:{fiche:"Apre la scheda di « %s »: indirizzo, orari, telefono e mappa.",fiche0:"Apre la scheda di questo negozio: indirizzo, orari, telefono e mappa.",
        balade:"Nella passeggiata, porta la vista davanti a « %s ».",prec:"Torna indietro di un negozio nella passeggiata.",suiv:"Avanza di un negozio nella passeggiata.",
        cat:"Filtra l'elenco: mostra solo i negozi « %s ».",tout:"Mostra di nuovo tutti i negozi.",
        ouvert:"Mostra solo i negozi aperti in questo momento, secondo i loro orari.",plus:"Mostra altri negozi dell'elenco.",
        cherche:"Scrivi il nome di un negozio, un numero civico o un articolo (per esempio « vestito » o « 93 »), poi avvia la ricerca.",lance:"Avvia la ricerca con la parola scritta.",
        rue:"Scegli una via: l'elenco e la mappa mostreranno solo i suoi negozi.",fr:"Mostra il sito in francese.",nl:"Mostra il sito in neerlandese.",en:"Mostra il sito in inglese.",ar:"Mostra il sito in arabo (da destra a sinistra).",de:"Mostra il sito in tedesco.",es:"Mostra il sito in spagnolo.",it:"Mostra il sito in italiano.",tr:"Mostra il sito in turco.",langsel:"Scegli la lingua del sito: francese, neerlandese, inglese, arabo, tedesco, spagnolo, italiano o turco.",
        zin:"Ingrandisce la mappa.",zout:"Rimpicciolisce la mappa.",credit:"Apre il sito degli autori della mappa in una nuova scheda.",gmaps:"Apre il percorso in Google Maps.",
        haut:"Torna all'inizio dell'elenco.",nl_ok:"Iscrive il tuo indirizzo alle notizie del quartiere; accanto compare una conferma.",espace:"Apre la tua area commerciante: la tua scheda, le foto e gli orari.",pres:"Ordina i negozi dal più vicino al più lontano (la tua posizione viene chiesta una volta e non salvata).",curseur:"Scorri per percorrere la via, dalla Stazione Nord a place Liedts.",tous:"Seleziona per vedere anche le imprese senza vetrina (grossisti, uffici, sedi).",svf:"Apre la scheda del negozio davanti al quale ti trovi nella passeggiata."},
    tr:{fiche:"« %s » kaydını açar: adres, çalışma saatleri, telefon ve harita.",fiche0:"Bu dükkânın kaydını açar: adres, çalışma saatleri, telefon ve harita.",
        balade:"Gezintide görünümü « %s » önüne getirir.",prec:"Gezintide bir dükkân geri gider.",suiv:"Gezintide bir dükkân ileri gider.",
        cat:"Listeyi süzer: yalnızca « %s » dükkânlarını gösterir.",tout:"Tüm dükkânları yeniden gösterir.",
        ouvert:"Çalışma saatlerine göre yalnızca şu an açık olan dükkânları gösterir.",plus:"Listeden daha fazla dükkân gösterir.",
        cherche:"Bir dükkân adı, kapı numarası veya ürün yazın (örneğin « elbise » veya « 93 »), sonra aramayı başlatın.",lance:"Yazılan kelimeyle arar.",
        rue:"Bir sokak seçin: liste ve harita yalnızca o sokağın dükkânlarını gösterir.",fr:"Siteyi Fransızca gösterir.",nl:"Siteyi Felemenkçe gösterir.",en:"Siteyi İngilizce gösterir.",ar:"Siteyi Arapça gösterir (sağdan sola).",de:"Siteyi Almanca gösterir.",es:"Siteyi İspanyolca gösterir.",it:"Siteyi İtalyanca gösterir.",tr:"Siteyi Türkçe gösterir.",langsel:"Sitenin dilini seçin: Fransızca, Felemenkçe, İngilizce, Arapça, Almanca, İspanyolca, İtalyanca veya Türkçe.",
        zin:"Haritayı yakınlaştırır.",zout:"Haritayı uzaklaştırır.",credit:"Harita yapımcılarının sitesini yeni sekmede açar.",gmaps:"Yol tarifini Google Haritalar'da açar.",
        haut:"Rehberin başına döner.",nl_ok:"Adresinizi mahalle haberlerine kaydeder; yanında bir onay görünür.",espace:"Esnaf alanınızı açar: kaydınız, fotoğraflarınız ve çalışma saatleriniz.",pres:"Dükkânları size en yakından en uzağa sıralar (konumunuz bir kez sorulur ve saklanmaz).",curseur:"Kuzey Garı'ndan Liedts Meydanı'na sokakta yürümek için kaydırın.",tous:"Vitrini olmayan işletmeleri de görmek için işaretleyin (toptancılar, bürolar, merkezler).",svf:"Gezintide önünde durduğunuz dükkânın kaydını açar."},
    ar:{fiche:"يفتح بطاقة « %s »: العنوان، أوقات العمل، الهاتف والخريطة.",fiche0:"يفتح بطاقة هذا المتجر: العنوان، أوقات العمل، الهاتف والخريطة.",
        balade:"في الجولة، يضع المشهد أمام « %s ».",prec:"يرجع متجرًا واحدًا في الجولة.",suiv:"يتقدّم متجرًا واحدًا في الجولة.",
        cat:"يصفّي القائمة: لا يعرض إلا متاجر « %s ».",tout:"يعرض كل المتاجر من جديد.",
        ouvert:"لا يعرض إلا المتاجر المفتوحة الآن، حسب أوقات عملها.",plus:"يعرض متاجر أخرى من القائمة.",
        cherche:"اكتبوا اسم متجر أو رقم شارع أو منتجًا (مثلاً « فستان » أو « 93 ») ثم ابدؤوا البحث.",lance:"يبحث بالكلمة المكتوبة.",
        rue:"اختاروا شارعًا: لن تعرض القائمة والخريطة إلا متاجره.",fr:"يعرض الموقع بالفرنسية.",nl:"يعرض الموقع بالهولندية.",en:"يعرض الموقع بالإنجليزية.",ar:"يعرض الموقع بالعربية (من اليمين إلى اليسار).",de:"يعرض الموقع بالألمانية.",es:"يعرض الموقع بالإسبانية.",it:"يعرض الموقع بالإيطالية.",tr:"يعرض الموقع بالتركية.",langsel:"اختاروا لغة الموقع: الفرنسية، الهولندية، الإنجليزية، العربية، الألمانية، الإسبانية، الإيطالية أو التركية.",
        zin:"يكبّر الخريطة.",zout:"يصغّر الخريطة.",credit:"يفتح موقع صانعي الخريطة في نافذة جديدة.",gmaps:"يفتح المسار في خرائط Google.",
        haut:"يعود إلى أعلى الدليل.",nl_ok:"يسجّل عنوانكم في أخبار الحي؛ يظهر تأكيد بجانبه.",espace:"يفتح فضاءكم كتاجر: بطاقتكم وصوركم وأوقات عملكم.",pres:"يرتّب المتاجر من الأقرب إلى الأبعد عنكم (يُطلب موقعكم مرة واحدة ولا يُحفظ).",curseur:"اسحبوا للتجوّل في الشارع، من محطة الشمال إلى ساحة ليدتس.",tous:"ضعوا علامة لرؤية المؤسسات بلا واجهة أيضًا (تجار الجملة، المكاتب، المقرات).",svf:"يفتح بطاقة المتجر الذي تقفون أمامه في الجولة."}
  }[l]||null;if(!X)return null;
  var h=e.getAttribute("href")||"",t=function(m,x){return m.replace("%s",String(x||"").replace(/\s+/g," ").trim().slice(0,60));},
      nom=function(){var n=e.querySelector("h4,span,b:not(:first-child),.b b");return n&&n.textContent.trim()||"";};
  if(e.id==="nearme")return X.pres;if(e.id==="w3d-pos")return X.curseur;if(e.id==="all")return X.tous;if(e.id==="sv-fiche")return X.svf;
  if(e.tagName==="A"&&/^#c-\d+/.test(h)){var n=nom();return n&&!/^\d+$/.test(n)?t(X.fiche,n):X.fiche0;}
  if(e.dataset&&e.dataset.l&&X[e.dataset.l])return X[e.dataset.l];
  if(e.tagName==="BUTTON"&&e.dataset.i!=null){var b=e.querySelector("b"),s=(e.textContent||"").replace(b?b.textContent:"","").trim();return t(X.balade,(b?b.textContent+" ":"")+s);}
  if(e.id==="sv-prev")return X.prec;if(e.id==="sv-next")return X.suiv;
  if(e.tagName==="BUTTON"&&e.dataset.c!=null){var c=(e.querySelector("b,span")||e).textContent.replace(/\d+\s*$/,"").trim();return e.dataset.c===""||/^(tout|alle|all)$/i.test(c)?X.tout:t(X.cat,c);}
  if(e.tagName==="SELECT"&&e.id==="street")return X.rue;if(e.tagName==="SELECT"&&e.id==="langsel")return X.langsel;
  if(e.classList.contains("leaflet-control-zoom-in"))return X.zin;if(e.classList.contains("leaflet-control-zoom-out"))return X.zout;
  if(/leafletjs\.com|openstreetmap\.org/.test(h))return X.credit;if(/google\.[a-z.]+\/maps/.test(h))return X.gmaps;
  if(e.classList.contains("brand"))return X.haut;
  if(e.tagName==="INPUT"&&(e.type==="search"||/recherch|zoek|search/i.test(e.placeholder+" "+(e.getAttribute("aria-label")||""))))return X.cherche;
  if(e.tagName==="BUTTON"&&e.closest("form")&&e.closest("form").querySelector("input[type=search],input[id*=q]")&&!e.closest("#nlform"))return X.lance;
  if(e.closest&&e.closest("#nlform")&&e.tagName==="BUTTON")return X.nl_ok;
  if(e.tagName==="BUTTON"&&/ouvert|open/i.test(e.textContent)&&!e.dataset.c)return X.ouvert;
  if(e.tagName==="BUTTON"&&/\d+\s*(restant|resterend|remaining)|plus de commerces|meer winkels|more shops/i.test(e.textContent))return X.plus;
  if(e.tagName==="A"&&/fiche\.html/.test(h)&&/ncta|espace|ruimte|area/i.test(e.className+" "+e.textContent))return X.espace;
  return null;};

/* Aide des portails publics (demande 18, 28/11/2026) : chaque lien, bouton, volet et champ du site reçoit une explication
   en langage simple, en français, en néerlandais ou en anglais selon la page, puis aide.js (le même que Gestion) l'affiche au survol,
   au toucher en mode aide et sous chaque champ. Rien n'est écrasé : une explication déjà posée à la main reste. */
(function(){
  // 28/11 : trois langues (fr, nl, en) ; 05/12 (demande 89) : + de, es, it (tr, ar, ur déjà là) ; la langue suit <html lang>, y compris quand le site change de langue sans recharger.
  var DICO={nl:{
    sec:"Gaat naar het onderdeel « %s » op deze pagina.",ext:"Opent « %s ».",mail:"Schrijft een e-mail naar %s.",tel:"Belt %s.",lang:"Toont deze pagina in het Frans.",
    shop:"Opent Shopping Brabant: de gids van alle winkels in de straat, met kaart en wandeling.",espace:"Opent het beheer van ACRB (bestuur, leden, handelaars). Aanmelden met uw Google-account.",
    plan:"Opent het strategisch plan 2026-2030 van de vereniging.",fiche:"Opent het formulier van de handelaarsfiche: uw winkel in de gids, in een paar minuten.",
    sum:"Klapt open of dicht: %s.",champ:"In te vullen: %s.",mailin:"Uw e-mailadres, bijvoorbeeld naam@voorbeeld.be.",telin:"Uw telefoonnummer, bijvoorbeeld 0470 12 34 56.",
    nombre:"Een getal, bijvoorbeeld 45.",choix:"Kies in de lijst: %s.",coche:"Vink aan wat u interesseert; meerdere keuzes mogelijk.",accord:"Verplicht: uw akkoord om de data en de voorstellen van de vereniging te ontvangen. U kunt zich altijd uitschrijven.",
    envoi:"Verstuurt het formulier. Een bevestiging verschijnt meteen op het scherm.",haut:"Gaat terug naar het begin van de pagina.",radio:"Kies een antwoord: « %s ».",fichier:"Kies een afbeelding op uw telefoon of computer: %s.",heure:"Uur, bijvoorbeeld 10:00: %s.",url:"Een volledig internetadres, bijvoorbeeld https://…: %s.",coche1:"Vink aan als dit van toepassing is: « %s ».",retirer:"Verwijdert dit onderdeel uit de fiche; er wordt niets verstuurd voor de verzendknop.",ajouter:"Voegt een in te vullen blok toe: %s.",chercher:"Start de zoekopdracht met wat u typte.",reset:"Wist wat hier ingevuld is om opnieuw te beginnen.",etape:"Gaat naar stap « %s » van de fiche.",site:"Opent de website van deze instelling in een nieuw tabblad.",accueil:"Gaat terug naar de startpagina van deze site.",fermer:"Sluit zonder iets te versturen.",filtre:"Filtert: toont alleen « %s ».",tout:"Toont opnieuw alles.",plus:"Toont het vervolg van de lijst.",bouton:"Opent « %s ».",L:{fr:"Toont deze pagina in het Frans.",nl:"Toont deze pagina in het Nederlands.",en:"Toont deze pagina in het Engels.",tr:"Toont deze pagina in het Turks.",ar:"Toont deze pagina in het Arabisch.",ur:"Toont deze pagina in het Urdu.",de:"Toont deze pagina in het Duits.",es:"Toont deze pagina in het Spaans.",it:"Toont deze pagina in het Italiaans."},quartier:"Opent Quartier Nord: het nieuws van de buurt en de inschrijving van de bewoners.",stag:"Opent de pagina voor stagiairs en vrijwilligers van de vereniging.",guide:"Opent de buurtgids: nuttige adressen, politie, gemeenten, parkeren.",fb:"Opent de Facebookpagina van de straat in een nieuw tabblad.",choix0:"Kies wat bij u past.",modele:"In te vullen volgens dit voorbeeld: %s.",
    demande:"Opent een kort formulier: uw vraag gaat rechtstreeks naar het bestuur van de vereniging.",
    D:{adhesion:"Opent een kort formulier om lid te worden van de vereniging; het bestuur antwoordt u.",administration:"Voor een administratie, kabinet of instelling: opent een kort formulier naar het bestuur.",
       benevolat:"Opent een kort formulier om vrijwilliger te worden bij de vereniging.",contact:"Opent een kort formulier om de vereniging te schrijven.",
       implantation:"Opent een kort formulier om u in de straat te vestigen (pand, buurt, contacten).",investissement:"Opent een kort formulier voor een investeringsproject in de buurt.",
       partenariat:"Opent een kort formulier om een partnerschap voor te stellen.",presse:"Opent een kort formulier voor de pers (interview, cijfers, foto's).",
       projet:"Opent een kort formulier om een project of oplossing voor de buurt voor te stellen.",stage:"Opent een kort formulier voor een stage bij de vereniging."}
},fr:{
    sec:"Va à la partie « %s » de cette page.",ext:"Ouvre « %s ».",mail:"Écrit un courriel à %s.",tel:"Appelle le %s.",lang:"Affiche cette page en néerlandais.",
    shop:"Ouvre Shopping Brabant : l'annuaire de tous les commerces de la rue, avec carte et balade.",espace:"Ouvre la Gestion de l'ACRB (conseil, membres, commerçants). Connexion avec votre compte Google.",
    plan:"Ouvre le plan stratégique 2026-2030 de l'association.",fiche:"Ouvre le formulaire de la fiche commerçant : votre commerce dans l'annuaire, en quelques minutes.",
    sum:"Déplie ou replie : %s.",champ:"À remplir : %s.",mailin:"Votre adresse e-mail, par exemple nom@exemple.be.",telin:"Votre numéro de téléphone, par exemple 0470 12 34 56.",
    nombre:"Un nombre, par exemple 45.",choix:"Choisissez dans la liste : %s.",coche:"Cochez ce qui vous intéresse ; plusieurs choix possibles.",accord:"Obligatoire : votre accord pour recevoir les dates et les propositions de l'association. Désinscription possible à tout moment.",
    envoi:"Envoie le formulaire. Une confirmation s'affiche tout de suite à l'écran.",haut:"Revient en haut de la page.",radio:"Choisissez une réponse : « %s ».",fichier:"Choisissez une image depuis votre téléphone ou votre ordinateur : %s.",heure:"Heure, par exemple 10:00 : %s.",url:"Une adresse internet complète, par exemple https://… : %s.",coche1:"Cochez si cela s'applique : « %s ».",retirer:"Retire cet élément de la fiche ; rien n'est envoyé avant le bouton d'envoi.",ajouter:"Ajoute un bloc à remplir : %s.",chercher:"Lance la recherche avec ce que vous avez tapé.",reset:"Efface ce qui a été rempli ici pour repartir de zéro.",etape:"Va à l'étape « %s » de la fiche.",site:"Ouvre le site internet de cet organisme, dans un nouvel onglet.",accueil:"Revient à l'accueil de ce site.",fermer:"Ferme sans rien envoyer.",filtre:"Filtre : n'affiche que « %s ».",tout:"Affiche de nouveau tout.",plus:"Affiche la suite de la liste.",bouton:"Ouvre « %s ».",L:{fr:"Affiche cette page en français.",nl:"Affiche cette page en néerlandais.",en:"Affiche cette page en anglais.",tr:"Affiche cette page en turc.",ar:"Affiche cette page en arabe.",ur:"Affiche cette page en ourdou.",de:"Affiche cette page en allemand.",es:"Affiche cette page en espagnol.",it:"Affiche cette page en italien."},quartier:"Ouvre Quartier Nord : les nouvelles du quartier et l'inscription des riverains.",stag:"Ouvre la page des stagiaires et des bénévoles de l'association.",guide:"Ouvre le guide du quartier : adresses utiles, police, communes, parking.",fb:"Ouvre la page Facebook de la rue dans un nouvel onglet.",choix0:"Choisissez ce qui vous correspond.",modele:"À remplir sur ce modèle : %s.",demande:"Ouvre un court formulaire : votre demande arrive directement au conseil de l'association.",
    D:{adhesion:"Ouvre un court formulaire pour adhérer à l'association ; le conseil vous répond.",administration:"Pour une administration, un cabinet ou un organisme : ouvre un court formulaire adressé au conseil.",
       benevolat:"Ouvre un court formulaire pour devenir bénévole à l'association.",contact:"Ouvre un court formulaire pour écrire à l'association.",
       implantation:"Ouvre un court formulaire pour s'installer dans la rue (local, quartier, contacts).",investissement:"Ouvre un court formulaire pour un projet d'investissement dans le quartier.",
       partenariat:"Ouvre un court formulaire pour proposer un partenariat.",presse:"Ouvre un court formulaire pour la presse (interview, chiffres, photos).",
       projet:"Ouvre un court formulaire pour proposer un projet ou une solution pour le quartier.",stage:"Ouvre un court formulaire pour un stage à l'association."}
},en:{
    sec:"Goes to the « %s » part of this page.",ext:"Opens « %s ».",mail:"Writes an e-mail to %s.",tel:"Calls %s.",lang:"Shows this page in French.",
    shop:"Opens Shopping Brabant: the guide to every shop in the street, with map and walk.",espace:"Opens ACRB management (board, members, shopkeepers). Sign in with your Google account.",
    plan:"Opens the association's 2026-2030 strategic plan.",fiche:"Opens the shopkeeper form: your shop in the guide, in a few minutes.",
    sum:"Opens or closes: %s.",champ:"To fill in: %s.",mailin:"Your e-mail address, for example name@example.be.",telin:"Your phone number, for example +32 470 12 34 56.",
    nombre:"A number, for example 45.",choix:"Choose from the list: %s.",coche:"Tick what interests you; several choices possible.",accord:"Required: your consent to receive the association's dates and offers. You can unsubscribe at any time.",
    envoi:"Sends the form. A confirmation appears on screen straight away.",haut:"Goes back to the top of the page.",radio:"Choose an answer: « %s ».",fichier:"Choose a picture from your phone or computer: %s.",heure:"Time, for example 10:00: %s.",url:"A full web address, for example https://…: %s.",coche1:"Tick if this applies: « %s ».",retirer:"Removes this item from the form; nothing is sent before the send button.",ajouter:"Adds a block to fill in: %s.",chercher:"Searches with what you typed.",reset:"Clears what was filled in here to start again.",etape:"Goes to the « %s » step of the form.",site:"Opens this organisation's website in a new tab.",accueil:"Goes back to this site's home page.",fermer:"Closes without sending anything.",filtre:"Filters: shows only « %s ».",tout:"Shows everything again.",plus:"Shows more of the list.",bouton:"Opens « %s ».",L:{fr:"Shows this page in French.",nl:"Shows this page in Dutch.",en:"Shows this page in English.",tr:"Shows this page in Turkish.",ar:"Shows this page in Arabic.",ur:"Shows this page in Urdu.",de:"Shows this page in German.",es:"Shows this page in Spanish.",it:"Shows this page in Italian."},quartier:"Opens Quartier Nord: neighbourhood news and residents' sign-up.",stag:"Opens the page for the association's interns and volunteers.",guide:"Opens the neighbourhood guide: useful addresses, police, municipalities, parking.",fb:"Opens the street's Facebook page in a new tab.",choix0:"Choose what fits you.",modele:"Fill in following this example: %s.",
    demande:"Opens a short form: your request goes straight to the association's board.",
    D:{adhesion:"Opens a short form to join the association; the board will reply.",administration:"For an administration or public body: opens a short form for the board.",
       benevolat:"Opens a short form to volunteer with the association.",contact:"Opens a short form to write to the association.",
       implantation:"Opens a short form to set up shop in the street (premises, area, contacts).",investissement:"Opens a short form for an investment project in the area.",
       partenariat:"Opens a short form to propose a partnership.",presse:"Opens a short form for the press (interview, figures, photos).",
       projet:"Opens a short form to propose a project or solution for the area.",stage:"Opens a short form for an internship with the association."}
  },
  tr:{sec:"Bu sayfanın « %s » bölümüne gider.",ext:"« %s » açar.",mail:"%s adresine e-posta yazar.",tel:"%s numarasını arar.",fiche:"Esnaf formunu açar: dükkânınız birkaç dakikada rehberde.",espace:"ACRB yönetimini açar. Google hesabınızla giriş yapın.",
    sum:"Açar veya kapatır: %s.",champ:"Doldurun: %s.",mailin:"E-posta adresiniz, örneğin isim@ornek.be.",telin:"Telefon numaranız, örneğin 0470 12 34 56.",nombre:"Bir sayı, örneğin 45.",choix:"Listeden seçin: %s.",choix0:"Size uygun olanı seçin.",
    coche:"İlginizi çekenleri işaretleyin; birden fazla seçim yapılabilir.",coche1:"Geçerliyse işaretleyin: « %s ».",accord:"Zorunlu: derneğin sizinle iletişim kurmasına onayınız. İstediğiniz zaman vazgeçebilirsiniz.",envoi:"Formu gönderir. Ekranda hemen bir onay görünür.",
    haut:"Sayfanın başına döner.",accueil:"Bu sitenin ana sayfasına döner.",fermer:"Hiçbir şey göndermeden kapatır.",bouton:"« %s ».",modele:"Bu örneğe göre doldurun: %s.",radio:"Bir cevap seçin: « %s ».",fichier:"Telefonunuzdan veya bilgisayarınızdan bir resim seçin: %s.",
    heure:"Saat, örneğin 10:00: %s.",url:"Tam bir internet adresi, örneğin https://…: %s.",retirer:"Bu öğeyi formdan kaldırır; gönder düğmesine basılmadan hiçbir şey gönderilmez.",ajouter:"Doldurulacak bir bölüm ekler: %s.",chercher:"Yazdığınızla arama yapar.",
    reset:"Burada doldurulanları silip baştan başlar.",etape:"Formun « %s » adımına gider.",site:"Bu kurumun internet sitesini yeni sekmede açar.",
    L:{fr:"Bu sayfayı Fransızca gösterir.",nl:"Bu sayfayı Felemenkçe gösterir.",en:"Bu sayfayı İngilizce gösterir.",tr:"Bu sayfayı Türkçe gösterir.",ar:"Bu sayfayı Arapça gösterir.",ur:"Bu sayfayı Urduca gösterir.",de:"Bu sayfayı Almanca gösterir.",es:"Bu sayfayı İspanyolca gösterir.",it:"Bu sayfayı İtalyanca gösterir."}},
  ar:{sec:"ينتقل إلى قسم « %s » في هذه الصفحة.",ext:"يفتح « %s ».",mail:"يكتب رسالة إلى %s.",tel:"يتصل بالرقم %s.",fiche:"يفتح استمارة التاجر: متجرك في الدليل في دقائق.",espace:"يفتح إدارة الجمعية. الدخول بحساب Google.",
    sum:"يفتح أو يغلق: %s.",champ:"املأ: %s.",mailin:"بريدك الإلكتروني، مثلاً name@example.be.",telin:"رقم هاتفك، مثلاً 0470 12 34 56.",nombre:"رقم، مثلاً 45.",choix:"اختر من القائمة: %s.",choix0:"اختر ما يناسبك.",
    coche:"ضع علامة على ما يهمك؛ يمكن اختيار أكثر من واحد.",coche1:"ضع علامة إذا كان ذلك ينطبق: « %s ».",accord:"إلزامي: موافقتك على أن تتواصل معك الجمعية. يمكنك إلغاء ذلك في أي وقت.",envoi:"يرسل الاستمارة. يظهر التأكيد فوراً على الشاشة.",
    haut:"يعود إلى أعلى الصفحة.",accueil:"يعود إلى الصفحة الرئيسية لهذا الموقع.",fermer:"يغلق دون إرسال أي شيء.",bouton:"« %s ».",modele:"املأ على هذا المثال: %s.",radio:"اختر جواباً: « %s ».",fichier:"اختر صورة من هاتفك أو حاسوبك: %s.",
    heure:"الساعة، مثلاً 10:00: %s.",url:"عنوان إنترنت كامل، مثلاً https://…: %s.",retirer:"يحذف هذا العنصر من الاستمارة؛ لا يُرسل شيء قبل زر الإرسال.",ajouter:"يضيف جزءاً جديداً للملء: %s.",chercher:"يبحث بما كتبته.",
    reset:"يمحو ما تم ملؤه هنا للبدء من جديد.",etape:"ينتقل إلى خطوة « %s » في الاستمارة.",site:"يفتح موقع هذه الجهة في نافذة جديدة.",
    L:{fr:"يعرض هذه الصفحة بالفرنسية.",nl:"يعرض هذه الصفحة بالهولندية.",en:"يعرض هذه الصفحة بالإنجليزية.",tr:"يعرض هذه الصفحة بالتركية.",ar:"يعرض هذه الصفحة بالعربية.",ur:"يعرض هذه الصفحة بالأردية.",de:"يعرض هذه الصفحة بالألمانية.",es:"يعرض هذه الصفحة بالإسبانية.",it:"يعرض هذه الصفحة بالإيطالية."}},
  ur:{sec:"اس صفحے کے « %s » حصے پر لے جاتا ہے۔",ext:"« %s » کھولتا ہے۔",mail:"%s کو ای میل لکھتا ہے۔",tel:"%s پر کال کرتا ہے۔",fiche:"دکاندار کا فارم کھولتا ہے: آپ کی دکان چند منٹ میں رہنما میں۔",espace:"انجمن کا انتظام کھولتا ہے۔ اپنے Google اکاؤنٹ سے داخل ہوں۔",
    sum:"کھولتا یا بند کرتا ہے: %s۔",champ:"پُر کریں: %s۔",mailin:"آپ کا ای میل، مثلاً name@example.be۔",telin:"آپ کا فون نمبر، مثلاً 0470 12 34 56۔",nombre:"ایک عدد، مثلاً 45۔",choix:"فہرست میں سے چنیں: %s۔",choix0:"جو آپ پر لاگو ہو وہ چنیں۔",
    coche:"جو آپ کو دلچسپ لگے اس پر نشان لگائیں؛ ایک سے زیادہ انتخاب ممکن ہیں۔",coche1:"اگر لاگو ہو تو نشان لگائیں: « %s »۔",accord:"لازمی: انجمن کو آپ سے رابطے کی اجازت۔ آپ کسی بھی وقت منسوخ کر سکتے ہیں۔",envoi:"فارم بھیجتا ہے۔ تصدیق فوراً اسکرین پر نظر آتی ہے۔",
    haut:"صفحے کے اوپر واپس جاتا ہے۔",accueil:"اس سائٹ کے مرکزی صفحے پر واپس جاتا ہے۔",fermer:"کچھ بھیجے بغیر بند کرتا ہے۔",bouton:"« %s »۔",modele:"اس مثال کے مطابق پُر کریں: %s۔",radio:"ایک جواب چنیں: « %s »۔",fichier:"اپنے فون یا کمپیوٹر سے تصویر چنیں: %s۔",
    heure:"وقت، مثلاً 10:00: %s۔",url:"مکمل انٹرنیٹ پتہ، مثلاً https://…: %s۔",retirer:"یہ حصہ فارم سے ہٹاتا ہے؛ بھیجنے کے بٹن سے پہلے کچھ نہیں بھیجا جاتا۔",ajouter:"پُر کرنے کے لیے نیا حصہ شامل کرتا ہے: %s۔",chercher:"آپ کے لکھے سے تلاش کرتا ہے۔",
    reset:"یہاں پُر کی گئی معلومات مٹا کر دوبارہ شروع کرتا ہے۔",etape:"فارم کے « %s » مرحلے پر لے جاتا ہے۔",site:"اس ادارے کی ویب سائٹ نئے ٹیب میں کھولتا ہے۔",
    L:{fr:"یہ صفحہ فرانسیسی میں دکھاتا ہے۔",nl:"یہ صفحہ ڈچ میں دکھاتا ہے۔",en:"یہ صفحہ انگریزی میں دکھاتا ہے۔",tr:"یہ صفحہ ترکی میں دکھاتا ہے۔",ar:"یہ صفحہ عربی میں دکھاتا ہے۔",ur:"یہ صفحہ اردو میں دکھاتا ہے۔",de:"یہ صفحہ جرمن میں دکھاتا ہے۔",es:"یہ صفحہ ہسپانوی میں دکھاتا ہے۔",it:"یہ صفحہ اطالوی میں دکھاتا ہے۔"}},
  de:{sec:"Springt zum Abschnitt « %s » dieser Seite.",ext:"Öffnet « %s ».",mail:"Schreibt eine E-Mail an %s.",tel:"Ruft %s an.",lang:"Zeigt diese Seite in einer anderen Sprache.",
    shop:"Öffnet Shopping Brabant: das Verzeichnis aller Geschäfte der Straße, mit Karte und Rundgang.",espace:"Öffnet die Verwaltung der ACRB (Vorstand, Mitglieder, Händler). Anmeldung mit Ihrem Google-Konto.",
    plan:"Öffnet den Strategieplan 2026–2030 des Vereins.",fiche:"Öffnet das Händlerformular: Ihr Geschäft im Verzeichnis, in wenigen Minuten.",
    sum:"Klappt auf oder zu: %s.",champ:"Auszufüllen: %s.",mailin:"Ihre E-Mail-Adresse, zum Beispiel name@beispiel.be.",telin:"Ihre Telefonnummer, zum Beispiel +32 470 12 34 56.",
    nombre:"Eine Zahl, zum Beispiel 45.",choix:"Wählen Sie aus der Liste: %s.",coche:"Kreuzen Sie an, was Sie interessiert; mehrere Antworten möglich.",accord:"Pflichtfeld: Ihre Zustimmung, Termine und Angebote des Vereins zu erhalten. Abmeldung jederzeit möglich.",
    envoi:"Sendet das Formular. Eine Bestätigung erscheint sofort auf dem Bildschirm.",haut:"Zurück zum Seitenanfang.",radio:"Wählen Sie eine Antwort: « %s ».",fichier:"Wählen Sie ein Bild von Ihrem Telefon oder Computer: %s.",heure:"Uhrzeit, zum Beispiel 10:00: %s.",url:"Eine vollständige Internetadresse, zum Beispiel https://…: %s.",
    coche1:"Ankreuzen, wenn zutreffend: « %s ».",retirer:"Entfernt dieses Element; nichts wird vor der Schaltfläche Senden übermittelt.",ajouter:"Fügt einen auszufüllenden Abschnitt hinzu: %s.",chercher:"Startet die Suche mit Ihrer Eingabe.",reset:"Löscht die Eingaben hier, um neu zu beginnen.",etape:"Springt zum Schritt « %s ».",
    site:"Öffnet die Website dieser Stelle in einem neuen Tab.",accueil:"Zurück zur Startseite dieser Website.",fermer:"Schließt, ohne etwas zu senden.",filtre:"Filter: zeigt nur « %s ».",tout:"Zeigt wieder alles.",plus:"Zeigt die Fortsetzung der Liste.",bouton:"Öffnet « %s ».",
    quartier:"Öffnet Quartier Nord: Neuigkeiten aus dem Viertel und Anmeldung der Anwohner.",stag:"Öffnet die Seite für Praktikanten und Ehrenamtliche des Vereins.",guide:"Öffnet den Viertelführer: nützliche Adressen, Polizei, Gemeinden, Parken.",fb:"Öffnet die Facebook-Seite der Straße in einem neuen Tab.",choix0:"Wählen Sie, was auf Sie zutrifft.",modele:"Nach diesem Muster ausfüllen: %s.",demande:"Öffnet ein kurzes Formular: Ihre Anfrage geht direkt an den Vorstand des Vereins.",
    L:{fr:"Zeigt diese Seite auf Französisch.",nl:"Zeigt diese Seite auf Niederländisch.",en:"Zeigt diese Seite auf Englisch.",tr:"Zeigt diese Seite auf Türkisch.",ar:"Zeigt diese Seite auf Arabisch.",ur:"Zeigt diese Seite auf Urdu.",de:"Zeigt diese Seite auf Deutsch.",es:"Zeigt diese Seite auf Spanisch.",it:"Zeigt diese Seite auf Italienisch."}},
  es:{sec:"Va a la parte « %s » de esta página.",ext:"Abre « %s ».",mail:"Escribe un correo a %s.",tel:"Llama al %s.",lang:"Muestra esta página en otro idioma.",
    shop:"Abre Shopping Brabant: el directorio de todas las tiendas de la calle, con mapa y paseo.",espace:"Abre la gestión de la ACRB (junta, miembros, comerciantes). Acceso con su cuenta de Google.",
    plan:"Abre el plan estratégico 2026-2030 de la asociación.",fiche:"Abre el formulario del comerciante: su tienda en el directorio, en pocos minutos.",
    sum:"Despliega o pliega: %s.",champ:"Para rellenar: %s.",mailin:"Su correo electrónico, por ejemplo nombre@ejemplo.be.",telin:"Su número de teléfono, por ejemplo +32 470 12 34 56.",
    nombre:"Un número, por ejemplo 45.",choix:"Elija en la lista: %s.",coche:"Marque lo que le interese; se pueden elegir varias opciones.",accord:"Obligatorio: su consentimiento para recibir las fechas y propuestas de la asociación. Baja posible en cualquier momento.",
    envoi:"Envía el formulario. Aparece una confirmación en pantalla al instante.",haut:"Vuelve al principio de la página.",radio:"Elija una respuesta: « %s ».",fichier:"Elija una imagen de su teléfono u ordenador: %s.",heure:"Hora, por ejemplo 10:00: %s.",url:"Una dirección de internet completa, por ejemplo https://…: %s.",
    coche1:"Marque si corresponde: « %s ».",retirer:"Quita este elemento; no se envía nada antes del botón de envío.",ajouter:"Añade un bloque para rellenar: %s.",chercher:"Busca con lo que ha escrito.",reset:"Borra lo rellenado aquí para empezar de nuevo.",etape:"Va al paso « %s ».",
    site:"Abre el sitio web de este organismo en una pestaña nueva.",accueil:"Vuelve a la página de inicio de este sitio.",fermer:"Cierra sin enviar nada.",filtre:"Filtro: solo muestra « %s ».",tout:"Vuelve a mostrar todo.",plus:"Muestra la continuación de la lista.",bouton:"Abre « %s ».",
    quartier:"Abre Quartier Nord: las noticias del barrio y la inscripción de los vecinos.",stag:"Abre la página de prácticas y voluntariado de la asociación.",guide:"Abre la guía del barrio: direcciones útiles, policía, ayuntamientos, aparcamiento.",fb:"Abre la página de Facebook de la calle en una pestaña nueva.",choix0:"Elija lo que le corresponda.",modele:"Rellene según este modelo: %s.",demande:"Abre un formulario breve: su solicitud llega directamente a la junta de la asociación.",
    L:{fr:"Muestra esta página en francés.",nl:"Muestra esta página en neerlandés.",en:"Muestra esta página en inglés.",tr:"Muestra esta página en turco.",ar:"Muestra esta página en árabe.",ur:"Muestra esta página en urdu.",de:"Muestra esta página en alemán.",es:"Muestra esta página en español.",it:"Muestra esta página en italiano."}},
  it:{sec:"Va alla parte « %s » di questa pagina.",ext:"Apre « %s ».",mail:"Scrive un'e-mail a %s.",tel:"Chiama il %s.",lang:"Mostra questa pagina in un'altra lingua.",
    shop:"Apre Shopping Brabant: l'elenco di tutti i negozi della via, con mappa e passeggiata.",espace:"Apre la gestione dell'ACRB (consiglio, soci, commercianti). Accesso con il tuo account Google.",
    plan:"Apre il piano strategico 2026-2030 dell'associazione.",fiche:"Apre il modulo del commerciante: il tuo negozio nell'elenco, in pochi minuti.",
    sum:"Apre o chiude: %s.",champ:"Da compilare: %s.",mailin:"Il tuo indirizzo e-mail, per esempio nome@esempio.be.",telin:"Il tuo numero di telefono, per esempio +32 470 12 34 56.",
    nombre:"Un numero, per esempio 45.",choix:"Scegli dall'elenco: %s.",coche:"Seleziona ciò che ti interessa; più scelte possibili.",accord:"Obbligatorio: il tuo consenso a ricevere le date e le proposte dell'associazione. Cancellazione possibile in qualsiasi momento.",
    envoi:"Invia il modulo. Una conferma compare subito sullo schermo.",haut:"Torna all'inizio della pagina.",radio:"Scegli una risposta: « %s ».",fichier:"Scegli un'immagine dal telefono o dal computer: %s.",heure:"Ora, per esempio 10:00: %s.",url:"Un indirizzo internet completo, per esempio https://…: %s.",
    coche1:"Seleziona se applicabile: « %s ».",retirer:"Rimuove questo elemento; nulla viene inviato prima del pulsante di invio.",ajouter:"Aggiunge un blocco da compilare: %s.",chercher:"Avvia la ricerca con ciò che hai scritto.",reset:"Cancella quanto compilato qui per ricominciare.",etape:"Va al passaggio « %s ».",
    site:"Apre il sito di questo ente in una nuova scheda.",accueil:"Torna alla pagina iniziale di questo sito.",fermer:"Chiude senza inviare nulla.",filtre:"Filtro: mostra solo « %s ».",tout:"Mostra di nuovo tutto.",plus:"Mostra il seguito dell'elenco.",bouton:"Apre « %s ».",
    quartier:"Apre Quartier Nord: le notizie del quartiere e l'iscrizione dei residenti.",stag:"Apre la pagina di stagisti e volontari dell'associazione.",guide:"Apre la guida del quartiere: indirizzi utili, polizia, comuni, parcheggi.",fb:"Apre la pagina Facebook della via in una nuova scheda.",choix0:"Scegli ciò che ti corrisponde.",modele:"Compila secondo questo modello: %s.",demande:"Apre un breve modulo: la tua richiesta arriva direttamente al consiglio dell'associazione.",
    L:{fr:"Mostra questa pagina in francese.",nl:"Mostra questa pagina in neerlandese.",en:"Mostra questa pagina in inglese.",tr:"Mostra questa pagina in turco.",ar:"Mostra questa pagina in arabo.",ur:"Mostra questa pagina in urdu.",de:"Mostra questa pagina in tedesco.",es:"Mostra questa pagina in spagnolo.",it:"Mostra questa pagina in italiano."}}
  },T;
  function langue(){var l=String(document.documentElement.lang||"fr").slice(0,2).toLowerCase();T=Object.assign({},DICO.fr,DICO[l]||{});return DICO[l]?l:"fr";}  // une clé absente reprend le français
  langue();
  function f(m,x){return m.replace("%s",String(x||"").replace(/\s+/g," ").replace(/\s*→\s*$/,"").trim().slice(0,70).replace(/[\s.…:;]+$/,""));}
  function lib(e){var t=e.getAttribute("aria-label");if(t)return t;if(e.id){var l=document.querySelector('label[for="'+e.id+'"]');if(l&&l.textContent.trim())return l.textContent;}var p=e.closest("label");if(p&&p.textContent.trim())return p.textContent;var v=e.previousElementSibling;if(v&&v.tagName==="LABEL"&&v.textContent.trim())return v.textContent;return e.getAttribute("placeholder")||e.name||"";}
  function expliquer(e){
    // Une explication posée à la main reste ; une infobulle d'outil recopiée par aide.js (title, souvent en anglais : carte) peut être remplacée.
    var x=e.closest("[data-aide]");if((x&&!x.hasAttribute("data-aide-auto")&&!x.hasAttribute("data-aide-titre"))||e.classList.contains("aide-btn"))return null;
    if(window.AIDE_REGLES){var rr=window.AIDE_REGLES(e,langue());if(rr)return rr;}  // règles propres à chaque site (cartes, filtres, balade…)
    var tg=e.tagName,h=e.getAttribute("href")||"",tx=(e.innerText||e.textContent||"").trim();
    if(e.tabIndex<0&&/^(INPUT|TEXTAREA)$/.test(tg))return "";  // champ piège anti-robot : invisible pour un humain, explication vide
    if(e.dataset.lang&&T.L[e.dataset.lang])return T.L[e.dataset.lang];
    if(tg==="BUTTON"&&e.dataset.go!=null){var sp=e.querySelector("span");return f(T.etape,sp?sp.textContent:tx.replace(/^\d+\s*/,""));}
    if(e.dataset.demande)return T.D[e.dataset.demande]||T.demande;
    if(tg==="SUMMARY")return f(T.sum,tx);
    if(tg==="A"){
      if(e.dataset.l&&T.L[e.dataset.l])return T.L[e.dataset.l];
      if(e.classList.contains("brand")||e.closest(".brand"))return h==="#"||h==="#top"?T.haut:T.accueil;
      if(/^mailto:/i.test(h))return f(T.mail,h.slice(7).split("?")[0]);
      if(/^tel:/i.test(h))return f(T.tel,h.slice(4));
      if(e.hreflang||/index(-nl)?\.html$/.test(h)&&/^(Nederlands|Français)$/i.test(tx))return T.lang;
      if(/espace\//.test(h))return T.espace;
      if(/fiche\.html/.test(h))return T.fiche;
      if(/plan|\.pdf/i.test(h)&&/plan/i.test(tx))return T.plan;
      if(/shopping\/?(index\.html)?$|shopping\/$/.test(h)||/^\.\.\/shopping\/?$/.test(h))return T.shop;
      if(h==="#"||h==="#top"||e.closest("header")&&/ACRB/.test(tx)&&/^#/.test(h))return T.haut;
      if(!/^#/.test(h)&&/(^|\/)quartier\/(index\.html)?$/.test(h))return T.quartier;if(!/^#/.test(h)&&/(^|\/)stagiaires\/(index\.html)?$/.test(h))return T.stag;if(/guide\.html/.test(h))return T.guide;if(/facebook\.com/i.test(h))return T.fb;
      if(/^#/.test(h))return f(T.sec,(tx||h.slice(1)).replace(/\s+\d+$/,""));
      if(/^https?:/i.test(h)&&/^(site|site web|site internet|website|web site|internetsite)$/i.test(tx))return T.site;
      return f(T.ext,tx||h);}
    if(tg==="SELECT"){var lb=String(lib(e)||"").trim();return lb?f(T.choix,lb):T.choix0;}
    if(tg==="BUTTON"||(tg==="INPUT"&&/submit|button/.test(e.type))){
      if(/recommencer|opnieuw beginnen|start over|baştan/i.test(tx))return T.reset;
      if(/^(fermer|annuler|sluiten|annuleren|close|cancel)$/i.test(tx)||/close|fermer|_x$/i.test(e.id))return T.fermer;
      if(/^(retirer|supprimer|verwijderen|remove|delete|kaldır|حذف)/i.test(tx))return T.retirer;
      if(/^\+|^(ajouter|toevoegen|add)\b/i.test(tx))return f(T.ajouter,tx.replace(/^\+\s*/,""));
      if(/^(chercher|rechercher|zoeken|search|ara)$/i.test(tx))return T.chercher;
      if(e.closest("form")&&e.type==="submit")return T.envoi;
      if(e.dataset.r!=null||e.dataset.f!=null||e.dataset.filtre!=null)return /^(tout|alle|all)$/i.test(tx)||(e.dataset.r==="")?T.tout:f(T.filtre,tx);
      if(/^(plus|meer|more)\b|\b(suite|vervolg|more)\b/i.test(tx))return T.plus;
      return f(T.bouton,tx||lib(e));}
    if(tg==="INPUT"||tg==="TEXTAREA"){
      if(e.type==="checkbox"){if(/consent|accord/i.test(e.id+e.name))return T.accord;var nb=e.name?document.querySelectorAll('input[type=checkbox][name="'+e.name+'"]').length:1;return nb>1?T.coche:f(T.coche1,lib(e));}
      if(e.type==="radio")return f(T.radio,lib(e));if(e.type==="file")return f(T.fichier,lib(e)||e.name);if(e.type==="time")return f(T.heure,lib(e));if(e.type==="url")return f(T.url,lib(e));
      if(e.type==="email")return T.mailin;if(e.type==="tel")return T.telin;
      if(e.inputMode==="numeric"||e.type==="number")return T.nombre;
      var ph=e.getAttribute("placeholder")||"";if(/\d/.test(ph)&&!e.getAttribute("aria-label"))return f(T.modele,ph);
      return f(T.champ,lib(e));}
    return null;}
  function poser(r){(r||document).querySelectorAll('a[href],button,summary,select,input:not([type=hidden]),textarea,[role=tab]').forEach(function(e){var a=expliquer(e);if(a!=null){e.setAttribute("data-aide",a);e.setAttribute("data-aide-auto","1");}});}
  window.AIDE_PORTAIL={poser:poser,langue:langue};
  // Changement de langue sans rechargement (Shopping Brabant) : les explications posées automatiquement sont refaites.
  try{new MutationObserver(function(){setTimeout(function(){langue();poser();},60);}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});}catch(e){}  // après que la page a traduit ses propres textes
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){poser();});else poser();
  // Les éléments ajoutés plus tard (formulaire de demande, carte de confirmation) reçoivent aussi leur explication.
  try{new MutationObserver(function(m){m.forEach(function(x){x.addedNodes.forEach(function(n){if(n.nodeType===1)poser(n.parentNode||n);});});}).observe(document.body||document.documentElement,{childList:true,subtree:true});}catch(e){}
})();

/* Aide intégrée ACRB (demande 18) : discrète, commune à tous les écrans.
   - Tout élément porteur de data-aide="…" a une explication en langage simple.
   - Un petit bouton « ? » en bas à droite active le mode aide : chaque élément expliqué est souligné,
     et un toucher montre son explication au lieu d'agir. Un second toucher sur « ? » referme le mode aide.
   - Sur ordinateur, survoler un élément expliqué (0,3 s) montre aussi l'explication.
   - Les champs de saisie montrent leur explication sous le champ dès qu'on y entre. */
(function(){
  if(window.AIDE)return;
  // 28/11 : libellés en néerlandais sur les pages en néerlandais (site de l'association, demande 18)
  var TXS={nl:{t:"Hulp: waarvoor dient elke knop",q:"Hulp verlaten",a:"Hulp",m:"<b>Hulpmodus</b><div>Tik op een onderstreept element om te weten waarvoor het dient. Tik opnieuw op « ? » om verder te gaan.</div>"},fr:{t:"Aide : à quoi sert chaque bouton",q:"Quitter l'aide",a:"Aide",m:"<b>Mode aide</b><div>Touchez n'importe quel élément souligné pour savoir à quoi il sert. Touchez à nouveau « ? » pour reprendre.</div>"},tr:{t:"Yardım: her düğme ne işe yarar",q:"Yardımdan çık",a:"Yardım",m:"<b>Yardım modu</b><div>Ne işe yaradığını görmek için altı çizili bir öğeye dokunun. Devam etmek için « ? » düğmesine yeniden dokunun.</div>"},ar:{t:"مساعدة: وظيفة كل زر",q:"الخروج من المساعدة",a:"مساعدة",m:"<b>وضع المساعدة</b><div>المس أي عنصر مسطّر لمعرفة وظيفته. المس « ? » مرة أخرى للمتابعة.</div>"},ur:{t:"مدد: ہر بٹن کس کام کا ہے",q:"مدد بند کریں",a:"مدد",m:"<b>مدد کا موڈ</b><div>کسی بھی خط کشیدہ چیز کو چھوئیں تاکہ معلوم ہو وہ کس کام کی ہے۔ جاری رکھنے کے لیے « ? » دوبارہ چھوئیں۔</div>"},en:{t:"Help: what each button is for",q:"Leave help",a:"Help",m:"<b>Help mode</b><div>Tap any underlined element to see what it is for. Tap « ? » again to carry on.</div>"}};
  function TX(){return TXS[String(document.documentElement.lang||"fr").slice(0,2).toLowerCase()]||TXS.fr;}  // la langue suit <html lang>, même après un changement sans rechargement;
  var on=false,bulle,btn,st=document.createElement("style");
  st.textContent='.aide-btn{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:60;width:38px;height:38px;border-radius:50%;border:1px solid rgba(0,0,0,.12);background:#fff;color:#1d1a16;font:800 17px/1 "Libre Franklin",Arial,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.12);cursor:pointer}'+
    '.aide-btn[aria-pressed=true]{background:#1d1a16;color:#fff}'+
    '.aide-btn.aide-dock{position:static;width:34px;height:34px;font-size:15px;box-shadow:none;flex:none}'+
    'body.aide-on [data-aide]{outline:2px dashed #c99a3a;outline-offset:2px;cursor:help}'+
    '.aide-bulle{position:fixed;z-index:61;pointer-events:none;max-width:min(320px,calc(100vw - 24px));background:#1d1a16;color:#fff;border-radius:12px;padding:10px 12px;font:500 14px/1.4 "Source Sans 3","Segoe UI",Arial,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.25)}'+
    '.aide-bulle b{display:block;font-weight:800;margin-bottom:2px}.aide-bulle[hidden]{display:none}'+
    '.aide-sous{font-size:12.5px;color:#6f6a62;margin:4px 2px 0}';
  document.head.appendChild(st);
  /* Ordre cerveau 1721 (28/11) : le titre est lu morceau par morceau (avant, un élément caché donnait « 1Place Liedts → Rue Rubensn° 1–19 »). */
  function morceaux(el){var parts=[];(function w(n){for(var c=n.firstChild;c;c=c.nextSibling){if(c.nodeType===3){var t=c.nodeValue.replace(/\s+/g," ").trim();if(t)parts.push(t);}else if(c.nodeType===1&&!/^(SCRIPT|STYLE)$/.test(c.tagName)&&!c.hidden)w(c);}})(el);return parts.join(" · ");}
  function titre(el){var t=el.getAttribute("aria-label")||el.getAttribute("placeholder")||morceaux(el);return t.length>60?t.slice(0,57)+"…":t;}  /* 28/11 : lignes séparées par « · » (avant : « 112Ambulance ») */
  /* Ordre cerveau 1721 : une bulle ne reste jamais. Elle part au bout de 3 s, au moindre toucher ailleurs, et dès que l'élément décrit change ou disparaît
     (avant : bulle « Fermer » restée sur le bouton retour, bulle « Rue Gallait » restée alors que l'écran montrait Rue Rogier). */
  var tCache,suivi,obs=window.MutationObserver?new MutationObserver(function(){cacher();}):null;
  function montrer(el,duree){if(!el||!el.isConnected||!el.getClientRects().length){cacher();return;}var r=el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight){cacher();return;}bulle.innerHTML="";var b=document.createElement("b");b.textContent=titre(el);var p=document.createElement("div");p.textContent=el.getAttribute("data-aide");if(b.textContent)bulle.appendChild(b);bulle.appendChild(p);bulle.hidden=false;
    var w=bulle.offsetWidth,h=bulle.offsetHeight,x=Math.min(Math.max(12,r.left),innerWidth-w-12),y=r.bottom+8;if(y+h>innerHeight-60)y=Math.max(12,r.top-h-8);bulle.style.left=x+"px";bulle.style.top=y+"px";
    clearTimeout(tCache);tCache=setTimeout(cacher,duree||3000);suivi=el;if(obs){obs.disconnect();try{obs.observe(el,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["hidden","class","aria-pressed","disabled"]});if(el.parentNode)obs.observe(el.parentNode,{childList:true});}catch(e){}}}
  function cacher(){if(bulle)bulle.hidden=true;clearTimeout(tCache);suivi=null;if(obs)obs.disconnect();}
  function basculer(v){on=v;document.body.classList.toggle("aide-on",on);btn.setAttribute("aria-pressed",on?"true":"false");btn.title=on?TX().q:TX().t;if(!on)cacher();
    try{localStorage.setItem("acrb_aide_vue","1");}catch(e){}}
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
    bulle=document.createElement("div");bulle.className="aide-bulle";bulle.hidden=true;bulle.setAttribute("role","tooltip");document.body.appendChild(bulle);
    btn=document.createElement("button");btn.className="aide-btn";btn.type="button";btn.textContent="?";btn.setAttribute("aria-pressed","false");btn.setAttribute("aria-label",TX().a);btn.title=TX().t;try{new MutationObserver(function(){btn.setAttribute("aria-label",TX().a);btn.title=on?TX().q:TX().t;}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});}catch(e){}
    btn.onclick=function(e){e.stopPropagation();basculer(!on);if(on){bulle.innerHTML=TX().m;bulle.hidden=false;var r=btn.getBoundingClientRect();bulle.style.left=Math.max(12,Math.min(r.right-bulle.offsetWidth,innerWidth-bulle.offsetWidth-12))+"px";bulle.style.top=(r.top>innerHeight/2?r.top-bulle.offsetHeight-8:r.bottom+8)+"px";}};
    var place=document.getElementById("aide-place")||acrbOutils();
    if(place){btn.classList.add("aide-dock");place.appendChild(btn);}else document.body.appendChild(btn);
    document.addEventListener("click",function(e){if(!on)return;var el=e.target.closest&&e.target.closest("[data-aide]");if(e.target===btn)return;e.preventDefault();e.stopPropagation();if(el)montrer(el,Math.min(6000,3000+40*(el.getAttribute("data-aide")||"").length));else cacher();},true);
    /* au toucher (téléphone), pas de bulle de survol : le navigateur simule un survol après chaque toucher, et la bulle restait sur l'écran suivant */
    var tm,toucher=0,survol=!window.matchMedia||matchMedia("(hover:hover) and (pointer:fine)").matches;
    document.addEventListener("touchstart",function(){toucher=Date.now();clearTimeout(tm);if(!on)cacher();},{capture:true,passive:true});
    document.addEventListener("pointerdown",function(e){if(e.pointerType!=="mouse")toucher=Date.now();clearTimeout(tm);if(!on&&!(bulle&&bulle.contains(e.target)))cacher();},true);
    document.addEventListener("mouseover",function(e){var el=e.target.closest&&e.target.closest("[data-aide]");clearTimeout(tm);if(!el||on||!survol||Date.now()-toucher<1500){return;}tm=setTimeout(function(){if(el.isConnected&&el.matches(":hover"))montrer(el);},300);});
    document.addEventListener("mouseout",function(e){clearTimeout(tm);if(!on)cacher();});
    document.addEventListener("focusin",function(e){var el=e.target;if(!el.matches||!el.matches("input[data-aide],textarea[data-aide],select[data-aide]"))return;if(el._aideSous&&el._aideSous.parentNode)return;/* signalement 10 (05/12) : dans un tableau, l'explication glissée dans la case élargissait la colonne puis disparaissait (tableau qui saute) ; l'aide au survol suffit */if(el.closest("td,th,table"))return;/* Ordre cerveau 1122 (28/11) : dans une rangée (champ + bouton côte à côte), l'explication glissée à côté écrasait le champ et masquait le mot tapé ; elle va donc sous la rangée entière, et ne s'affiche pas dans un bandeau collant (en-tête) où le texte d'exemple du champ suffit. */var ap=el,p=el.parentNode;for(var i=0;i<3&&p&&p!==document.body;i++){var cs=getComputedStyle(p);if(/flex/.test(cs.display)&&!/column/.test(cs.flexDirection)||/grid/.test(cs.display)&&cs.gridTemplateColumns.split(" ").length>1){ap=p;}p=p.parentNode;}for(var a=el;a&&a!==document.body;a=a.parentNode){var po=getComputedStyle(a).position;if(po==="sticky"||po==="fixed")return;}var d=document.createElement("div");d.className="aide-sous";d.textContent=el.getAttribute("data-aide");ap.insertAdjacentElement("afterend",d);el._aideSous=d;});
    /* retrait différé : sinon la page remonte entre l’appui et le relâchement, et le toucher tombe à côté du bouton visé */
    document.addEventListener("focusout",function(e){var n=e.target._aideSous;if(n)setTimeout(function(){if(n.parentNode&&document.activeElement!==e.target){n.remove();e.target._aideSous=null;}},300);});
    window.addEventListener("scroll",function(){if(!on)cacher();},{passive:true});
    /* un « title » devient une explication du petit carré (même apparence partout, aussi au toucher en mode aide) */
    function titres(r){(r.querySelectorAll?r:document).querySelectorAll("[title]:not([data-aide])").forEach(function(e){if(e===btn||/^(IFRAME|HTML|svg)$/i.test(e.tagName))return;var t=(e.getAttribute("title")||"").trim();if(t.length<4)return;e.setAttribute("data-aide",t);e.setAttribute("data-aide-titre","1");e.removeAttribute("title");});}
    /* Demande de Karim (répétée, récidive du 25/11) : TOUT bouton, onglet, lien, liste ou volet a son petit carré.
       Les explications écrites à la main (data-aide) priment ; sinon une explication précise est tirée du libellé et de la rubrique. */
    var SPEC={"se deconnecter":"Ferme votre session sur cet appareil. Il faudra vous reconnecter (bouton Google) pour revenir.",
      "acrb, l'association":"Ouvre le site public de l’association (ce que voient les visiteurs).","shopping brabant":"Ouvre l’annuaire public des commerces du quartier, tel que les clients le voient.",
      "exporter le registre (csv)":"Télécharge le registre des membres en fichier tableur (CSV), à ouvrir dans Excel ou Google Sheets.",
      "facturer en une fois":"Émet d’un coup la facture de cotisation à tous les commerçants de la liste choisie. Réservé au trésorier.",
      "rappeler tous les retardataires":"Prépare un rappel pour chaque cotisation impayée après son échéance. Réservé au trésorier.",
      "enregistrer la connexion":"Enregistre les identifiants du logiciel de facturation relié (Odoo), pour synchroniser les factures.",
      "synchroniser maintenant":"Récupère tout de suite les factures et paiements du logiciel de facturation relié.",
      "ouvrir le mode terrain":"Ouvre l’outil de terrain : valider commerce par commerce les enseignes, rubriques et statuts.",
      "mode terrain":"Ouvre l’outil de terrain : valider commerce par commerce les enseignes, rubriques et statuts.",
      "ouvrir mon espace commercant":"Ouvre votre espace commerçant : votre fiche, vos photos, vos horaires et vos avis.",
      "nouvelle fiche":"Crée une nouvelle fiche dans le guide du quartier (adresse utile, numéro, service).",
      "ouvrir l'acces":"Donne l’accès à cette adresse Google avec le rôle choisi. Il se retire en un clic et reste tracé.",
      "enregistrer les reglages":"Enregistre les réglages de l’association. Chaque modification est tracée.",
      "relier":"Relie le compte postal de l’association pour envoyer de vrais courriers par la poste.",
      "ouvrir le vote":"Ouvre un nouveau vote du conseil avec la règle choisie ; chaque administrateur pourra voter.",
      "ajouter a l'acte en preparation":"Ajoute cette décision à l’acte en cours de préparation (dépôt au greffe, publication au Moniteur)."};
    var VERBES=[[/^enregistrer/,"Enregistre vos changements. Une confirmation s’affiche à côté du bouton."],[/^ajouter/,"Ajoute ce que vous venez de saisir à la liste."],[/^creer|^nouveau|^nouvelle/,"Crée un nouvel élément avec ce que vous avez saisi."],
      [/^rechercher|^chercher/,"Lance la recherche avec le mot tapé."],[/^exporter|^telecharger/,"Télécharge le fichier sur votre appareil."],[/^imprimer/,"Ouvre l’impression du document."],[/^partager/,"Ouvre le partage (WhatsApp, courriel…) de votre téléphone."],
      [/^retirer|^supprimer|^effacer/,"Retire cet élément. L’action est tracée."],[/^valider|^confirmer|^approuver/,"Valide cet élément. L’action est tracée à votre nom."],[/^refuser|^rejeter/,"Refuse cet élément ; vous pourrez en donner la raison."],
      [/^envoyer|^emettre/,"Envoie ou émet le document préparé."],[/^annuler|^fermer/,"Ferme sans rien changer."],[/^modifier|^editer|^corriger/,"Ouvre cet élément pour le modifier."],[/^ouvrir|^voir|^apercu/,"Ouvre le détail."],
      [/^synchroniser|^actualiser|^rafraichir/,"Met à jour les informations tout de suite."],[/^copier/,"Copie dans le presse-papiers, prêt à coller."],[/^suivant/,"Passe à l’étape suivante."],[/^precedent|^retour/,"Revient à l’étape précédente."],
      [/^importer/,"Importe un fichier depuis votre appareil."],[/^voter/,"Enregistre votre voix pour ce vote."],[/^generer|^preparer|^rediger/,"Prépare le document à partir des informations déjà saisies."]];
    function nrm(t){return (t||"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[’]/g,"'").toLowerCase().replace(/\s+\d+$/,"").trim();}
    function rub(e){var c=e.closest(".c,section,.card");var h=c&&c.querySelector("h2,h3");return h?h.textContent.split(" — ")[0].trim():"";}
    function expliquer(e){if(e===btn||e.hasAttribute("data-aide")||e.closest(".aide-bulle"))return;
      var t=(e.innerText||e.getAttribute("aria-label")||"").trim().replace(/\s+/g," "),n=nrm(t),r=rub(e),x="";
      var sk=SPEC[n]?n:Object.keys(SPEC).filter(function(k){return k.length>6&&(n.slice(-k.length)===k||n.replace(/[^a-z0-9 ]/g,"")===k.replace(/[^a-z0-9 ]/g,""));})[0];if(sk)x=SPEC[sk];
      else if(e.tagName==="SUMMARY")x="Déplie ou replie : "+t.replace(/\s*\(?\d+\)?$/,"")+".";
      else if(e.tagName==="SELECT"){var l=e.getAttribute("aria-label")||"";if(!l&&e.labels&&e.labels[0]){var k=e.labels[0].cloneNode(true);k.querySelectorAll("select,option,input").forEach(function(z){z.remove();});l=k.textContent.replace(/\s+/g," ").trim();}if(!l&&e.options&&e.options[0])l="actuellement « "+e.options[e.selectedIndex<0?0:e.selectedIndex].text+" »";x="Choisissez dans la liste"+(l?" : "+l.trim():"")+(r?" (« "+r+" »)":"")+".";}
      else if(e.tagName==="A"&&e.href&&e.host&&e.host!==location.host)x="Ouvre "+e.host.replace(/^www\./,"")+" dans un nouvel onglet.";
      else if(e.tagName==="A"&&e.href)x="Ouvre "+(t?"« "+t.replace(/\s*→$/,"")+" »":"cette page")+(r?", depuis la rubrique « "+r+" »":"")+".";
      else{for(var i=0;i<VERBES.length;i++)if(VERBES[i][0].test(n)){x=VERBES[i][1];break;}
        if(x&&r)x="« "+t+" » ("+r+") : "+x.charAt(0).toLowerCase()+x.slice(1);
        if(!x&&t)x="« "+t+" »"+(r?" dans « "+r+" »":"")+" : agit tout de suite ; le résultat s’affiche à côté.";}
      if(x)e.setAttribute("data-aide",x);}
    var tA;function tout(){clearTimeout(tA);tA=setTimeout(function(){document.querySelectorAll("a[href],button,summary,select,[role=tab]").forEach(expliquer);},150);}
    tout();
    titres(document);try{new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1){if(n.hasAttribute&&n.hasAttribute("title"))titres(n.parentNode||document);titres(n);}});if(m.type==="attributes"&&m.target.hasAttribute&&m.target.hasAttribute("title"))titres(m.target.parentNode||document);});tout();}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["title"]});}catch(e){}
  }
  window.AIDE={basculer:basculer,montrer:montrer};
  init();
})();
