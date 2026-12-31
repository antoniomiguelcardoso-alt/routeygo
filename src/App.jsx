import { useState, useEffect, useRef } from "react";
import { PARTNERS, partnerUrl, transportPartners, lodgingPartners } from "./partners.js";

// ─── Constants ────────────────────────────────────────────────────────────────
const LANGS = { pt:{flag:"PT"},en:{flag:"EN"},es:{flag:"ES"},fr:{flag:"FR"} };

// Real travel photography (stable Unsplash CDN URLs)
const PHOTOS = {
  porto:"https://images.unsplash.com/photo-1555881400-74d7acaacd8b?q=80&w=1000&auto=format&fit=crop",
  road:"https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=700&auto=format&fit=crop",
  moto:"https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=700&auto=format&fit=crop",
};

const T = {
  pt:{
    appName:"RouteYGo",appSub:"O teu roteiro de viagem, personalizado com IA",
    modeTitle:"Como queres começar?",
    modeKnow:"Já sei o destino",modeKnowDesc:"Tens um destino em mente",
    modeSuggest:"Surpreende-me",modeSuggestDesc:"A IA sugere-te o destino ideal",
    dest:"Para onde vais?",destSub:"Cidade, país ou região",destPlaceholder:"ex: Tóquio, Japão",
    suggestDates:"Sugerir melhores datas",suggestDatesLoading:"A calcular...",bestDates:"Melhores alturas para visitar",
    suggestDestTitle:"Que tipo de viagem queres?",suggestDestSub:"Diz-me o que procuras e sugiro destinos",
    suggestDestPlaceholder:"ex: praia, cultura, gastronomia, aventura...",suggestDestLoading:"A pensar em destinos...",pickDest:"Escolhe um destino",
    origin:"De onde partes?",originSub:"Cidade ou país de origem",originPlaceholder:"ex: Lisboa, Portugal",
    days:"Quantos dias?",daysSub:"Entre 1 e 20 dias",day:"dia",days2:"dias",
    style:"Qual é o teu estilo?",styleSub:"Escolhe um ou mais",styleMin:"Selecciona pelo menos um",
    budget:"Qual é o teu orçamento?",budgetSub:"Assim posso recomendar melhor",
    pace:"Qual é o teu ritmo?",paceSub:"Como preferes organizar os dias",
    notes:"Algum pedido especial?",notesSub:"Opcional — alergias, mobilidade, interesses…",notesPlaceholder:"ex: Sou vegetariano, adoro jazz...",
    confirm:"Tudo pronto!",generate:"Gerar Plano Completo",generating:"A criar o teu plano...",
    back:"← Voltar",next:"Continuar →",summary:"Ver resumo →",
    newTrip:"Nova viagem",saved:"Roteiros guardados",noSaved:"Ainda não tens roteiros guardados.",
    copy:"Copiar",copied:"Copiado!",share:"Partilhar",shareOk:"Copiado!",
    labels:{dest:"Destino",origin:"Origem",dur:"Duração",style:"Estilos",budget:"Orçamento",pace:"Ritmo",notes:"Notas",transportMode:"Modo"},
    error:"Ocorreu um erro. Tenta novamente.",
    tab_new:"Nova viagem",tab_saved:"Guardados",delete:"Apagar",view:"Ver",
    monthLabel:"Tens um mês ou data em mente?",monthSub:"Opcional — deixa em branco para sugestões abertas",monthPlaceholder:"ex: Agosto, Verão, Natal...",
    sectionsLabel:"O que queres gerar?",sectionsSub:"Selecciona pelo menos um",
    secItinerary:"Roteiro",secTransport:"Transportes",secAccom:"Alojamento",secBudget:"Orçamento",
    loadingMsgs:["A planear a tua aventura...","A descobrir os melhores destinos...","A encontrar experiências incríveis...","A seleccionar os melhores restaurantes...","A procurar alojamento perfeito...","A calcular o teu orçamento...","Quase pronto, aguarda..."],
    tabItinerary:"Roteiro",tabTransport:"Transportes",tabAccom:"Alojamento",tabBudget:"Orçamento",
    loadingTransport:"A pesquisar transportes...",loadingAccom:"A sugerir alojamento...",loadingBudget:"A calcular orçamento...",
    perPerson:"por pessoa",total:"Total estimado",low:"Mín.",high:"Máx.",
    travelMode:"Como vais viajar?",modeGeneral:"Geral",modeGeneralDesc:"Carro, avião, comboio…",modeMoto:"Moto",modeMotoDesc:"Estradas de curvas, paragens e dormidas motard-friendly",motoBadge:"Viagem de moto",motoCardTitle:"Vê estas estradas em vídeo",motoCardDesc:"Rotas, dicas e inspiração para motards no canal Moto-Viatorium.",motoCardLink:"Moto-Viatorium no YouTube →",footerMoto:"Para motards: Moto-Viatorium no YouTube",disclaimer:"Sugestões geradas por IA: preços, horários e disponibilidade são estimativas e podem conter erros. Confirma sempre antes de reservar ou viajar.",bookNow:"Reservar",seePrices:"Ver preços",activitiesBtn:"Atividades e bilhetes",affiliateNote:"Alguns links podem gerar comissão para o RouteYGo, sem custo extra para ti.",heroTitle:"Para onde vais a seguir?",heroSub:"Diz a origem e o destino — nós traçamos o roteiro: o que visitar, como ir, onde dormir e onde comer.",
  },
  en:{
    appName:"RouteYGo",appSub:"Your personalised travel itinerary, powered by AI",
    modeTitle:"How do you want to start?",
    modeKnow:"I know my destination",modeKnowDesc:"You have a place in mind",
    modeSuggest:"Surprise me",modeSuggestDesc:"AI picks the perfect destination for you",
    dest:"Where are you going?",destSub:"City, country or region",destPlaceholder:"e.g. Tokyo, Japan",
    suggestDates:"Suggest best dates",suggestDatesLoading:"Checking...",bestDates:"Best times to visit",
    suggestDestTitle:"What kind of trip do you want?",suggestDestSub:"Tell me what you're after and I'll suggest destinations",
    suggestDestPlaceholder:"e.g. beach, culture, food, adventure...",suggestDestLoading:"Thinking of destinations...",pickDest:"Choose a destination",
    origin:"Where are you departing from?",originSub:"City or country of origin",originPlaceholder:"e.g. London, UK",
    days:"How many days?",daysSub:"Between 1 and 20 days",day:"day",days2:"days",
    style:"What's your travel style?",styleSub:"Pick one or more",styleMin:"Select at least one",
    budget:"What's your budget?",budgetSub:"So I can recommend better",
    pace:"What's your pace?",paceSub:"How do you like to organise your days",
    notes:"Any special requests?",notesSub:"Optional — allergies, reduced mobility, specific interests…",notesPlaceholder:"e.g. I'm vegetarian, love jazz...",
    confirm:"All set!",generate:"Generate Full Plan",generating:"Creating your plan...",
    back:"← Back",next:"Continue →",summary:"Review →",
    newTrip:"New trip",saved:"Saved itineraries",noSaved:"No saved itineraries yet.",
    copy:"Copy",copied:"Copied!",share:"Share",shareOk:"Copied!",
    labels:{dest:"Destination",origin:"Origin",dur:"Duration",style:"Styles",budget:"Budget",pace:"Pace",notes:"Notes",transportMode:"Mode"},
    error:"An error occurred. Please try again.",
    tab_new:"New trip",tab_saved:"Saved",delete:"Delete",view:"View",
    monthLabel:"Do you have a month or date in mind?",monthSub:"Optional — leave blank for open suggestions",monthPlaceholder:"e.g. August, Summer, Christmas...",
    sectionsLabel:"What do you want to generate?",sectionsSub:"Select at least one",
    secItinerary:"Itinerary",secTransport:"Transport",secAccom:"Accommodation",secBudget:"Budget",
    loadingMsgs:["Planning your adventure...","Discovering the best destinations...","Finding incredible experiences...","Selecting the best restaurants...","Searching for perfect accommodation...","Calculating your budget...","Almost ready, hang tight..."],
    tabItinerary:"Itinerary",tabTransport:"Transport",tabAccom:"Accommodation",tabBudget:"Budget",
    loadingTransport:"Searching transport options...",loadingAccom:"Suggesting accommodation...",loadingBudget:"Calculating budget...",
    perPerson:"per person",total:"Estimated total",low:"Min.",high:"Max.",
    travelMode:"How are you travelling?",modeGeneral:"General",modeGeneralDesc:"Car, plane, train…",modeMoto:"Motorcycle",modeMotoDesc:"Twisty roads, stops and biker-friendly stays",motoBadge:"Motorcycle trip",motoCardTitle:"See these roads on video",motoCardDesc:"Routes, tips and inspiration for riders on the Moto-Viatorium channel.",motoCardLink:"Moto-Viatorium on YouTube →",footerMoto:"For riders: Moto-Viatorium on YouTube",disclaimer:"AI-generated suggestions: prices, schedules and availability are estimates and may contain errors. Always confirm before booking or travelling.",bookNow:"Book",seePrices:"See prices",activitiesBtn:"Activities & tickets",affiliateNote:"Some links may earn RouteYGo a commission, at no extra cost to you.",heroTitle:"Where to next?",heroSub:"Tell us where from and where to — we map the itinerary: what to visit, how to get there, where to sleep and eat.",
  },
  es:{
    appName:"RouteYGo",appSub:"Tu itinerario de viaje personalizado con IA",
    modeTitle:"¿Cómo quieres empezar?",
    modeKnow:"Ya sé el destino",modeKnowDesc:"Tienes un lugar en mente",
    modeSuggest:"Sorpréndeme",modeSuggestDesc:"La IA te sugiere el destino ideal",
    dest:"¿A dónde vas?",destSub:"Ciudad, país o región",destPlaceholder:"ej: Tokio, Japón",
    suggestDates:"Sugerir mejores fechas",suggestDatesLoading:"Calculando...",bestDates:"Mejores épocas para visitar",
    suggestDestTitle:"¿Qué tipo de viaje quieres?",suggestDestSub:"Cuéntame qué buscas y te sugiero destinos",
    suggestDestPlaceholder:"ej: playa, cultura, gastronomía, aventura...",suggestDestLoading:"Pensando en destinos...",pickDest:"Elige un destino",
    origin:"¿De dónde sales?",originSub:"Ciudad o país de origen",originPlaceholder:"ej: Madrid, España",
    days:"¿Cuántos días?",daysSub:"Entre 1 y 20 días",day:"día",days2:"días",
    style:"¿Cuál es tu estilo?",styleSub:"Elige uno o más",styleMin:"Selecciona al menos uno",
    budget:"¿Cuál es tu presupuesto?",budgetSub:"Para poder recomendar mejor",
    pace:"¿Cuál es tu ritmo?",paceSub:"Cómo prefieres organizar tus días",
    notes:"¿Alguna solicitud especial?",notesSub:"Opcional — alergias, movilidad…",notesPlaceholder:"ej: Soy vegetariano, me encanta el jazz...",
    confirm:"¡Todo listo!",generate:"Generar Plan Completo",generating:"Creando tu plan...",
    back:"← Volver",next:"Continuar →",summary:"Ver resumen →",
    newTrip:"Nuevo viaje",saved:"Itinerarios guardados",noSaved:"Aún no tienes itinerarios guardados.",
    copy:"Copiar",copied:"¡Copiado!",share:"Compartir",shareOk:"¡Copiado!",
    labels:{dest:"Destino",origin:"Origen",dur:"Duración",style:"Estilos",budget:"Presupuesto",pace:"Ritmo",notes:"Notas",transportMode:"Modo"},
    error:"Ocurrió un error. Inténtalo de nuevo.",
    tab_new:"Nuevo viaje",tab_saved:"Guardados",delete:"Eliminar",view:"Ver",
    monthLabel:"¿Tienes un mes o fecha en mente?",monthSub:"Opcional — deja en blanco para sugerencias abiertas",monthPlaceholder:"ej: Agosto, Verano, Navidad...",
    sectionsLabel:"¿Qué quieres generar?",sectionsSub:"Selecciona al menos uno",
    secItinerary:"Itinerario",secTransport:"Transporte",secAccom:"Alojamiento",secBudget:"Presupuesto",
    loadingMsgs:["Planificando tu aventura...","Descubriendo los mejores destinos...","Encontrando experiencias increíbles...","Seleccionando los mejores restaurantes...","Buscando el alojamiento perfecto...","Calculando tu presupuesto...","Casi listo, espera..."],
    tabItinerary:"Itinerario",tabTransport:"Transporte",tabAccom:"Alojamiento",tabBudget:"Presupuesto",
    loadingTransport:"Buscando opciones de transporte...",loadingAccom:"Sugiriendo alojamiento...",loadingBudget:"Calculando presupuesto...",
    perPerson:"por persona",total:"Total estimado",low:"Mín.",high:"Máx.",
    travelMode:"¿Cómo vas a viajar?",modeGeneral:"General",modeGeneralDesc:"Coche, avión, tren…",modeMoto:"Moto",modeMotoDesc:"Carreteras de curvas, paradas y alojamiento motero",motoBadge:"Viaje en moto",motoCardTitle:"Mira estas carreteras en vídeo",motoCardDesc:"Rutas, consejos e inspiración para moteros en Moto-Viatorium.",motoCardLink:"Moto-Viatorium en YouTube →",footerMoto:"Para moteros: Moto-Viatorium en YouTube",disclaimer:"Sugerencias generadas por IA: precios, horarios y disponibilidad son estimaciones y pueden contener errores. Confirma siempre antes de reservar o viajar.",bookNow:"Reservar",seePrices:"Ver precios",activitiesBtn:"Actividades y entradas",affiliateNote:"Algunos enlaces pueden generar comisión para RouteYGo, sin coste extra para ti.",heroTitle:"¿A dónde vas ahora?",heroSub:"Dinos el origen y el destino: trazamos el itinerario, qué visitar, cómo ir, dónde dormir y comer.",
  },
  fr:{
    appName:"RouteYGo",appSub:"Ton itinéraire de voyage personnalisé par l'IA",
    modeTitle:"Comment veux-tu commencer ?",
    modeKnow:"Je connais ma destination",modeKnowDesc:"Tu as un endroit en tête",
    modeSuggest:"Surprends-moi",modeSuggestDesc:"L'IA choisit la destination idéale pour toi",
    dest:"Où vas-tu ?",destSub:"Ville, pays ou région",destPlaceholder:"ex : Tokyo, Japon",
    suggestDates:"Suggérer les meilleures dates",suggestDatesLoading:"Calcul en cours...",bestDates:"Meilleures périodes pour visiter",
    suggestDestTitle:"Quel type de voyage veux-tu ?",suggestDestSub:"Dis-moi ce que tu cherches",
    suggestDestPlaceholder:"ex : plage, culture, gastronomie, aventure...",suggestDestLoading:"Je réfléchis aux destinations...",pickDest:"Choisis une destination",
    origin:"D'où pars-tu ?",originSub:"Ville ou pays d'origine",originPlaceholder:"ex : Paris, France",
    days:"Combien de jours ?",daysSub:"Entre 1 et 20 jours",day:"jour",days2:"jours",
    style:"Quel est ton style ?",styleSub:"Choisis un ou plusieurs",styleMin:"Sélectionne au moins un",
    budget:"Quel est ton budget ?",budgetSub:"Pour mieux adapter les recommandations",
    pace:"Quel est ton rythme ?",paceSub:"Comment préfères-tu organiser tes journées",
    notes:"Des demandes spéciales ?",notesSub:"Optionnel — allergies, mobilité réduite…",notesPlaceholder:"ex : Je suis végétarien, j'adore le jazz...",
    confirm:"Tout est prêt !",generate:"Générer le Plan Complet",generating:"Création en cours...",
    back:"← Retour",next:"Continuer →",summary:"Voir le résumé →",
    newTrip:"Nouveau voyage",saved:"Itinéraires enregistrés",noSaved:"Aucun itinéraire enregistré.",
    copy:"Copier",copied:"Copié !",share:"Partager",shareOk:"Copié !",
    labels:{dest:"Destination",origin:"Départ",dur:"Durée",style:"Styles",budget:"Budget",pace:"Rythme",notes:"Notes",transportMode:"Mode"},
    error:"Une erreur s'est produite. Réessaie.",
    tab_new:"Nouveau voyage",tab_saved:"Enregistrés",delete:"Supprimer",view:"Voir",
    monthLabel:"Tu as un mois ou une date en tête ?",monthSub:"Optionnel — laisse vide pour des suggestions ouvertes",monthPlaceholder:"ex : Août, Été, Noël...",
    sectionsLabel:"Que veux-tu générer ?",sectionsSub:"Sélectionne au moins un",
    secItinerary:"Itinéraire",secTransport:"Transport",secAccom:"Hébergement",secBudget:"Budget",
    loadingMsgs:["Planification de ton aventure...","Découverte des meilleures destinations...","Recherche d'expériences incroyables...","Sélection des meilleurs restaurants...","Recherche d'hébergement parfait...","Calcul de ton budget...","Presque prêt, encore un instant..."],
    tabItinerary:"Itinéraire",tabTransport:"Transport",tabAccom:"Hébergement",tabBudget:"Budget",
    loadingTransport:"Recherche des options de transport...",loadingAccom:"Suggestions d'hébergement...",loadingBudget:"Calcul du budget...",
    perPerson:"par personne",total:"Total estimé",low:"Min.",high:"Max.",
    travelMode:"Comment voyages-tu ?",modeGeneral:"Général",modeGeneralDesc:"Voiture, avion, train…",modeMoto:"Moto",modeMotoDesc:"Routes sinueuses, pauses et hébergements motards",motoBadge:"Voyage à moto",motoCardTitle:"Vois ces routes en vidéo",motoCardDesc:"Itinéraires, conseils et inspiration motarde sur Moto-Viatorium.",motoCardLink:"Moto-Viatorium sur YouTube →",footerMoto:"Pour motards : Moto-Viatorium sur YouTube",disclaimer:"Suggestions générées par IA : prix, horaires et disponibilités sont des estimations et peuvent contenir des erreurs. Confirme toujours avant de réserver ou de voyager.",bookNow:"Réserver",seePrices:"Voir les prix",activitiesBtn:"Activités et billets",affiliateNote:"Certains liens peuvent générer une commission pour RouteYGo, sans coût supplémentaire pour toi.",heroTitle:"Quelle est ta prochaine destination ?",heroSub:"Dis-nous le départ et la destination — nous traçons l’itinéraire : quoi visiter, comment y aller, où dormir et manger.",
  },
};

