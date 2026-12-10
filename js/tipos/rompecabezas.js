/* =====================================================================
   APRENDO · tipos/rompecabezas.js
   Rompecabezas de verdad: piezas con pestañas y huecos que encajan.
   Se arrastran libremente por la mesa y se pegan solas cuando están
   cerca de su lugar. En los niveles altos (adolescentes y adultos)
   hay que girarlas: toca una pieza para girarla.
   También se juega con teclado: Tab elige la pieza, las flechas la
   mueven, R la gira y Enter la deja.
   ===================================================================== */
(function () {
  "use strict";
  const A = window.A;
  const { el, btn } = A;
  const NS = "http://www.w3.org/2000/svg";
  const U = 100, PAD = 32; // tamaño de una pieza y margen para las pestañas

  /* columnas x filas, cuánto se ve la imagen guía, si se muestran las siluetas y si hay que girar */
  const TAM = {
    ninos: { 1: { c: 2, f: 2, guia: .45, contorno: true }, 2: { c: 3, f: 3, guia: .35, contorno: true }, 3: { c: 4, f: 4, guia: .2, contorno: true } },
    adol: { 1: { c: 3, f: 3, guia: .3, contorno: true }, 2: { c: 4, f: 4, guia: .15 }, 3: { c: 5, f: 5, guia: 0, girar: true } },
    adultos: { 1: { c: 4, f: 4, guia: .25 }, 2: { c: 5, f: 5, guia: .1 }, 3: { c: 6, f: 6, guia: 0, girar: true } }
  };
  A.PUZZLE_TAM = TAM;

  /* Borde con pestaña: forma clásica, simétrica (así encaja en los dos sentidos) */
  const FORMA = [
    [[.35, 0], [.42, .04], [.39, .10]],
    [[.33, .22], [.42, .30], [.50, .30]],
    [[.58, .30], [.67, .22], [.61, .10]],
    [[.58, .04], [.65, 0], [1, 0]]
  ];
  function borde(p0, p1, t) {
    if (!t) return ` L${p1[0]} ${p1[1]}`;
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
    const nx = dy, ny = -dx; // normal hacia afuera (sentido horario)
    const q = ([u, v]) => (p0[0] + u * dx + v * t * nx).toFixed(1) + " " + (p0[1] + u * dy + v * t * ny).toFixed(1);
    return FORMA.map(([a, b, c]) => ` C${q(a)} ${q(b)} ${q(c)}`).join("");
  }
  function camino(top, der, abajo, izq) {
    return "M0 0" + borde([0, 0], [U, 0], top) + borde([U, 0], [U, U], der) + borde([U, U], [0, U], abajo) + borde([0, U], [0, 0], izq) + " Z";
  }

  A.TIPOS.rompecabezas = function (ex, ctx) {
    const nv = Math.min(3, Math.max(1, ex.nv || ctx.nivel || 1));
    const conf = Object.assign({}, (TAM[A.grupo] || TAM.ninos)[nv], ex.tam || {});
    const C = conf.c, F = conf.f, N = C * F, BW = C * U, BH = F * U;
    const uri = A.escenaURI(ex.escena);
    // pestañas al azar: h = bordes horizontales internos, v = verticales
    const h = A.rango(0, F - 2).map(() => A.rango(0, C - 1).map(() => (Math.random() < .5 ? 1 : -1)));
    const v = A.rango(0, F - 1).map(() => A.rango(0, C - 2).map(() => (Math.random() < .5 ? 1 : -1)));
    const forma = (r, c) => camino(r ? -h[r - 1][c] : 0, c < C - 1 ? v[r][c] : 0, r < F - 1 ? h[r][c] : 0, c ? -v[r][c - 1] : 0);

    // Mesa: tablero + zona de piezas (al lado en pantallas anchas, abajo en celulares)
    const ancho = (ctx.cuerpo.clientWidth || window.innerWidth) > 720;
    const M = 40; // margen
    const MW = ancho ? BW * 2 + M * 3 : BW + M * 2;
    const MH = ancho ? BH + M * 2 : BH * 2 + M * 3;
    const tab = { x: M, y: M };
    const zona = ancho ? { x: BW + M * 2, y: M, w: BW, h: BH } : { x: M, y: BH + M * 2, w: BW, h: BH };
    const pc = (x, w) => (x / w) * 100 + "%";

    const caja = el("div", { class: "rc-juego" });
    const mesa = el("div", { class: "rc-mesa", style: `aspect-ratio:${MW}/${MH}`, role: "application", "aria-label": "Mesa del rompecabezas de " + N + " piezas" });
    const fondo = document.createElementNS(NS, "svg");
    fondo.setAttribute("viewBox", `0 0 ${MW} ${MH}`); fondo.setAttribute("class", "rc-fondo"); fondo.setAttribute("aria-hidden", "true");
    let f = `<rect x='${tab.x - 10}' y='${tab.y - 10}' width='${BW + 20}' height='${BH + 20}' rx='14' class='rc-marco'/>`;
    f += `<image href='${uri}' x='${tab.x}' y='${tab.y}' width='${BW}' height='${BH}' preserveAspectRatio='xMidYMid slice' opacity='${conf.guia}'/>`;
    if (conf.contorno) for (let r = 0; r < F; r++) for (let c = 0; c < C; c++) f += `<path d='${forma(r, c)}' transform='translate(${tab.x + c * U} ${tab.y + r * U})' class='rc-silueta'/>`;
    f += `<rect x='${zona.x - 10}' y='${zona.y - 10}' width='${zona.w + 20}' height='${zona.h + 20}' rx='14' class='rc-zona'/>`;
    fondo.innerHTML = f;
    mesa.append(fondo);
    const contador = el("div", { class: "rc-contador", "aria-live": "polite" }, "0 / " + N);
    const verImg = el("img", { class: "rc-modelo", src: uri, alt: "Así debe quedar" });
    const barra = el("div", { class: "rc-barra" }, el("div", { class: "rc-modelo-caja" }, verImg, el("small", {}, "Modelo")), contador,
      conf.girar ? el("p", { class: "rc-nota" }, "🔄 Toca una pieza para girarla.") : el("p", { class: "rc-nota" }, "✋ Arrastra cada pieza a su lugar."));
    caja.append(barra, mesa);
    const foto = A.FOTOS && !A.ESCENAS[ex.escena] && A.FOTOS[ex.escena];
    if (foto) caja.append(el("p", { class: "rc-credito" }, foto.credito));
    ctx.cuerpo.append(caja);
    // Imagen nítida: la escena se pinta en grande (PNG de alta resolución) y reemplaza a la vista previa
    if (A.escenaNitida) A.escenaNitida(ex.escena).then((png) => { if (!png || !caja.isConnected) return; caja.querySelectorAll("image").forEach((i) => i.setAttribute("href", png)); verImg.src = png; });

    // Piezas
    const piezas = [];
    let z = 10, faltan = N;
    const S = U + PAD * 2;
    for (let r = 0; r < F; r++) for (let c = 0; c < C; c++) {
      const d = forma(r, c), id = "rc" + Math.random().toString(36).slice(2, 8);
      const s = document.createElementNS(NS, "svg");
      s.setAttribute("viewBox", `${-PAD} ${-PAD} ${S} ${S}`);
      s.setAttribute("class", "rc-pieza");
      s.setAttribute("tabindex", "0");
      s.setAttribute("role", "button");
      s.setAttribute("aria-label", "Pieza fila " + (r + 1) + ", columna " + (c + 1));
      s.innerHTML = `<defs><clipPath id='${id}'><path d='${d}'/></clipPath></defs>
        <g clip-path='url(#${id})'><rect x='${-PAD}' y='${-PAD}' width='${S}' height='${S}' fill='#fff'/><image href='${uri}' x='${-c * U}' y='${-r * U}' width='${BW}' height='${BH}' preserveAspectRatio='xMidYMid slice'/></g>
        <path d='${d}' class='rc-luz'/><path d='${d}' class='rc-borde'/>`;
      const p = { r, c, s, x: 0, y: 0, rot: 0, puesta: false, ox: tab.x + c * U - PAD, oy: tab.y + r * U - PAD };
      // repartir en la zona de piezas, un poco desordenadas
      p.x = zona.x - PAD + A.rnd(0, zona.w - U);
      p.y = zona.y - PAD + A.rnd(0, zona.h - U);
      if (conf.girar) p.rot = A.pick([0, 90, 180, 270]);
      s.style.width = pc(S, MW); s.style.height = pc(S, MH);
      piezas.push(p);
      mesa.append(s);
      s._p = p;
    }
    A.shuffle(piezas).forEach((p) => { p.s.style.zIndex = ++z; });
    const pintar = (p) => { p.s.style.left = pc(p.x, MW); p.s.style.top = pc(p.y, MH); p.s.style.transform = p.rot ? `rotate(${p.rot}deg)` : ""; };
    piezas.forEach(pintar);

    const UMBRAL = U * .28;
    function intentarPegar(p) {
      if (p.puesta) return;
      const cerca = Math.hypot(p.x - p.ox, p.y - p.oy) < UMBRAL;
      if (cerca && p.rot % 360 === 0) {
        p.x = p.ox; p.y = p.oy; p.puesta = true;
        p.s.classList.add("puesta"); p.s.setAttribute("tabindex", "-1"); p.s.style.zIndex = 2;
        p.s.setAttribute("aria-label", p.s.getAttribute("aria-label") + ", colocada");
        pintar(p); A.sfx.toque(); faltan--;
        contador.textContent = (N - faltan) + " / " + N;
        if (!faltan) {
          mesa.classList.add("completo");
          setTimeout(() => ctx.correcto("¡Armaste el rompecabezas de " + N + " piezas!"), 450);
        }
        return true;
      }
      if (cerca && p.rot % 360) { A.Sol.burbuja("Está en su lugar, pero gírala. Tócala para girar.", "point"); }
      // ¿la soltó sobre el tablero en un lugar que no es el suyo?
      const enTablero = p.x + S / 2 > tab.x && p.x + S / 2 < tab.x + BW && p.y + S / 2 > tab.y && p.y + S / 2 < tab.y + BH;
      if (enTablero && !cerca) { p.malos = (p.malos || 0) + 1; if (p.malos % 3 === 0) ctx.intento("Esa pieza va en otro lugar. Mira el dibujo de la pieza y el modelo."); }
      return false;
    }

    // Arrastre libre con el dedo o el mouse
    let arr = null;
    const aMesa = (e) => { const b = mesa.getBoundingClientRect(); return { x: ((e.clientX - b.left) / b.width) * MW, y: ((e.clientY - b.top) / b.height) * MH }; };
    mesa.addEventListener("pointerdown", (e) => {
      const s = e.target.closest(".rc-pieza"); if (!s || ctx.resuelto) return;
      const p = s._p; if (p.puesta) return;
      e.preventDefault();
      const m = aMesa(e);
      arr = { p, dx: m.x - p.x, dy: m.y - p.y, sx: e.clientX, sy: e.clientY, movio: false, id: e.pointerId };
      s.setPointerCapture(e.pointerId);
      s.style.zIndex = ++z; s.classList.add("arrastra");
    });
    mesa.addEventListener("pointermove", (e) => {
      if (!arr || e.pointerId !== arr.id) return;
      if (Math.hypot(e.clientX - arr.sx, e.clientY - arr.sy) > 6) arr.movio = true;
      if (!arr.movio) return;
      const m = aMesa(e);
      arr.p.x = Math.max(-PAD, Math.min(MW - S + PAD, m.x - arr.dx));
      arr.p.y = Math.max(-PAD, Math.min(MH - S + PAD, m.y - arr.dy));
      pintar(arr.p);
    });
    const fin = (e) => {
      if (!arr || e.pointerId !== arr.id) return;
      const { p, movio } = arr; arr = null;
      p.s.classList.remove("arrastra");
      if (!movio) { if (conf.girar) { p.rot = (p.rot + 90) % 360; pintar(p); A.sfx.toque(); } intentarPegar(p); return; }
      intentarPegar(p);
    };
    mesa.addEventListener("pointerup", fin);
    mesa.addEventListener("pointercancel", fin);

    // Teclado
    mesa.addEventListener("keydown", (e) => {
      const s = e.target.closest(".rc-pieza"); if (!s || ctx.resuelto) return;
      const p = s._p; if (p.puesta) return;
      const paso = U / 4;
      const mov = { ArrowLeft: [-paso, 0], ArrowRight: [paso, 0], ArrowUp: [0, -paso], ArrowDown: [0, paso] }[e.key];
      if (mov) { e.preventDefault(); p.x += mov[0]; p.y += mov[1]; s.style.zIndex = ++z; pintar(p); }
      else if ((e.key === "r" || e.key === "R") && conf.girar) { p.rot = (p.rot + 90) % 360; pintar(p); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!intentarPegar(p)) A.Sol.burbuja("Todavía no está en su lugar.", "point"); }
    });

    ctx.pistaFn = (n) => {
      const quedan = piezas.filter((p) => !p.puesta);
      if (!quedan.length) return;
      // primero las esquinas y los bordes, como se arma de verdad
      const borde = (p) => (p.r === 0 || p.c === 0 || p.r === F - 1 || p.c === C - 1);
      const p = quedan.find((q) => (q.r === 0 || q.r === F - 1) && (q.c === 0 || q.c === C - 1)) || quedan.find(borde) || quedan[0];
      p.s.style.zIndex = ++z;
      p.s.classList.add("brilla"); setTimeout(() => p.s.classList.remove("brilla"), 3000);
      if (n === 1) A.Sol.decir(borde(p) ? "Empieza por las esquinas y los bordes: son las piezas con un lado recto." : "Busca dónde encaja la pieza que brilla.", "point");
      else {
        const marca = document.createElementNS(NS, "rect");
        marca.setAttribute("x", p.ox + PAD); marca.setAttribute("y", p.oy + PAD); marca.setAttribute("width", U); marca.setAttribute("height", U);
        marca.setAttribute("class", "rc-marca"); fondo.append(marca); setTimeout(() => marca.remove(), 3000);
        if (n > 2 && p.rot) { p.rot = 0; pintar(p); }
        A.Sol.decir("La pieza que brilla va en el cuadro amarillo." + (conf.girar && p.rot ? " Recuerda girarla." : ""), "point");
      }
    };
    caja._puzzle = { piezas, intentarPegar, pintar, conf };
  };
})();
