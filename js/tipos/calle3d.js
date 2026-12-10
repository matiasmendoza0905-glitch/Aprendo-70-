/* =====================================================================
   APRENDO · tipos/calle3d.js
   Juego 3D «Cruzo la calle»: una calle de ciudad con pista, veredas,
   cruce peatonal, semáforo para autos y para peatones, botón para pedir paso,
   señales (paso peatonal, zona escolar, PARE, paradero) y autos, taxis,
   combis y mototaxis que frenan en rojo.
   Reglas que se aprenden: cruzar por el cruce peatonal, mirar a los dos lados,
   esperar la luz verde de peatones y esperar que pasen los autos donde
   no hay semáforo. No hay choques: los autos siempre frenan, y si la
   persona intenta cruzar mal, Sol la detiene y le explica.
   Cada usuario recorre misiones distintas: no se repiten hasta hacerlas todas.
   v6: hay una calle lateral con veredas y tiendas: se puede doblar la
   esquina y llegar a la tienda caminando con calma. Los controles ◀ ▶
   siguen a la pantalla (antes estaban al revés).
   ===================================================================== */
(function () {
  "use strict";
  const A = window.A;
  const { el, btn } = A;

  /* ---------------- Misiones por nivel ---------------- */
  const LUGARES = {
    bodega: { t: "BODEGA", ico: "🏪", color: "#e8b04b", txt: "la bodega" },
    farmacia: { t: "FARMACIA", ico: "💊", color: "#4caf50", txt: "la farmacia" },
    panaderia: { t: "PANADERÍA", ico: "🥖", color: "#d9825b", txt: "la panadería" },
    colegio: { t: "COLEGIO", ico: "🏫", color: "#5c7cfa", txt: "el colegio" },
    parque: { t: "PARQUE", ico: "🌳", color: "#66bb6a", txt: "el parque" },
    salud: { t: "CENTRO DE SALUD", ico: "🏥", color: "#4fc3f7", txt: "el centro de salud" },
    mercado: { t: "MERCADO", ico: "🧺", color: "#ff8a65", txt: "el mercado" },
    paradero: { t: "PARADERO", ico: "🚏", color: "#1e88e5", txt: "el paradero" }
  };
  /* Cada grupo tiene sus propias calles y dificultades.
     tramos: cuántos lugares hay que visitar (cada uno al otro lado de la calle: hay que cruzar cada vez).
     vel: rapidez de los autos. */
  const SEM = { x: 0, semaforo: true, boton: true };
  const TODOS = ["auto", "taxi", "combi", "mototaxi", "bus"];
  const CONFIGS = {
    ninos: {
      1: { carriles: 1, cruces: [SEM], autos: 4, tipos: ["auto", "auto", "taxi"], guia: true, vel: 0.75, tramos: 1, destinos: ["bodega", "panaderia", "parque_n", "farmacia"] },
      2: { carriles: 1, cruces: [SEM], autos: 6, tipos: ["auto", "taxi", "combi"], guia: true, vel: 0.85, tramos: 2, destinos: ["bodega", "panaderia", "colegio", "farmacia"] },
      3: { carriles: 1, cruces: [SEM, { x: -28, semaforo: false }], autos: 7, tipos: ["auto", "taxi", "combi"], guia: false, vel: 0.9, tramos: 2, pare: -42, destinos: ["colegio", "bodega", "mercado", "panaderia"] }
    },
    adol: {
      1: { carriles: 1, cruces: [SEM, { x: -28, semaforo: false }], autos: 7, tipos: ["auto", "taxi", "combi", "mototaxi"], guia: false, vel: 1, tramos: 2, pare: -42, destinos: ["colegio", "bodega", "farmacia", "mercado"] },
      2: { carriles: 2, cruces: [SEM], autos: 11, tipos: TODOS, guia: false, vel: 1, tramos: 2, pare: -42, escolar: true, destinos: ["colegio", "mercado", "farmacia", "salud"] },
      3: { carriles: 2, cruces: [SEM, { x: 30, semaforo: false }], autos: 13, tipos: TODOS, guia: false, vel: 1.1, tramos: 3, pare: -42, escolar: true, destinos: ["colegio", "mercado", "farmacia", "salud", "bodega"] }
    },
    adultos: {
      1: { carriles: 2, cruces: [SEM], autos: 11, tipos: TODOS, guia: false, vel: 1, tramos: 2, pare: -42, destinos: ["mercado", "farmacia", "salud", "bodega"] },
      2: { carriles: 2, cruces: [SEM, { x: -28, semaforo: false }], autos: 13, tipos: TODOS, guia: false, vel: 1.15, tramos: 2, pare: -42, escolar: true, destinos: ["salud", "mercado", "farmacia", "panaderia"] },
      3: { carriles: 2, cruces: [SEM, { x: -28, semaforo: false }, { x: 30, semaforo: false }], autos: 15, tipos: TODOS, guia: false, vel: 1.25, tramos: 3, pare: -42, escolar: true, cielo: "#f7c48f", destinos: ["salud", "mercado", "farmacia", "bodega", "panaderia"] }
    }
  };
  /* Arma una misión con sus lugares: norte, sur (paradero o parque), norte… */
  function crearMision(grupo, nv, cfg, hechas) {
    const libres = cfg.destinos.filter((d) => !hechas.includes(grupo + "-" + nv + "-" + d));
    const pool = libres.length ? libres : cfg.destinos;
    const d0 = A.pick(pool);
    const lejos = (x) => cfg.cruces.every((c) => Math.abs(c.x - x) > 6) && Math.abs(latX(cfg) - x) > 13 && Math.abs(x + 12) > 4;
    const xs = A.shuffle([-34, -22, -16, -9, 9, 14, 19, 24, 36].filter(lejos));
    // cada lugar lejos del anterior: hay que caminar y buscar el cruce peatonal
    const x0 = xs[0], x1 = xs.find((x) => Math.abs(x - x0) >= 15) ?? xs[1], x2 = xs.find((x) => x !== x0 && Math.abs(x - x1) >= 15) ?? xs[2];
    const tramos = [{ lado: 1, dest: d0 === "parque_n" ? "parque" : d0, x: x0 }];
    if (cfg.tramos >= 2) tramos.push({ lado: -1, dest: A.pick(["paradero", "parque"]), x: x1 });
    if (cfg.tramos >= 3) tramos.push({ lado: 1, dest: A.pick(cfg.destinos.filter((d) => d !== d0 && d !== "parque_n")), x: x2 });
    // A la vuelta de la esquina: la tienda está en la calle lateral (hay que doblar la esquina)
    const norteT = tramos.filter((t) => t.lado === 1 && t.dest !== "parque");
    if (norteT.length && Math.random() < (nv === 1 && grupo === "ninos" ? 0.5 : 0.6)) {
      const t = A.pick(norteT);
      t.lat = true; t.sd = A.pick([-1, 1]); t.zl = A.pick([7, 11, 15]); t.x = latX(cfg);
    }
    return { id: grupo + "-" + nv + "-" + d0, grupo, nv, tramos, reiniciar: !libres.length };
  }
  const CW = 4.4; // ancho del cruce peatonal
  const LW = 3.5, LL = 34; // calle lateral: media anchura y largo
  /** Dónde está la calle lateral (la que dobla en la esquina) */
  const latX = (cfg) => (cfg.pare != null ? cfg.pare : -30);
  const PARQUE = 20; // parque detrás de la vereda sur (ahí va la cámara)

  /* ---------------- Texturas pintadas ---------------- */
  function texturas(R) {
    const T = {};
    T.asfalto = R.textura(256, 256, (c, w, h) => { c.fillStyle = "#4a4d52"; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 60 + Math.random() * 40; c.fillStyle = `rgb(${v},${v + 2},${v + 6})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, true);
    // Vereda: adoquines color ladrillo colocados en trabado, para que NO se parezca al cruce peatonal (rayas blancas)
    T.vereda = R.textura(128, 128, (c, w, h) => {
      c.fillStyle = "#8f5a3c"; c.fillRect(0, 0, w, h); // junta
      const tonos = ["#c9835a", "#b9734d", "#d39169", "#c27b52"];
      for (let f = 0; f < 8; f++) for (let k = -1; k < 4; k++) {
        const x = k * 32 + (f % 2) * 16, y = f * 16;
        c.fillStyle = tonos[(f * 3 + k + 8) % 4]; c.fillRect(x + 1.5, y + 1.5, 29, 13);
      }
    }, true);
    // Cruce peatonal: franjas blancas anchas sobre fondo transparente (se ve el asfalto oscuro entre franjas)
    T.cebra = R.textura(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = "#ffffff"; for (let i = 0; i < 6; i++) c.fillRect(0, i * 42 + 6, w, 28); });
    T.pasto = R.textura(128, 128, (c, w, h) => { c.fillStyle = "#6fa84e"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = Math.random() < .5 ? "#5e9a40" : "#80b85c"; c.fillRect(Math.random() * w, Math.random() * h, 2, 3); } }, true);
    const fig = (c, x, y, s, col, camina) => {
      c.fillStyle = col;
      c.beginPath(); c.arc(x, y - 34 * s, 9 * s, 0, 7); c.fill();
      c.fillRect(x - 7 * s, y - 24 * s, 14 * s, 26 * s);
      c.lineWidth = 7 * s; c.strokeStyle = col; c.lineCap = "round";
      c.beginPath();
      if (camina) { c.moveTo(x - 3 * s, y); c.lineTo(x - 14 * s, y + 24 * s); c.moveTo(x + 3 * s, y); c.lineTo(x + 14 * s, y + 24 * s); c.moveTo(x - 5 * s, y - 20 * s); c.lineTo(x - 16 * s, y - 4 * s); c.moveTo(x + 5 * s, y - 20 * s); c.lineTo(x + 16 * s, y - 8 * s); }
      else { c.moveTo(x - 4 * s, y); c.lineTo(x - 4 * s, y + 24 * s); c.moveTo(x + 4 * s, y); c.lineTo(x + 4 * s, y + 24 * s); c.moveTo(x - 8 * s, y - 20 * s); c.lineTo(x - 9 * s, y); c.moveTo(x + 8 * s, y - 20 * s); c.lineTo(x + 9 * s, y); }
      c.stroke();
    };
    T.peatonRojo = R.textura(128, 128, (c, w, h) => { c.fillStyle = "#151515"; c.fillRect(0, 0, w, h); fig(c, 64, 70, 1.5, "#ff3b30", false); });
    T.peatonVerde = R.textura(128, 128, (c, w, h) => { c.fillStyle = "#151515"; c.fillRect(0, 0, w, h); fig(c, 64, 70, 1.5, "#34e07a", true); });
    T.peatonApagado = R.textura(128, 128, (c, w, h) => { c.fillStyle = "#151515"; c.fillRect(0, 0, w, h); fig(c, 64, 70, 1.5, "#333", true); });
    const senal = (pintar) => R.textura(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); pintar(c, w, h); });
    T.pare = senal((c) => { c.fillStyle = "#fff"; c.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + (i * Math.PI) / 4; c.lineTo(64 + 62 * Math.cos(a), 64 + 62 * Math.sin(a)); } c.fill(); c.fillStyle = "#c62828"; c.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + (i * Math.PI) / 4; c.lineTo(64 + 56 * Math.cos(a), 64 + 56 * Math.sin(a)); } c.fill(); c.fillStyle = "#fff"; c.font = "bold 34px Arial"; c.textAlign = "center"; c.fillText("PARE", 64, 76); });
    T.pasoPeatonal = senal((c) => { c.fillStyle = "#1565c0"; c.fillRect(4, 4, 120, 120); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(64, 14); c.lineTo(118, 112); c.lineTo(10, 112); c.closePath(); c.fill(); c.fillStyle = "#222"; for (let i = 0; i < 4; i++) c.fillRect(30 + i * 18, 98, 10, 10); fig(c, 64, 78, .9, "#222", true); });
    T.escolar = senal((c) => { c.fillStyle = "#ffd600"; c.beginPath(); c.moveTo(64, 2); c.lineTo(126, 64); c.lineTo(64, 126); c.lineTo(2, 64); c.closePath(); c.fill(); c.strokeStyle = "#222"; c.lineWidth = 4; c.stroke(); fig(c, 50, 64, .8, "#222", true); fig(c, 78, 68, .65, "#222", true); });
    T.velocidad = senal((c) => { c.fillStyle = "#fff"; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.strokeStyle = "#c62828"; c.lineWidth = 12; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.stroke(); c.fillStyle = "#111"; c.font = "bold 44px Arial"; c.textAlign = "center"; c.fillText("30", 64, 80); });
    T.paradero = senal((c) => { c.fillStyle = "#1565c0"; c.fillRect(4, 4, 120, 120); c.fillStyle = "#fff"; c.font = "bold 18px Arial"; c.textAlign = "center"; c.fillText("PARADERO", 64, 112); c.fillRect(30, 26, 68, 52); c.fillStyle = "#1565c0"; c.fillRect(36, 32, 56, 22); c.beginPath(); c.arc(44, 82, 7, 0, 7); c.arc(84, 82, 7, 0, 7); c.fill(); });
    T.fachada = (nombre, base, pisos, tienda) => R.textura(256, 256, (c, w, h) => {
      c.fillStyle = base; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 300; i++) { c.fillStyle = "rgba(0,0,0,.04)"; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
      const fh = h / (pisos + 1);
      for (let p = 0; p < pisos; p++) for (let v = 0; v < 3; v++) {
        const x = 22 + v * 78, y = 14 + p * fh;
        c.fillStyle = "#e8e2d4"; c.fillRect(x - 4, y - 4, 56, fh * .62 + 8);
        const g = c.createLinearGradient(x, y, x + 48, y + fh * .62); g.addColorStop(0, "#5c8db8"); g.addColorStop(1, "#a9cbe8");
        c.fillStyle = g; c.fillRect(x, y, 48, fh * .62);
        c.fillStyle = "#e8e2d4"; c.fillRect(x + 22, y, 4, fh * .62);
      }
      const yb = h - fh;
      if (tienda) {
        c.fillStyle = tienda; c.fillRect(0, yb - 4, w, 34);
        c.fillStyle = "#fff"; c.font = `bold ${nombre.length > 10 ? 22 : 28}px Arial`; c.textAlign = "center"; c.fillText(nombre, w / 2, yb + 23);
        c.fillStyle = "#3e2a1e"; c.fillRect(w / 2 - 28, yb + 34, 56, fh - 34);
        c.fillStyle = "#8fb5d3"; c.fillRect(18, yb + 42, 60, fh - 56); c.fillRect(w - 78, yb + 42, 60, fh - 56);
      } else {
        c.fillStyle = "#6d4c41"; c.fillRect(w / 2 - 24, yb + 20, 48, fh - 20);
        c.fillStyle = "#8fb5d3"; c.fillRect(28, yb + 28, 50, fh - 50); c.fillRect(w - 78, yb + 28, 50, fh - 50);
      }
    });
    T.parque = R.textura(256, 64, (c, w, h) => { c.fillStyle = "#2e7d32"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "bold 38px Arial"; c.textAlign = "center"; c.fillText("🌳 PARQUE", w / 2, 46); });
    T.taxi = R.textura(128, 64, (c, w, h) => { c.fillStyle = "#ffd600"; c.fillRect(0, 0, w, h); c.fillStyle = "#111"; c.font = "bold 34px Arial"; c.textAlign = "center"; c.fillText("TAXI", 64, 44); });
    T.ventanas = R.textura(256, 64, (c, w, h) => { c.fillStyle = "#e8eef3"; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.fillStyle = "#2f4a63"; c.fillRect(6 + i * 31, 10, 25, 30); } c.fillStyle = "#1565c0"; c.fillRect(0, 48, w, 10); });
    return T;
  }

  /* ---------------- Construcción de la ciudad ---------------- */
  function ciudad(R, T, cfg, variante) {
    const G = A.G3, N = G.nodo, raiz = N();
    const hw = cfg.carriles === 1 ? 3.6 : 7; // media anchura de la pista
    const sw = 3.2;                          // ancho de vereda
    const add = (o) => G.agregar(raiz, N(o));
    // suelo, pista, veredas
    add({ geo: R.plano(220, 220, 30, 30), tex: T.pasto, color: "#ffffff", pos: [0, -0.02, 0] });
    add({ geo: R.plano(170, hw * 2, 40, 4), tex: T.asfalto, color: "#ffffff", pos: [0, 0, 0] });
    const LX = latX(cfg);
    // vereda sur completa; la vereda norte se corta donde empieza la calle lateral
    const tramoVereda = (x1, x2, z) => {
      const w = x2 - x1, cx = (x1 + x2) / 2;
      add({ geo: R.caja(w, 0.18, sw, Math.max(1, Math.round(w / 2)), 2), tex: T.vereda, color: "#ffffff", pos: [cx, 0.09, z] });
      add({ geo: R.caja(w, 0.22, 0.3), color: "#6e6b66", pos: [cx, 0.11, Math.sign(z) * (hw + 0.14)] }); // sardinel (borde de la vereda), más oscuro
    };
    tramoVereda(-85, 85, -(hw + sw / 2));
    tramoVereda(-85, LX - LW, hw + sw / 2);
    tramoVereda(LX + LW, 85, hw + sw / 2);
    // calle lateral: pista, veredas a los dos lados y cruce peatonal en la esquina
    add({ geo: R.plano(LW * 2, LL + sw + 6, 2, 10), tex: T.asfalto, color: "#ffffff", pos: [LX, 0.006, hw + (LL + sw + 6) / 2] });
    for (const sd of [-1, 1]) {
      add({ geo: R.caja(sw, 0.18, LL, 2, Math.round(LL / 2)), tex: T.vereda, color: "#ffffff", pos: [LX + sd * (LW + sw / 2), 0.09, hw + sw + LL / 2] });
      add({ geo: R.caja(0.3, 0.22, LL), color: "#6e6b66", pos: [LX + sd * (LW + 0.14), 0.11, hw + sw + LL / 2] });
    }
    add({ geo: R.plano(sw - 0.4, LW * 2), tex: T.cebra, color: "#ffffff", pos: [LX, 0.02, hw + sw / 2], rot: [0, Math.PI / 2, 0] });
    add({ geo: R.plano(LW * 2, 0.4), color: "#f4f4f4", pos: [LX, 0.014, hw + sw + 0.6] }); // línea de parada
    senal(raiz, R, T.pare, LX + LW + 0.7, hw + sw + 1.2, Math.PI, 1.0);
    senal(raiz, R, T.pasoPeatonal, LX - LW - 0.7, hw + sw + 1.2, Math.PI / 2, 0.9);
    // líneas de la pista
    if (cfg.carriles === 1) {
      add({ geo: R.plano(170, 0.12), color: "#f2c418", pos: [0, 0.012, 0.1] });
      add({ geo: R.plano(170, 0.12), color: "#f2c418", pos: [0, 0.012, -0.1] });
    } else {
      add({ geo: R.caja(170, 0.25, 0.9), color: "#9e9a92", pos: [0, 0.12, 0] }); // berma central
      for (const s of [1, -1]) for (let x = -84; x < 84; x += 6) add({ geo: R.plano(3, 0.12), color: "#f4f4f4", pos: [x, 0.012, s * hw / 2] });
    }
    for (const s of [1, -1]) add({ geo: R.plano(170, 0.12), color: "#f4f4f4", pos: [0, 0.012, s * (hw - 0.25)] });
    // cruces peatonales
    cfg.cruces.forEach((c) => {
      // El cruce peatonal va de vereda a vereda (eje z) y sus franjas son paralelas a la pista (eje x)
      add({ geo: R.plano(CW, hw * 2), tex: T.cebra, color: "#ffffff", pos: [c.x, 0.02, 0] });
      // rampa de la vereda (rebaje), en color amarillo de accesibilidad
      for (const s of [1, -1]) add({ geo: R.caja(CW, 0.02, 0.9), color: "#f2c418", pos: [c.x, 0.19, s * (hw + 0.45)] });
      if (c.semaforo) {
        add({ geo: R.plano(0.4, hw - 0.3), color: "#f4f4f4", pos: [c.x - CW / 2 - 1.2, 0.015, (hw - 0.3) / 2] });
        add({ geo: R.plano(0.4, hw - 0.3), color: "#f4f4f4", pos: [c.x + CW / 2 + 1.2, 0.015, -(hw - 0.3) / 2] });
      } else {
        // señal de paso peatonal
        for (const s of [1, -1]) senal(raiz, R, T.pasoPeatonal, c.x + s * (CW / 2 + 0.8), s * (hw + 0.6), s > 0 ? Math.PI : 0, 1.0);
      }
    });
    // semáforos
    const luces = [];
    cfg.cruces.filter((c) => c.semaforo).forEach((c) => {
      // para autos que van hacia +x (carril norte) y hacia -x (carril sur)
      luces.push(semaforoAutos(raiz, R, c.x - CW / 2 - 1.4, hw + 0.7, -Math.PI / 2, "+"));
      luces.push(semaforoAutos(raiz, R, c.x + CW / 2 + 1.4, -hw - 0.7, Math.PI / 2, "-"));
      // para peatones: cada uno mira hacia la vereda de enfrente
      luces.push(semaforoPeaton(raiz, R, T, c.x + CW / 2 + 0.5, hw + 0.5, Math.PI));
      luces.push(semaforoPeaton(raiz, R, T, c.x - CW / 2 - 0.5, -hw - 0.5, 0, c.boton));
    });
    // edificios (los lugares de la misión en la vereda norte tienen su letrero)
    const norte = variante.tramos.filter((tr) => tr.lado === 1);
    const usados = variante.tramos.map((tr) => tr.dest);
    const otros = Object.keys(LUGARES).filter((k) => !usados.includes(k) && k !== "paradero" && k !== "parque");
    const colores = ["#f3d9b1", "#d6e6f2", "#f6c6c6", "#e8d8f0", "#cfe8cf", "#f5e1a4", "#e0d4c4"];
    for (const s of [1, -1]) {
      let x = -80;
      while (x < 80) {
        const w = 8 + Math.random() * 5, h = 6 + Math.random() * 7, d = 8;
        const cx = x + w / 2;
        const trDest = s === 1 ? norte.find((tr) => !tr.pos && !tr.lat && Math.abs(cx - tr.x) < w / 2 + 0.5) : null;
        const esDest = !!trDest;
        const lugarDest = trDest ? LUGARES[trDest.dest] : null;
        const cerca = cfg.cruces.some((c) => Math.abs(cx - c.x) < w / 2 + 2.5) || (s === 1 && Math.abs(cx - LX) < w / 2 + LW + sw + 1);
        if (!(s === 1 && Math.abs(cx - LX) < w / 2 + LW + sw + 0.3)) {
          const tienda = esDest ? lugarDest : Math.random() < 0.45 ? LUGARES[A.pick(otros)] : null;
          const col = esDest ? "#fff3e0" : A.pick(colores);
          const pisos = Math.max(1, Math.round(h / 3.2));
          const atras = s > 0 ? 0 : PARQUE; // en el lado sur hay un parque entre la vereda y las casas
          const z = s * (hw + sw + atras + d / 2);
          add({ geo: R.caja(w, h, d), color: col, pos: [cx, h / 2, z] });
          add({ geo: R.panel(w - 0.2, h - 0.1), tex: T.fachada(tienda ? tienda.t : "", col, pisos, tienda ? tienda.color : null), color: "#ffffff", pos: [cx, h / 2, s * (hw + sw + atras - 0.02)], rot: [0, s > 0 ? Math.PI : 0, 0] });
          add({ geo: R.caja(w + 0.3, 0.3, d + 0.3), color: "#8f8a80", pos: [cx, h + 0.15, z] });
          if (esDest) trDest.pos = { x: cx, z: hw + sw - 0.9 };
        }
        // árboles y postes en la vereda de enfrente; en el lado sur, árboles al fondo del parque
        if (s > 0) {
          if (!cerca && Math.random() < 0.55) arbol(raiz, R, cx + w / 2 - 1, hw + 1.0);
          else if (!cerca && Math.random() < 0.4) poste(raiz, R, cx, hw + 0.5);
        } else if (Math.random() < 0.7) arbol(raiz, R, cx, -(hw + sw + PARQUE - 2));
        x += w + 0.4;
      }
    }
    // edificios y tiendas a los dos lados de la calle lateral (sus puertas miran a esa calle)
    const lat = variante.tramos.filter((tr) => tr.lat);
    for (const sd of [-1, 1]) {
      let z = hw + sw + 0.3;
      while (z < hw + sw + LL - 4) {
        const w = 7 + Math.random() * 3, h = 6 + Math.random() * 6, d = 8;
        const cz = z + w / 2;
        const trDest = lat.find((tr) => !tr.pos && tr.sd === sd && Math.abs(hw + sw + tr.zl - cz) < w / 2 + 0.5);
        const lugarDest = trDest ? LUGARES[trDest.dest] : null;
        const tienda = lugarDest || (Math.random() < 0.5 ? LUGARES[A.pick(otros)] : null);
        const col = trDest ? "#fff3e0" : A.pick(colores);
        const pisos = Math.max(1, Math.round(h / 3.2));
        add({ geo: R.caja(d, h, w), color: col, pos: [LX + sd * (LW + sw + d / 2), h / 2, cz] });
        add({ geo: R.panel(w - 0.2, h - 0.1), tex: T.fachada(tienda ? tienda.t : "", col, pisos, tienda ? tienda.color : null), color: "#ffffff", pos: [LX + sd * (LW + sw - 0.02), h / 2, cz], rot: [0, sd > 0 ? -Math.PI / 2 : Math.PI / 2, 0] });
        add({ geo: R.caja(d + 0.3, 0.3, w + 0.3), color: "#8f8a80", pos: [LX + sd * (LW + sw + d / 2), h + 0.15, cz] });
        if (trDest) { trDest.pos = { x: LX + sd * (LW + sw - 0.9), z: cz }; trDest.zl = cz - hw - sw; }
        z += w + 0.4;
      }
    }
    lat.forEach((tr) => { if (!tr.pos) tr.pos = { x: LX + tr.sd * (LW + sw - 0.9), z: hw + sw + tr.zl }; });
    if (cfg.escolar) { senal(raiz, R, T.escolar, 20, -hw - 0.6, 0, 1.0); senal(raiz, R, T.velocidad, 24, -hw - 0.6, 0, 0.9); }
    // paradero de adorno en la avenida
    const paradero = (px, s) => {
      senal(raiz, R, T.paradero, px + 2.2, s * (hw + 0.6), s > 0 ? Math.PI : 0, 1.0);
      add({ geo: R.caja(4, 0.12, 1.4), color: "#1e88e5", pos: [px, 2.6, s * (hw + 2.4)] });
      for (const dx of [-1.8, 1.8]) add({ geo: R.cilindro(0.06, 2.5), color: "#546e7a", pos: [px + dx, 1.4, s * (hw + 2.6)] });
      add({ geo: R.caja(3.2, 0.12, 0.5), color: "#8d6e63", pos: [px, 0.6, s * (hw + 2.6)] });
    };
    if (cfg.carriles === 2) paradero(-12, 1);
    // lugares de la vereda sur: paradero o entrada del parque
    variante.tramos.filter((tr) => tr.lado === -1).forEach((tr) => {
      if (tr.dest === "paradero") paradero(tr.x, -1);
      else { // arco de entrada al parque
        for (const dx of [-1.6, 1.6]) add({ geo: R.cilindro(0.12, 3), color: "#2e7d32", pos: [tr.x + dx, 1.5, -(hw + sw + 0.4)] });
        add({ geo: R.panel(3.6, 0.8), tex: T.parque, color: "#ffffff", pos: [tr.x, 3.2, -(hw + sw + 0.4)], dobleCara: true });
      }
      tr.pos = { x: tr.x, z: -(hw + sw - 0.9) };
    });
    variante.tramos.forEach((tr) => { if (!tr.pos) tr.pos = { x: tr.x, z: tr.lado * (hw + sw - 0.9) }; });

    // calle lateral extra en los niveles con más calles
    if (cfg.tramos >= 3) {
      add({ geo: R.plano(7, 20, 2, 6), tex: T.asfalto, color: "#ffffff", pos: [48, 0.005, hw + 10] });
      add({ geo: R.plano(7, 0.4), color: "#f4f4f4", pos: [48, 0.014, hw + 0.8] });
      senal(raiz, R, T.pare, 52.1, hw + 1.4, Math.PI, 1.0);
    }
    const destino = variante.tramos[0].pos;
    // marca de destino: anillo y flecha que brillan
    const marca = add({ pos: [destino.x, 0, destino.z] });
    G.agregar(marca, N({ geo: R.cilindro(1.1, 0.06, 24), color: "#ffd54f", emis: 0.9, pos: [0, 0.22, 0] }));
    const flecha = G.agregar(marca, N({ pos: [0, 3.2, 0] }));
    G.agregar(flecha, N({ geo: R.caja(0.35, 0.9, 0.35), color: "#ffb300", emis: 0.8, pos: [0, 0.45, 0] }));
    G.agregar(flecha, N({ geo: R.caja(0.9, 0.35, 0.35), color: "#ffb300", emis: 0.8, pos: [0, -0.05, 0], rot: [0, 0, Math.PI / 4] }));
    return { raiz, hw, sw, luces, destino, marca, flecha, LX };
  }
  function arbol(raiz, R, x, z) {
    const G = A.G3, t = G.agregar(raiz, G.nodo({ pos: [x, 0, z] }));
    G.agregar(t, G.nodo({ geo: R.caja(1.1, 0.25, 1.1), color: "#7a6a58", pos: [0, 0.3, 0] }));
    G.agregar(t, G.nodo({ geo: R.cilindro(0.16, 2.6), color: "#6d4c2f", pos: [0, 1.4, 0] }));
    const v = A.pick(["#3f8f3a", "#4f9d45", "#2e7d32"]);
    G.agregar(t, G.nodo({ geo: R.esfera(1.25), color: v, pos: [0, 3.2, 0] }));
    G.agregar(t, G.nodo({ geo: R.esfera(0.9), color: v, pos: [0.6, 2.7, 0.3] }));
  }
  function poste(raiz, R, x, z) {
    const G = A.G3, p = G.agregar(raiz, G.nodo({ pos: [x, 0, z] }));
    G.agregar(p, G.nodo({ geo: R.cilindro(0.08, 5), color: "#5f6a72", pos: [0, 2.5, 0] }));
    G.agregar(p, G.nodo({ geo: R.caja(0.4, 0.15, 1.2), color: "#5f6a72", pos: [0, 5, -Math.sign(z) * 0.5] }));
    G.agregar(p, G.nodo({ geo: R.caja(0.3, 0.06, 0.5), color: "#fff6c8", emis: 0.6, pos: [0, 4.92, -Math.sign(z) * 0.9] }));
  }
  function senal(raiz, R, tex, x, z, rotY, esc) {
    const G = A.G3, s = G.agregar(raiz, G.nodo({ pos: [x, 0, z], rot: [0, rotY, 0] }));
    G.agregar(s, G.nodo({ geo: R.cilindro(0.06, 2.4), color: "#9aa3aa", pos: [0, 1.2, -0.05] }));
    G.agregar(s, G.nodo({ geo: R.panel(1.0 * esc, 1.0 * esc), tex, color: "#ffffff", pos: [0, 2.6, 0.02], dobleCara: true }));
  }
  function semaforoAutos(raiz, R, x, z, rotY, sentido) {
    const G = A.G3, s = G.agregar(raiz, G.nodo({ pos: [x, 0, z], rot: [0, rotY, 0] }));
    G.agregar(s, G.nodo({ geo: R.cilindro(0.09, 3.6), color: "#3a3f44", pos: [0, 1.8, 0] }));
    G.agregar(s, G.nodo({ geo: R.caja(0.5, 1.4, 0.35), color: "#1b1d20", pos: [0, 3.9, 0] }));
    const luz = (col, y) => G.agregar(s, G.nodo({ geo: R.esfera(0.15, 10), color: col, pos: [0, y, 0.2] }));
    return { tipo: "autos", sentido, rojo: luz("#ff3b30", 4.35), ambar: luz("#ffb300", 3.9), verde: luz("#2ee07a", 3.45) };
  }
  function semaforoPeaton(raiz, R, T, x, z, rotY, boton) {
    const G = A.G3, s = G.agregar(raiz, G.nodo({ pos: [x, 0, z], rot: [0, rotY, 0] }));
    G.agregar(s, G.nodo({ geo: R.cilindro(0.08, 2.9), color: "#3a3f44", pos: [0, 1.45, 0] }));
    G.agregar(s, G.nodo({ geo: R.caja(0.62, 0.62, 0.3), color: "#1b1d20", pos: [0, 2.95, 0] }));
    const pantalla = G.agregar(s, G.nodo({ geo: R.panel(0.5, 0.5), tex: T.peatonRojo, color: "#ffffff", emis: 0.7, pos: [0, 2.95, 0.16] }));
    let b = null;
    if (boton) {
      // el botón mira hacia la vereda, donde espera la persona
      G.agregar(s, G.nodo({ geo: R.caja(0.22, 0.32, 0.14), color: "#ffd600", pos: [0, 1.15, -0.12] }));
      b = G.agregar(s, G.nodo({ geo: R.esfera(0.06, 8), color: "#c62828", pos: [0, 1.1, -0.2] }));
    }
    return { tipo: "peaton", pantalla, boton: b };
  }

  /* ---------------- Vehículos ---------------- */
  const COLORES_AUTO = ["#d32f2f", "#1976d2", "#eeeeee", "#424242", "#7cb342", "#8e24aa", "#ff7043", "#90a4ae"];
  function vehiculo(R, T, tipo) {
    const G = A.G3, N = G.nodo, v = N(), add = (o) => G.agregar(v, N(o));
    let largo = 4.2, ruedas = [];
    const rueda = (x, z, r = 0.36) => { const n = add({ geo: R.cilindro(r, 0.28, 12), color: "#1c1c1c", pos: [x, r, z], rot: [Math.PI / 2, 0, 0] }); ruedas.push(n); };
    const vidrio = "#2c4a66";
    if (tipo === "auto" || tipo === "taxi") {
      const col = tipo === "taxi" ? "#ffd600" : A.pick(COLORES_AUTO);
      add({ geo: R.caja(4.2, 0.75, 1.8), color: col, pos: [0, 0.72, 0] });
      add({ geo: R.caja(2.3, 0.62, 1.62), color: col, pos: [-0.25, 1.4, 0] });
      add({ geo: R.caja(2.0, 0.5, 1.66), color: vidrio, pos: [-0.25, 1.42, 0] });
      add({ geo: R.caja(0.05, 0.5, 1.4), color: vidrio, pos: [0.92, 1.42, 0], rot: [0, 0, -0.5] });
      if (tipo === "taxi") add({ geo: R.panel(0.8, 0.3), tex: T.taxi, color: "#ffffff", pos: [-0.25, 1.9, 0], rot: [0, Math.PI / 2, 0], dobleCara: true });
      [-1.35, 1.35].forEach((x) => [-0.85, 0.85].forEach((z) => rueda(x, z)));
    } else if (tipo === "combi") {
      largo = 5.2;
      add({ geo: R.caja(5.2, 1.9, 2.0), color: "#f5f5f5", pos: [0, 1.35, 0] });
      add({ geo: R.panel(4.6, 0.7), tex: T.ventanas, color: "#ffffff", pos: [0, 1.7, 1.01] });
      add({ geo: R.panel(4.6, 0.7), tex: T.ventanas, color: "#ffffff", pos: [0, 1.7, -1.01], rot: [0, Math.PI, 0] });
      add({ geo: R.caja(0.05, 0.8, 1.7), color: vidrio, pos: [2.61, 1.7, 0] });
      add({ geo: R.caja(5.22, 0.25, 2.02), color: "#e53935", pos: [0, 0.75, 0] });
      [-1.7, 1.7].forEach((x) => [-0.9, 0.9].forEach((z) => rueda(x, z, 0.4)));
    } else if (tipo === "bus") {
      largo = 9;
      add({ geo: R.caja(9, 2.6, 2.4), color: "#1e88e5", pos: [0, 1.75, 0] });
      add({ geo: R.panel(8.2, 0.9), tex: T.ventanas, color: "#ffffff", pos: [0, 2.2, 1.21] });
      add({ geo: R.panel(8.2, 0.9), tex: T.ventanas, color: "#ffffff", pos: [0, 2.2, -1.21], rot: [0, Math.PI, 0] });
      add({ geo: R.caja(0.05, 1.3, 2.1), color: vidrio, pos: [4.51, 2.2, 0] });
      [-3, 3].forEach((x) => [-1.05, 1.05].forEach((z) => rueda(x, z, 0.5)));
    } else if (tipo === "mototaxi") {
      largo = 2.8;
      add({ geo: R.caja(1.6, 0.6, 1.3), color: "#c62828", pos: [-0.4, 0.75, 0] });
      add({ geo: R.caja(1.7, 0.08, 1.5), color: "#b71c1c", pos: [-0.4, 1.95, 0] });
      [[-1.2, 0.65], [-1.2, -0.65], [0.3, 0.65], [0.3, -0.65]].forEach(([x, z]) => add({ geo: R.cilindro(0.04, 1.2), color: "#333", pos: [x, 1.35, z] }));
      add({ geo: R.caja(0.9, 0.3, 0.25), color: "#424242", pos: [0.75, 0.75, 0] });
      add({ geo: R.cilindro(0.03, 0.8), color: "#222", pos: [1.05, 1.15, 0], rot: [Math.PI / 2, 0, 0] });
      rueda(1.15, 0, 0.3); rueda(-0.6, 0.6, 0.3); rueda(-0.6, -0.6, 0.3);
    }
    // faros y luces traseras
    add({ geo: R.caja(0.05, 0.18, 0.3), color: "#fff8d0", emis: 0.9, pos: [largo / 2 + 0.01, 0.85, 0.6] });
    add({ geo: R.caja(0.05, 0.18, 0.3), color: "#fff8d0", emis: 0.9, pos: [largo / 2 + 0.01, 0.85, -0.6] });
    add({ geo: R.caja(0.05, 0.16, 0.28), color: "#ff1744", emis: 0.7, pos: [-largo / 2 - 0.01, 0.85, 0.6] });
    add({ geo: R.caja(0.05, 0.16, 0.28), color: "#ff1744", emis: 0.7, pos: [-largo / 2 - 0.01, 0.85, -0.6] });
    add({ geo: R.plano(largo + 0.4, 2.2), color: "#000000", alfa: 0.25, pos: [0, 0.03, 0] }); // sombra
    return { nodo: v, largo, ruedas };
  }

  /* ---------------- Personaje ---------------- */
  function persona(R) {
    const G = A.G3, N = G.nodo, p = N(), add = (par, o) => G.agregar(par, N(o));
    const piel = "#e2a77f";
    add(p, { geo: R.plano(1.0, 1.0), color: "#000000", alfa: 0.28, pos: [0, 0.02, 0] });
    const piernas = [-0.14, 0.14].map((x) => { const pv = add(p, { pos: [x, 0.78, 0] }); add(pv, { geo: R.caja(0.2, 0.72, 0.22), color: "#283593", pos: [0, -0.36, 0] }); add(pv, { geo: R.caja(0.22, 0.12, 0.34), color: "#f5f5f5", pos: [0, -0.72, 0.05] }); return pv; });
    add(p, { geo: R.caja(0.56, 0.62, 0.32), color: "#f5f5f5", pos: [0, 1.1, 0] });
    add(p, { geo: R.caja(0.58, 0.18, 0.34), color: "#283593", pos: [0, 0.82, 0] });
    add(p, { geo: R.caja(0.46, 0.5, 0.2), color: "#e53935", pos: [0, 1.12, -0.25] }); // mochila
    const brazos = [-0.36, 0.36].map((x) => { const pv = add(p, { pos: [x, 1.36, 0] }); add(pv, { geo: R.caja(0.15, 0.55, 0.16), color: "#f5f5f5", pos: [0, -0.18, 0] }); add(pv, { geo: R.caja(0.13, 0.2, 0.14), color: piel, pos: [0, -0.52, 0] }); return pv; });
    const cabeza = add(p, { pos: [0, 1.66, 0] });
    add(cabeza, { geo: R.esfera(0.25, 14), color: piel, pos: [0, 0, 0] });
    add(cabeza, { geo: R.esfera(0.265, 14), color: "#3e2723", pos: [0, 0.06, -0.04], esc: [1, 0.85, 1] });
    [-0.09, 0.09].forEach((x) => add(cabeza, { geo: R.esfera(0.035, 6), color: "#111111", pos: [x, 0.02, 0.23] }));
    return { nodo: p, piernas, brazos, cabeza };
  }

  /* ================= EL JUEGO ================= */
  A.TIPOS.calle3d = function (ex, ctx) {
    const nv = ex.nv || ctx.nivel || 1, grupo = A.grupo || "ninos";
    const cfg = (CONFIGS[grupo] || CONFIGS.ninos)[nv];
    // Misión: elegir una que este usuario todavía no hizo
    const perfil = A.perfil();
    const reg = perfil ? (perfil.calle3d = perfil.calle3d || { hechas: [] }) : { hechas: [] };
    const variante = crearMision(grupo, nv, cfg, reg.hechas);
    if (variante.reiniciar) reg.hechas = reg.hechas.filter((id) => !id.startsWith(grupo + "-" + nv + "-"));
    const aDe = (l) => (l.txt.startsWith("el ") ? "al " + l.txt.slice(3) : "a " + l.txt);
    let tramo = 0;
    let lugar = LUGARES[variante.tramos[0].dest], aLugar = aDe(lugar);
    ctx.sinAutoLeer = true;

    const caja = el("div", { class: "calle3d" });
    const canvas = el("canvas", { class: "calle3d-lienzo", role: "img", "aria-label": "Calle de la ciudad en 3D" });
    const misionTxt = el("span", {}, "");
    const misionIco = el("span", { class: "c3-ico", "aria-hidden": "true" }, lugar.ico);
    const mision = el("div", { class: "c3-mision" }, misionIco, misionTxt);
    const pintarMision = () => {
      misionIco.textContent = lugar.ico;
      misionTxt.textContent = (variante.tramos.length > 1 ? (tramo + 1) + "/" + variante.tramos.length + " · " : "") + "Ve " + aLugar;
    };
    pintarMision();
    // Pantalla completa (si el navegador no la permite, ocupa toda la ventana igual)
    const bPantalla = btn("⛶", () => {
      const grande = !caja.classList.contains("c3-completa");
      caja.classList.toggle("c3-completa", grande);
      document.body.classList.toggle("c3-pantalla", grande);
      bPantalla.textContent = grande ? "✕" : "⛶";
      bPantalla.setAttribute("aria-label", grande ? "Salir de pantalla completa" : "Pantalla completa");
      try {
        if (grande && caja.requestFullscreen) caja.requestFullscreen().catch(() => {});
        else if (grande && caja.webkitRequestFullscreen) caja.webkitRequestFullscreen();
        else if (!grande && document.fullscreenElement) document.exitFullscreen();
      } catch (e) {}
    }, "c3-pantalla-btn", { "aria-label": "Pantalla completa" });
    const alSalirPC = () => { if (!document.fullscreenElement && caja.classList.contains("c3-completa") && caja._pcNativa) bPantalla.click(); caja._pcNativa = !!document.fullscreenElement; };
    document.addEventListener("fullscreenchange", alSalirPC);
    ctx.alSalir(() => { document.removeEventListener("fullscreenchange", alSalirPC); document.body.classList.remove("c3-pantalla"); if (document.fullscreenElement) try { document.exitFullscreen(); } catch (e) {} });
    const chk = el("div", { class: "c3-checks", "aria-live": "polite" });
    const aviso = el("div", { class: "c3-aviso", role: "status" });
    const mk = (t, k, cls = "c3-btn") => btn(t, null, cls, { "data-k": k, "aria-label": { up: "Adelante", down: "Atrás", left: "Izquierda", right: "Derecha", mirar: "Mirar a los lados", boton: "Pulsar el botón del semáforo" }[k] });
    const pad = el("div", { class: "c3-pad" }, el("span"), mk("▲", "up"), el("span"), mk("◀", "left"), mk("▼", "down"), mk("▶", "right"));
    const bMirar = mk(el("span", {}, "👀", el("small", {}, "Mirar")), "mirar", "c3-btn c3-accion");
    const bBoton = mk(el("span", {}, "🔘", el("small", {}, "Botón")), "boton", "c3-btn c3-accion oculto");
    const acciones = el("div", { class: "c3-acciones" }, bMirar, bBoton);
    caja.append(canvas, mision, chk, aviso, pad, acciones, bPantalla);
    ctx.cuerpo.append(caja);

    const R = A.G3.crear(canvas);
    if (!R) {
      caja.replaceChildren(el("p", { class: "nota" }, "Este equipo no puede mostrar 3D. Prueba la actividad «Cruzo la calle» con preguntas."));
      return;
    }
    if (cfg.cielo) R.cielo = cfg.cielo;
    const T = texturas(R);
    const C = ciudad(R, T, cfg, variante);
    const yo = persona(R);
    A.G3.agregar(C.raiz, yo.nodo);
    const hw = C.hw, sw = C.sw;
    const inicio = { x: variante.tramos[0].x + A.pick([-6, -4, 4, 6]) * (cfg.guia ? 0.6 : 1), z: -hw - sw / 2 };
    // en nivel 2, para usar el cruce sin semáforo, a veces empezamos cerca de él
    const P = { x: inicio.x, z: inicio.z, ang: 0, paso: 0 };
    // Vehículos
    const autos = [];
    const carriles = cfg.carriles === 1 ? [{ z: hw / 2, dir: 1 }, { z: -hw / 2, dir: -1 }] : [{ z: hw * 0.75, dir: 1 }, { z: hw * 0.28, dir: 1 }, { z: -hw * 0.28, dir: -1 }, { z: -hw * 0.75, dir: -1 }];
    for (let i = 0; i < cfg.autos; i++) {
      const c = carriles[i % carriles.length];
      const tipo = A.pick(cfg.tipos);
      const v = vehiculo(R, T, tipo);
      const a = { v: v.nodo, ruedas: v.ruedas, largo: v.largo, dir: c.dir, z: c.z, x: -70 + (i / cfg.autos) * 140 + A.rnd(-4, 4), vel: 6, vmax: (tipo === "bus" ? 6 : tipo === "mototaxi" ? 6.5 : 8 + Math.random() * 2) * (cfg.vel || 1), bocina: 0 };
      a.v.rot[1] = c.dir > 0 ? 0 : Math.PI;
      A.G3.agregar(C.raiz, a.v);
      autos.push(a);
    }
    // Semáforo: fases (segundos). La luz de peatones se pone verde cuando la de autos está en rojo.
    const FASES = [["verdeAutos", 9], ["ambar", 2.5], ["rojoTotal", 1], ["verdePeaton", 8], ["parpadeo", 2.5], ["rojoTotal2", 1]];
    let fase = 0, tFase = 4; // empieza con luz verde para autos: hay que esperar
    let botonPulsado = false;
    const faseNom = () => FASES[fase][0];
    const peatonVerde = () => faseNom() === "verdePeaton";
    const autosPasan = () => faseNom() === "verdeAutos" || faseNom() === "ambar";
    // Estado del aprendizaje en el cruce
    const estado = { mirado: -1e9, cruzando: null, cruzado: false, tocado: {}, chequeos: { verde: false, cebra: false, mirar: false }, avisoT: 0, dijo: {} };
    const pintarChecks = () => chk.replaceChildren(
      el("span", { class: estado.chequeos.mirar ? "ok" : "" }, "👀"),
      el("span", { class: estado.chequeos.cebra ? "ok" : "", title: "Cruce peatonal" }, "🚸"),
      el("span", { class: estado.chequeos.verde ? "ok" : "" }, cfg.cruces.length > 1 ? "🚦/🚗" : "🚦"));
    pintarChecks();
    const decirUnaVez = (k, t, anim = "point") => { if (estado.dijo[k]) return; estado.dijo[k] = true; A.Sol.decir(t, anim); };
    const avisar = (t, error) => {
      const ahora = performance.now();
      aviso.textContent = t; aviso.classList.add("on");
      clearTimeout(estado.tAviso); estado.tAviso = setTimeout(() => aviso.classList.remove("on"), 3200);
      if (ahora - estado.avisoT < 2600) return;
      estado.avisoT = ahora;
      if (error) ctx.intento(t); else A.Sol.decir(t, "point");
    };

    // Introducción breve con 3 reglas en dibujo
    const intro = el("div", { class: "c3-intro" },
      el("div", { class: "c3-reglas" },
        el("div", {}, el("span", {}, "🚸"), el("strong", {}, "Cruza por el cruce peatonal")),
        el("div", {}, el("span", {}, "👀"), el("strong", {}, "Mira a los dos lados")),
        el("div", {}, el("span", {}, "🚦"), el("strong", {}, cfg.cruces.some((c) => !c.semaforo) ? "Espera el verde o que pasen los autos" : "Espera la luz verde"))),
      btn("¡Vamos! ▶", () => { intro.remove(); jugando = true; A.Sol.decir(variante.tramos.length > 1 ? "Hoy tienes " + variante.tramos.length + " encargos: " + variante.tramos.map((q) => LUGARES[q.dest].txt).join(", luego ") + ". Primero ve " + aLugar + ", al otro lado. Busca el cruce peatonal." : "Ve " + aLugar + ". Está al otro lado de la calle" + (variante.tramos[0].lat ? ", a la vuelta de la esquina" : "") + ". Busca el cruce peatonal.", "point"); }, "btn"));
    caja.append(intro);
    A.Sol.decir("Antes de cruzar recuerda: cruza por el cruce peatonal, mira a los dos lados y espera la luz verde.", "wave");
    let jugando = false;

    // Controles: botones en pantalla y teclado
    const teclas = {};
    caja.addEventListener("pointerdown", (e) => { const b = e.target.closest("[data-k]"); if (!b) return; e.preventDefault(); teclas[b.dataset.k] = true; b.setPointerCapture(e.pointerId); if (b.dataset.k === "mirar") mirar(); if (b.dataset.k === "boton") pulsar(); });
    const soltar = (e) => { const b = e.target.closest("[data-k]"); if (b) teclas[b.dataset.k] = false; };
    caja.addEventListener("pointerup", soltar); caja.addEventListener("pointercancel", soltar);
    const MAPA = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
    const kd = (e) => { if (!document.body.contains(caja)) return; const k = MAPA[e.key]; if (k) { teclas[k] = true; e.preventDefault(); } if (e.key === " ") { e.preventDefault(); mirar(); } if (e.key === "b" || e.key === "B") pulsar(); };
    const ku = (e) => { const k = MAPA[e.key]; if (k) teclas[k] = false; };
    document.addEventListener("keydown", kd); document.addEventListener("keyup", ku);

    let mirando = 0;
    function mirar() {
      if (!jugando) return;
      mirando = 2.4; estado.mirado = performance.now();
      if (enEsquina()) { estado.chequeos.mirar = true; pintarChecks(); }
      A.Sol.burbuja("Mira a la izquierda… y a la derecha. ¿Vienen autos?", "point");
    }
    function pulsar() {
      if (!cercaBoton() || !jugando) return;
      botonPulsado = true; A.sfx.toque();
      if (faseNom() === "verdeAutos" && tFase > 2.5) tFase = 2.5;
      avisar("Pulsaste el botón. Espera la luz verde para peatones.");
    }
    const cruceMasCerca = (x) => cfg.cruces.reduce((m, c) => (Math.abs(c.x - x) < Math.abs(m.x - x) ? c : m), cfg.cruces[0]);
    const enEsquina = () => { const c = cruceMasCerca(P.x); return Math.abs(P.x - c.x) < CW / 2 + 1.2 && Math.abs(P.z) < hw + 1.6 && Math.abs(P.z) >= hw; };
    const cercaBoton = () => { const c = cfg.cruces.find((q) => q.boton); return c && P.z < 0 && Math.abs(P.x - (c.x - CW / 2 - 0.5)) < 2.2 && Math.abs(P.z + hw + 0.5) < 2; };
    const autoCerca = () => autos.some((a) => { const d = (P.x - a.x) * a.dir; return d > -2 && d < 24 && a.vel > 0.5; });

    /** ¿Puede bajar de la vereda a la pista? Devuelve el motivo si no puede. */
    function puedeCruzar() {
      const c = cruceMasCerca(P.x);
      if (Math.abs(P.x - c.x) > CW / 2 + 0.3) return "Cruza por el cruce peatonal. Está a tu " + (aPantalla(c.x - P.x) < 0 ? "izquierda ⬅️" : "derecha ➡️") + ".";
      if (performance.now() - estado.mirado > 15000) return "Antes de cruzar, mira a los dos lados. Toca 👀.";
      if (c.semaforo) {
        if (faseNom() === "parpadeo") return "La luz verde parpadea: ya va a cambiar. Espera la próxima.";
        if (!peatonVerde()) return "Espera. El semáforo de peatones está en rojo." + (c.boton && !botonPulsado ? " Puedes tocar 🔘 el botón." : "");
      } else if (autoCerca()) return "Viene un auto. Espera a que pase y vuelve a mirar.";
      return null;
    }

    // Bucle del juego
    let raf = 0, ultimo = 0, t = 0;
    // dirección de la cámara: mira hacia el lado de la calle donde está el lugar (1 = norte, -1 = sur)
    let dirC = Math.sign(variante.tramos[0].pos.z) || 1, camAng = dirC > 0 ? 0 : Math.PI;
    const cam = { pos: [P.x, 6.5, P.z - 9], mira: [P.x, 1, P.z + 3], fov: 1.0 };
    function paso(ahora) {
      const dt = Math.min(0.05, (ahora - (ultimo || ahora)) / 1000); ultimo = ahora; t += dt;
      // semáforo
      tFase -= dt;
      if (tFase <= 0) { fase = (fase + 1) % FASES.length; tFase = FASES[fase][1]; if (faseNom() === "verdeAutos") botonPulsado = false; }
      const parpadeo = faseNom() === "parpadeo" && Math.floor(t * 3) % 2 === 0;
      C.luces.forEach((l) => {
        if (l.tipo === "autos") {
          const f = faseNom();
          l.verde.emis = f === "verdeAutos" ? 1 : 0; l.verde.color = A.G3.hex(f === "verdeAutos" ? "#2ee07a" : "#173d27");
          l.ambar.emis = f === "ambar" ? 1 : 0; l.ambar.color = A.G3.hex(f === "ambar" ? "#ffb300" : "#4a3a10");
          const rojo = !(f === "verdeAutos" || f === "ambar");
          l.rojo.emis = rojo ? 1 : 0; l.rojo.color = A.G3.hex(rojo ? "#ff3b30" : "#4a1512");
        } else {
          l.pantalla.tex = peatonVerde() ? T.peatonVerde : faseNom() === "parpadeo" ? (parpadeo ? T.peatonVerde : T.peatonApagado) : T.peatonRojo;
          if (l.boton) l.boton.emis = botonPulsado ? 1 : 0;
        }
      });
      if (jugando && !ctx.resuelto) moverPersona(dt);
      moverAutos(dt);
      // marca de destino
      C.flecha.pos[1] = 3.2 + Math.sin(t * 3) * 0.25; C.flecha.rot[1] = t;
      // cámara detrás de la persona, mirando hacia la calle
      let ox = 0;
      if (mirando > 0) { mirando -= dt; const k = 2.4 - mirando; ox = k < 1.2 ? -Math.sin((k / 1.2) * Math.PI) * 14 : Math.sin(((k - 1.2) / 1.2) * Math.PI) * 14; yo.cabeza.rot[1] = -ox / 22; }
      else yo.cabeza.rot[1] = 0;
      camAng += ((dirC > 0 ? 0 : Math.PI) - camAng) * Math.min(1, dt * 2.5);
      const sa = Math.sin(camAng), ca = Math.cos(camAng);
      const objetivo = [P.x - sa * 7.5, 5.8, P.z - ca * 7.5];
      cam.pos = cam.pos.map((v, i) => v + (objetivo[i] - v) * Math.min(1, dt * 4));
      cam.mira = [P.x + sa * 5 + ox * ca, 1.0, P.z + ca * 5];
      A.G3.dibujar(R, C.raiz, cam);
      raf = requestAnimationFrame(paso);
    }
    const VEL = 3.4;
    /* ---- Por dónde se puede caminar: veredas, esquinas y la calle lateral ---- */
    const LX = C.LX;
    const enCruceLat = (x, z) => Math.abs(x - LX) < LW && z > hw + 0.3 && z < hw + sw - 0.3;
    const enVeredaLat = (x, z) => { const d = Math.abs(x - LX); return d >= LW && d <= LW + sw - 0.5 && z >= hw && z <= hw + sw + LL - 0.5; };
    function caminable(x, z) {
      if (x < -60 || x > 60) return false;
      if (z <= -hw && z >= -hw - sw + 0.5) return true;                                  // vereda sur
      if (z >= hw && z <= hw + sw - 0.5 && Math.abs(x - LX) >= LW) return true;          // vereda norte
      return enVeredaLat(x, z) || enCruceLat(x, z);                                      // calle lateral
    }
    /** Lado en la pantalla de una distancia en x: negativo = izquierda, positivo = derecha.
        Con la cámara mirando al norte (+z), la derecha de la pantalla es −x. */
    const aPantalla = (dxMundo) => -dxMundo * dirC;
    function moverPersona(dt) {
      let dx = 0, dz = 0;
      if (teclas.up) dz += 1; if (teclas.down) dz -= 1; if (teclas.left) dx -= 1; if (teclas.right) dx += 1;
      // los controles siguen a la pantalla: ▶ siempre va a la derecha de lo que se ve
      dx *= -dirC; dz *= dirC;
      const mov = dx || dz;
      if (mov) {
        const l = Math.hypot(dx, dz); dx /= l; dz /= l;
        let nx = P.x + dx * VEL * dt, nz = P.z + dz * VEL * dt;
        nx = Math.max(-60, Math.min(60, nx));
        const enPista = (z) => Math.abs(z) < hw;
        // fuera de la pista principal: solo veredas, esquinas y cruces peatonales
        if (!enPista(nz) && !caminable(nx, nz)) {
          if (!enPista(P.z) && caminable(nx, P.z)) nz = P.z;
          else if (caminable(P.x, nz)) nx = P.x;
          else { nx = P.x; nz = P.z; }
          if (nz > hw && Math.abs(nx - LX) < LW + 0.5 && !enCruceLat(nx, nz) && performance.now() - (estado.avisoLat || 0) > 4000) {
            estado.avisoLat = performance.now(); aviso.textContent = "Camina por la vereda. Para cruzar usa el cruce peatonal 🚸"; aviso.classList.add("on");
          }
        }
        // cruce peatonal de la calle lateral: mirar antes de cruzar (no pasan autos, pero se practica)
        if (enCruceLat(nx, nz) && !enCruceLat(P.x, P.z)) {
          if (performance.now() - estado.mirado > 15000) { avisar("Antes de cruzar la calle, mira a los dos lados. Toca 👀."); nx = P.x; nz = P.z; }
          else decirUnaVez("lat" + Math.floor(t / 20), "¡Bien! Miraste. Cruza por el cruce peatonal.", "cheer");
        }
        if (!enPista(P.z) && enPista(nz)) {
          const motivo = puedeCruzar();
          if (motivo) { avisar(motivo, true); nz = P.z; }
          else {
            const c = cruceMasCerca(P.x);
            estado.cruzando = { desde: Math.sign(P.z), cruce: c };
            estado.chequeos.cebra = true; estado.chequeos.mirar = true; estado.chequeos.verde = true; pintarChecks();
            A.Sol.decir(c.semaforo ? "¡Muy bien! Luz verde, miraste y vas por el cruce peatonal. Cruza caminando." : "¡Bien! No vienen autos. Cruza caminando por el cruce peatonal.", "cheer");
          }
        }
        if (enPista(nz) && estado.cruzando) { // dentro de la pista: quedarse en el cruce peatonal
          const c = estado.cruzando.cruce;
          nx = Math.max(c.x - CW / 2 + 0.3, Math.min(c.x + CW / 2 - 0.3, nx));
        }
        if (!enPista(nz) && estado.cruzando && Math.sign(nz) !== estado.cruzando.desde) {
          estado.cruzando = null; estado.cruzado = true;
          const trA = variante.tramos[tramo];
          A.Sol.decir("¡Cruzaste seguro! Ahora camina con calma por la vereda hasta " + lugar.txt + (trA.lat ? ". Está a la vuelta de la esquina, en la calle de la " + (aPantalla(LX - P.x) < 0 ? "izquierda" : "derecha") + "." : ". Sigue la flecha amarilla."), "cheer");
        } else if (!enPista(nz) && estado.cruzando && Math.sign(nz) === estado.cruzando.desde) estado.cruzando = null;
        P.x = nx; P.z = nz;
        P.ang = Math.atan2(dx, dz);
        P.paso += dt * 9;
      }
      // animación de caminar
      const s = mov ? Math.sin(P.paso) * 0.6 : 0;
      yo.piernas[0].rot[0] = s; yo.piernas[1].rot[0] = -s; yo.brazos[0].rot[0] = -s * 0.8; yo.brazos[1].rot[0] = s * 0.8;
      const enVereda = Math.abs(P.z) >= hw;
      yo.nodo.pos = [P.x, enVereda ? 0.18 : 0, P.z];
      yo.nodo.rot[1] += ((P.ang - yo.nodo.rot[1] + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 10);
      // ayudas habladas, solo una vez
      if (enEsquina() && !estado.cruzado) {
        const c = cruceMasCerca(P.x);
        if (c.semaforo) decirUnaVez("esquina", "Estás en la esquina. Mira el semáforo de peatones: " + (peatonVerde() ? "está en verde." : "está en rojo, hay que esperar."));
        else decirUnaVez("esquina2", "Aquí no hay semáforo. Mira a los dos lados y espera que no vengan autos.");
        if (c.semaforo && peatonVerde()) decirUnaVez("verde" + Math.floor(t / 30), "¡Luz verde para peatones! Mira a los lados y cruza.");
      }
      bBoton.classList.toggle("oculto", !cercaBoton());
      bMirar.classList.toggle("late", enEsquina() && performance.now() - estado.mirado > 15000);
      if (cfg.guia && !estado.cruzado && !enEsquina() && Math.abs(P.z) >= hw) {
        const c = cruceMasCerca(P.x);
        const rel = aPantalla(c.x - P.x);
        aviso.textContent = rel < -2 ? "⬅️ El cruce peatonal está a tu izquierda" : rel > 2 ? "El cruce peatonal está a tu derecha ➡️" : "⬆️ Acércate a la esquina";
        aviso.classList.add("on", "guia");
      } else if (estado.cruzado && variante.tramos[tramo].lat && P.z > 0) {
        // guía para doblar la esquina hasta la tienda de la calle lateral
        const tr = variante.tramos[tramo], enLat = P.z > hw + sw - 0.3;
        const rel = aPantalla(tr.pos.x - P.x);
        const ladoOk = Math.sign(P.x - LX) === tr.sd, haciaLat = aPantalla(LX - P.x) < 0 ? "⬅️" : "➡️";
        aviso.textContent = enLat
          ? (ladoOk ? "⬆️ Sigue por la vereda hasta " + lugar.txt + " " + lugar.ico : "La tienda está en la otra vereda. Vuelve a la esquina y cruza por el cruce peatonal 🚸")
          : Math.abs(LX - P.x) > LW + sw ? (haciaLat === "⬅️" ? "⬅️ Camina hasta la esquina" : "Camina hasta la esquina ➡️")
          : ladoOk ? "⬆️ Dobla la esquina: sube por esta vereda"
          : Math.abs(LX - P.x) >= LW ? "👀 Mira y cruza la calle pequeña por el cruce peatonal 🚸 " + haciaLat : "Sigue cruzando " + haciaLat;
        aviso.classList.add("on", "guia");
        void rel;
      } else aviso.classList.remove("guia");
      // ¿llegó al destino?
      const meta = variante.tramos[tramo].pos;
      if (estado.cruzado && Math.hypot(P.x - meta.x, P.z - meta.z) < 1.6 && tramo < variante.tramos.length - 1) {
        // siguiente lugar: está al otro lado, hay que volver a cruzar
        tramo++; A.sfx.bien();
        lugar = LUGARES[variante.tramos[tramo].dest]; aLugar = aDe(lugar); pintarMision();
        const np = variante.tramos[tramo].pos; C.marca.pos = [np.x, 0, np.z]; dirC = Math.sign(np.z) || 1;
        estado.cruzado = false; estado.cruzando = null; estado.mirado = -1e9; estado.dijo = {};
        estado.chequeos = { verde: false, cebra: false, mirar: false }; pintarChecks();
        A.Sol.decir("¡Llegaste! Ahora ve " + aLugar + ". Está al otro lado: busca el cruce peatonal otra vez.", "cheer");
      } else if (estado.cruzado && Math.hypot(P.x - meta.x, P.z - meta.z) < 1.6) {
        reg.hechas.push(variante.id); A.guardar();
        jugando = false; teclas.up = teclas.down = teclas.left = teclas.right = false;
        ctx.correcto("Llegaste " + aLugar + " cruzando con cuidado.");
        caja.append(el("div", { class: "c3-fin" }, el("span", {}, lugar.ico), el("strong", {}, "¡Llegaste!"),
          el("div", { class: "c3-fin-checks" }, el("span", {}, "✓ 🚸 Cruce peatonal"), el("span", {}, "✓ 👀 Miraste"), el("span", {}, "✓ 🚦 Esperaste"))));
      }
    }
    function moverAutos(dt) {
      const enPistaYo = Math.abs(P.z) < hw;
      autos.forEach((a) => {
        let objetivo = a.vmax;
        // detenerse en rojo antes de la línea de PARE del cruce con semáforo
        cfg.cruces.filter((c) => c.semaforo).forEach((c) => {
          const linea = a.dir > 0 ? c.x - CW / 2 - 1.6 : c.x + CW / 2 + 1.6;
          const d = (linea - a.x) * a.dir - a.largo / 2;
          if (d > -0.5 && d < 30) {
            const f = faseNom();
            const debeParar = !(f === "verdeAutos") && !(f === "ambar" && d < 5);
            if (debeParar) objetivo = Math.min(objetivo, Math.max(0, d - 0.3) * 0.8);
          }
        });
        // frenar ante la persona en la pista (siempre). Toca la bocina si cruza mal.
        if (enPistaYo && Math.abs(P.z - a.z) < 2.6) {
          const d = (P.x - a.x) * a.dir - a.largo / 2;
          if (d > -1 && d < 22) { objetivo = Math.min(objetivo, Math.max(0, d - 2.5) * 0.9); if (!estado.cruzando && a.bocina <= 0 && d < 12) { A.sfx.tono(392, 0.25, 0, 0.05, "square"); a.bocina = 4; } }
        }
        // distancia con el auto de adelante
        autos.forEach((b) => {
          if (b === a || b.dir !== a.dir || Math.abs(b.z - a.z) > 0.5) return;
          const gap = (b.x - a.x) * a.dir - (a.largo + b.largo) / 2;
          if (gap > 0 && gap < 20) objetivo = Math.min(objetivo, Math.max(0, gap - 2.5) * 0.9);
        });
        a.bocina -= dt;
        a.vel += Math.max(-9 * dt, Math.min(3 * dt, objetivo - a.vel));
        a.vel = Math.max(0, a.vel);
        a.x += a.vel * a.dir * dt;
        if (a.x * a.dir > 78) a.x = -78 * a.dir; // vuelve a entrar por el otro lado
        a.v.pos = [a.x, 0, a.z];
      });
    }
    raf = requestAnimationFrame(paso);
    const visib = () => { if (document.hidden) { cancelAnimationFrame(raf); } else { ultimo = 0; raf = requestAnimationFrame(paso); } };
    document.addEventListener("visibilitychange", visib);
    ctx.alSalir(() => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", kd); document.removeEventListener("keyup", ku);
      document.removeEventListener("visibilitychange", visib);
      const ext = R.gl.getExtension("WEBGL_lose_context"); if (ext) ext.loseContext();
    });
    ctx.pistaFn = () => {
      if (!estado.cruzado) {
        const m = puedeCruzar();
        A.Sol.decir(enEsquina() ? (m || "Puedes cruzar ahora: camina hacia adelante ▲.") : "Camina hasta el cruce peatonal, en la esquina. Está a tu " + (aPantalla(cruceMasCerca(P.x).x - P.x) < 0 ? "izquierda ◀." : "derecha ▶."), "point");
      } else A.Sol.decir(variante.tramos[tramo].lat ? "Camina por la vereda hasta la esquina, dobla y sigue la flecha amarilla hasta " + lugar.txt + "." : "Sigue la flecha amarilla hasta " + lugar.txt + ".", "point");
    };
    // Para pruebas automáticas
    caja._juego = { caminable, LX, P, estado, fase: () => faseNom(), destino: () => variante.tramos[tramo].pos, tramo: () => tramo, hw, cruces: cfg.cruces, teclas, mirar, pulsar, variante, cfg };
  };
})();