const MONTHS = {
  pt:["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"],
  en:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
  es:["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"],
  fr:["Jan","Fév","Mar","Avr","Mai","Juin","Juil","Aoû","Sep","Oct","Nov","Déc"],
};

const LOADING_MSGS = {
  pt:["A preparar a tua aventura...","A traçar o teu roteiro...","A explorar destinos incríveis...","A marcar os melhores pontos...","A encher a mochila de ideias...","A calcular a melhor rota...","Quase lá, mais um momento...","A afinar os últimos detalhes..."],
  en:["Preparing your adventure...","Mapping the perfect itinerary...","Exploring amazing destinations...","Pinning the best spots...","Packing the ideas bag...","Calculating the best route...","Almost there, one moment...","Fine-tuning the last details..."],
  es:["Preparando tu aventura...","Trazando el itinerario perfecto...","Explorando destinos increíbles...","Marcando los mejores puntos...","Llenando la mochila de ideas...","Calculando la mejor ruta...","Casi listo, un momento...","Ajustando los últimos detalles..."],
  fr:["Préparation de ton aventure...","Traçage de l'itinéraire parfait...","Exploration de destinations incroyables...","Marquage des meilleurs endroits...","Remplissage du sac d'idées...","Calcul du meilleur itinéraire...","Presque prêt, un instant...","Finalisation des derniers détails..."],
};

const TRAVEL_STYLES = {
  pt:[
    {id:"aventura",label:"Aventura",desc:"Trilhos, desportos, natureza"},
    {id:"cultural",label:"Cultural",desc:"Museus, história, arquitectura"},
    {id:"gastro",label:"Gastronómica",desc:"Restaurantes, mercados, sabores"},
    {id:"relax",label:"Relaxamento",desc:"Praias, spas, ritmo lento"},
    {id:"urbana",label:"Urbana",desc:"Bairros, lojas, vida nocturna"},
    {id:"familia",label:"Família",desc:"Actividades para todas as idades"},
    {id:"romance",label:"Romântica",desc:"Jantares, vistas, momentos a dois"},
    {id:"natureza",label:"Natureza",desc:"Parques, paisagens, ar livre"},
  ],
  en:[
    {id:"adventure",label:"Adventure",desc:"Hikes, sports, nature"},
    {id:"cultural",label:"Cultural",desc:"Museums, history, architecture"},
    {id:"gastro",label:"Gastronomic",desc:"Restaurants, markets, local flavours"},
    {id:"relax",label:"Relaxation",desc:"Beaches, spas, slow pace"},
    {id:"urban",label:"Urban",desc:"Neighbourhoods, shops, nightlife"},
    {id:"family",label:"Family",desc:"Activities for all ages"},
    {id:"romance",label:"Romantic",desc:"Dinners, views, couple moments"},
    {id:"nature",label:"Nature",desc:"Parks, landscapes, outdoors"},
  ],
  es:[
    {id:"aventura",label:"Aventura",desc:"Senderismo, deportes, naturaleza"},
    {id:"cultural",label:"Cultural",desc:"Museos, historia, arquitectura"},
    {id:"gastro",label:"Gastronómica",desc:"Restaurantes, mercados, sabores"},
    {id:"relax",label:"Relax",desc:"Playas, spas, ritmo tranquilo"},
    {id:"urbana",label:"Urbana",desc:"Barrios, tiendas, vida nocturna"},
    {id:"familia",label:"Familia",desc:"Actividades para todas las edades"},
    {id:"romance",label:"Romántica",desc:"Cenas, vistas, momentos en pareja"},
    {id:"naturaleza",label:"Naturaleza",desc:"Parques, paisajes, aire libre"},
  ],
  fr:[
    {id:"aventure",label:"Aventure",desc:"Randonnées, sports, nature"},
    {id:"culturel",label:"Culturel",desc:"Musées, histoire, architecture"},
    {id:"gastro",label:"Gastronomique",desc:"Restaurants, marchés, saveurs"},
    {id:"detente",label:"Détente",desc:"Plages, spas, rythme lent"},
    {id:"urbain",label:"Urbain",desc:"Quartiers, boutiques, vie nocturne"},
    {id:"famille",label:"Famille",desc:"Activités pour tous les âges"},
    {id:"romance",label:"Romantique",desc:"Dîners, vues, moments en couple"},
    {id:"nature",label:"Nature",desc:"Parcs, paysages, plein air"},
  ],
};

const BUDGETS = {
  pt:[{id:"economico",label:"Económico",desc:"Hostels, transporte público"},{id:"medio",label:"Médio",desc:"Hotéis 3, mix de opções"},{id:"confortavel",label:"Confortável",desc:"Hotéis 4-5, experiências premium"}],
  en:[{id:"budget",label:"Budget",desc:"Hostels, public transport"},{id:"mid",label:"Mid-range",desc:"3 hotels, mixed options"},{id:"comfort",label:"Comfortable",desc:"4-5 hotels, premium experiences"}],
  es:[{id:"economico",label:"Económico",desc:"Hostels, transporte público"},{id:"medio",label:"Medio",desc:"Hoteles 3, mix de opciones"},{id:"confortable",label:"Confortable",desc:"Hoteles 4-5, experiencias premium"}],
  fr:[{id:"economique",label:"Économique",desc:"Auberges, transports en commun"},{id:"moyen",label:"Moyen",desc:"Hôtels 3, options variées"},{id:"confort",label:"Confort",desc:"Hôtels 4-5, expériences premium"}],
};
const PACES = {
  pt:[{id:"tranquilo",label:"Tranquilo",desc:"Poucos sítios, mais tempo em cada"},{id:"equilibrado",label:"Equilibrado",desc:"Mix de actividades e descanso"},{id:"intenso",label:"Intenso",desc:"Aproveitar cada momento"}],
  en:[{id:"relaxed",label:"Relaxed",desc:"Fewer places, more time at each"},{id:"balanced",label:"Balanced",desc:"Mix of activities and rest"},{id:"intense",label:"Intense",desc:"Make the most of every moment"}],
  es:[{id:"tranquilo",label:"Tranquilo",desc:"Pocos sitios, más tiempo en cada uno"},{id:"equilibrado",label:"Equilibrado",desc:"Mix de actividades y descanso"},{id:"intenso",label:"Intenso",desc:"Aprovechar cada momento"}],
  fr:[{id:"tranquille",label:"Tranquille",desc:"Peu d'endroits, plus de temps à chaque"},{id:"equilibre",label:"Équilibré",desc:"Mix d'activités et de repos"},{id:"intense",label:"Intense",desc:"Profiter de chaque instant"}],
};



// ─── AI helper ────────────────────────────────────────────────────────────────
async function callClaude(prompt, maxTokens=1000, mode="geral") {
  const r = await fetch("/api/claude",{
    method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({prompt,maxTokens,mode}),
  });
  if(!r.ok){
    let msg="";
    try{ msg=(await r.json())?.error||""; }catch{}
    if(r.status===504||r.status===502) throw new Error("A IA demorou demasiado a responder. Tenta de novo — viagens longas podem precisar de uma segunda tentativa.");
    throw new Error(msg||"Algo correu mal. Tenta de novo daqui a pouco.");
  }
  const d = await r.json();
  if(d.error) throw new Error(d.error||"Erro na API");
  return d.text||"";
}

const RETRY_MSGS={
  pt:"Grande viagem! Estamos a fazer o melhor plano, aguarda…",
  en:"Big trip! We're building the best plan, please wait…",
  es:"¡Gran viaje! Estamos preparando el mejor plan, espera…",
  fr:"Grand voyage ! Nous préparons le meilleur plan, patiente…",
};
async function callClaudeRetry(prompt,maxTokens,mode,onAttempt){
  const factors=[1,0.7,0.45]; let lastErr;
  for(let i=0;i<3;i++){
    if(onAttempt)onAttempt(i+1);
    try{
      const extra=i===0?"":`\n\nIMPORTANT: previous attempt timed out. Be much more concise (about ${Math.round(factors[i]*100)}% of the length), summary per day, no repetition.`;
      return await callClaude(prompt+extra,Math.max(600,Math.round(maxTokens*factors[i])),mode);
    }catch(e){ lastErr=e; if(i<2)await new Promise(r=>setTimeout(r,1500)); }
  }
  throw lastErr||new Error("Algo correu mal. Tenta de novo daqui a pouco.");
}

// ─── Truncation detection + auto-continuation ────────────────────────────────
const DAY_HEADING_RE=/(?:^|\n)[ \t]{0,3}#{0,3}[ \t]*(?:Dia|Day|Día|Jour)[ \t]+(\d{1,2})\b/g;
function dayHeadings(text){
  const out=[]; let m; DAY_HEADING_RE.lastIndex=0;
  while((m=DAY_HEADING_RE.exec(text||""))!==null) out.push({day:Number(m[1]),index:m.index+(m[0].startsWith("\n")?1:0)});
  return out;
}
function lastDayNumber(text){ const h=dayHeadings(text); return h.length?Math.max(...h.map(x=>x.day)):0; }

const INCOMPLETE_NOTES={
  pt:(got,want)=>`\n\n>  Este roteiro ficou incompleto (${got} de ${want} dias) mesmo após tentativas automáticas de continuação. Para viagens muito longas, divide em dois roteiros: um de A para B e outro de B para C.`,
  en:(got,want)=>`\n\n>  This itinerary is incomplete (${got} of ${want} days) even after automatic continuation attempts. For very long trips, split it into two itineraries: one from A to B and another from B to C.`,
  es:(got,want)=>`\n\n>  Este itinerario quedó incompleto (${got} de ${want} días) incluso tras intentos automáticos de continuación. Para viajes muy largos, divídelo en dos itinerarios: uno de A a B y otro de B a C.`,
  fr:(got,want)=>`\n\n>  Cet itinéraire est incomplet (${got} jours sur ${want}) malgré des tentatives automatiques de continuation. Pour les très longs voyages, divise-le en deux itinéraires : un de A à B et un autre de B à C.`,
};

