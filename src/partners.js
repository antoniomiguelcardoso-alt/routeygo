// ─── Parceiros de reserva ─────────────────────────────────────────────────────
// Para monetizar: preencher `affiliateUrl` com o link de afiliado aprovado
// (Booking, Skyscanner, GetYourGuide, etc.). Enquanto estiver vazio, usa-se
// `officialUrl` (site oficial, sem comissão). `{q}` = destino, `{from}` =
// origem, substituídos e codificados em runtime. Não pôr segredos aqui.
export const PARTNERS = {
  cp:            { name: "CP",              officialUrl: "https://www.cp.pt/passageiros/pt/comprar-bilhetes", affiliateUrl: "" },
  trainline:     { name: "Trainline",       officialUrl: "https://www.thetrainline.com/pt",                  affiliateUrl: "" },
  redeExpressos: { name: "Rede Expressos",  officialUrl: "https://rede-expressos.pt/pt",                     affiliateUrl: "" },
  flixbus:       { name: "FlixBus",         officialUrl: "https://www.flixbus.pt",                           affiliateUrl: "" },
  skyscanner:    { name: "Skyscanner",      officialUrl: "https://www.skyscanner.pt",                        affiliateUrl: "" },
  googleFlights: { name: "Google Flights",  officialUrl: "https://www.google.com/travel/flights?q=voos+de+{from}+para+{q}", affiliateUrl: "" },
  rentalcars:    { name: "Rentalcars",      officialUrl: "https://www.rentalcars.com/pt",                    affiliateUrl: "" },
  omio:          { name: "Omio",            officialUrl: "https://www.omio.pt",                              affiliateUrl: "" },
  booking:       { name: "Booking.com",     officialUrl: "https://www.booking.com/searchresults.pt.html?ss={q}", affiliateUrl: "" },
  airbnb:        { name: "Airbnb",          officialUrl: "https://www.airbnb.pt/s/{q}/homes",                affiliateUrl: "" },
  getYourGuide:  { name: "GetYourGuide",    officialUrl: "https://www.getyourguide.pt/s/?q={q}",             affiliateUrl: "" },
};

export function partnerUrl(key, { destination = "", origin = "" } = {}) {
  const p = PARTNERS[key];
  if (!p) return null;
  const tpl = p.affiliateUrl || p.officialUrl;
  return tpl
    .replaceAll("{q}", encodeURIComponent(destination || ""))
    .replaceAll("{from}", encodeURIComponent(origin || ""));
}

// Deteta parceiros adequados a partir do texto da opção (modo + dicas),
// nas 4 línguas. Devolve até 2 chaves, por ordem de preferência.
export function transportPartners(opt) {
  const s = `${opt?.mode || ""} ${opt?.icon || ""} ${opt?.bookingTips || ""}`.toLowerCase();
  const has = (...ws) => ws.some((w) => s.includes(w));
  if (has("flixbus")) return ["flixbus", "omio"];
  if (has("rede expressos")) return ["redeExpressos", "omio"];
  if (has("trainline")) return ["trainline", "omio"];
  if (has("skyscanner")) return ["skyscanner", "googleFlights"];
  if (has("rentalcars", "rent-a-car", "rent a car", "aluguer de carro", "car rental", "alquiler de coche", "location de voiture")) return ["rentalcars"];
  if (has("✈", "voo", "flight", "vuelo", "vol ", "avião", "avión", "avion", "plane")) return ["skyscanner", "googleFlights"];
  if (has("🚆", "🚄", "comboio", "train", "tren", "ferrovi")) return ["cp", "trainline"];
  if (has("🚌", "autocarro", "bus", "autobús", "autobus", "coach")) return ["redeExpressos", "flixbus"];
  if (has("ferry", "barco", "⛴")) return ["omio"];
  if (has("🚗", "carro", "car", "coche", "voiture")) return []; // carro próprio: sem reserva
  return ["omio"];
}

export function lodgingPartners(opt) {
  const s = `${opt?.type || ""} ${opt?.name || ""} ${opt?.bookingTip || ""}`.toLowerCase();
  if (s.includes("airbnb") || s.includes("apart")) return ["airbnb", "booking"];
  return ["booking", "airbnb"];
}
