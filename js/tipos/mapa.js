/* =====================================================================
   APRENDO · tipos/mapa.js — «El mundo y sus países»
   Mapa del mundo interactivo (funciona sin internet):
   - Los 7 continentes con colores. El Perú en rojo, con su marca.
   - Se toca un continente y el mapa se acerca: aparecen sus países con
     bandera. Se toca un país y sale su ficha: bandera, capital, idioma,
     comida, animal, lugar famoso y un dato curioso (con voz).
   - Modos: "explorar" (visitar países) y "buscar" (encontrar el país o
     el continente que se pide).
   Contornos: Natural Earth 1:110m (dominio público), en datos/mapa_geo.js.
   ===================================================================== */
(function () {
  "use strict";
  const A = window.A;
  const { el, btn } = A;
  const NS = "http://www.w3.org/2000/svg";
  const K = 1000 / 360;
  const xy = (lon, lat) => [(lon + 180) * K, (85 - lat) * K];

  /* ---------- Continentes ---------- */
  const CONT = {
    norte: { t: "América del Norte", c: "#ffb347", lbl: [-100, 50], caja: [-170, 84, -50, 6], dato: "Ahí están Canadá, Estados Unidos, México, Centroamérica y el Caribe." },
    sur: { t: "América del Sur", c: "#7bd389", lbl: [-58, -20], caja: [-95, 14, -30, -57], dato: "¡Es nuestro continente! Aquí está el Perú, con los Andes y la selva amazónica." },
    europa: { t: "Europa", c: "#c3a6ff", lbl: [20, 54], caja: [-26, 72, 48, 34], dato: "Es pequeña, pero tiene muchos países, como España, Francia e Italia." },
    africa: { t: "África", c: "#ffd84d", lbl: [20, 6], caja: [-20, 38, 55, -36], dato: "Es muy grande y calurosa. Ahí están el desierto del Sahara y el río Nilo." },
    asia: { t: "Asia", c: "#ff8fa3", lbl: [92, 48], caja: [25, 78, 150, -12], dato: "Es el continente más grande y donde vive más gente: China, India y Japón." },
    oceania: { t: "Oceanía", c: "#3dd6c4", lbl: [134, -24], caja: [108, 2, 180, -50], dato: "Australia, Nueva Zelanda y miles de islas en el océano Pacífico." },
    antartida: { t: "Antártida", c: "#eef4fa", lbl: [0, -72], caja: [-180, -58, 180, -78], dato: "Está en el polo sur. Es el lugar más frío del planeta y está cubierta de hielo." }
  };
  A.MAPA_CONT = CONT;

  /* ---------- Banderas (dibujos simples de 30 × 20) ---------- */
  const estrella = (cx, cy, r, fill, rot = 0) => {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = (-90 + rot + i * 36) * Math.PI / 180, rr = i % 2 ? r * 0.42 : r;
      d += (i ? "L" : "M") + (cx + rr * Math.cos(a)).toFixed(2) + " " + (cy + rr * Math.sin(a)).toFixed(2);
    }
    return `<path d="${d}Z" fill="${fill}"/>`;
  };
  const vert = (a, b, c) => `<rect width="10" height="20" fill="${a}"/><rect x="10" width="10" height="20" fill="${b}"/><rect x="20" width="10" height="20" fill="${c}"/>`;
  const hor = (a, b, c) => `<rect width="30" height="6.67" fill="${a}"/><rect y="6.67" width="30" height="6.67" fill="${b}"/><rect y="13.33" width="30" height="6.67" fill="${c}"/>`;
  const union = (w, h) => `<svg width="${w}" height="${h}" viewBox="0 0 30 20" preserveAspectRatio="none"><rect width="30" height="20" fill="#012169"/>
    <path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" stroke-width="1.4"/>
    <path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6"/><path d="M15 0V20M0 10H30" stroke="#C8102E" stroke-width="3.4"/></svg>`;
  const BANDERA = {
    PER: vert("#D91023", "#fff", "#D91023"),
    BRA: `<rect width="30" height="20" fill="#009C3B"/><path d="M3 10L15 2.2L27 10L15 17.8Z" fill="#FFDF00"/><circle cx="15" cy="10" r="4.6" fill="#002776"/><path d="M10.6 9.2Q15 7.6 19.4 10.6" stroke="#fff" stroke-width=".8" fill="none"/>`,
    ARG: hor("#74ACDF", "#fff", "#74ACDF") + `<circle cx="15" cy="10" r="2.1" fill="#F6B40E"/>`,
    CHL: `<rect width="30" height="10" fill="#fff"/><rect y="10" width="30" height="10" fill="#D52B1E"/><rect width="10" height="10" fill="#0039A6"/>` + estrella(5, 5, 3, "#fff"),
    COL: `<rect width="30" height="10" fill="#FCD116"/><rect y="10" width="30" height="5" fill="#003893"/><rect y="15" width="30" height="5" fill="#CE1126"/>`,
    ECU: `<rect width="30" height="10" fill="#FFDD00"/><rect y="10" width="30" height="5" fill="#034EA2"/><rect y="15" width="30" height="5" fill="#ED1C24"/><ellipse cx="15" cy="10" rx="2.6" ry="3.2" fill="#7a9e3a" stroke="#6b4a1e" stroke-width=".6"/>`,
    BOL: hor("#D52B1E", "#F9E300", "#007934"),
    VEN: hor("#FFCC00", "#00247D", "#CF142B") + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (200 + i * 20) * Math.PI / 180; return estrella(15 + 4.6 * Math.cos(a), 12.4 + 4.6 * Math.sin(a), .75, "#fff"); }).join(""),
    MEX: vert("#006847", "#fff", "#CE1126") + `<circle cx="15" cy="10" r="2.4" fill="#8c5a2b"/><path d="M13 11.6Q15 13 17 11.6" stroke="#2e7d32" stroke-width=".6" fill="none"/>`,
    USA: Array.from({ length: 13 }, (_, i) => `<rect y="${(i * 20 / 13).toFixed(2)}" width="30" height="${(20 / 13).toFixed(2)}" fill="${i % 2 ? "#fff" : "#B22234"}"/>`).join("") + `<rect width="12" height="10.77" fill="#3C3B6E"/>` +
      Array.from({ length: 20 }, (_, i) => `<circle cx="${1.2 + (i % 5) * 2.4 + (Math.floor(i / 5) % 2) * 1.2}" cy="${1.4 + Math.floor(i / 5) * 2.6}" r=".45" fill="#fff"/>`).join(""),
    CAN: `<rect width="30" height="20" fill="#fff"/><rect width="7.5" height="20" fill="#FF0000"/><rect x="22.5" width="7.5" height="20" fill="#FF0000"/><path d="M15 4.2L16 6.6L17.6 5.9L17.1 9.3L19.4 7.8L19.8 9.2L21.6 8.9L20.9 11.2L21.6 11.6L18.2 14.2L18.6 15.4L15.5 15L15.5 17.2H14.5L14.5 15L11.4 15.4L11.8 14.2L8.4 11.6L9.1 11.2L8.4 8.9L10.2 9.2L10.6 7.8L12.9 9.3L12.4 5.9L14 6.6Z" fill="#FF0000"/>`,
    ESP: `<rect width="30" height="20" fill="#AA151B"/><rect y="5" width="30" height="10" fill="#F1BF00"/><rect x="7" y="7.6" width="3.6" height="4.8" rx=".8" fill="#AA151B" opacity=".75"/>`,
    FRA: vert("#0055A4", "#fff", "#EF4135"),
    ITA: vert("#009246", "#fff", "#CE2B37"),
    DEU: hor("#000", "#DD0000", "#FFCE00"),
    GBR: `<rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" stroke-width="1.4"/><path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6"/><path d="M15 0V20M0 10H30" stroke="#C8102E" stroke-width="3.4"/>`,
    RUS: hor("#fff", "#0039A6", "#D52B1E"),
    EGY: hor("#CE1126", "#fff", "#000") + `<path d="M15 7.6L16.4 9.4L16 12.2H14L13.6 9.4Z" fill="#C09300"/>`,
    KEN: `<rect width="30" height="20" fill="#fff"/><rect width="30" height="5.6" fill="#000"/><rect y="7" width="30" height="6" fill="#BB0000"/><rect y="14.4" width="30" height="5.6" fill="#006600"/><ellipse cx="15" cy="10" rx="2.6" ry="5" fill="#BB0000" stroke="#000" stroke-width=".7"/><ellipse cx="15" cy="10" rx="1" ry="2.6" fill="#000"/>`,
    ZAF: `<rect width="30" height="10" fill="#E03C31"/><rect y="10" width="30" height="10" fill="#001489"/><path d="M0 0L13 10L0 20Z" fill="#fff"/><path d="M0 1.6L11 10L0 18.4Z" fill="#FFB81C"/><path d="M0 3.6L8.6 10L0 16.4Z" fill="#000"/><path d="M0 0H5L16 7H30V13H16L5 20H0L13 10Z" fill="#fff"/><path d="M0 1.2H3.2L14.8 8.2H30V11.8H14.8L3.2 18.8H0L11.2 10Z" fill="#007749"/><path d="M0 3.6L8.6 10L0 16.4Z" fill="#000"/>`,
    MAR: `<rect width="30" height="20" fill="#C1272D"/><path d="M15 5.4L17.7 13.8L10.6 8.6H19.4L12.3 13.8Z" fill="none" stroke="#006233" stroke-width=".9" stroke-linejoin="round"/>`,
    CHN: `<rect width="30" height="20" fill="#EE1C25"/>` + estrella(5, 5, 3, "#FFFF00") + estrella(10, 2, 1, "#FFFF00", 20) + estrella(12, 4, 1, "#FFFF00", 45) + estrella(12, 7, 1, "#FFFF00", 0) + estrella(10, 9, 1, "#FFFF00", 20),
    JPN: `<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#BC002D"/>`,
    IND: hor("#FF9933", "#fff", "#138808") + `<circle cx="15" cy="10" r="2.4" fill="none" stroke="#000080" stroke-width=".6"/><circle cx="15" cy="10" r=".5" fill="#000080"/>`,
    AUS: `<rect width="30" height="20" fill="#012169"/><g transform="scale(.5)">${union(30, 20).replace(/<\/?svg[^>]*>/g, "")}</g>` + estrella(7.5, 15.5, 1.9, "#fff") + estrella(22.5, 16.5, 1.1, "#fff") + estrella(19, 9.6, 1.1, "#fff") + estrella(22.8, 4.4, 1.1, "#fff") + estrella(26, 8.4, 1.1, "#fff"),
    NZL: `<rect width="30" height="20" fill="#012169"/><g transform="scale(.5)">${union(30, 20).replace(/<\/?svg[^>]*>/g, "")}</g>` + [[22, 16.4], [19, 9.6], [22.6, 4.4], [25.6, 8.6]].map(([x, y]) => estrella(x, y, 1.4, "#fff") + estrella(x, y, .9, "#C8102E")).join("")
  };
  const banderaSVG = (id, cls) => BANDERA[id] ? `<svg viewBox="0 0 30 20" class="${cls || "bandera"}" role="img" aria-label="Bandera"><g>${BANDERA[id]}</g><rect width="30" height="20" fill="none" stroke="rgba(0,0,0,.25)" stroke-width=".4"/></svg>` : "";
  A.banderaSVG = banderaSVG;

  /* ---------- Países con ficha completa ----------
     p: dónde va la banderita (longitud, latitud) · cap: capital · id: idioma
     com: comida típica · ani: animal · lug: lugar famoso · dato: dato curioso */
  const F = (p, cap, idi, com, ani, lug, dato) => ({ p, cap, idi, com, ani, lug, dato });
  const FICHAS = {
    PER: F([-75, -9.5], "Lima", "Castellano, quechua y aimara", ["🐟", "El ceviche"], ["🦙", "La llama y la vicuña"], ["⛰️", "Machu Picchu"], "¡Es nuestro país! Tiene costa, sierra y selva."),
    BRA: F([-52, -10], "Brasilia", "Portugués", ["🍲", "La feijoada (frejoles con carne)"], ["🦜", "El guacamayo"], ["⛪", "El Cristo Redentor, en Río de Janeiro"], "Es el país más grande de América del Sur. Ahí está gran parte de la selva amazónica."),
    ARG: F([-65, -34], "Buenos Aires", "Castellano", ["🥩", "El asado"], ["🐧", "El pingüino de Magallanes"], ["💦", "Las cataratas del Iguazú"], "Ahí está el Aconcagua, la montaña más alta de América."),
    CHL: F([-71, -30], "Santiago", "Castellano", ["🥟", "Las empanadas"], ["🦌", "El huemul"], ["🗿", "La Isla de Pascua"], "Es un país muy largo y angosto, entre los Andes y el mar."),
    COL: F([-73.5, 4], "Bogotá", "Castellano", ["🌽", "La arepa"], ["🦅", "El cóndor andino"], ["🏰", "Cartagena de Indias"], "Es famoso por su café y por sus flores."),
    ECU: F([-78.4, -1.4], "Quito", "Castellano y kichwa", ["🍲", "El encebollado"], ["🐢", "La tortuga gigante de Galápagos"], ["🏝️", "Las islas Galápagos"], "La línea del ecuador pasa por este país. ¡De ahí viene su nombre!"),
    BOL: F([-64.5, -17], "Sucre (y La Paz, sede del gobierno)", "Castellano, quechua, aimara y otros", ["🥟", "La salteña"], ["🦙", "La llama"], ["🏞️", "El salar de Uyuni"], "Comparte con el Perú el lago Titicaca."),
    VEN: F([-66, 7.5], "Caracas", "Castellano", ["🌽", "La arepa"], ["🐦", "El turpial"], ["💦", "El Salto Ángel"], "Tiene la cascada más alta del mundo: el Salto Ángel."),
    MEX: F([-102, 23.5], "Ciudad de México", "Castellano y lenguas indígenas", ["🌮", "Los tacos"], ["🦅", "El águila real"], ["🔺", "La pirámide de Chichén Itzá"], "Celebra el Día de Muertos con flores y altares de colores."),
    USA: F([-99, 39], "Washington D. C.", "Inglés", ["🍔", "La hamburguesa"], ["🦅", "El águila calva"], ["🗽", "La Estatua de la Libertad"], "Tiene 50 estados."),
    CAN: F([-105, 58], "Ottawa", "Inglés y francés", ["🥞", "Panqueques con miel de maple"], ["🐻", "El oso"], ["💦", "Las cataratas del Niágara"], "Es el segundo país más grande del mundo. En invierno hace mucho frío."),
    ESP: F([-3.7, 40], "Madrid", "Castellano", ["🥘", "La paella"], ["🐂", "El toro"], ["⛪", "La Sagrada Familia, en Barcelona"], "De España llegó el idioma castellano a América."),
    FRA: F([2.4, 46.6], "París", "Francés", ["🥖", "El pan baguette y el cruasán"], ["🐓", "El gallo"], ["🗼", "La Torre Eiffel"], "Es el país que más turistas visitan en el mundo."),
    ITA: F([12.6, 42.6], "Roma", "Italiano", ["🍕", "La pizza"], ["🐺", "El lobo"], ["🏛️", "El Coliseo"], "En el mapa, Italia tiene forma de bota."),
    DEU: F([10.4, 51], "Berlín", "Alemán", ["🥨", "El pretzel"], ["🦅", "El águila"], ["🏰", "El castillo de Neuschwanstein"], "Tiene muchos bosques y castillos."),
    GBR: F([-2, 53.5], "Londres", "Inglés", ["🍟", "Pescado con papas fritas"], ["🐦", "El petirrojo"], ["🕰️", "El Big Ben"], "Lo forman Inglaterra, Escocia, Gales e Irlanda del Norte."),
    RUS: F([40, 56], "Moscú", "Ruso", ["🍲", "La sopa borsch"], ["🐻", "El oso pardo"], ["🏰", "El Kremlin y la Plaza Roja"], "Es el país más grande del mundo: está en Europa y en Asia."),
    EGY: F([30, 26.5], "El Cairo", "Árabe", ["🍚", "El koshari (arroz con lentejas)"], ["🐪", "El camello"], ["🔺", "Las pirámides"], "Por Egipto pasa el río Nilo, uno de los más largos del mundo."),
    KEN: F([37.9, 0.3], "Nairobi", "Suajili e inglés", ["🌽", "El ugali (masa de maíz)"], ["🦁", "El león y la jirafa"], ["🦓", "Los safaris en la sabana"], "Tiene parques donde viven leones, cebras y elefantes."),
    ZAF: F([24.5, -29.5], "Pretoria, Ciudad del Cabo y Bloemfontein", "Zulú, inglés y otros (¡11 idiomas oficiales!)", ["🍖", "La carne a la parrilla (braai)"], ["🐘", "El elefante"], ["⛰️", "La Montaña de la Mesa"], "Tiene tres capitales."),
    MAR: F([-6.5, 31.8], "Rabat", "Árabe y bereber", ["🍲", "El tajín"], ["🐒", "El macaco de Berbería"], ["🐪", "El desierto del Sahara"], "Está muy cerca de España: solo los separa un poco de mar."),
    CHN: F([103, 35], "Pekín", "Chino mandarín", ["🥟", "Los dumplings y el arroz"], ["🐼", "El panda"], ["🧱", "La Gran Muralla"], "Es uno de los países con más personas del mundo."),
    JPN: F([138.5, 36.5], "Tokio", "Japonés", ["🍣", "El sushi"], ["🐒", "El mono de nieve"], ["🗻", "El monte Fuji"], "Es un país formado por muchas islas."),
    IND: F([79, 22], "Nueva Delhi", "Hindi, inglés y muchos más", ["🍛", "El curry"], ["🐅", "El tigre de Bengala"], ["🕌", "El Taj Mahal"], "Es el país con más personas del mundo."),
    AUS: F([134, -25], "Canberra", "Inglés", ["🥧", "El pastel de carne"], ["🦘", "El canguro y el koala"], ["🎭", "La Ópera de Sídney"], "Es un país y también una isla muy grande."),
    NZL: F([172.5, -42], "Wellington", "Inglés y maorí", ["🥝", "El kiwi (la fruta)"], ["🐦", "El kiwi (un ave que no vuela)"], ["🌋", "Sus montañas y volcanes"], "¡Hay más ovejas que personas!")
  };
  A.MAPA_FICHAS = FICHAS;
  const OCEANOS = [["Océano Pacífico", -135, 5], ["Océano Pacífico", 172, 22], ["Océano Atlántico", -38, 24], ["Océano Índico", 78, -28], ["Océano Ártico", -20, 80]];

  const geo = () => (A.MAPA_GEO && A.MAPA_GEO.paises) || [];
  const pais = (id) => geo().find((p) => p.id === id);
  const nombre = (id) => (pais(id) || {}).n || id;
  const nombreQ = (id) => (id === "PER" ? "el Perú" : nombre(id));
  A.MAPA_PAIS = pais;

  /* ================= EL JUEGO ================= */
  A.TIPOS.mapamundi = function (ex, ctx) {
    if (!geo().length) { ctx.cuerpo.append(el("p", { class: "nota" }, "No se pudo cargar el mapa.")); return; }
    const modo = ex.modo || "explorar";
    const VB0 = [0, 0, 1000, 456]; // mundo completo (hasta la Antártida)
    let vb = VB0.slice(), contAct = null, sel = null, anim = 0;
    const vistos = new Set();
    // objetivos del modo buscar: [{tipo:"pais"|"cont", id}]
    const objetivos = (ex.objetivos || []).slice();
    let iObj = 0;

    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", vb.join(" "));
    svg.setAttribute("class", "mapa-svg");
    svg.setAttribute("role", "group");
    svg.setAttribute("aria-label", "Mapa del mundo. Toca un continente y luego un país.");
    const mk = (tag, attrs, padre) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (padre) padre.append(e); return e; };
    const gMar = mk("g", {}, svg), gPaises = mk("g", {}, svg), gTxt = mk("g", {}, svg), gPins = mk("g", {}, svg);
    OCEANOS.forEach(([t, lo, la]) => { const [x, y] = xy(lo, la); const e = mk("text", { x, y, "text-anchor": "middle", class: "mar-txt", "font-size": "13" }, gMar); e.textContent = t; });
    // líneas de referencia: ecuador
    const [, yEc] = xy(0, 0);
    mk("line", { x1: 0, x2: 1000, y1: yEc, y2: yEc, stroke: "#ffffff", "stroke-width": ".8", "stroke-dasharray": "4 6", opacity: ".7", "vector-effect": "non-scaling-stroke" }, gMar);
    const elPais = {};
    geo().forEach((p) => {
      const e = mk("path", { d: p.d, class: "pais" + (p.id === "PER" ? " peru-p" : ""), fill: p.id === "PER" ? "#e63946" : CONT[p.c].c, "data-id": p.id, "data-c": p.c }, gPaises);
      if (modo !== "buscar") { const t = mk("title", {}, e); t.textContent = p.n; }
      elPais[p.id] = e;
    });
    const contTxt = {};
    Object.entries(CONT).forEach(([k, c]) => { const [x, y] = xy(...c.lbl); const t = mk("text", { x, y, "text-anchor": "middle", class: "cont-txt", "font-size": "16" }, gTxt); t.textContent = c.t; contTxt[k] = t; });
    // banderitas de los países con ficha
    const pins = {};
    Object.entries(FICHAS).forEach(([id, f]) => {
      const [x, y] = xy(...f.p);
      const g = mk("g", { class: "mapa-pin" + (id === "PER" ? " peru-pin" : ""), "data-id": id, tabindex: "0", role: "button", "aria-label": modo === "buscar" ? "Bandera" : nombre(id) }, gPins);
      const inner = mk("g", {}, g);
      inner.innerHTML = `<rect class="pin-bg" x="-17" y="-24" width="34" height="24" rx="3"/><g transform="translate(-15 -22)">${BANDERA[id] || ""}</g><path d="M-4 0L0 7L4 0Z" fill="#1b1b1b"/><text class="pin-nom" x="0" y="20" text-anchor="middle" font-size="11" font-weight="800" fill="#1b1b1b" paint-order="stroke" stroke="#fff" stroke-width="3">${nombre(id)}</text>`;
      pins[id] = { g, inner, x, y };
    });

    /* ---------- Zoom suave ---------- */
    const cajaCont = (k) => { const [lo1, la1, lo2, la2] = CONT[k].caja; const [x1, y1] = xy(lo1, la1), [x2, y2] = xy(lo2, la2); return ajustar([x1, y1, x2 - x1, y2 - y1]); };
    const ajustar = (b) => { // misma forma que el mapa (no se deforma)
      const r = VB0[2] / VB0[3];
      let [x, y, w, h] = b;
      if (w / h > r) { const nh = w / r; y -= (nh - h) / 2; h = nh; } else { const nw = h * r; x -= (nw - w) / 2; w = nw; }
      return [x, y, w, h];
    };
    function irA(dest) {
      cancelAnimationFrame(anim);
      const ini = vb.slice(), t0 = performance.now(), dur = A.ajustes().anim ? 650 * (A.ajustes().velElem === "lenta" ? 1.6 : 1) : 0;
      const paso = (t) => {
        const k = dur ? Math.min(1, (t - t0) / dur) : 1, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        vb = ini.map((v, i) => v + (dest[i] - v) * e);
        svg.setAttribute("viewBox", vb.join(" "));
        escalarPins();
        if (k < 1) anim = requestAnimationFrame(paso);
      };
      anim = requestAnimationFrame(paso);
    }
    function escalarPins() {
      const px = svg.clientWidth || 800;
      const u = vb[2] / px; // unidades del mapa por píxel
      const enMundo = !contAct;
      Object.entries(pins).forEach(([id, p]) => {
        const c = pais(id) ? pais(id).c : null;
        const ver = id === "PER" || (!enMundo && (c === contAct || (id === "RUS" && contAct === "asia")));
        p.g.style.display = ver ? "" : "none";
        const s = u * (enMundo ? 0.9 : px < 600 ? 0.85 : 1.15);
        p.g.setAttribute("transform", `translate(${p.x} ${p.y}) scale(${s.toFixed(4)})`);
        const nom = p.inner.querySelector(".pin-nom"); if (nom) nom.style.display = (enMundo && id !== "PER") || modo === "buscar" ? "none" : "";
      });
      Object.values(contTxt).forEach((t) => { t.style.display = enMundo && modo !== "buscar" ? "" : "none"; t.setAttribute("font-size", String(Math.max(14, 17 * u))); });
      gMar.querySelectorAll(".mar-txt").forEach((t) => t.setAttribute("font-size", String(Math.max(4, 14 * u))));
    }

    /* ---------- Panel: chips de continentes y ficha ---------- */
    const chips = el("div", { class: "mapa-barra", role: "group", "aria-label": "Continentes" });
    const bMundo = btn("🌎 Todo el mundo", () => verMundo(true), "mapa-chip todo");
    const bPeru = btn("📍 ¿Dónde está el Perú?", () => verPeru(), "mapa-chip peru");
    chips.append(bMundo, bPeru);
    const chipCont = {};
    Object.entries(CONT).forEach(([k, c]) => { const b = btn(c.t, () => tocarCont(k, true), "mapa-chip", { style: `background:${c.c}` }); chipCont[k] = b; chips.append(b); });
    const ficha = el("div", { class: "mapa-ficha", "aria-live": "polite" });
    const estado = el("p", { class: "mapa-pista" });
    const zona = el("div", { class: "mapa-zona" }, svg);
    ctx.cuerpo.append(el("div", { class: "mapa-juego" }, estado, zona, chips, ficha));

    const pintarEstado = () => {
      if (modo === "explorar") {
        const n = [...vistos].filter((id) => FICHAS[id]).length, meta = ex.meta || 3;
        estado.replaceChildren(el("span", {}, "🧭 Toca un continente y luego un país con bandera. "), el("span", { class: "mapa-vistos" }, "Países visitados: " + Math.min(n, meta) + " de " + meta));
      } else if (objetivos[iObj]) {
        const o = objetivos[iObj];
        estado.replaceChildren(el("span", {}, (objetivos.length > 1 ? "(" + (iObj + 1) + "/" + objetivos.length + ") " : "") + "🔎 " + preguntaDe(o)));
      }
    };
    const preguntaDe = (o) => o.tipo === "cont" ? "Toca el continente: " + CONT[o.id].t + "." : "¿Dónde está " + nombreQ(o.id) + "? Tócalo en el mapa.";

    function verMundo(hablar) {
      contAct = null; marcarCont(); irA(VB0);
      if (hablar) A.Sol.burbuja("Este es el mundo. Tiene 7 continentes. Toca uno para viajar.", "wave");
    }
    function marcarCont() {
      svg.classList.toggle("con-cont", !!contAct);
      geo().forEach((p) => elPais[p.id].classList.toggle("en-cont", p.c === contAct || (contAct === "asia" && p.id === "RUS")));
      Object.entries(chipCont).forEach(([k, b]) => b.classList.toggle("activo", k === contAct));
    }
    function verPeru() {
      tocarCont("sur", false);
      setTimeout(() => elegirPais("PER", true), A.ajustes().anim ? 500 : 0);
    }
    function tocarCont(k, hablar) {
      if (modo === "buscar" && objetivos[iObj] && objetivos[iObj].tipo === "cont" && !ctx.resuelto) {
        if (k !== objetivos[iObj].id) {
          // no se acerca: así puede probar otro continente enseguida
          geo().filter((p) => p.c === k).forEach((p) => { elPais[p.id].classList.add("brilla-p"); setTimeout(() => elPais[p.id].classList.remove("brilla-p"), 1200); });
          ctx.intento("Ese continente es " + CONT[k].t + ". Busca " + CONT[objetivos[iObj].id].t + ".");
          return;
        }
        acierto(CONT[k].t + ". " + CONT[k].dato);
      }
      contAct = k; marcarCont(); irA(cajaCont(k));
      if (hablar && !(modo === "buscar" && objetivos[iObj] && objetivos[iObj].tipo === "cont")) {
        mostrarCont(k);
        A.voz.hablar(CONT[k].t + ". " + CONT[k].dato);
      }
    }
    function mostrarCont(k) {
      const c = CONT[k];
      const lista = Object.keys(FICHAS).filter((id) => pais(id) && pais(id).c === k);
      ficha.style.setProperty("--c", c.c);
      ficha.replaceChildren(el("div", { class: "bandera", style: `height:4.8rem;background:${c.c};display:grid;place-items:center;font-size:2.6rem;border-radius:12px` }, "🌎"),
        el("h2", {}, c.t), el("p", { class: "cont-de" }, "Continente"),
        el("div", { class: "mapa-datos" }, el("div", { class: "mapa-dato" }, el("span", { class: "e" }, "💡"), el("div", {}, el("b", {}, "Dato"), c.dato)),
          lista.length ? el("div", { class: "mapa-dato" }, el("span", { class: "e" }, "🚩"), el("div", {}, el("b", {}, "Países para visitar"), lista.map(nombre).join(", "))) : null),
        el("div", { class: "fila-btns" }, btn("🔊 Escuchar", () => A.voz.hablar(c.t + ". " + c.dato, { forzar: true }), "btn sec chico")));
    }
    function elegirPais(id, hablar) {
      const p = pais(id); if (!p) return;
      if (sel && elPais[sel]) elPais[sel].classList.remove("sel");
      sel = id; elPais[id].classList.add("sel");
      if (contAct !== p.c && !(id === "RUS" && contAct === "asia")) { contAct = p.c; marcarCont(); irA(cajaCont(p.c)); }
      const f = FICHAS[id];
      vistos.add(id);
      if (pins[id]) pins[id].g.classList.add("visto");
      ficha.style.setProperty("--c", id === "PER" ? "#e63946" : CONT[p.c].c);
      if (!f) {
        ficha.replaceChildren(el("div", { class: "bandera", style: `height:4.8rem;background:${CONT[p.c].c};display:grid;place-items:center;font-size:2.4rem;border-radius:12px` }, "📍"),
          el("h2", {}, p.n), el("p", { class: "cont-de" }, "Está en " + CONT[p.c].t + "."),
          el("p", { style: "grid-column:1/-1;margin:.3rem 0 0" }, "Busca los países con bandera para ver su comida, sus animales y mucho más."));
        if (hablar) A.voz.hablar(p.n + ". Está en " + CONT[p.c].t + ".");
        return;
      }
      const dato = (e, b, t) => el("div", { class: "mapa-dato" }, el("span", { class: "e", "aria-hidden": "true" }, e), el("div", {}, el("b", {}, b), t));
      const lectura = `${p.n}. Está en ${CONT[p.c].t}. Su capital es ${f.cap}. Se habla ${f.idi.toLowerCase()}. Comida típica: ${f.com[1].toLowerCase()}. Un animal: ${f.ani[1].toLowerCase()}. Un lugar famoso: ${f.lug[1]}. ${f.dato}`;
      const bandera = el("div", { html: banderaSVG(id) });
      ficha.replaceChildren(bandera.firstChild || el("span"), el("h2", {}, p.n), el("p", { class: "cont-de" }, (id === "PER" ? "🏠 Aquí vivimos · " : "") + CONT[p.c].t),
        el("div", { class: "mapa-datos" },
          dato("🏛️", "Capital", f.cap), dato("🗣️", "Idioma", f.idi), dato(f.com[0], "Comida típica", f.com[1]),
          dato(f.ani[0], "Animal", f.ani[1]), dato(f.lug[0], "Lugar famoso", f.lug[1]), dato("💡", "¿Sabías que…?", f.dato)),
        el("div", { class: "fila-btns" }, btn("🔊 Escuchar todo", () => A.voz.hablar(lectura, { forzar: true }), "btn sec chico")));
      if (hablar) A.voz.hablar(p.n + ". " + f.dato);
    }

    function acierto(txt) {
      A.sfx.bien(); A.Sol.mover("cheer");
      iObj++;
      if (iObj >= objetivos.length) { ctx.correcto(txt); }
      else { ctx.parcial("¡Muy bien! Ahora: " + preguntaDe(objetivos[iObj])); pintarEstado(); A.voz.hablar(txt + " Ahora, " + preguntaDe(objetivos[iObj])); }
      pintarEstado();
    }

    /* ---------- Toques en el mapa ---------- */
    svg.addEventListener("click", (e) => {
      const pin = e.target.closest(".mapa-pin");
      const id = pin ? pin.dataset.id : e.target.dataset && e.target.dataset.id;
      if (!id) return;
      const p = pais(id); if (!p) return;
      A.sfx.toque();
      // En el mapa del mundo, el primer toque viaja al continente (salvo el Perú o una banderita)
      if (!contAct && !pin && id !== "PER") {
        if (modo === "buscar" && objetivos[iObj] && objetivos[iObj].tipo === "cont") return tocarCont(p.c === "europa" && id === "RUS" ? "europa" : p.c, false);
        return tocarCont(p.c, true);
      }
      if (modo === "buscar" && objetivos[iObj] && !ctx.resuelto) {
        const o = objetivos[iObj];
        if (o.tipo === "cont") return tocarCont(p.c, false);
        elegirPais(id, false);
        if (id === o.id) acierto("¡Encontraste " + p.n + "! " + (FICHAS[id] ? FICHAS[id].dato : ""));
        else ctx.intento("Ese país es " + p.n + ". Busca " + nombreQ(o.id) + ".");
        return;
      }
      elegirPais(id, true);
      if (modo === "explorar" && !ctx.resuelto) {
        const n = [...vistos].filter((q) => FICHAS[q]).length, meta = ex.meta || 3;
        pintarEstado();
        if (FICHAS[id]) {
          if (n >= meta) setTimeout(() => !ctx.resuelto && ctx.correcto("¡Visitaste " + meta + " países! Eres un gran viajero."), 900);
          else ctx.parcial("¡" + p.n + "! Te faltan " + (meta - n) + " países con bandera.");
        }
      }
    });
    svg.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.closest(".mapa-pin")) { e.preventDefault(); e.target.closest(".mapa-pin").dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
    const alCambiar = () => escalarPins();
    window.addEventListener("resize", alCambiar);
    ctx.alSalir(() => { window.removeEventListener("resize", alCambiar); cancelAnimationFrame(anim); });

    ctx.pistaFn = (n) => {
      if (modo === "explorar") { const id = Object.keys(FICHAS).find((q) => !vistos.has(q) && (!contAct || pais(q).c === contAct)) || "BRA"; elegirPais(id, false); pins[id] && pins[id].g.classList.add("visto"); A.Sol.decir("Mira: " + nombre(id) + ". Toca su bandera o su país.", "point"); return; }
      const o = objetivos[iObj]; if (!o) return;
      if (o.tipo === "cont") { const ids = geo().filter((p) => p.c === o.id).map((p) => p.id); ids.forEach((q) => { elPais[q].classList.add("brilla-p"); setTimeout(() => elPais[q].classList.remove("brilla-p"), 3500); }); A.Sol.decir(CONT[o.id].t + " es lo que brilla.", "point"); return; }
      const c = pais(o.id).c;
      if (n === 1) { A.Sol.decir(nombre(o.id) + " está en " + CONT[c].t + ".", "point"); if (contAct !== c) { contAct = c; marcarCont(); irA(cajaCont(c)); } return; }
      if (contAct !== c) { contAct = c; marcarCont(); irA(cajaCont(c)); }
      elPais[o.id].classList.add("brilla-p"); setTimeout(() => elPais[o.id].classList.remove("brilla-p"), 3500);
      A.Sol.decir("Mira el país que brilla: es " + nombre(o.id) + ".", "point");
    };

    // En «buscar» no se muestran los nombres (si no, sería solo leer)
    if (modo === "buscar") { zona.classList.add("sin-nombres"); chips.classList.add("solo-mundo"); }
    // Inicio
    requestAnimationFrame(escalarPins);
    pintarEstado();
    marcarCont();
    if (modo === "explorar") {
      ficha.style.setProperty("--c", "#e63946");
      ficha.replaceChildren(el("div", { html: banderaSVG("PER") }).firstChild, el("h2", {}, "El mapa del mundo"), el("p", { class: "cont-de" }, "El Perú es el país rojo 📍. ¡Ahí vivimos!"),
        el("p", { style: "grid-column:1/-1;margin:.3rem 0 0" }, "1. Toca un continente para viajar. 2. Toca un país con bandera para conocer su comida, sus animales y sus lugares."));
      setTimeout(() => A.Sol.burbuja("El Perú es el país rojo. Toca un continente para viajar.", "point"), 300);
    } else ficha.replaceChildren(el("p", { style: "grid-column:1/-1;margin:0" }, "Toca el mapa. Si no lo encuentras, toca 💡 Pista."));
    if (ex.inicio === "sur") { contAct = "sur"; vb = cajaCont("sur"); svg.setAttribute("viewBox", vb.join(" ")); marcarCont(); }
  };

  /* ================= BANCO DE EJERCICIOS ================= */
  const conFicha = () => Object.keys(FICHAS);
  const fx = (nv, f) => Object.assign(f, { nv });
  const vecinos = ["PER", "BRA", "ARG", "CHL", "COL", "ECU", "BOL", "VEN"];
  /** Preguntas con la bandera: ¿de qué país es?, comida, animal y continente */
  A.BANCOS.mapa_preguntas = () => {
    const ids = conFicha();
    const flag = (id) => () => el("div", { class: "preg-bandera", html: banderaSVG(id, "bandera-preg") });
    const preg = [];
    ids.forEach((id) => {
      const otros = A.sample(ids.filter((q) => q !== id), 2);
      preg.push(A.E("¿De qué país es esta bandera?", nombre(id), otros.map(nombre), { vis: flag(id), nv: vecinos.includes(id) ? [1, 2, 3] : [2, 3], clave: "b" + id, explica: "Es la bandera de " + nombre(id) + "." }));
      const f = FICHAS[id];
      const otrosC = A.sample(ids.filter((q) => q !== id && FICHAS[q].com[1] !== f.com[1]), 2);
      preg.push(A.E("¿Cuál es una comida típica de " + nombre(id) + "?", { t: f.com[0] + " " + f.com[1] }, otrosC.map((q) => ({ t: FICHAS[q].com[0] + " " + FICHAS[q].com[1] })), { vis: flag(id), nv: [2, 3], clave: "c" + id }));
      const otrosA = A.sample(ids.filter((q) => q !== id && FICHAS[q].ani[1] !== f.ani[1]), 2);
      preg.push(A.E("¿Qué animal vive en " + nombre(id) + "?", { t: f.ani[0] + " " + f.ani[1] }, otrosA.map((q) => ({ t: FICHAS[q].ani[0] + " " + FICHAS[q].ani[1] })), { vis: flag(id), nv: [2, 3], clave: "a" + id }));
      const c = pais(id) ? pais(id).c : "sur";
      const otrosK = A.sample(Object.keys(CONT).filter((k) => k !== c && k !== "antartida"), 2);
      preg.push(A.E("¿En qué continente está " + nombre(id) + "?", CONT[c].t, otrosK.map((k) => CONT[k].t), { vis: flag(id), nv: [2, 3], clave: "k" + id }));
    });
    return preg;
  };
  A.BANCOS.mapa_mundo = () => {
    const ids = conFicha();
    const buscarPaises = (lista, n) => ({ tipo: "mapamundi", modo: "buscar", objetivos: A.sample(lista, n).map((id) => ({ tipo: "pais", id })) });
    return [
      { tipo: "mapamundi", modo: "explorar", meta: 3, nv: 1, q: "Viaja por el mundo: visita 3 países con bandera." },
      fx(1, () => Object.assign({ q: "Encuentra los continentes.", clave: "bc1" }, { tipo: "mapamundi", modo: "buscar", objetivos: A.sample(["sur", "norte", "africa", "europa", "asia", "oceania"], 3).map((id) => ({ tipo: "cont", id })) })),
      { tipo: "mapamundi", modo: "buscar", nv: 1, objetivos: [{ tipo: "cont", id: "sur" }, { tipo: "pais", id: "PER" }], q: "¿Dónde está el Perú? Primero toca su continente." },
      { tipo: "mapamundi", modo: "explorar", meta: 5, nv: 2, q: "Viaja por el mundo: visita 5 países con bandera." },
      fx(2, () => Object.assign(buscarPaises(vecinos.filter((q) => q !== "PER"), 3), { q: "Busca países de América del Sur, nuestros vecinos.", inicio: "sur", clave: "bs2" })),
      fx(2, () => Object.assign({ tipo: "mapamundi", modo: "buscar", objetivos: A.sample(["sur", "norte", "africa", "europa", "asia", "oceania", "antartida"], 5).map((id) => ({ tipo: "cont", id })) }, { q: "Encuentra los continentes.", clave: "bc2" })),
      { tipo: "mapamundi", modo: "explorar", meta: 8, nv: 3, q: "La vuelta al mundo: visita 8 países con bandera." },
      fx(3, () => Object.assign(buscarPaises(ids.filter((q) => q !== "PER"), 4), { q: "Busca países en el mapa del mundo.", clave: "bp3" })),
      fx([2, 3], () => Object.assign(buscarPaises(ids.filter((q) => q !== "PER"), 3), { q: "Busca países en el mapa del mundo.", clave: "bp2" })),
    ];
  };
})();