async function completeItinerary(text,form,lang,onContinuation){
  const want=Number(form.days||0);
  if(!text||!want) return text;
  let current=text;
  for(let c=0;c<2;c++){
    const got=lastDayNumber(current);
    if(got>=want) return current;
    // The last day present may itself be cut mid-sentence: drop it and
    // regenerate from that day so the join is coherent.
    const headings=dayHeadings(current);
    const lastHeading=headings.filter(h=>h.day===got).pop();
    const base=lastHeading?current.slice(0,lastHeading.index).trimEnd():current.trimEnd();
    const fromDay=lastHeading?got:got+1;
    if(fromDay>want) return current;
    if(onContinuation)onContinuation(c+1,fromDay,want);
    const origin=(form.origin&&form.origin.trim())||"";
    const dayWord={pt:"Dia",en:"Day",es:"Día",fr:"Jour"}[lang]||"Dia";
    const moto=form.transportMode==="moto";
    const prompts={
      pt:`Continua este roteiro de viagem${moto?" de moto (mota própria, estradas panorâmicas/de curvas, 250-350 km/dia, paragens e combustível a cada 90-120 min, dormidas com estacionamento seguro para a mota)":""} de ${origin} para ${form.destination}. A resposta anterior foi cortada. Escreve APENAS os dias ${fromDay} a ${want}, sem repetir dias anteriores e sem introdução. Cada dia começa onde o anterior terminou (continuidade geográfica, progressão até ao destino e regresso/loop à origem nos últimos dias se fizer sentido). Formato de cada dia: "## Dia X — [partida] → [chegada]", resumo conciso (máx. ~150 palavras/dia: troço/km, 2-3 destaques, onde comer/dormir em 1 linha). Termina com " Dicas Gerais" (3-5 conselhos). Português europeu, nomes reais.\n\nContexto (fim do roteiro até agora):\n${base.slice(-1500)}`,
      en:`Continue this ${moto?"motorcycle (own bike, scenic/twisty roads, 250-350 km/day, stops and fuel every 90-120 min, stays with secure bike parking) ":""}trip itinerary from ${origin} to ${form.destination}. The previous answer was cut off. Write ONLY days ${fromDay} to ${want}, no repetition of earlier days, no introduction. Each day starts where the previous ended (geographic continuity, progression to the destination and return/loop to origin in the final days if it makes sense). Format per day: "## Day X — [start] → [end]", concise summary (max ~150 words/day: leg/km, 2-3 highlights, eat/sleep in 1 line). End with " General Tips" (3-5 tips). Real place names.\n\nContext (end of itinerary so far):\n${base.slice(-1500)}`,
      es:`Continúa este itinerario${moto?" en moto (moto propia, carreteras panorámicas/de curvas, 250-350 km/día, paradas y combustible cada 90-120 min, alojamiento con aparcamiento seguro para la moto)":""} de ${origin} a ${form.destination}. La respuesta anterior se cortó. Escribe SOLO los días ${fromDay} a ${want}, sin repetir días anteriores y sin introducción. Cada día empieza donde terminó el anterior (continuidad geográfica, progresión al destino y regreso/bucle al origen al final si tiene sentido). Formato: "## Día X — [salida] → [llegada]", resumen conciso (máx. ~150 palabras/día). Termina con " Consejos Generales". Nombres reales.\n\nContexto (final del itinerario hasta ahora):\n${base.slice(-1500)}`,
      fr:`Continue cet itinéraire${moto?" moto (moto personnelle, routes panoramiques/sinueuses, 250-350 km/jour, pauses et carburant toutes les 90-120 min, hébergements avec stationnement moto sécurisé)":""} de ${origin} à ${form.destination}. La réponse précédente a été coupée. Écris UNIQUEMENT les jours ${fromDay} à ${want}, sans répéter les jours précédents ni introduction. Chaque jour commence où le précédent s'est terminé (continuité géographique, progression vers la destination et retour/boucle vers l'origine à la fin si pertinent). Format : "## Jour X — [départ] → [arrivée]", résumé concis (max ~150 mots/jour). Termine par " Conseils Généraux". Noms réels.\n\nContexte (fin de l'itinéraire jusqu'ici) :\n${base.slice(-1500)}`,
    };
    let extra="";
    try{
      extra=await callClaudeRetry(prompts[lang]||prompts.pt,Math.min(3200,500+(want-fromDay+1)*260),form.transportMode);
    }catch(e){ break; }
    if(!extra||!extra.trim()) break;
    // Strip any preamble before the first expected day heading.
    const eh=dayHeadings(extra).filter(h=>h.day>=fromDay);
    const clean=(eh.length?extra.slice(eh[0].index):extra).trim();
    if(lastDayNumber(clean)<fromDay) break; // continuation brought no new days
    current=(base?base+"\n\n":"")+clean;
  }
  const got=lastDayNumber(current);
  if(got<want) current+=(INCOMPLETE_NOTES[lang]||INCOMPLETE_NOTES.pt)(got,want);
  return current;
}

function buildItineraryPrompt(form,lang){
  // inject travel month if set
  if(form.travelMonths&&form.travelMonths.length>0){
    const mnames=MONTHS[lang]||MONTHS.pt;
    form={...form,bestDates:mnames.filter((_,i)=>form.travelMonths.includes(i+1)).join(", ")+(form.bestDates?" / "+form.bestDates:"")};
  }
  const styles=TRAVEL_STYLES[lang];const budgets=BUDGETS[lang];const paces=PACES[lang];
  const styleLabels=form.styles.map(id=>styles.find(s=>s.id===id)?.label||id).join(", ");
  const budgetLabel=budgets.find(b=>b.id===form.budget)?.label||form.budget;
  const paceLabel=paces.find(p=>p.id===form.pace)?.label||form.pace;
  const origin=(form.origin&&form.origin.trim())||"";
  const routeRule={
    pt:` REGRA OBRIGATÓRIA DE CONTINUIDADE: a viagem começa em ${origin||"local de origem indicado"} e o Dia 1 TEM de partir daí (título "## Dia 1 — ${origin||"[origem]"} → [primeira paragem]"). Nunca comeces o roteiro já no destino nem numa cidade intermédia (ex.: nada de começar em Milão numa viagem Guimarães→Stelvio), nunca assumas voo/teletransporte para perto do destino. Cada dia começa onde o anterior terminou, com progressão geográfica realista origem → destino e, havendo dias suficientes, regresso/loop até à origem nos últimos dias. Antes de responder, valida: Dia 1 parte da origem? Os dias encadeiam sem saltos? Se não, corrige.`,
    en:` MANDATORY CONTINUITY RULE: the trip starts in ${origin||"the stated origin"} and Day 1 MUST depart from there (heading "## Day 1 — ${origin||"[origin]"} → [first stop]"). Never start the itinerary already at the destination or in an intermediate city (e.g. never start in Milan on a Guimarães→Stelvio trip), never assume a flight/teleport near the destination. Each day starts where the previous ended, with realistic geographic progression origin → destination and, if enough days, return/loop to origin in the final days. Before answering, validate: does Day 1 depart from origin? Do days chain without jumps? If not, fix it.`,
    es:` REGLA OBLIGATORIA DE CONTINUIDAD: el viaje empieza en ${origin||"el origen indicado"} y el Día 1 DEBE partir de ahí (título "## Día 1 — ${origin||"[origen]"} → [primera parada]"). Nunca empieces ya en el destino ni en una ciudad intermedia (ej.: nada de empezar en Milán en un viaje Guimarães→Stelvio), nunca asumas vuelo/teletransporte cerca del destino. Cada día empieza donde terminó el anterior, progresión geográfica realista origen → destino y, si hay días suficientes, regreso/bucle al origen al final. Antes de responder valida: ¿Día 1 parte del origen? ¿Los días encadenan sin saltos? Si no, corrige.`,
    fr:` RÈGLE OBLIGATOIRE DE CONTINUITÉ : le voyage commence à ${origin||"l'origine indiquée"} et le Jour 1 DOIT partir de là (titre "## Jour 1 — ${origin||"[origine]"} → [première étape]"). Ne commence jamais déjà à destination ni dans une ville intermédiaire (ex. : jamais Milan pour un voyage Guimarães→Stelvio), ne suppose jamais un vol/téléportation près de la destination. Chaque jour commence où le précédent s'est terminé, progression géographique réaliste origine → destination et, si assez de jours, retour/boucle vers l'origine à la fin. Avant de répondre, valide : Jour 1 part-il de l'origine ? Les jours s'enchaînent-ils sans saut ? Sinon, corrige.`,
  };
  const ps={
    pt:`Cria um roteiro de viagem detalhado de ${origin} para ${form.destination} com ${form.days} dias, começando com a partida de ${origin} no Dia 1. Estilos: ${styleLabels}. Orçamento: ${budgetLabel}. Ritmo: ${paceLabel}.${form.notes?` Notas: ${form.notes}.`:""}${form.bestDates?` Época: ${form.bestDates}.`:""} Para cada dia usa "## Dia X — [local de partida do dia] → [local de chegada do dia]". Lista 3-5 actividades com horário, nome, descrição (1-2 linhas) e dica. No fim de cada dia sugere onde comer (3 refeições). Termina com " Dicas Gerais" (3-5 conselhos). Português europeu, nomes reais.`,
    en:`Create a detailed itinerary from ${origin} to ${form.destination} for ${form.days} days, starting with departure from ${origin} on Day 1. Styles: ${styleLabels}. Budget: ${budgetLabel}. Pace: ${paceLabel}.${form.notes?` Notes: ${form.notes}.`:""}${form.bestDates?` Season: ${form.bestDates}.`:""} For each day use "## Day X — [day start place] → [day end place]". List 3-5 activities with time, name, description (1-2 lines) and tip. End each day with meal suggestions. Close with " General Tips" (3-5 tips). Use real place names.`,
    es:`Crea un itinerario de viaje detallado de ${origin} a ${form.destination} de ${form.days} días, empezando con la salida de ${origin} el Día 1. Estilos: ${styleLabels}. Presupuesto: ${budgetLabel}. Ritmo: ${paceLabel}.${form.notes?` Notas: ${form.notes}.`:""}${form.bestDates?` Época: ${form.bestDates}.`:""} Para cada día "## Día X — [salida del día] → [llegada del día]". 3-5 actividades con horario, nombre, descripción y consejo. Al final del día 3 comidas. Cierra con " Consejos Generales". Nombres reales.`,
    fr:`Crée un itinéraire de voyage détaillé de ${origin} à ${form.destination} de ${form.days} jours, en commençant par le départ de ${origin} le Jour 1. Styles: ${styleLabels}. Budget: ${budgetLabel}. Rythme: ${paceLabel}.${form.notes?` Notes: ${form.notes}.`:""}${form.bestDates?` Saison: ${form.bestDates}.`:""} Pour chaque jour "## Jour X — [départ du jour] → [arrivée du jour]". 3-5 activités avec horaire, nom, description et conseil. Fin de journée: 3 repas. Terminer par " Conseils Généraux". Noms réels.`,
  };
  const moto={
    pt:` MODO MOTO (viagem de mota própria): o motard sai de mota de ${origin} no Dia 1 e conduz todo o percurso — proibido voar, alugar mota no destino ou começar perto do destino. Roteiro pensado para motards. Prioriza estradas panorâmicas e de curvas (estradas nacionais/regionais com nome/número reais), evita autoestradas salvo troços de ligação inevitáveis (assinala-os). Distância diária realista 250-350 km (menos em montanha), indica km e tempo de condução de cada dia e de cada troço. Paragens a cada 90-120 min (café, miradouro, combustível — indica onde abastecer). Refeições em sítios com estacionamento fácil/seguro para motas. Avisos de piso, gravilha, vento, altitude e clima típico da época. Termina com secção " Dicas Moto" (bagagem, equipamento, documentos, manutenção rápida).`,
    en:` MOTORCYCLE MODE (own bike): the rider leaves ${origin} on their own motorcycle on Day 1 and rides the whole way — no flying, no renting a bike at destination, no starting near the destination. A rider-focused itinerary. Prioritise scenic, twisty roads (real named/numbered secondary roads), avoid motorways except unavoidable link sections (flag them). Realistic daily distance 250-350 km (less in mountains); state km and riding time per day and leg. Stops every 90-120 min (coffee, viewpoint, fuel — say where to refuel). Meals where bike parking is easy/secure. Warn about road surface, gravel, wind, altitude and typical seasonal weather. End with a " Rider Tips" section (luggage, gear, documents, quick maintenance).`,
    es:` MODO MOTO (moto propia): el motero sale en su moto de ${origin} el Día 1 y conduce todo el recorrido — prohibido volar, alquilar moto en destino o empezar cerca del destino. Itinerario pensado para moteros. Prioriza carreteras panorámicas y de curvas (nacionales/regionales reales con nombre/número), evita autopistas salvo enlaces inevitables (señálalos). Distancia diaria realista 250-350 km (menos en montaña); indica km y tiempo de conducción por día y tramo. Paradas cada 90-120 min (café, mirador, combustible — indica dónde repostar). Comidas con aparcamiento fácil/seguro para motos. Avisos de firme, gravilla, viento, altitud y clima típico. Termina con " Consejos Moto" (equipaje, equipo, documentos, mantenimiento rápido).`,
    fr:` MODE MOTO (moto personnelle) : le motard part de ${origin} sur sa propre moto le Jour 1 et roule tout le trajet — interdit de voler, louer une moto à destination ou commencer près de la destination. Itinéraire pensé pour motards. Priorise les routes panoramiques et sinueuses (départementales/nationales réelles avec nom/numéro), évite les autoroutes sauf liaisons inévitables (signale-les). Distance quotidienne réaliste 250-350 km (moins en montagne) ; indique km et temps de conduite par jour et par tronçon. Pauses toutes les 90-120 min (café, point de vue, carburant — dis où faire le plein). Repas avec stationnement moto facile/sécurisé. Alertes revêtement, gravillons, vent, altitude et météo saisonnière. Termine par " Conseils Moto" (bagages, équipement, documents, entretien rapide).`,
  };
  const longTrip=Number(form.days)>7?` VIAGEM LONGA (${form.days} dias): sê conciso — resumo por dia (tema, troço/km se aplicável, 2-3 destaques, onde dormir/comer em 1 linha), sem repetir detalhes; máximo ~180 palavras por dia.`:"";
  return (ps[lang]||ps.pt)+(routeRule[lang]||routeRule.pt)+(form.transportMode==="moto"?(moto[lang]||moto.pt):"")+longTrip;
}

function buildTransportPrompt(form,lang){
  const origin=form.origin&&form.origin.trim().length>1?form.origin:"Europe";
  const langNames={pt:'European Portuguese',en:'English',es:'Spanish',fr:'French'};
  const langName=langNames[lang]||'English';
  return `Travel expert. Reply ONLY with a compact JSON object. No markdown, no explanation, no newlines inside string values. All string values must be written in ${langName}.
From: ${origin} | To: ${form.destination} | Days: ${form.days}${form.transportMode==="moto"?" | MOTORCYCLE MODE: traveller rides their own motorcycle. Options must be riding routes (scenic/twisty vs faster), fuel+tolls cost, daily km 250-350, fuel stops every 90-120min; do NOT recommend flights. Local transport = bike parking, tolls, vignettes.":""}
Use this exact JSON (keep all string values short, max 80 chars each, no line breaks in values):
{"options":[{"mode":"Flight","icon":"","duration":"10-14h","priceRange":"€400-900","frequency":"Daily","pros":"Only option","cons":"Long journey","bookingTips":"Book via TAP","recommended":true},{"mode":"Bus+Flight","icon":"","duration":"12-16h","priceRange":"€350-700","frequency":"Daily","pros":"Cheaper","cons":"More stops","bookingTips":"FlixBus to Lisbon then fly","recommended":false}],"localTransport":{"description":"Getting around ${form.destination}","options":["Metro pass: ~$5/day","Uber available","Bike share"]}}
Replace with accurate data for this specific route. Max 3 transport options. Keep every string value under 80 characters. Reply ONLY with JSON.`;
}

function buildAccomPrompt(form,lang){
  const budgets=BUDGETS[lang];
  const budgetLabel=budgets.find(b=>b.id===form.budget)?.label||form.budget;
  const langNames2={pt:'European Portuguese',en:'English',es:'Spanish',fr:'French'};
  const langName2=langNames2[lang]||'English';
  return `Travel expert. Reply ONLY with compact JSON. No markdown, no newlines inside string values, max 80 chars per string. All string values must be in ${langName2}.
Destination: ${form.destination} | Days: ${form.days} | Budget: ${budgetLabel}${form.transportMode==="moto"?" | MOTORCYCLE MODE: only biker-friendly lodging with secure/private motorcycle parking (state it in highlights), drying space for gear if possible, easy access avoiding steep cobbled old-town streets.":""}
Use this structure:
{"neighborhoods":[{"name":"Area Name","vibe":"Short vibe description","bestFor":"Type of traveller"}],"options":[{"type":"Hotel","icon":"","name":"Real hotel name","neighborhood":"Area","pricePerNight":"€80-120","stars":3,"highlights":["Breakfast included","Central location"],"bookingTip":"Book on Booking.com","recommended":true},{"type":"Hostel","icon":"","name":"Real hostel name","neighborhood":"Area","pricePerNight":"€25-40","stars":null,"highlights":["Social vibe","Budget friendly"],"bookingTip":"Book on Hostelworld","recommended":false},{"type":"Apartment","icon":"","name":"Airbnb-style apt","neighborhood":"Area","pricePerNight":"€60-90","stars":null,"highlights":["Kitchen","More space"],"bookingTip":"Search Airbnb","recommended":false}]}
Use 2 neighborhoods and exactly 3 accommodation types with real names for ${form.destination}. Reply ONLY with JSON.`;
}

