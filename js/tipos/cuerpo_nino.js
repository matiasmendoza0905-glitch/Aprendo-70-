/* =====================================================================
   APRENDO · tipos/cuerpo_nino.js
   «Toco mi cuerpo» con un niño dibujado (como la ficha «Mi cuerpo»):
   cabeza, ojos, orejas, nariz, boca, pecho, barriga, brazos, manos,
   piernas, rodillas y pies.
   - Cada parte del dibujo se puede tocar (no hay bolitas encimadas).
   - modo "tocar": se pide una parte. Si acierta, la parte brilla, sale su
     nombre con una línea y el niño salta y saluda. Si toca otra parte,
     se le dice con cariño qué parte tocó.
   - modo "explorar": los nombres están alrededor, como en la ficha.
     Se toca el dibujo o el nombre para escuchar para qué sirve.
   El modo "etiquetar" (arrastrar nombres) sigue usando el dibujo anterior.
   ===================================================================== */
(function () {
  "use strict";
  const A = window.A;
  const { el } = A;
  const NS = "http://www.w3.org/2000/svg";
  const DX = 80, DY = 12; // el niño se dibuja en el centro; los nombres van a los lados

  /* a: punto de la parte (coordenadas del niño) · tag: lado (i/d) y altura del nombre
     z: recuadro para la vista ampliada [x, y, ancho, alto] */
  const P = {
    cabeza: { t: "Cabeza", art: "la cabeza", d: "La cabeza protege el cerebro. ¡Con ella pensamos!", donde: "La cabeza está arriba de todo, donde está el pelo.", tag: ["i", 40], a: [150, 62], z: [110, 30, 180, 180] },
    ojos: { t: "Ojos", art: "un ojo", d: "Con los ojos vemos los colores y las cosas.", donde: "Los ojos están en la cara, debajo de las cejas.", tag: ["d", 92], a: [232, 124], z: [140, 92, 120, 70] },
    orejas: { t: "Orejas", art: "una oreja", d: "Con las orejas escuchamos la música y las voces.", donde: "Las orejas están a los dos lados de la cabeza.", tag: ["i", 124], a: [116, 130], z: [94, 92, 72, 78] },
    nariz: { t: "Nariz", art: "la nariz", d: "Con la nariz olemos y respiramos.", donde: "La nariz está en el centro de la cara.", tag: ["d", 146], a: [205, 153], z: [170, 128, 60, 52] },
    boca: { t: "Boca", art: "la boca", d: "Con la boca comemos, hablamos y sonreímos.", donde: "La boca está debajo de la nariz.", tag: ["d", 200], a: [220, 181], z: [162, 160, 76, 46] },
    pecho: { t: "Pecho", art: "el pecho", d: "Dentro del pecho están el corazón y los pulmones.", donde: "El pecho está debajo del cuello.", tag: ["d", 252], a: [228, 236], z: [140, 200, 120, 70], nv: [2, 3] },
    barriga: { t: "Barriga", art: "la barriga", d: "Dentro de la barriga está el estómago. ¡Ahí va la comida!", donde: "La barriga está en el centro del cuerpo, donde está el ombligo.", tag: ["d", 304], a: [216, 282], z: [140, 248, 120, 66] },
    brazos: { t: "Brazos", art: "un brazo", d: "Con los brazos cargamos cosas y damos abrazos.", donde: "Los brazos salen de los hombros, a los lados.", tag: ["i", 232], a: [134, 262], z: [60, 200, 150, 150] },
    manos: { t: "Manos", art: "una mano", d: "Con las manos agarramos, tocamos y saludamos.", donde: "Las manos están al final de los brazos.", tag: ["i", 326], a: [86, 338], z: [58, 300, 70, 72] },
    piernas: { t: "Piernas", art: "una pierna", d: "Con las piernas caminamos, corremos y saltamos.", donde: "Las piernas están debajo del short.", tag: ["d", 396], a: [234, 446], z: [140, 330, 120, 150] },
    rodillas: { t: "Rodillas", art: "una rodilla", d: "La rodilla dobla la pierna para sentarnos y saltar.", donde: "La rodilla está en la mitad de la pierna.", tag: ["i", 404], a: [160, 410], z: [130, 380, 140, 62], nv: [2, 3] },
    pies: { t: "Pies", art: "un pie", d: "Los pies nos sostienen para estar de pie.", donde: "Los pies están abajo de todo.", tag: ["d", 466], a: [252, 488], z: [120, 460, 160, 50] }
  };
  A.NINO_PARTES = P;
  /** "un ojo" → "el ojo" · "una mano" → "la mano" */
  const def = (k) => P[k].art.replace(/^una? /, (m) => (m === "un " ? "el " : "la "));
  const ese = (k) => (def(k).startsWith("el ") ? "Ese es " : "Esa es ") + def(k);
  const COLORES = ["#ff4d8d", "#ff8a00", "#f5b700", "#3dbb5c", "#1e9bd7", "#7b5cff", "#e0457b", "#00a99d", "#f06a2a", "#5c7cfa", "#c2410c", "#16a34a"];

  const PIEL = "#f7c9a3", PIEL_B = "#c98a62", PIEL_O = "#eeb088", PELO = "#6b3e1f", SHORT = "#2f7cf6";
  /** Dibujo del niño. Cada parte va en <g class="zona" data-k="..."> para poder tocarla. */
  function dibujoNino(uid) {
    const brazo = (s) => {
      // s = -1 lado izquierdo de la pantalla, 1 derecho
      const x = (v) => 200 + s * (200 - v);
      return `<g class="zona" data-k="brazos"><g class="brazo-${s < 0 ? "i" : "d"}">
        <path d="M${x(160)} 222 L${x(126)} 272 L${x(102)} 318" stroke="${PIEL_B}" stroke-width="31" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path d="M${x(160)} 222 L${x(126)} 272 L${x(102)} 318" stroke="${PIEL}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path d="M${x(132)} 268 q${s * -4} 6 ${s * -2} 10" stroke="${PIEL_B}" stroke-width="2" fill="none" opacity=".5"/></g></g>`;
    };
    const mano = (s) => {
      const x = (v) => 200 + s * (200 - v);
      return `<g class="zona" data-k="manos"><g class="mano-${s < 0 ? "i" : "d"}">
        <ellipse cx="${x(80)}" cy="342" rx="8" ry="15" transform="rotate(${s * 28} ${x(80)} 342)" fill="${PIEL}" stroke="${PIEL_B}" stroke-width="2.5"/>
        <ellipse cx="${x(89)}" cy="348" rx="7.5" ry="16" transform="rotate(${s * 10} ${x(89)} 348)" fill="${PIEL}" stroke="${PIEL_B}" stroke-width="2.5"/>
        <ellipse cx="${x(99)}" cy="349" rx="7.5" ry="15" transform="rotate(${s * -6} ${x(99)} 349)" fill="${PIEL}" stroke="${PIEL_B}" stroke-width="2.5"/>
        <ellipse cx="${x(108)}" cy="344" rx="7" ry="13" transform="rotate(${s * -20} ${x(108)} 344)" fill="${PIEL}" stroke="${PIEL_B}" stroke-width="2.5"/>
        <circle cx="${x(96)}" cy="331" r="17" fill="${PIEL}" stroke="${PIEL_B}" stroke-width="2.5"/>
        <ellipse cx="${x(114)}" cy="324" rx="7" ry="12" transform="rotate(${s * -50} ${x(114)} 324)" fill="${PIEL}" stroke="${PIEL_B}" stroke-width="2.5"/>
        <circle cx="${x(96)}" cy="333" r="24" fill="transparent" stroke="none"/></g></g>`;
    };
    const pierna = (s) => {
      const x = (v) => 200 + s * (200 - v);
      return `<g class="zona" data-k="piernas">
        <path d="M${x(172)} 330 L${x(168)} 408 L${x(166)} 472" stroke="${PIEL_B}" stroke-width="35" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path d="M${x(172)} 330 L${x(168)} 408 L${x(166)} 472" stroke="${PIEL}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>`;
    };
    const rodilla = (s) => {
      const x = (v) => 200 + s * (200 - v);
      return `<g class="zona" data-k="rodillas"><ellipse cx="${x(168)}" cy="408" rx="16" ry="14" fill="${PIEL_O}" stroke="${PIEL_B}" stroke-width="2"/>
        <path d="M${x(158)} 404 q10 -6 20 0" stroke="${PIEL_B}" stroke-width="2" fill="none" opacity=".7"/>
        <circle cx="${x(168)}" cy="408" r="19" fill="transparent"/></g>`;
    };
    const pie = (s) => {
      const x = (v) => 200 + s * (200 - v);
      return `<g class="zona" data-k="pies"><path d="M${x(178)} 470 Q${x(180)} 498 ${x(162)} 500 L${x(140)} 500 Q${x(126)} 498 ${x(132)} 488 Q${x(146)} 478 ${x(154)} 468 Z" fill="${PIEL}" stroke="${PIEL_B}" stroke-width="2.5" stroke-linejoin="round"/>
        ${[0, 1, 2, 3].map((i) => `<circle cx="${x(134 + i * 7)}" cy="${495 - i * 0.6}" r="3.2" fill="${PIEL_O}"/>`).join("")}</g>`;
    };
    const oreja = (s) => {
      const x = (v) => 200 + s * (200 - v);
      return `<g class="zona" data-k="orejas"><ellipse cx="${x(126)}" cy="130" rx="15" ry="21" fill="${PIEL}" stroke="${PIEL_B}" stroke-width="2.5"/>
        <path d="M${x(129)} 120 q${s * 8} 10 0 22" stroke="${PIEL_B}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <ellipse cx="${x(124)}" cy="130" rx="21" ry="27" fill="transparent"/></g>`;
    };
    const ojo = (s) => {
      const x = (v) => 200 + s * (200 - v);
      return `<g class="ojo-g"><ellipse cx="${x(170)}" cy="127" rx="14" ry="17" fill="#fff" stroke="#7a4a2a" stroke-width="2"/>
        <circle cx="${x(171)}" cy="130" r="10" fill="#6b3a17"/><circle cx="${x(171)}" cy="130" r="5" fill="#1b1b1b"/>
        <circle cx="${x(174)}" cy="125" r="3.4" fill="#fff"/></g>
        <path d="M${x(156)} 102 q${s * -14} -10 ${s * -28} -2" stroke="${PELO}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <circle cx="${x(170)}" cy="127" r="21" fill="transparent"/>`;
    };
    return `<svg viewBox="0 0 560 530" class="nino-svg" xmlns="${NS}" role="group" aria-label="Dibujo de un niño. Toca sus partes del cuerpo.">
  <defs>
    <radialGradient id="nf${uid}" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#fffbe9"/><stop offset="1" stop-color="#e3f3ff"/></radialGradient>
    <filter id="brillo${uid}" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#9cff00" flood-opacity="1"/></filter>
  </defs>
  <rect x="0" y="0" width="560" height="530" rx="28" fill="url(#nf${uid})"/>
  <g class="decor" aria-hidden="true">
    <path d="M60 470 q10 -14 20 0 q10 -14 20 0" stroke="#bfe3a5" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M470 470 q10 -14 20 0 q10 -14 20 0" stroke="#bfe3a5" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="280" cy="514" rx="120" ry="10" fill="#000" opacity=".07"/>
  </g>
  <g class="lineas" aria-hidden="true"></g>
  <g class="nino" id="nino${uid}" transform="translate(${DX} ${DY})">
   <g class="nino-salta">
    ${pierna(-1)}${pierna(1)}
    ${rodilla(-1)}${rodilla(1)}
    ${pie(-1)}${pie(1)}
    <g class="ropa" data-k="short"><path d="M144 300 Q200 290 256 300 L264 352 Q236 362 208 352 L200 334 L192 352 Q164 362 136 352 Z" fill="${SHORT}" stroke="#1d5bc4" stroke-width="3" stroke-linejoin="round"/>
      <path d="M146 306 Q200 297 254 306" stroke="#7fb0ff" stroke-width="4" fill="none"/></g>
    ${brazo(-1)}${brazo(1)}
    ${mano(-1)}${mano(1)}
    <g class="cuello" pointer-events="none"><rect x="186" y="186" width="28" height="34" rx="10" fill="${PIEL_O}"/></g>
    <g class="zona" data-k="pecho"><path d="M160 212 Q200 204 240 212 Q257 218 259 240 L257 258 L143 258 L141 240 Q143 218 160 212 Z" fill="${PIEL}" stroke="${PIEL_B}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M176 236 q8 6 16 0 M208 236 q8 6 16 0" stroke="${PIEL_B}" stroke-width="2" fill="none" opacity=".45"/></g>
    <g class="zona" data-k="barriga"><path d="M143 256 L257 256 L256 302 Q200 312 144 302 Z" fill="${PIEL}" stroke="${PIEL_B}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M145 257 L255 257" stroke="${PIEL}" stroke-width="5"/>
      <path d="M198 282 q2 4 4 0" stroke="${PIEL_B}" stroke-width="3" fill="none" stroke-linecap="round"/></g>
    ${oreja(-1)}${oreja(1)}
    <g class="zona" data-k="cabeza">
      <ellipse cx="200" cy="122" rx="76" ry="74" fill="${PIEL}" stroke="${PIEL_B}" stroke-width="2.5"/>
      <path d="M122 120 Q114 42 200 36 Q288 42 278 120 Q270 92 248 80 Q236 98 206 84 Q190 100 160 86 Q140 96 128 112 Z" fill="${PELO}" stroke="#4a2a12" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M170 50 q20 -12 46 -4" stroke="#8a5530" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="150" cy="160" r="11" fill="#ff8fa3" opacity=".55"/><circle cx="250" cy="160" r="11" fill="#ff8fa3" opacity=".55"/>
    </g>
    <g class="zona" data-k="ojos">${ojo(-1)}${ojo(1)}</g>
    <g class="zona" data-k="nariz"><path d="M196 142 Q200 136 204 142 L208 154 Q200 162 192 154 Z" fill="${PIEL_O}" stroke="${PIEL_B}" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="200" cy="151" r="15" fill="transparent"/></g>
    <g class="zona" data-k="boca"><path class="boca-p" d="M176 172 Q200 200 224 172 Q200 180 176 172 Z" fill="#d63a4a" stroke="#9e2233" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M190 186 Q200 192 210 186 Q204 182 196 182 Z" fill="#ff8fa3"/>
      <ellipse cx="200" cy="183" rx="30" ry="14" fill="transparent"/></g>
   </g>
  </g>
  <g class="chispas" aria-hidden="true"></g>
  <g class="etiquetas-nino"></g>
</svg>`;
  }

  let contador = 0;
  const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  const anterior = A.TIPOS.cuerpo;
  A.TIPOS.cuerpo = function (ex, ctx) {
    if (ex.modo === "etiquetar" || (ex.modo === "tocar" && !P[ex.parte])) return anterior(ex, ctx);
    const uid = "n" + (++contador);
    const explorar = ex.modo === "explorar";
    const partes = (ex.partes || Object.keys(P)).filter((k) => P[k]);
    const vistos = new Set();
    const fig = el("div", { class: "nino-fig" + (explorar ? " explorar" : " tocar") });
    fig.innerHTML = dibujoNino(uid);
    const svg = fig.querySelector("svg");
    const gLineas = svg.querySelector(".lineas"), gTags = svg.querySelector(".etiquetas-nino"), gChispas = svg.querySelector(".chispas");
    const salta = svg.querySelector(".nino-salta");

    // Panel de la derecha: lo que hay que hacer y lo que se aprendió
    const zoom = el("div", { class: "nino-zoom", "aria-hidden": "true" });
    const titulo = el("h2", { class: "nino-titulo" });
    const texto = el("p", { class: "nino-texto" });
    const info = el("div", { class: "nino-info", "aria-live": "polite" }, zoom, el("div", {}, titulo, texto));
    const pintarInicio = () => {
      zoom.replaceChildren(el("span", { class: "nino-dedo" }, "👆"));
      if (explorar) { titulo.textContent = "Toca el niño"; texto.textContent = "Toca una parte del cuerpo o su nombre para escuchar para qué sirve."; }
      else { titulo.textContent = "Toca " + P[ex.parte].art; texto.textContent = "Busca en el dibujo y tócala con un dedo."; }
    };
    pintarInicio();

    /** Vista ampliada de la parte (usa el mismo dibujo) */
    const ampliar = (k) => {
      const [x, y, w, h] = P[k].z;
      const m = Math.max(w, h);
      const s = svgEl("svg", { viewBox: `${x + DX - (m - w) / 2} ${y + DY - (m - h) / 2} ${m} ${m}`, class: "nino-zoom-svg" });
      s.append(svgEl("use", { href: "#nino" + uid }));
      zoom.replaceChildren(s);
    };

    /** Nombre al costado con una línea hasta la parte (como en la ficha) */
    const tags = {};
    const ponerTag = (k, i) => {
      const p = P[k], izq = p.tag[0] === "i", ty = p.tag[1], col = COLORES[i % COLORES.length];
      const ax = p.a[0] + DX, ay = p.a[1] + DY;
      const tx = izq ? 12 : 438, tw = 110, th = 40;
      const linea = svgEl("g", { class: "nino-linea", "data-k": k });
      linea.append(svgEl("path", { d: `M${izq ? tx + tw : tx} ${ty + th / 2} L${ax} ${ay}`, stroke: col, "stroke-width": "3", "stroke-dasharray": "2 6", "stroke-linecap": "round", fill: "none" }),
        svgEl("circle", { cx: ax, cy: ay, r: "6", fill: col, stroke: "#fff", "stroke-width": "2" }));
      gLineas.append(linea);
      const g = svgEl("g", { class: "nino-tag", "data-k": k, tabindex: explorar ? "0" : "-1", role: "button", "aria-label": p.t });
      g.append(svgEl("rect", { x: tx, y: ty, width: tw, height: th, rx: "20", fill: "#fff", stroke: col, "stroke-width": "3.5" }));
      const t = svgEl("text", { x: tx + tw / 2, y: ty + 27, "text-anchor": "middle", "font-size": "21", "font-weight": "800", fill: "#2b2440" });
      t.textContent = p.t;
      g.append(t);
      gTags.append(g);
      tags[k] = { linea, g, t, rect: g.firstChild, col };
    };
    partes.forEach(ponerTag);
    const mostrarTag = (k, estado) => {
      const tg = tags[k]; if (!tg) return;
      tg.linea.classList.add("ver"); tg.g.classList.add("ver");
      tg.g.classList.remove("ok", "casi"); if (estado) tg.g.classList.add(estado);
      tg.t.textContent = (estado === "ok" ? "✓ " : "") + P[k].t;
    };
    const ocultarTag = (k) => { const tg = tags[k]; if (!tg) return; tg.linea.classList.remove("ver"); tg.g.classList.remove("ver", "casi"); };

    const chispas = (k) => {
      if (!A.ajustes().anim) return;
      const [ax, ay] = P[k].a;
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const s = svgEl("text", { x: ax + DX, y: ay + DY, "font-size": "22", class: "nino-chispa", style: `--dx:${Math.cos(ang) * 46}px;--dy:${Math.sin(ang) * 46}px` });
        s.textContent = ["⭐", "✨", "💛"][i % 3];
        gChispas.append(s);
        setTimeout(() => s.remove(), 1100);
      }
    };
    const animar = (cls, ms) => { if (!A.ajustes().anim) return; fig.classList.remove(cls); void fig.offsetWidth; fig.classList.add(cls); setTimeout(() => fig.classList.remove(cls), ms); };
    const marcar = (k, cls, ms) => {
      svg.querySelectorAll(`.zona[data-k="${k}"]`).forEach((z) => { z.classList.add(cls); if (ms) setTimeout(() => z.classList.remove(cls), ms); });
    };

    const tocar = (k) => {
      if (ctx.resuelto || !P[k]) return;
      const p = P[k];
      if (explorar) {
        A.sfx.toque();
        vistos.add(k); marcar(k, "vista"); mostrarTag(k, "ok"); chispas(k); ampliar(k);
        titulo.textContent = p.t; texto.textContent = p.d;
        A.voz.hablar(p.t + ". " + p.d);
        animar("feliz", 700);
        if (vistos.size === partes.length) { animar("celebra", 1600); ctx.correcto("Conociste todas las partes del cuerpo."); }
        else ctx.parcial("¡Muy bien! Te faltan " + (partes.length - vistos.size) + ".");
        return;
      }
      if (k === ex.parte) {
        Object.keys(tags).forEach((q) => { if (q !== k) ocultarTag(q); });
        marcar(k, "vista"); mostrarTag(k, "ok"); chispas(k); ampliar(k);
        titulo.textContent = "¡" + p.t + "!"; texto.textContent = p.d;
        animar("celebra", 1600);
        ctx.correcto(p.t + ". " + p.d);
      } else {
        // Le decimos qué tocó: también así aprende
        mostrarTag(k, "casi"); marcar(k, "casi-z", 900);
        setTimeout(() => { if (!ctx.resuelto) ocultarTag(k); }, 2600);
        animar("duda", 600);
        ctx.intento(ese(k) + ". Busca " + P[ex.parte].art + ".");
      }
    };

    svg.querySelectorAll(".zona").forEach((z) => {
      const k = z.dataset.k;
      if (!partes.includes(k) && explorar) { z.classList.add("apagada"); return; }
      z.addEventListener("click", () => tocar(k));
    });
    svg.querySelectorAll(".nino-tag").forEach((g) => {
      const k = g.dataset.k;
      g.addEventListener("click", () => explorar && tocar(k));
      g.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && explorar) { e.preventDefault(); tocar(k); } });
    });
    // El short no es una parte del cuerpo: se avisa sin contar error
    const ropa = svg.querySelector(".ropa");
    if (ropa) ropa.addEventListener("click", () => { if (!ctx.resuelto) { A.Sol.burbuja("Eso es el short, la ropa. 🩳", "point"); animar("duda", 600); } });

    // En modo tocar, los nombres aparecen solo cuando se tocan
    if (explorar) partes.forEach((k) => mostrarTag(k));

    // Botones grandes para quien no puede tocar partes pequeñas del dibujo (teclado o lector de pantalla)
    const lista = el("details", { class: "nino-lista" }, el("summary", {}, "⌨️ Elegir con botones"),
      el("div", { class: "nino-ops", role: "group", "aria-label": "Partes del cuerpo" }, partes.map((k) => A.btn(P[k].t, () => tocar(k), "nino-op"))));
    const caja = el("div", { class: "nino-caja" }, fig, el("div", { class: "nino-lado" }, info, lista));
    ctx.cuerpo.append(caja);

    // Parpadeo y respiración suaves
    let tParpadeo = setInterval(() => { if (A.ajustes().anim) { fig.classList.add("parpadea"); setTimeout(() => fig.classList.remove("parpadea"), 220); } }, 3800);
    ctx.alSalir(() => clearInterval(tParpadeo));

    ctx.pistaFn = (n) => {
      const k = explorar ? partes.find((q) => !vistos.has(q)) : ex.parte;
      if (!k) return;
      if (n === 1 && !explorar) { A.Sol.decir(P[k].donde, "point"); return; }
      marcar(k, "brilla-z", 3500);
      A.Sol.decir(explorar ? "Toca lo que brilla: " + def(k) + "." : "Mira lo que brilla. " + P[k].donde, "point");
    };
  };
})();