function buildBudgetPrompt(form,lang){
  const budgets=BUDGETS[lang];
  const budgetLabel=budgets.find(b=>b.id===form.budget)?.label||form.budget;
  const origin=form.origin&&form.origin.trim().length>1?form.origin:"Europe";
  const langNames3={pt:'European Portuguese',en:'English',es:'Spanish',fr:'French'};
  const langName3=langNames3[lang]||'English';
  return `Travel expert. Reply ONLY with compact JSON. No markdown, no newlines inside strings, max 60 chars per string value. All string values must be in ${langName3}.
Trip: ${form.days} days in ${form.destination} from ${origin}, budget: ${budgetLabel}${form.transportMode==="moto"?" | MOTORCYCLE MODE: transport = fuel+tolls for own motorcycle (estimate total km), per-day categories include fuel; tips include luggage/gear and saving on tolls by scenic roads.":""}
Return exactly this structure with real numbers:
{"currency":"€","perDayBreakdown":[{"category":"Accommodation","icon":"","lowPerDay":40,"highPerDay":100,"note":"Per room/night"},{"category":"Food","icon":"","lowPerDay":20,"highPerDay":60,"note":"3 meals+snacks"},{"category":"Local transport","icon":"","lowPerDay":5,"highPerDay":15,"note":"Metro/uber"},{"category":"Activities","icon":"","lowPerDay":10,"highPerDay":40,"note":"Museums/tours"},{"category":"Shopping","icon":"","lowPerDay":10,"highPerDay":30,"note":"Extras/souvenirs"}],"transport":{"icon":"","description":"Return flights","low":300,"high":800,"note":"Per person"},"totalLow":0,"totalHigh":0,"tips":["Tip 1","Tip 2","Tip 3"]}
Replace all numbers with accurate values for ${form.destination} at ${budgetLabel} level. Set totalLow=sum(lowPerDay)*${form.days}+transport.low and totalHigh=sum(highPerDay)*${form.days}+transport.high. Reply ONLY with JSON.`;
}

// ─── Renderers ────────────────────────────────────────────────────────────────
function renderInline(text,keyPrefix){
  // Safe **bold** parsing — never injects raw HTML (AI output is untrusted)
  const parts=String(text).split(/\*\*(.+?)\*\*/g);
  return parts.map((part,i)=>i%2===1?<strong key={keyPrefix+"-"+i} style={{color:"#17263f"}}>{part}</strong>:part);
}
function DayMapButtons({from,to}){
  const dest=(to||"").trim(); if(!dest)return null;
  const origin=(from||"").trim();
  const gmaps=origin?`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(dest)}&travelmode=driving`
                     :`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(dest)}`;
  const waze=`https://waze.com/ul?q=${encodeURIComponent(dest)}&navigate=yes`;
  const btn={display:"inline-flex",alignItems:"center",gap:"0.3rem",textDecoration:"none",fontSize:"0.7rem",fontWeight:600,letterSpacing:"0.1em",textTransform:"uppercase",fontFamily:"'IBM Plex Mono',monospace",borderRadius:"2px",padding:"0.42rem 0.75rem",background:"#fbf6ea",color:"#9c3d15",border:"1.5px solid #17263f",boxShadow:"2px 2px 0 #e9dcc0"};
  return(
    <div style={{display:"flex",gap:"0.45rem",flexWrap:"wrap",margin:"0.2rem 0 0.6rem"}}>
      <a href={gmaps} target="_blank" rel="noopener noreferrer" style={btn}>Google Maps &#8599;</a>
      <a href={waze} target="_blank" rel="noopener noreferrer" style={btn}>Waze &#8599;</a>
    </div>
  );
}
function parseDayRoute(heading,ctx){
  const clean=heading.replace(/\*\*/g,"").trim();
  const m=clean.match(/(?:Dia|Day|Día|Jour)\s*\d+\s*[—:\-]\s*(.+)$/i);
  const rest=m?m[1]:clean;
  const parts=rest.split(/→|->|›/).map(x=>x.replace(/\(.*?\)/g,"").trim()).filter(Boolean);
  if(parts.length>=2)return{from:parts[0],to:parts[parts.length-1]};
  return{from:ctx?.origin||"",to:ctx?.destination||""};
}
function renderMarkdown(text,ctx){
  return String(text||"").replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{26FF}\u{FE0F}]/gu,"").split("\n").map((line,i)=>{
    if(line.startsWith("## ")||line.startsWith("### ")){
      const isH2=line.startsWith("## ");
      const heading=line.replace(/^#{2,3} /,"");
      const isDay=/^(?:Dia|Day|Día|Jour)\s*\d+/i.test(heading.replace(/\*\*/g,"").trim());
      const route=isDay?parseDayRoute(heading,ctx):null;
      return(
        <div key={i}>
          <h2 style={isH2?{color:"#17263f",fontWeight:600,marginTop:"1.3rem",marginBottom:"0.55rem",background:"#f1e7d2",borderLeft:"5px solid #bf4e1f",borderTop:"1.5px solid #17263f",borderRadius:"0",padding:"0.55rem 0.7rem",fontFamily:"Fraunces,Georgia,serif",fontSize:"1.12rem"}:{color:"#9c3d15",fontSize:"0.92rem",fontWeight:700,marginTop:"0.9rem",marginBottom:"0.25rem"}}>{renderInline(heading,i)}</h2>
          {route&&<DayMapButtons from={route.from} to={route.to}/>}
        </div>
      );
    }
    if(line.match(/^[-•*] /))return <li key={i} style={{marginBottom:"0.3rem",lineHeight:1.65,color:"#3a3f4a",fontSize:"0.9rem",marginLeft:"1.1rem"}}>{renderInline(line.replace(/^[-•*] /,""),i)}</li>;
    if(line.trim()==="")return <div key={i} style={{height:"0.3rem"}} />;
    return <p key={i} style={{lineHeight:1.7,color:"#3a3f4a",marginBottom:"0.15rem",fontSize:"0.9rem"}}>{renderInline(line,i)}</p>;
  });
}

function PartnerButtons({keys,t,label,destination,origin}){
  const list=(keys||[]).filter(k=>PARTNERS[k]);
  if(!list.length)return null;
  return(
    <div style={{display:"flex",gap:"0.45rem",flexWrap:"wrap",marginTop:"0.55rem"}}>
      {list.map((k,i)=>(
        <a key={k} href={partnerUrl(k,{destination,origin})} target="_blank" rel="sponsored noopener noreferrer"
           style={{display:"inline-flex",alignItems:"center",gap:"0.3rem",textDecoration:"none",fontSize:"0.78rem",fontWeight:700,borderRadius:"3px",padding:"0.45rem 0.85rem",
                   ...(i===0?{background:"#bf4e1f",color:"#fbf6ea",boxShadow:"0 3px 10px rgba(191,78,31,0.35)"}:{background:"#fffdf6",color:"#9c3d15",border:"1.5px solid #d8c7a8"})}}>
          {label} · {PARTNERS[k].name} →
        </a>
      ))}
    </div>
  );
}
function AffiliateNote({t}){
  return <p style={{fontSize:"0.68rem",color:"#9a8d78",marginTop:"0.6rem"}}>{t.affiliateNote}</p>;
}

// Autocomplete de lugares — OpenStreetMap Nominatim (grátis, sem chave).
// Texto livre continua válido; sugestões são opcionais.
function PlaceInput({value,onChange,placeholder,autoFocus,onEnter,lang}){
  const [sugs,setSugs]=useState([]);
  const [open,setOpen]=useState(false);
  const timer=useRef(null); const seq=useRef(0);
  const search=(q)=>{
    clearTimeout(timer.current);
    if(q.trim().length<3){setSugs([]);setOpen(false);return;}
    timer.current=setTimeout(async()=>{
      const my=++seq.current;
      try{
        const r=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&accept-language=${lang||"pt"}&q=${encodeURIComponent(q)}`);
        if(!r.ok)throw new Error(r.status);
        const data=await r.json();
        if(my!==seq.current)return;
        const seen=new Set(); const list=[];
        for(const d of data||[]){
          const a=d.address||{};
          const city=a.city||a.town||a.village||a.municipality||a.county||d.name;
          const label=[city,a.state&&a.state!==city?a.state:null,a.country].filter(Boolean).join(", ");
          if(label&&!seen.has(label)){seen.add(label);list.push(label);}
        }
        setSugs(list.slice(0,6)); setOpen(list.length>0);
      }catch{ if(my===seq.current){setSugs([]);setOpen(false);} }
    },350);
  };
  return(
    <div style={{position:"relative"}}>
      <input autoFocus={autoFocus} value={value} placeholder={placeholder} autoComplete="off"
        onChange={e=>{onChange(e.target.value);search(e.target.value);}}
        onFocus={e=>{e.target.style.borderColor="#bf4e1f";if(sugs.length)setOpen(true);}}
        onBlur={e=>{e.target.style.borderColor="#17263f";setTimeout(()=>setOpen(false),180);}}
        onKeyDown={e=>{if(e.key==="Enter"){setOpen(false);onEnter&&onEnter();}if(e.key==="Escape")setOpen(false);}}
        style={{width:"100%",padding:"0.82rem 1rem",borderRadius:"2px",border:"1.5px solid #17263f",fontSize:"1rem",background:"#fffdf6",color:"#17263f",outline:"none",boxSizing:"border-box"}} />
      {open&&sugs.length>0&&(
        <div style={{position:"absolute",top:"calc(100% + 6px)",left:0,right:0,background:"#fffdf6",border:"1.5px solid #17263f",borderRadius:"2px",boxShadow:"6px 6px 0 rgba(23,38,63,0.18)",zIndex:30,overflow:"hidden"}}>
          {sugs.map((label,i)=>(
            <button key={i} type="button" onMouseDown={e=>{e.preventDefault();onChange(label);setOpen(false);setSugs([]);}}
              style={{display:"block",width:"100%",textAlign:"left",background:"#fffdf6",border:"none",borderTop:i?"1px dashed #d8c7a8":"none",padding:"0.7rem 1rem",fontSize:"0.92rem",color:"#17263f",cursor:"pointer"}}>
               {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function TransportTab({data,t,destination,origin}){
  if(!data)return null;

  return(
    <div>
      <div style={{display:"flex",flexDirection:"column",gap:"0.55rem",marginBottom:"1.2rem"}}>
        {(data.options||[]).map((opt,i)=>(
          <div key={i} style={{border:`2px solid ${opt.recommended?"#bf4e1f":"#ddd0b8"}`,borderRadius:"5px",padding:"0.9rem 1rem",background:opt.recommended?"#f1e7d2":"#fff",position:"relative"}}>
            {opt.recommended&&<span style={{position:"absolute",top:"4px",right:"4px",background:"#9c3d15",color:"#fbf6ea",borderRadius:"3px",fontSize:"0.68rem",padding:"2px 8px",fontWeight:700}}> Recomendado</span>}
            <div style={{display:"flex",alignItems:"center",gap:"0.6rem",marginBottom:"0.4rem"}}>
              <span className="ryg-mono" style={{fontSize:"0.8rem",fontWeight:600,color:"#bf4e1f",border:"1.5px solid #bf4e1f",padding:"0.3rem 0.45rem",transform:"rotate(-3deg)"}}>{String(i+1).padStart(2,"0")}</span>
              <div>
                <div style={{fontWeight:700,fontSize:"0.92rem",color:"#17263f"}}>{opt.mode}</div>
                <div style={{fontSize:"0.75rem",color:"#6f6455"}}>{opt.duration} · {opt.frequency}</div>
              </div>
              <div style={{marginLeft:"auto",textAlign:"right"}}>
                <div style={{fontWeight:700,fontSize:"0.88rem",color:"#9c3d15"}}>{opt.priceRange}</div>
                <div style={{fontSize:"0.7rem",color:"#9a8d78"}}>{t.perPerson}</div>
              </div>
            </div>
            <div style={{display:"flex",gap:"0.8rem",marginBottom:"0.4rem"}}>
              <div style={{flex:1}}>
                <div style={{fontSize:"0.7rem",color:"#9c3d15",fontWeight:600,marginBottom:"1px"}}>✓ {opt.pros}</div>
                <div style={{fontSize:"0.7rem",color:"#dc2626",fontWeight:600}}>✗ {opt.cons}</div>
              </div>
            </div>
            <div style={{fontSize:"0.75rem",color:"#3d3a33",background:"#fbf6ea",borderRadius:"4px",padding:"0.4rem 0.7rem"}}> {opt.bookingTips}</div>
            <PartnerButtons keys={transportPartners(opt)} t={t} label={t.bookNow} destination={destination} origin={origin}/>
          </div>
        ))}
      </div>
      <AffiliateNote t={t}/>
      {data.localTransport&&(
        <div style={{background:"#f1e7d2",borderRadius:"5px",padding:"0.9rem 1rem",border:"1.5px solid #d8c7a8"}}>
          <div style={{fontWeight:700,fontSize:"0.88rem",color:"#17263f",marginBottom:"0.5rem"}}> {data.localTransport.description}</div>
          {(data.localTransport.options||[]).map((o,i)=><div key={i} style={{fontSize:"0.8rem",color:"#3d3a33",padding:"2px 0"}}>• {o}</div>)}
        </div>
      )}
    </div>
  );
}

function AccomTab({data,t,destination}){
  if(!data)return null;
  return(
    <div>
      {(data.neighborhoods||[]).length>0&&(
        <div style={{marginBottom:"1rem"}}>
          <div style={{fontSize:"0.78rem",fontWeight:700,color:"#6f6455",marginBottom:"0.4rem",textTransform:"uppercase",letterSpacing:"0.05em"}}> Melhores Bairros</div>
          <div style={{display:"flex",gap:"0.4rem",flexWrap:"wrap"}}>
            {data.neighborhoods.map((n,i)=>(
              <div key={i} style={{background:"#f1e7d2",border:"1.5px solid #d8c7a8",borderRadius:"4px",padding:"0.5rem 0.8rem",flex:"1",minWidth:"120px"}}>
                <div style={{fontWeight:700,fontSize:"0.82rem",color:"#17263f"}}>{n.name}</div>
                <div style={{fontSize:"0.72rem",color:"#3d3a33",marginTop:"2px"}}>{n.vibe}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div style={{display:"flex",flexDirection:"column",gap:"0.55rem"}}>
        {(data.options||[]).map((opt,i)=>(
          <div key={i} style={{border:`2px solid ${opt.recommended?"#bf4e1f":"#ddd0b8"}`,borderRadius:"5px",padding:"0.9rem 1rem",background:opt.recommended?"#f1e7d2":"#fff",position:"relative"}}>
            {opt.recommended&&<span style={{position:"absolute",top:"4px",right:"4px",background:"#9c3d15",color:"#fbf6ea",borderRadius:"3px",fontSize:"0.68rem",padding:"2px 8px",fontWeight:700}}> Top Pick</span>}
            <div style={{display:"flex",alignItems:"flex-start",gap:"0.6rem",marginBottom:"0.35rem"}}>
              <span className="ryg-mono" style={{fontSize:"0.8rem",fontWeight:600,color:"#bf4e1f",border:"1.5px solid #bf4e1f",padding:"0.3rem 0.45rem",transform:"rotate(-3deg)"}}>{String(i+1).padStart(2,"0")}</span>
              <div style={{flex:1}}>
                <div style={{fontWeight:700,fontSize:"0.9rem",color:"#17263f"}}>{opt.name}</div>
                <div style={{fontSize:"0.74rem",color:"#6f6455"}}> {opt.neighborhood}{opt.stars?` \u00b7 ${opt.stars}\u2605`:""}</div>
              </div>
              <div style={{textAlign:"right"}}>
                <div style={{fontWeight:700,fontSize:"0.88rem",color:"#9c3d15"}}>{opt.pricePerNight}</div>
                <div style={{fontSize:"0.68rem",color:"#9a8d78"}}>/noite</div>
              </div>
            </div>
            <div style={{display:"flex",flexWrap:"wrap",gap:"4px",marginBottom:"0.4rem"}}>
              {(opt.highlights||[]).map((h,j)=><span key={j} style={{background:"#efe6d3",borderRadius:"3px",padding:"2px 8px",fontSize:"0.7rem",color:"#3d3a33"}}>✓ {h}</span>)}
            </div>
            <div style={{fontSize:"0.74rem",color:"#3d3a33",background:"#fbf6ea",borderRadius:"4px",padding:"0.35rem 0.65rem"}}> {opt.bookingTip}</div>
            <PartnerButtons keys={lodgingPartners(opt)} t={t} label={t.seePrices} destination={opt.name?`${opt.name} ${destination||""}`.trim():destination}/>
          </div>
        ))}
      </div>
      <AffiliateNote t={t}/>
    </div>
  );
}

function BudgetTab({data,t,days}){
  if(!data)return null;
  const cur=data.currency||"€";
  const totalLow=data.totalLow||(data.perDayBreakdown||[]).reduce((s,c)=>s+c.lowPerDay,0)*days+(data.transport?.low||0);
  const totalHigh=data.totalHigh||(data.perDayBreakdown||[]).reduce((s,c)=>s+c.highPerDay,0)*days+(data.transport?.high||0);
  const maxBar=Math.max(...(data.perDayBreakdown||[]).map(c=>c.highPerDay),1);
  return(
    <div>
      {/* Total banner */}
      <div style={{background:"#17263f",borderRadius:"5px",padding:"1rem 1.2rem",marginBottom:"1.1rem",color:"#fbf6ea",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div>
          <div style={{fontSize:"0.75rem",opacity:0.8,marginBottom:"2px"}}>{t.total} · {days} {days===1?t.day:t.days2} · 1 {t.perPerson}</div>
          <div style={{fontSize:"1.5rem",fontWeight:800}}>{cur}{totalLow} – {cur}{totalHigh}</div>
        </div>
        <span className="ryg-mono" style={{fontSize:"0.66rem",letterSpacing:"0.2em",border:"1.5px dashed #e8a04c",color:"#e8a04c",padding:"0.4rem 0.6rem",transform:"rotate(4deg)"}}>TOTAL</span>
      </div>

      {/* Per-day breakdown */}
      <div style={{marginBottom:"1rem"}}>
        <div style={{fontSize:"0.75rem",fontWeight:700,color:"#6f6455",marginBottom:"0.5rem",textTransform:"uppercase",letterSpacing:"0.05em"}}>Por dia</div>
        {(data.perDayBreakdown||[]).map((c,i)=>(
          <div key={i} style={{marginBottom:"0.6rem"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"3px"}}>
              <span style={{fontSize:"0.82rem",color:"#3d3a33"}}>{c.category}</span>
              <span style={{fontSize:"0.82rem",fontWeight:600,color:"#17263f"}}>{cur}{c.lowPerDay}–{cur}{c.highPerDay}</span>
            </div>
            <div style={{background:"#efe6d3",borderRadius:"3px",height:"6px",overflow:"hidden"}}>
              <div style={{width:`${(c.highPerDay/maxBar)*100}%`,background:"#bf4e1f",height:"100%",borderRadius:"3px"}} />
            </div>
            <div style={{fontSize:"0.7rem",color:"#9a8d78",marginTop:"2px"}}>{c.note}</div>
          </div>
        ))}
      </div>

      {/* Transport */}
      {data.transport&&(
        <div style={{background:"#f1e7d2",borderRadius:"5px",padding:"0.8rem 1rem",marginBottom:"1rem",border:"1.5px solid #d8c7a8"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div style={{display:"flex",alignItems:"center",gap:"0.5rem"}}>
              <span style={{fontSize:"1.1rem",color:"#bf4e1f"}}>&#8594;</span>
              <div>
                <div style={{fontWeight:600,fontSize:"0.82rem",color:"#17263f"}}>{data.transport.description}</div>
                <div style={{fontSize:"0.71rem",color:"#6f6455"}}>{data.transport.note}</div>
              </div>
            </div>
            <div style={{fontWeight:700,fontSize:"0.88rem",color:"#17263f"}}>{cur}{data.transport.low}–{cur}{data.transport.high}</div>
          </div>
        </div>
      )}

      {/* Tips */}
      {(data.tips||[]).length>0&&(
        <div style={{background:"#fbf3df",borderRadius:"5px",padding:"0.8rem 1rem",border:"1.5px solid #d8c7a8"}}>
          <div style={{fontWeight:700,fontSize:"0.8rem",color:"#9c3d15",marginBottom:"0.4rem"}}> Dicas para poupar</div>
          {data.tips.map((tip,i)=><div key={i} style={{fontSize:"0.78rem",color:"#3d3a33",padding:"2px 0"}}>• {tip}</div>)}
        </div>
      )}
    </div>
  );
}

function Logo({size=38}){
  return(
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="RouteYGo" style={{flexShrink:0}}>
      <rect x="2" y="2" width="60" height="60" fill="#17263f"/>
      <rect x="6" y="6" width="52" height="52" fill="none" stroke="#fbf6ea" strokeOpacity="0.35" strokeDasharray="3 4"/>
      <path d="M14 46 C24 46 24 30 34 28 C42 26 44 20 50 16" fill="none" stroke="#fbf6ea" strokeWidth="3" strokeDasharray="1 6" strokeLinecap="round"/>
      <circle cx="14" cy="46" r="4.5" fill="#fbf6ea"/>
      <path d="M50 8c5 0 8 3.4 8 7.6C58 21 50 28 50 28S42 21 42 15.6C42 11.4 45 8 50 8z" fill="#bf4e1f"/>
      <circle cx="50" cy="15.5" r="3" fill="#fbf6ea"/>
    </svg>
  );
}
function Disclaimer({t}){
  return <p style={{fontSize:"0.72rem",lineHeight:1.55,color:"#6f6455",background:"#fbf3df",border:"1.5px dashed #bf4e1f",borderRadius:"2px",padding:"0.6rem 0.8rem",marginTop:"1.2rem"}}>{t.disclaimer}</p>;
}

function MotoViatoriumCard({t}){
  return(
    <a href="https://www.youtube.com/@Motoviatorium" target="_blank" rel="noopener noreferrer" style={{display:"flex",textDecoration:"none",marginTop:"1.2rem",background:"#17263f",border:"1.5px solid #17263f",borderRadius:"3px",color:"#fbf6ea",overflow:"hidden",boxShadow:"6px 6px 0 #e9dcc0"}}>
      <div style={{flex:1,padding:"1rem 1.1rem"}}>
        <div style={{fontFamily:"Fraunces,Georgia,serif",fontWeight:600,fontSize:"1.05rem"}}>{t.motoCardTitle}</div>
        <div style={{fontSize:"0.8rem",opacity:0.85,margin:"0.3rem 0 0.5rem",lineHeight:1.55}}>{t.motoCardDesc}</div>
        <span className="ryg-mono" style={{fontSize:"0.72rem",fontWeight:600,letterSpacing:"0.08em",textTransform:"uppercase",color:"#e8a04c"}}>{t.motoCardLink}</span>
      </div>
      <img src={PHOTOS.moto} alt="" loading="lazy" style={{width:"34%",minWidth:"110px",objectFit:"cover",display:"block"}} />
    </a>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App(){
  const [lang,setLang]=useState("pt");
  const [tab,setTab]=useState("new");
  const [step,setStep]=useState(0);
  const [mode,setMode]=useState("");
  const [form,setForm]=useState({destination:"",origin:"",days:0,styles:[],budget:"",pace:"",notes:"",bestDates:"",travelMonth:"",transportMode:"geral"});
    const [itinerary,setItinerary]=useState("");
  const [transportData,setTransportData]=useState(null);
  const [accomData,setAccomData]=useState(null);
  const [budgetData,setBudgetData]=useState(null);
  const [loading,setLoading]=useState(false);
  const [loadingExtra,setLoadingExtra]=useState({transport:false,accom:false,budget:false});
  const [resultTab,setResultTab]=useState("itinerary");
  const [error,setError]=useState("");
  const [saved,setSaved]=useState([]);
  const [copyState,setCopyState]=useState("");
  const [viewingSaved,setViewingSaved]=useState(null);
  const [loadingTimer,setLoadingTimer]=useState(null);
  const [destQuery,setDestQuery]=useState("");
  const [travelMonth,setTravelMonth]=useState([]);
  const [sections,setSections]=useState({itinerary:true,transport:true,accom:true,budget:true});
  const [loadingMsg,setLoadingMsg]=useState("");
  const [genAttempt,setGenAttempt]=useState(0);
  const [destSuggestions,setDestSuggestions]=useState([]);
  const [destSugLoading,setDestSugLoading]=useState(false);
  const [datesLoading,setDatesLoading]=useState(false);
  const [datesText,setDatesText]=useState("");

  const t=T[lang];
  const tStyles=TRAVEL_STYLES[lang];
  const tBudgets=BUDGETS[lang];
  const tPaces=PACES[lang];
  const selectedMonthsLabel = travelMonth.length>0 ? travelMonth.map(i=>MONTHS[lang][i-1]).join(", ") : "";
  const green="#bf4e1f",darkGreen="#17263f",navy="#17263f";
  const STORAGE_KEY = "saved_itineraries";

  useEffect(()=>{(async()=>{try{
      if(window.storage?.get){
        const r=await window.storage.get(STORAGE_KEY);
        if(r) setSaved(JSON.parse(r.value));
      } else {
        const raw = localStorage.getItem(STORAGE_KEY);
        if(raw) setSaved(JSON.parse(raw));
      }
    }catch{} })();},[]);

  const persistSaved=async(list)=>{try{
      if(window.storage?.set){
        await window.storage.set(STORAGE_KEY,JSON.stringify(list));
      } else {
        localStorage.setItem(STORAGE_KEY,JSON.stringify(list));
      }
    }catch{} };

  const saveItinerary=async(payload)=>{
    const entry={id:Date.now(),transportMode:form.transportMode||"geral",destination:form.destination,origin:form.origin,days:form.days,styles:form.styles,budget:form.budget,pace:form.pace,notes:form.notes,lang,date:new Date().toLocaleDateString(),text:payload.text||"",transport:payload.transport||null,accom:payload.accom||null,budgetData:payload.budgetData||null};
    setSaved(prev=>{const updated=[entry,...prev].slice(0,10);persistSaved(updated);return updated;});
  };
  const deleteSaved=async(id)=>{const updated=saved.filter(s=>s.id!==id);setSaved(updated);if(viewingSaved?.id===id)setViewingSaved(null);await persistSaved(updated);};

  const canNext=()=>{
    if(step===0)return mode!=="";
    if(step===1)return form.destination.trim().length>1;
    if(step===2)return true; // origin is optional
    if(step===3)return form.days>=1&&form.days<=20;
    if(step===4)return form.styles.length>0;
    if(step===5)return form.budget!=="";
    if(step===6)return form.pace!=="";
    return true;
  };

  const toggleStyle=(id)=>setForm(f=>({...f,styles:f.styles.includes(id)?f.styles.filter(s=>s!==id):[...f.styles,id]}));
  
  const suggestDestinations=async()=>{
    if(!destQuery.trim())return;
    setDestSugLoading(true);setDestSuggestions([]);
    try{
      const prompts={
        pt:`Com base em: "${destQuery}"${form.travelMonth?` para viajar em ${form.travelMonth}`:""}. Sugere 5 destinos. Responde SÓ em JSON: [{"dest":"...","emoji":"...","reason":"...","season":"..."}]`,
        en:`Based on: "${destQuery}", suggest 5 travel destinations. Reply ONLY as JSON: [{"dest":"...","emoji":"...","reason":"...","season":"..."}]`,
        es:`Basándote en: "${destQuery}", sugiere 5 destinos. Responde SOLO como JSON: [{"dest":"...","emoji":"...","reason":"...","season":"..."}]`,
        fr:`Basé sur: "${destQuery}", suggère 5 destinations. Réponds UNIQUEMENT en JSON: [{"dest":"...","emoji":"...","reason":"...","season":"..."}]`,
      };
      const raw=await callClaude(prompts[lang]||prompts.pt,400);
      const clean=raw.replace(/```json|```/g,"").trim();
      setDestSuggestions(JSON.parse(clean));
    }catch{setDestSuggestions([]);}finally{setDestSugLoading(false);}
  };

  const fetchBestDates=async()=>{
    if(!form.destination.trim())return;
    setDatesLoading(true);setDatesText("");
    try{
      const prompts={
        pt:`Para visitar ${form.destination}, indica as melhores alturas do ano em 2-3 linhas: clima ideal, meses recomendados, o que evitar. Resposta directa.`,
        en:`For visiting ${form.destination}, describe the best times of year in 2-3 lines: ideal climate, recommended months, what to avoid. Direct answer.`,
        es:`Para visitar ${form.destination}, indica las mejores épocas en 2-3 líneas: clima ideal, meses recomendados, qué evitar. Respuesta directa.`,
        fr:`Pour visiter ${form.destination}, décris les meilleures périodes en 2-3 lignes: climat idéal, mois recommandés, ce qu'il faut éviter. Réponse directe.`,
      };
      const text=await callClaude(prompts[lang]||prompts.pt,200);
      setDatesText(text);setForm(f=>({...f,bestDates:text}));
    }catch{}finally{setDatesLoading(false);}
  };

  const safeParseJSON=(raw)=>{
    // Strip markdown fences
    let c=raw.replace(/```json\s*/gi,"").replace(/```\s*/g,"").trim();
    // Replace literal newlines/tabs inside the string with spaces (common LLM mistake)
    c=c.replace(/([":,\[{]\s*)\n\s*/g,"$1 ");
    c=c.replace(/\n/g," ").replace(/\r/g,"").replace(/\t/g," ");
    // Try full parse
    try{return JSON.parse(c);}catch{}
    // Extract outermost JSON object or array
    const startObj=c.indexOf("{");const startArr=c.indexOf("[");
    const start=startObj>=0&&startArr>=0?Math.min(startObj,startArr):startObj>=0?startObj:startArr>=0?startArr:-1;
    const end=Math.max(c.lastIndexOf("}"),c.lastIndexOf("]"));
    if(start>=0&&end>start){
      let slice=c.slice(start,end+1);
      try{return JSON.parse(slice);}catch{}
      // Last resort: try to close unclosed JSON by trimming to last complete value
      const lastComma=Math.max(slice.lastIndexOf("},")+1,slice.lastIndexOf("],")+1);
      if(lastComma>0){
        let trimmed=slice.slice(0,lastComma);
        // Close open arrays/objects
        const opens=(trimmed.match(/{/g)||[]).length-(trimmed.match(/}/g)||[]).length;
        const openArr=(trimmed.match(/\[/g)||[]).length-(trimmed.match(/]/g)||[]).length;
        trimmed+="]".repeat(Math.max(0,openArr))+"}".repeat(Math.max(0,opens));
        try{return JSON.parse(trimmed);}catch{}
      }
    }
    return null;
  };

  const delay=(ms)=>new Promise(res=>setTimeout(res,ms));

  const startLoadingMsgs=(msgs)=>{
    let i=0;setLoadingMsg(msgs[0]);
    const timer=setInterval(()=>{i=(i+1)%msgs.length;setLoadingMsg(msgs[i]);},2500);
    setLoadingTimer(timer);
    return timer;
  };
  const stopLoadingMsgs=(timer)=>{clearInterval(timer);setLoadingTimer(null);setLoadingMsg("");};

  const generateAll=async()=>{
    // Merge travelMonth into form
    const formWithMonths={...form,travelMonths:travelMonth};
    const origForm=form;
    // Temporarily use formWithMonths in prompts by shadowing form
    setLoading(true);setError("");setItinerary("");setGenAttempt(0);
    setTransportData(null);setAccomData(null);setBudgetData(null);
    setResultTab("itinerary");
    setLoadingExtra({transport:false,accom:false,budget:false});

    // Cycle through loading messages
    const msgs=LOADING_MSGS[lang]||LOADING_MSGS.pt;
    let msgIdx=0;
    setLoadingMsg(msgs[0]);
    const msgInterval=setInterval(()=>{msgIdx=(msgIdx+1)%msgs.length;setLoadingMsg(prev=>prev===(RETRY_MSGS[lang]||RETRY_MSGS.pt)?prev:msgs[msgIdx]);},2200);

    try{
      // 1. Itinerary
      let itineraryText="";
      if(sections.itinerary){
        itineraryText=await callClaudeRetry(buildItineraryPrompt(form,lang),Math.min(4200,500+Number(form.days||3)*(Number(form.days||3)>7?230:450)),form.transportMode,(attempt)=>{
          setGenAttempt(attempt);
          if(attempt>1||Number(form.days)>7)setLoadingMsg(RETRY_MSGS[lang]||RETRY_MSGS.pt);
        });
        // Truncation guard: if the last day present < requested days,
        // auto-continue (up to 2 continuations) while showing aguard message.
        itineraryText=await completeItinerary(itineraryText,form,lang,()=>{
          setLoadingMsg(RETRY_MSGS[lang]||RETRY_MSGS.pt);
        });
        setItinerary(itineraryText);
      }
      clearInterval(msgInterval);setLoadingMsg("");
      setLoading(false);
      const firstTab=["itinerary","transport","accom","budget"].find(k=>sections[k])||"itinerary";
      setResultTab(firstTab);
      setStep(8);

      // 2-4. Selected extras with 2s gap
      const extras=[
        sections.transport&&{key:"transport",fn:()=>callClaudeRetry(buildTransportPrompt({...form,travelMonths:travelMonth},lang),1200,form.transportMode),set:setTransportData},
        sections.accom&&{key:"accom",fn:()=>callClaudeRetry(buildAccomPrompt({...form,travelMonths:travelMonth},lang),1200,form.transportMode),set:setAccomData},
        sections.budget&&{key:"budget",fn:()=>callClaudeRetry(buildBudgetPrompt({...form,travelMonths:travelMonth},lang),1200,form.transportMode),set:setBudgetData},
      ].filter(Boolean);

      const collected={};
      for(const ex of extras){
        setLoadingExtra(e=>({...e,[ex.key]:true}));
        await delay(2000);
        try{
          const r=await ex.fn();
          const parsed=safeParseJSON(r);
          collected[ex.key]=parsed||null;
          ex.set(parsed||(r?{_raw:r.slice(0,600)}:null));
        }catch(e){collected[ex.key]=null;ex.set({_error:e.message});}
        setLoadingExtra(e=>({...e,[ex.key]:false}));
      }
      // Save the complete trip (itinerary + transport + lodging + budget)
      await saveItinerary({text:itineraryText,transport:collected.transport||null,accom:collected.accom||null,budgetData:collected.budget||null});

    }catch(err){
      clearInterval(msgInterval);setLoadingMsg("");
      setError((err?.message||t.error).slice(0,120));
      setLoadingExtra({transport:false,accom:false,budget:false});
      setLoading(false);
    }
  };

  const retryTransport=()=>{
    setTransportData(null);setLoadingExtra(e=>({...e,transport:true}));
    callClaude(buildTransportPrompt({...form,travelMonths:travelMonth},lang),1200,form.transportMode)
      .then(raw=>{const p=safeParseJSON(raw);setTransportData(p||null);})
      .catch(e=>setTransportData({_error:e.message}))
      .finally(()=>setLoadingExtra(e=>({...e,transport:false})));
  };
  const retryAccom=()=>{
    setAccomData(null);setLoadingExtra(e=>({...e,accom:true}));
    callClaude(buildAccomPrompt({...form,travelMonths:travelMonth},lang),1200,form.transportMode)
      .then(raw=>{const p=safeParseJSON(raw);setAccomData(p||null);})
      .catch(e=>setAccomData({_error:e.message}))
      .finally(()=>setLoadingExtra(e=>({...e,accom:false})));
  };
  const retryBudget=()=>{
    setBudgetData(null);setLoadingExtra(e=>({...e,budget:true}));
    callClaude(buildBudgetPrompt({...form,travelMonths:travelMonth},lang),1200,form.transportMode)
      .then(raw=>{const p=safeParseJSON(raw);setBudgetData(p||null);})
      .catch(e=>setBudgetData({_error:e.message}))
      .finally(()=>setLoadingExtra(e=>({...e,budget:false})));
  };

  const reset=()=>{
    setStep(0);setMode("");
    setForm({destination:"",origin:"",days:0,styles:[],budget:"",pace:"",notes:"",bestDates:"",transportMode:"geral"});
    setTravelMonth([]);setSections({itinerary:true,transport:true,accom:true,budget:true});setLoadingMsg("");
    setItinerary("");setTransportData(null);setAccomData(null);setBudgetData(null);
    setError("");setDestQuery("");setDestSuggestions([]);setDatesText("");setResultTab("itinerary");
    setLoadingMsg("");if(loadingTimer){clearInterval(loadingTimer);setLoadingTimer(null);}
  };

  const copyText=async(text)=>{try{await navigator.clipboard.writeText(text);setCopyState("copied");setTimeout(()=>setCopyState(""),2000);}catch{}};
  const shareText=async(text,dest)=>{if(navigator.share){try{await navigator.share({title:dest,text});return;}catch{}}try{await navigator.clipboard.writeText(text);setCopyState("shared");setTimeout(()=>setCopyState(""),2000);}catch{}};

  const btnPrimary=(disabled)=>({padding:"0.8rem 1.6rem",borderRadius:"2px",border:`1.5px solid ${disabled?"#ddd0b8":darkGreen}`,background:disabled?"#ddd0b8":darkGreen,color:disabled?"#9a8d78":"#fbf6ea",fontWeight:700,fontSize:"0.82rem",letterSpacing:"0.08em",textTransform:"uppercase",cursor:disabled?"not-allowed":"pointer",boxShadow:disabled?"none":"4px 4px 0 #e9dcc0"});
  const btnGhost={padding:"0.6rem 1rem",borderRadius:"2px",border:"1.5px solid #17263f",background:"#fbf6ea",color:"#17263f",fontSize:"0.8rem",cursor:"pointer",fontWeight:600};
  const optionCard=(selected)=>({padding:"0.9rem 1rem 0.9rem 1.15rem",borderRadius:"2px",border:`1.5px solid ${selected?green:"#17263f"}`,borderLeft:`6px solid ${selected?green:"#e9dcc0"}`,background:selected?"#f1e7d2":"#fffdf6",cursor:"pointer",textAlign:"left",transition:"all 0.18s",boxShadow:selected?"4px 4px 0 #e9dcc0":"2px 2px 0 rgba(23,38,63,0.08)"});
  const TOTAL_STEPS=8;
  const progressStep=step===0?0:step-1;

  const resultTabs=[
    {id:"itinerary",label:t.tabItinerary,loading:false},
    {id:"transport",label:t.tabTransport,loading:loadingExtra.transport},
    {id:"accom",label:t.tabAccom,loading:loadingExtra.accom},
    {id:"budget",label:t.tabBudget,loading:loadingExtra.budget},
  ];

  return(
    <div className="ryg-shell" style={{minHeight:"100dvh",fontFamily:"Archivo,Inter,'Segoe UI',system-ui,-apple-system,sans-serif"}}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} ::-webkit-scrollbar{width:5px} ::-webkit-scrollbar-thumb{background:#d8c7a8} @keyframes ryg-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}} button{transition:transform .15s ease,box-shadow .15s ease,background .15s ease,border-color .15s ease;font-family:inherit} button:hover:not(:disabled){transform:translateY(-1px)} button:active:not(:disabled){transform:translateY(0)} input,textarea{transition:border-color .15s ease,box-shadow .15s ease} input:focus,textarea:focus{box-shadow:3px 3px 0 #e9dcc0} .ryg-card{animation:ryg-in .35s ease both}`}</style>

      <div className="ryg-card" style={{width:"100%",maxWidth:"1120px",margin:"0 auto",overflow:"hidden",border:"1.5px solid #17263f",boxShadow:"12px 12px 0 rgba(23,38,63,0.16)"}}>

        {/* Header — atlas masthead */}
        <div style={{background:"#fbf6ea",padding:"1.5rem 2.4rem 1.1rem",color:navy,borderBottom:"3px double #17263f"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:"1rem",flexWrap:"wrap"}}>
            <div>
              <p className="ryg-mono" style={{fontSize:"0.64rem",letterSpacing:"0.26em",textTransform:"uppercase",color:"#9c3d15",margin:"0 0 0.55rem"}}>Atlas de viagem &middot; RouteYGo</p>
              <div style={{display:"flex",alignItems:"center",gap:"0.8rem",marginBottom:"0.35rem"}}>
                <Logo size={46}/>
                <span style={{fontFamily:"Fraunces,Georgia,serif",fontWeight:600,fontSize:"2rem",letterSpacing:"-0.02em",lineHeight:1}}>Route<span style={{color:"#bf4e1f",fontStyle:"italic"}}>Y</span>Go</span>
              </div>
              <p style={{color:"#6f6455",fontSize:"0.82rem",margin:0,fontStyle:"italic"}}>{t.appSub}</p>
            </div>
            <div style={{display:"flex",gap:"0",border:"1.5px solid #17263f",background:"#fbf6ea"}} role="group" aria-label="Language">
              {Object.entries(LANGS).map(([code,l])=>(
                <button key={code} onClick={()=>{setLang(code);reset();}} aria-pressed={lang===code} style={{padding:"0.45rem 0.7rem",border:"none",borderLeft:code==="pt"?"none":"1.5px solid #17263f",background:lang===code?"#17263f":"transparent",color:lang===code?"#fbf6ea":"#17263f",fontSize:"0.72rem",cursor:"pointer",fontWeight:700,letterSpacing:"0.1em",fontFamily:"'IBM Plex Mono',monospace"}}>{l.flag}</button>
              ))}
            </div>
          </div>
          {(tab==="saved"||step===0)&&(
            <div style={{display:"flex",gap:"0",marginTop:"1.1rem",borderTop:"1.5px solid #17263f",paddingTop:"0.7rem"}}>
              {["new","saved"].map(tb=>(
                <button key={tb} onClick={()=>{setTab(tb);if(tb==="new"){reset();setViewingSaved(null);}}} style={{padding:"0.4rem 1rem 0.4rem 0",marginRight:"1.4rem",border:"none",borderBottom:tab===tb?"3px solid #bf4e1f":"3px solid transparent",background:"transparent",color:tab===tb?navy:"#6f6455",fontSize:"0.78rem",cursor:"pointer",fontWeight:700,letterSpacing:"0.12em",textTransform:"uppercase",fontFamily:"'IBM Plex Mono',monospace"}}>
                  {tb==="new"?t.tab_new:`${t.tab_saved}${saved.length>0?` (${saved.length})`:""}`}
                </button>
              ))}
            </div>
          )}
          {tab==="new"&&step>=1&&step<8&&(
            <div style={{display:"flex",gap:"4px",marginTop:"1rem"}} aria-hidden="true">
              {Array.from({length:TOTAL_STEPS}).map((_,i)=>(
                <div key={i} style={{flex:1,height:"4px",background:i<progressStep?"#bf4e1f":"#e9dcc0",transition:"background 0.3s"}} />
              ))}
            </div>
          )}
        </div>

        {/* Body */}
        <div className="ryg-body">

          {/* SAVED TAB */}
          {tab==="saved"&&!viewingSaved&&(
            <div>
              <h2 style={{fontWeight:600,fontSize:"1.7rem",color:navy,margin:"0 0 1rem"}}>{t.saved}</h2>
              {saved.length===0?<p style={{color:"#9a8d78",fontSize:"0.88rem",textAlign:"center",padding:"2rem 0"}}>{t.noSaved}</p>:(
                <div style={{display:"flex",flexDirection:"column",gap:"0.5rem",maxHeight:"55vh",overflowY:"auto"}}>
                  {saved.map(s=>(
                    <div key={s.id} style={{border:"1.5px solid #ddd0b8",borderRadius:"5px",padding:"0.8rem 1rem",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <div>
                        <div style={{fontWeight:600,fontSize:"0.92rem",color:navy}}>{s.transportMode==="moto"?" ":""}{s.destination}</div>
                        <div style={{fontSize:"0.76rem",color:"#6f6455",marginTop:"0.15rem"}}>{s.days} {s.days===1?T[s.lang]?.day:T[s.lang]?.days2} · {s.date} · {LANGS[s.lang]?.flag}</div>
                      </div>
                      <div style={{display:"flex",gap:"5px"}}>
                        <button onClick={()=>setViewingSaved(s)} style={{...btnGhost,padding:"0.35rem 0.7rem",fontSize:"0.76rem"}}>{t.view}</button>
                        <button onClick={()=>deleteSaved(s.id)} style={{...btnGhost,padding:"0.35rem 0.7rem",fontSize:"0.76rem",color:"#dc2626",borderColor:"#fecaca"}}>{t.delete}</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab==="saved"&&viewingSaved&&(
            <div>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"0.9rem"}}>
                <div>
                  <h2 style={{fontWeight:600,fontSize:"1.5rem",color:navy,margin:0,lineHeight:1.15}}> {viewingSaved.destination}</h2>
                  <p style={{color:"#6f6455",fontSize:"0.76rem",margin:"0.15rem 0 0"}}>{viewingSaved.days} {viewingSaved.days===1?T[viewingSaved.lang]?.day:T[viewingSaved.lang]?.days2} · {viewingSaved.date}</p>
                </div>
                <button onClick={()=>setViewingSaved(null)} style={btnGhost}>← {t.saved}</button>
              </div>
              <div style={{display:"flex",gap:"6px",marginBottom:"0.9rem"}}>
                <button onClick={()=>copyText(viewingSaved.text)} style={{...btnGhost,fontSize:"0.78rem"}}>{copyState==="copied"?t.copied:t.copy}</button>
                <button onClick={()=>shareText(viewingSaved.text,viewingSaved.destination)} style={{...btnGhost,fontSize:"0.78rem"}}>{copyState==="shared"?t.shareOk:t.share}</button>
              </div>
              <div style={{maxHeight:"56vh",overflowY:"auto",paddingRight:"2px"}}>
                {viewingSaved.text?renderMarkdown(viewingSaved.text,{origin:viewingSaved.origin,destination:viewingSaved.destination}):null}
                {viewingSaved.transport&&<><h3 style={{color:navy,margin:"1.2rem 0 0.6rem",fontSize:"0.95rem"}}>{t.tabTransport}</h3><TransportTab data={viewingSaved.transport} t={t} destination={viewingSaved.destination} origin={viewingSaved.origin}/></>}
                {viewingSaved.accom&&<><h3 style={{color:navy,margin:"1.2rem 0 0.6rem",fontSize:"0.95rem"}}>{t.tabAccom}</h3><AccomTab data={viewingSaved.accom} t={t} destination={viewingSaved.destination}/></>}
                {viewingSaved.budgetData&&<><h3 style={{color:navy,margin:"1.2rem 0 0.6rem",fontSize:"0.95rem"}}>{t.tabBudget}</h3><BudgetTab data={viewingSaved.budgetData} t={t} days={viewingSaved.days}/></>}
                {viewingSaved.transportMode==="moto"&&<MotoViatoriumCard t={T[viewingSaved.lang]||t}/>}
                <Disclaimer t={T[viewingSaved.lang]||t}/>
              </div>
            </div>
          )}

          {/* NEW TRIP */}
          {tab==="new"&&(
            <>
              {/* STEP 0 — Mode */}
              {step===0&&(
                <div>
                  <div className="ryg-hero">
                    <div>
                      <p className="ryg-kicker">41.1579&deg; N &middot; 8.6291&deg; W</p>
                      <h1 className="ryg-display">{t.heroTitle}</h1>
                      <p className="ryg-lede">{t.heroSub}</p>
                      <svg className="ryg-route" viewBox="0 0 430 64" fill="none" aria-hidden="true">
                        <path d="M8 52 C90 52 110 14 190 16 C270 18 300 46 380 20" stroke="#bf4e1f" strokeWidth="2.5" strokeDasharray="2 8" strokeLinecap="round"/>
                        <circle cx="8" cy="52" r="6" fill="#fbf6ea" stroke="#17263f" strokeWidth="2.5"/>
                        <path d="M398 4c8 0 13 5.4 13 12C411 25 398 36 398 36S385 25 385 16c0-6.6 5-12 13-12z" fill="#bf4e1f"/>
                        <circle cx="398" cy="16" r="4.5" fill="#fbf6ea"/>
                      </svg>
                      <div className="ryg-chips">
                        {[t.tabItinerary,t.tabTransport,t.tabAccom,t.tabBudget].map((c,i)=><span key={i} className="ryg-chip">{c}</span>)}
                      </div>
                    </div>
                    <figure className="ryg-photos" style={{margin:0}}>
                      <img className="ryg-photo-main" src={PHOTOS.porto} alt="Porto" />
                      <img className="ryg-photo-small" src={PHOTOS.road} alt="" loading="lazy" />
                      <span className="ryg-stamp">RouteYGo<br/>N&ordm; 01</span>
                      <figcaption className="ryg-caption"><span>Porto, Portugal</span><span>Fig. 01</span></figcaption>
                    </figure>
                  </div>

                  <div className="ryg-start">
                    <div>
                      <p className="ryg-section-label">{t.travelMode}</p>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.7rem",marginBottom:"1.9rem"}} role="radiogroup" aria-label={t.travelMode}>
                        {[{id:"geral",label:t.modeGeneral,desc:t.modeGeneralDesc},{id:"moto",label:t.modeMoto,desc:t.modeMotoDesc}].map(m=>{
                          const sel=form.transportMode===m.id;
                          return <button key={m.id} role="radio" aria-checked={sel} onClick={()=>setForm(f=>({...f,transportMode:m.id}))} style={{...optionCard(sel),padding:"1rem 1.1rem"}}>
                            <div style={{fontFamily:"Fraunces,Georgia,serif",fontWeight:600,fontSize:"1.25rem",color:navy}}>{m.label}</div>
                            <div style={{fontSize:"0.78rem",color:"#6f6455",marginTop:"3px",lineHeight:1.5}}>{m.desc}</div>
                          </button>;
                        })}
                      </div>
                      <h2 style={{fontWeight:600,fontSize:"1.7rem",color:navy,margin:"0 0 0.9rem"}}>{t.modeTitle}</h2>
                      <div style={{display:"flex",flexDirection:"column",gap:"0.7rem"}}>
                        {[{id:"know",label:t.modeKnow,desc:t.modeKnowDesc},{id:"suggest",label:t.modeSuggest,desc:t.modeSuggestDesc}].map((m,i)=>(
                          <button key={m.id} onClick={()=>{setMode(m.id);setStep(1);}} className="ryg-ticket" style={{...optionCard(false),display:"flex",alignItems:"center",gap:"1.6rem",padding:"1.15rem 1.2rem 1.15rem 3.4rem"}}>
                            <span className="ryg-mono" style={{position:"absolute",left:"0.65rem",fontSize:"0.8rem",fontWeight:600,color:"#bf4e1f"}}>{String(i+1).padStart(2,"0")}</span>
                            <div>
                              <div style={{fontFamily:"Fraunces,Georgia,serif",fontWeight:600,fontSize:"1.2rem",color:navy}}>{m.label}</div>
                              <div style={{fontSize:"0.82rem",color:"#6f6455",marginTop:"2px"}}>{m.desc}</div>
                            </div>
                            <span aria-hidden="true" style={{marginLeft:"auto",fontSize:"1.3rem",color:"#bf4e1f"}}>&#8594;</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="ryg-panel">
                      {/* Month picker */}
                      <div style={{marginBottom:"1.4rem"}}>
                        <p className="ryg-section-label">{t.monthLabel||"Quando queres viajar? (opcional)"}</p>
                        <div style={{display:"flex",flexWrap:"wrap",gap:"5px"}}>
                          {(MONTHS[lang]||MONTHS.pt).map((m,i)=>{
                            const sel=travelMonth.includes(i+1);
                            return <button key={i} onClick={()=>setTravelMonth(prev=>sel?prev.filter(x=>x!==i+1):[...prev,i+1])} aria-pressed={sel} style={{padding:"5px 10px",borderRadius:"2px",border:`1.5px solid ${sel?green:"#17263f"}`,background:sel?"#bf4e1f":"#fbf6ea",fontSize:"0.74rem",fontWeight:sel?700:500,color:sel?"#fbf6ea":"#17263f",cursor:"pointer",fontFamily:"'IBM Plex Mono',monospace",letterSpacing:"0.06em"}}>{m}</button>;
                          })}
                        </div>
                      </div>
                      {/* Section selector */}
                      <div>
                        <p className="ryg-section-label">{t.sectionsLabel||"O que queres gerar? (mínimo 1)"}</p>
                        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"6px"}}>
                          {[{id:"itinerary",label:t.tabItinerary},{id:"transport",label:t.tabTransport},{id:"accom",label:t.tabAccom},{id:"budget",label:t.tabBudget}].map(sec=>{
                            const sel=sections[sec.id];
                            const isLast=sel&&Object.values(sections).filter(Boolean).length===1;
                            return <button key={sec.id} onClick={()=>{if(isLast)return;setSections(prev=>({...prev,[sec.id]:!prev[sec.id]}));}} aria-pressed={sel} style={{padding:"8px 10px",borderRadius:"2px",border:`1.5px solid ${sel?green:"#17263f"}`,background:sel?"#f1e7d2":"#fbf6ea",fontSize:"0.78rem",fontWeight:sel?700:500,color:sel?darkGreen:"#3d3a33",cursor:isLast?"not-allowed":"pointer",display:"flex",alignItems:"center",gap:"7px",opacity:isLast?0.6:1,textAlign:"left"}}><span aria-hidden="true" style={{color:"#bf4e1f",fontWeight:700}}>{sel?"\u2713":"\u00b7"}</span>{sec.label}</button>;
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                  <Disclaimer t={t}/>
                </div>
              )}



              {/* STEP 1 — Destination known */}
              {step===1&&mode==="know"&&(
                <div>
                  <h2 style={{fontWeight:600,fontSize:"2rem",color:navy,margin:"0 0 0.35rem",lineHeight:1.1}}>{t.dest}</h2>
                  <p style={{color:"#6f6455",fontSize:"0.85rem",marginBottom:"1rem"}}>{t.destSub}</p>
                  <PlaceInput autoFocus value={form.destination} onChange={v=>setForm(f=>({...f,destination:v}))} onEnter={()=>canNext()&&setStep(2)} placeholder={t.destPlaceholder} lang={lang} />
                  {form.destination.trim().length>1&&(
                    <div style={{marginTop:"1rem"}}>
                      <button onClick={fetchBestDates} disabled={datesLoading} style={{...btnGhost,fontSize:"0.82rem",display:"flex",alignItems:"center",gap:"0.4rem",opacity:datesLoading?0.6:1}}>
                        {datesLoading?<><span style={{display:"inline-block",width:"14px",height:"14px",border:"2px solid #d8c7a8",borderTopColor:green,borderRadius:"50%",animation:"spin 0.7s linear infinite"}} />{t.suggestDatesLoading}</>:t.suggestDates}
                      </button>
                      {datesText&&(
                        <div style={{marginTop:"0.7rem",background:"#f1e7d2",border:"1.5px solid #d8c7a8",borderRadius:"4px",padding:"0.8rem 1rem"}}>
                          <div style={{fontSize:"0.78rem",fontWeight:700,color:darkGreen,marginBottom:"0.3rem"}}> {t.bestDates}</div>
                          <div style={{fontSize:"0.82rem",color:"#3d3a33",lineHeight:1.6}}>{datesText}</div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* STEP 1 — Suggest destination */}
              {step===1&&mode==="suggest"&&(
                <div>
                  <h2 style={{fontWeight:600,fontSize:"2rem",color:navy,margin:"0 0 0.35rem",lineHeight:1.1}}>{t.suggestDestTitle}</h2>
                  <p style={{color:"#6f6455",fontSize:"0.85rem",marginBottom:"0.9rem"}}>{t.suggestDestSub}</p>
                  <div style={{display:"flex",gap:"0.5rem"}}>
                    <input value={destQuery} onChange={e=>setDestQuery(e.target.value)} onKeyDown={e=>e.key==="Enter"&&suggestDestinations()} placeholder={t.suggestDestPlaceholder}
                      style={{flex:1,padding:"0.75rem 0.9rem",borderRadius:"2px",border:"1.5px solid #17263f",fontSize:"0.92rem",background:"#fffdf6",outline:"none"}}
                      onFocus={e=>e.target.style.borderColor=green} onBlur={e=>e.target.style.borderColor="#17263f"} />
                    <button onClick={suggestDestinations} disabled={destSugLoading||!destQuery.trim()} style={{...btnPrimary(destSugLoading||!destQuery.trim()),padding:"0.75rem 1rem"}}>
                      {destSugLoading?<span style={{display:"inline-block",width:"14px",height:"14px",border:"2px solid rgba(255,255,255,0.3)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin 0.7s linear infinite"}} />:"\u2192"}
                    </button>
                  </div>
                  {destSugLoading&&<p style={{color:"#9a8d78",fontSize:"0.82rem",marginTop:"0.8rem",textAlign:"center"}}>{t.suggestDestLoading}</p>}
                  {destSuggestions.length>0&&(
                    <div style={{marginTop:"1rem"}}>
                      <p style={{fontSize:"0.8rem",fontWeight:600,color:"#6f6455",marginBottom:"0.5rem"}}>{t.pickDest}</p>
                      <div style={{display:"flex",flexDirection:"column",gap:"0.45rem",maxHeight:"280px",overflowY:"auto"}}>
                        {destSuggestions.map((s,i)=>(
                          <button key={i} onClick={()=>{setForm(f=>({...f,destination:s.dest,bestDates:s.season||""}));setStep(2);}} style={{...optionCard(form.destination===s.dest),display:"flex",alignItems:"center",gap:"0.8rem",padding:"0.75rem 0.9rem"}}>
                            <span className="ryg-mono" style={{fontSize:"0.8rem",fontWeight:600,color:"#bf4e1f",border:"1.5px solid #bf4e1f",padding:"0.3rem 0.45rem",transform:"rotate(-3deg)"}}>{String(i+1).padStart(2,"0")}</span>
                            <div style={{textAlign:"left"}}>
                              <div style={{fontWeight:700,fontSize:"0.9rem",color:navy}}>{s.dest}</div>
                              <div style={{fontSize:"0.75rem",color:"#6f6455",marginTop:"1px"}}>{s.reason}</div>
                              {s.season&&<div style={{fontSize:"0.72rem",color:darkGreen,marginTop:"2px"}}> {s.season}</div>}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 2 — Origin */}
              {step===2&&(
                <div>
                  <h2 style={{fontWeight:600,fontSize:"2rem",color:navy,margin:"0 0 0.35rem",lineHeight:1.1}}>{t.origin}</h2>
                  <p style={{color:"#6f6455",fontSize:"0.85rem",marginBottom:"1rem"}}>{t.originSub}</p>
                  <PlaceInput autoFocus value={form.origin} onChange={v=>setForm(f=>({...f,origin:v}))} onEnter={()=>setStep(3)} placeholder={t.originPlaceholder} lang={lang} />
                  <p style={{fontSize:"0.78rem",color:"#9a8d78",marginTop:"0.5rem"}}> Necessário para sugerir transportes e estimar custos de viagem</p>
                </div>
              )}

              {/* STEP 3 — Days */}
              {step===3&&(
                <div>
                  <h2 style={{fontWeight:600,fontSize:"2rem",color:navy,margin:"0 0 0.35rem",lineHeight:1.1}}>{t.days}</h2>
                  <p style={{color:"#6f6455",fontSize:"0.85rem",marginBottom:"1.3rem"}}>{t.daysSub}</p>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"flex-start",gap:"1.2rem"}}>
                    <button onClick={()=>setForm(f=>({...f,days:Math.max(1,f.days-1)}))} style={{width:"44px",height:"44px",borderRadius:"2px",border:"1.5px solid #17263f",background:"#fbf6ea",fontSize:"1.3rem",cursor:"pointer"}}>−</button>
                    <span style={{fontFamily:"Fraunces,Georgia,serif",fontSize:"4rem",fontWeight:600,color:navy,minWidth:"80px",textAlign:"left",lineHeight:1}}>{form.days||0}</span>
                    <button onClick={()=>setForm(f=>({...f,days:Math.min(20,f.days+1)}))} style={{width:"44px",height:"44px",borderRadius:"2px",border:`1.5px solid ${green}`,background:"#f1e7d2",fontSize:"1.3rem",cursor:"pointer",color:green}}>+</button>
                  </div>
                  <p className="ryg-mono" style={{textAlign:"left",color:"#9c3d15",fontSize:"0.74rem",letterSpacing:"0.14em",textTransform:"uppercase",marginTop:"0.7rem"}}>{form.days===1?`1 ${t.day}`:`${form.days||0} ${t.days2}`}</p>
                </div>
              )}

              {/* STEP 4 — Styles */}
              {step===4&&(
                <div>
                  <h2 style={{fontWeight:600,fontSize:"2rem",color:navy,margin:"0 0 0.35rem",lineHeight:1.1}}>{t.style}</h2>
                  <p style={{color:"#6f6455",fontSize:"0.85rem",marginBottom:"0.9rem"}}>{t.styleSub}</p>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.45rem"}}>
                    {tStyles.map(s=>{
                      const selected=form.styles.includes(s.id);
                      return(
                        <button key={s.id} onClick={()=>toggleStyle(s.id)} style={{...optionCard(selected),position:"relative"}}>
                          {selected&&<span style={{position:"absolute",top:"6px",right:"4px",color:green,fontSize:"0.8rem",fontWeight:700}}>✓</span>}
                          <div style={{fontWeight:600,fontSize:"0.86rem",color:navy}}>{s.label}</div>
                          <div style={{fontSize:"0.72rem",color:"#6f6455",marginTop:"1px"}}>{s.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                  {form.styles.length===0&&<p style={{fontSize:"0.78rem",color:"#bf4e1f",marginTop:"0.5rem"}}> {t.styleMin}</p>}
                  {form.styles.length>0&&(
                    <div style={{marginTop:"0.6rem",display:"flex",flexWrap:"wrap",gap:"4px"}}>
                      {form.styles.map(id=>{const s=tStyles.find(x=>x.id===id);return s?<span key={id} style={{background:"#f3ddc8",color:darkGreen,borderRadius:"3px",padding:"2px 10px",fontSize:"0.75rem",fontWeight:600}}>{s.label}</span>:null;})}
                    </div>
                  )}
                </div>
              )}

              {/* STEP 5 — Budget */}
              {step===5&&(
                <div>
                  <h2 style={{fontWeight:600,fontSize:"2rem",color:navy,margin:"0 0 0.35rem",lineHeight:1.1}}>{t.budget}</h2>
                  <p style={{color:"#6f6455",fontSize:"0.85rem",marginBottom:"0.9rem"}}>{t.budgetSub}</p>
                  <div style={{display:"flex",flexDirection:"column",gap:"0.45rem"}}>
                    {tBudgets.map(b=>(
                      <button key={b.id} onClick={()=>setForm(f=>({...f,budget:b.id}))} style={{...optionCard(form.budget===b.id),display:"flex",alignItems:"center",gap:"1rem"}}>
                        <span className="ryg-mono" style={{fontSize:"0.8rem",fontWeight:600,color:"#bf4e1f"}}>{String(tBudgets.indexOf(b)+1).padStart(2,"0")}</span>
                        <div>
                          <div style={{fontWeight:600,fontSize:"0.95rem",color:navy}}>{b.label}</div>
                          <div style={{fontSize:"0.76rem",color:"#6f6455"}}>{b.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 6 — Pace */}
              {step===6&&(
                <div>
                  <h2 style={{fontWeight:600,fontSize:"2rem",color:navy,margin:"0 0 0.35rem",lineHeight:1.1}}>{t.pace}</h2>
                  <p style={{color:"#6f6455",fontSize:"0.85rem",marginBottom:"0.9rem"}}>{t.paceSub}</p>
                  <div style={{display:"flex",flexDirection:"column",gap:"0.45rem"}}>
                    {tPaces.map(p=>(
                      <button key={p.id} onClick={()=>setForm(f=>({...f,pace:p.id}))} style={{...optionCard(form.pace===p.id),display:"flex",alignItems:"center",gap:"1rem"}}>
                        <span className="ryg-mono" style={{fontSize:"0.8rem",fontWeight:600,color:"#bf4e1f"}}>{String(tPaces.indexOf(p)+1).padStart(2,"0")}</span>
                        <div>
                          <div style={{fontWeight:600,fontSize:"0.95rem",color:navy}}>{p.label}</div>
                          <div style={{fontSize:"0.76rem",color:"#6f6455"}}>{p.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 7 — Notes */}
              {step===7&&(
                <div>
                  <h2 style={{fontWeight:600,fontSize:"2rem",color:navy,margin:"0 0 0.35rem",lineHeight:1.1}}>{t.notes}</h2>
                  <p style={{color:"#6f6455",fontSize:"0.85rem",marginBottom:"0.9rem"}}>{t.notesSub}</p>
                  <textarea value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))} placeholder={t.notesPlaceholder} rows={4}
                    style={{width:"100%",padding:"0.82rem 1rem",borderRadius:"2px",border:"1.5px solid #17263f",fontSize:"0.92rem",background:"#fffdf6",outline:"none",resize:"none",boxSizing:"border-box",fontFamily:"inherit",lineHeight:1.6}}
                    onFocus={e=>e.target.style.borderColor=green} onBlur={e=>e.target.style.borderColor="#17263f"} />
                </div>
              )}

              {/* STEP 7.5 — Confirm (show as modal-like summary before generate) */}
              {step===7.5&&(
                <div>
                  <h2 style={{fontWeight:600,fontSize:"2rem",color:navy,margin:"0 0 1rem",lineHeight:1.1}}>{t.confirm}</h2>
                  <div style={{background:"#fffdf6",border:"1.5px solid #17263f",borderLeft:"6px solid #bf4e1f",borderRadius:"2px",boxShadow:"5px 5px 0 #e9dcc0",padding:"0.9rem 1.1rem",marginBottom:"1.1rem"}}>
                    {[
                      [t.labels.dest,form.destination],
                      form.origin&&[t.labels.origin,form.origin],
                      [t.labels.transportMode,form.transportMode==="moto"?t.modeMoto:t.modeGeneral],
                      [t.labels.dur,`${form.days} ${form.days===1?t.day:t.days2}`],
                      [t.labels.style,form.styles.map(id=>tStyles.find(s=>s.id===id)?.label).filter(Boolean).join(" · ")],
                      [t.labels.budget,tBudgets.find(b=>b.id===form.budget)?.label],
                      [t.labels.pace,tPaces.find(p=>p.id===form.pace)?.label],
                      selectedMonthsLabel&&["Mês",selectedMonthsLabel],
                      form.bestDates&&["",form.bestDates.slice(0,60)+(form.bestDates.length>60?"…":"")],
                      form.notes&&[t.labels.notes,form.notes],
                    ].filter(Boolean).map(([k,v])=>(
                      <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"0.4rem 0",borderBottom:"1px solid #ddd0b8",fontSize:"0.85rem"}}>
                        <span style={{color:"#6f6455",minWidth:"80px"}}>{k}</span>
                        <span style={{fontWeight:600,color:navy,maxWidth:"60%",textAlign:"right"}}>{v}</span>
                      </div>
                    ))}
                  </div>
                  {error&&<p style={{color:"#dc2626",fontSize:"0.82rem",marginBottom:"0.9rem",background:"#fef2f2",padding:"0.6rem 0.9rem",borderRadius:"4px"}}>{error}</p>}
                  <button onClick={generateAll} disabled={loading} style={{...btnPrimary(loading),width:"100%",display:"flex",alignItems:"center",justifyContent:"center",gap:"0.5rem",padding:"0.9rem",minHeight:"52px"}}>
                    {loading
                      ?<><span style={{display:"inline-block",width:"14px",height:"14px",border:"2px solid rgba(255,255,255,0.3)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin 0.7s linear infinite",flexShrink:0}} /><span style={{fontSize:"0.88rem"}}>{loadingMsg||t.generating}{genAttempt>1?` (${genAttempt}/3)`:""}</span></>
                      :t.generate}
                  </button>
                </div>
              )}

              {/* STEP 8 — Results with tabs */}
              {step===8&&(
                <div>
                  {/* Header */}
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"0.8rem"}}>
                    <div>
                      <h2 style={{fontWeight:600,fontSize:"1.5rem",color:navy,margin:0,lineHeight:1.15}}> {form.destination}</h2>
                      <p style={{color:"#6f6455",fontSize:"0.76rem",margin:"0.15rem 0 0"}}>
                        {form.transportMode==="moto"?`${t.motoBadge} · `:""}{form.days} {form.days===1?t.day:t.days2}{form.origin?` · desde ${form.origin}`:""} · {form.styles.map(id=>tStyles.find(s=>s.id===id)?.label).filter(Boolean).join(" \u00b7 ")}
                      </p>
                    </div>
                    <button onClick={reset} style={btnGhost}>{t.newTrip}</button>
                  </div>

                  {/* Result tabs */}
                  <div style={{display:"flex",gap:"0",marginBottom:"1.1rem",borderBottom:"2px solid #17263f",flexWrap:"wrap"}}>
                    {resultTabs.filter(rt=>sections[rt.id]).map(rt=>(
                      <button key={rt.id} onClick={()=>setResultTab(rt.id)} style={{flex:"1 1 auto",padding:"8px 10px 8px 0",marginRight:"1rem",border:"none",background:"transparent",borderBottom:resultTab===rt.id?"3px solid #bf4e1f":"3px solid transparent",color:resultTab===rt.id?navy:"#6f6455",fontSize:"0.7rem",letterSpacing:"0.1em",textTransform:"uppercase",fontFamily:"'IBM Plex Mono',monospace",fontWeight:resultTab===rt.id?700:500,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"flex-start",gap:"4px"}}>
                        {rt.loading?<span style={{display:"inline-block",width:"9px",height:"9px",border:"1.5px solid #d8c7a8",borderTopColor:green,borderRadius:"50%",animation:"spin 0.7s linear infinite"}} />:null}
                        {rt.label}
                      </button>
                    ))}
                  </div>

                  <div style={{maxHeight:"52vh",overflowY:"auto",paddingRight:"2px"}}>
                    {/* Itinerary tab */}
                    {resultTab==="itinerary"&&(
                      <div>
                        <div style={{display:"flex",gap:"6px",marginBottom:"0.8rem"}}>
                          <button onClick={()=>copyText(itinerary)} style={{...btnGhost,fontSize:"0.78rem"}}>{copyState==="copied"?t.copied:t.copy}</button>
                          <button onClick={()=>shareText(itinerary,form.destination)} style={{...btnGhost,fontSize:"0.78rem"}}>{copyState==="shared"?t.shareOk:t.share}</button>
                        </div>
                        {renderMarkdown(itinerary,{origin:form.origin,destination:form.destination})}
                        <PartnerButtons keys={["getYourGuide"]} t={t} label={t.activitiesBtn} destination={form.destination}/>
                        <AffiliateNote t={t}/>
                      </div>
                    )}
                    {/* Transport tab */}
                    {resultTab==="transport"&&(
                      loadingExtra.transport
                        ?<div style={{textAlign:"center",padding:"2rem 0",color:"#9a8d78",fontSize:"0.88rem"}}><span style={{display:"inline-block",width:"20px",height:"20px",border:"2px solid #ddd0b8",borderTopColor:green,borderRadius:"50%",animation:"spin 0.7s linear infinite",marginBottom:"0.5rem"}} /><br/>{t.loadingTransport}</div>
                        
                        :!transportData?<div style={{textAlign:"center",padding:"2rem 0"}}><p style={{color:"#9a8d78",fontSize:"0.85rem",marginBottom:"0.8rem"}}> Não foi possível carregar.</p><button onClick={retryTransport} style={{padding:"0.5rem 1.2rem",borderRadius:"4px",border:"1.5px solid #ddd0b8",background:"#fffdf6",fontSize:"0.82rem",cursor:"pointer",fontWeight:600}}> Tentar novamente</button></div>
                        :<TransportTab data={transportData} t={t} destination={form.destination} origin={form.origin} />
                    )}
                    {/* Accommodation tab */}
                    {resultTab==="accom"&&(
                      loadingExtra.accom
                        ?<div style={{textAlign:"center",padding:"2rem 0",color:"#9a8d78",fontSize:"0.88rem"}}><span style={{display:"inline-block",width:"20px",height:"20px",border:"2px solid #ddd0b8",borderTopColor:green,borderRadius:"50%",animation:"spin 0.7s linear infinite",marginBottom:"0.5rem"}} /><br/>{t.loadingAccom}</div>
                        
                        :!accomData?<div style={{textAlign:"center",padding:"2rem 0"}}><p style={{color:"#9a8d78",fontSize:"0.85rem",marginBottom:"0.8rem"}}> Não foi possível carregar.</p><button onClick={retryAccom} style={{padding:"0.5rem 1.2rem",borderRadius:"4px",border:"1.5px solid #ddd0b8",background:"#fffdf6",fontSize:"0.82rem",cursor:"pointer",fontWeight:600}}> Tentar novamente</button></div>
                        :<AccomTab data={accomData} t={t} destination={form.destination} />
                    )}
                    {/* Budget tab */}
                    {resultTab==="budget"&&(
                      loadingExtra.budget
                        ?<div style={{textAlign:"center",padding:"2rem 0",color:"#9a8d78",fontSize:"0.88rem"}}><span style={{display:"inline-block",width:"20px",height:"20px",border:"2px solid #ddd0b8",borderTopColor:green,borderRadius:"50%",animation:"spin 0.7s linear infinite",marginBottom:"0.5rem"}} /><br/>{t.loadingBudget}</div>
                        :!budgetData?<div style={{textAlign:"center",padding:"2rem 0"}}><p style={{color:"#9a8d78",fontSize:"0.85rem",marginBottom:"0.8rem"}}> Não foi possível carregar.</p><button onClick={retryBudget} style={{padding:"0.5rem 1.2rem",borderRadius:"4px",border:"1.5px solid #ddd0b8",background:"#fffdf6",fontSize:"0.82rem",cursor:"pointer",fontWeight:600}}> Tentar novamente</button></div>
                        :<BudgetTab data={budgetData} t={t} days={form.days} day={t.day} days2={t.days2} />
                    )}
                  </div>
                </div>
              )}

              {step===8&&form.transportMode==="moto"&&<MotoViatoriumCard t={t}/>}
              {step===8&&<Disclaimer t={t}/>}
              {/* Navigation */}
              {step>0&&step<7&&!(step===1&&mode==="suggest")&&(
                <div style={{display:"flex",justifyContent:"space-between",marginTop:"1.4rem"}}>
                  <button onClick={()=>setStep(s=>s-1)} style={btnGhost}>{t.back}</button>
                  <button onClick={()=>setStep(s=>s+1)} disabled={!canNext()} style={btnPrimary(!canNext())}>{t.next}</button>
                </div>
              )}
              {step===7&&(
                <div style={{display:"flex",justifyContent:"space-between",marginTop:"1.4rem"}}>
                  <button onClick={()=>setStep(6)} style={btnGhost}>{t.back}</button>
                  <button onClick={()=>setStep(7.5)} style={btnPrimary(false)}>{t.summary}</button>
                </div>
              )}
              {step===8&&(
                <div style={{display:"flex",justifyContent:"flex-start",marginTop:"1rem"}}>
                  <button onClick={()=>setStep(7.5)} style={btnGhost}>{t.back}</button>
                </div>
              )}
              {step===7.5&&(
                <div style={{display:"flex",justifyContent:"flex-start",marginTop:"1rem"}}>
                  <button onClick={()=>setStep(7)} style={btnGhost}>{t.back}</button>
                </div>
              )}
              {step===1&&mode==="suggest"&&(
                <div style={{display:"flex",justifyContent:"flex-start",marginTop:"1.2rem"}}>
                  <button onClick={()=>setStep(0)} style={btnGhost}>{t.back}</button>
                </div>
              )}
            </>
          )}
          <p className="ryg-mono" style={{textAlign:"left",margin:"1.6rem 0 0",paddingTop:"0.9rem",borderTop:"1.5px dashed #d8c7a8",fontSize:"0.7rem",letterSpacing:"0.1em",textTransform:"uppercase"}}>
            <a href="https://www.youtube.com/@Motoviatorium" target="_blank" rel="noopener noreferrer" style={{color:"#9a8d78",textDecoration:"none"}}>{t.footerMoto}</a>
          </p>
        </div>
      </div>
    </div>
  );
}
