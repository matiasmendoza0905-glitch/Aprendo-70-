/* =====================================================================
   APRENDO · ruta.js
   Ruta de aprendizaje por niveles:
   - 5 niveles por etapa; solo el Nivel 1 empieza abierto.
   - Un nivel se abre al completar todos los juegos del nivel anterior.
   - Cada juego tiene rondas; se completa al resolver todas (se puede
     reintentar sin límite, pedir pistas y salir: el avance se guarda solo).
   - Estrellas (1 a 3) según cuántas rondas salieron sin ayuda. Nunca se
     quitan estrellas ni se castiga un error.
   - Recompensas: medallas por nivel, insignias y trofeo final.
   Pantallas que agrega: "nivel", "jugar". Piezas para el inicio y logros.
   ===================================================================== */
(function () {
  "use strict";
  const A = window.A;
  const { el, btn, $, $$ } = A;
  const App = A.App;
  const PANT = App.PANT;
  const Ruta = (A.Ruta = {});

  /* =================== Datos y reglas =================== */
  const hoy = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  Ruta.niveles = (g) => A.RUTA[g] || [];
  Ruta.buscar = (id) => {
    for (const g of Object.keys(A.RUTA)) for (const nv of A.RUTA[g]) { const j = nv.juegos.find((x) => x.id === id); if (j) return { g, nivel: nv, def: j }; }
    return null;
  };
  Ruta.datos = function (g) {
    const p = A.perfil();
    if (!p) return { juegos: {}, premios: [], dias: [] };
    p.ruta = p.ruta || {};
    if (!p.ruta[g]) p.ruta[g] = { juegos: {}, premios: [], dias: [], desbloq: 1 };
    return p.ruta[g];
  };
  Ruta.reg = function (g, id) {
    const d = Ruta.datos(g);
    if (!d.juegos[id]) d.juegos[id] = { completado: false, estrellas: 0, intentos: 0, partidas: 0, rondas: 0, limpias: 0, errores: 0, pistas: 0, ultima: 0, parcial: null };
    return d.juegos[id];
  };
  Ruta.estadoNivel = function (g, n) {
    const nv = Ruta.niveles(g)[n - 1];
    if (!nv) return null;
    const regs = nv.juegos.map((j) => Ruta.datos(g).juegos[j.id]);
    const completados = regs.filter((r) => r && r.completado).length;
    const empezados = regs.filter((r) => r && r.parcial && r.parcial.hechas > 0).length;
    const estrellas = regs.reduce((s, r) => s + ((r && r.estrellas) || 0), 0);
    // Un nivel que ya se abrió antes sigue abierto aunque se agreguen juegos nuevos al anterior
    const abierto = n === 1 || n <= (Ruta.datos(g).desbloq || 1) || Ruta.estadoNivel(g, n - 1).completados === nv.juegos.length;
    const estado = !abierto ? "bloqueado" : completados === nv.juegos.length ? "completado" : "disponible";
    // El porcentaje cuenta juegos completos y rondas del juego empezado
    let pct = 0;
    nv.juegos.forEach((j) => { const r = Ruta.datos(g).juegos[j.id]; if (!r) return; if (r.completado) pct += 1; else if (r.parcial && r.parcial.total) pct += r.parcial.hechas / r.parcial.total; });
    return { n, nombre: A.NOMBRES_NIVEL[n - 1], total: nv.juegos.length, completados, empezados, estrellas, estrellasMax: nv.juegos.length * 3, estado, pct: Math.round((pct / nv.juegos.length) * 100), medalla: completados === nv.juegos.length };
  };
  Ruta.disponible = (g, n) => { const e = Ruta.estadoNivel(g, n); return !!e && e.estado !== "bloqueado"; };
  Ruta.nivelActual = function (g) {
    const L = Ruta.niveles(g);
    for (let n = 1; n <= L.length; n++) if (Ruta.estadoNivel(g, n).estado === "disponible") return n;
    return L.length;
  };
  Ruta.resumen = function (g) {
    const L = Ruta.niveles(g), d = Ruta.datos(g);
    const total = L.reduce((s, nv) => s + nv.juegos.length, 0);
    const completados = Object.values(d.juegos).filter((r) => r.completado).length;
    const estrellas = Object.values(d.juegos).reduce((s, r) => s + (r.estrellas || 0), 0);
    const desbloqueados = L.filter((nv) => Ruta.disponible(g, nv.n)).length;
    return { total, completados, pendientes: total - completados, estrellas, pct: Math.round((completados / total) * 100), nivel: Ruta.nivelActual(g), desbloqueados, premios: d.premios.length, todo: completados === total };
  };
  /** Próximo juego sugerido: el primero sin completar del nivel actual */
  Ruta.siguienteJuego = function (g) {
    const n = Ruta.nivelActual(g), nv = Ruta.niveles(g)[n - 1];
    if (!nv) return null;
    const parcial = nv.juegos.find((j) => { const r = Ruta.datos(g).juegos[j.id]; return r && !r.completado && r.parcial && r.parcial.hechas > 0; });
    return parcial || nv.juegos.find((j) => !(Ruta.datos(g).juegos[j.id] || {}).completado) || null;
  };

  /** Adaptación a la persona (no solo a la edad): el nivel de apoyo cambia la dificultad y las rondas */
  const apoyo = () => (A.ajustes().apoyo == null ? 1 : A.ajustes().apoyo);
  Ruta.dificultad = function (n) {
    let nv = [1, 1, 2, 2, 3][n - 1] || 1;
    if (apoyo() === 0) nv -= 1;
    if (apoyo() === 2 && (n === 2 || n === 4)) nv += 1;
    return Math.max(1, Math.min(3, nv));
  };
  // Los juegos de escena completa (calle 3D, Tierra, cuerpo...) tienen rondas fijas
  Ruta.rondas = (def) => (def.fijas ? def.rondas : Math.max(1, def.rondas + (apoyo() === 0 ? -1 : apoyo() === 2 ? 1 : 0)));
  const estrellasDe = (limpias, total) => { const r = total ? limpias / total : 0; return r >= 0.75 ? 3 : r >= 0.4 ? 2 : 1; };

  /* ---------- Recompensas ---------- */
  const PREMIOS = [
    { id: "primer_juego", ico: "🎮", t: "Primer juego", d: "Completaste tu primer juego.", ok: (g, r) => r.completados >= 1 },
    { id: "nivel1", ico: "🥉", t: "Medalla Básico", d: "Completaste el Nivel 1.", medalla: true, ok: (g) => Ruta.estadoNivel(g, 1).medalla },
    { id: "nivel2", ico: "🥈", t: "Medalla Inicial", d: "Completaste el Nivel 2.", medalla: true, ok: (g) => Ruta.estadoNivel(g, 2).medalla },
    { id: "nivel3", ico: "🥇", t: "Medalla Intermedio", d: "Completaste el Nivel 3.", medalla: true, ok: (g) => Ruta.estadoNivel(g, 3).medalla },
    { id: "nivel4", ico: "🏅", t: "Medalla Avanzado", d: "Completaste el Nivel 4.", medalla: true, ok: (g) => Ruta.estadoNivel(g, 4).medalla },
    { id: "nivel5", ico: "🎖️", t: "Medalla Desafío", d: "Completaste el Nivel 5.", medalla: true, ok: (g) => Ruta.estadoNivel(g, 5).medalla },
    { id: "perfecto", ico: "🌟", t: "Tres estrellas", d: "Ganaste 3 estrellas en un juego.", ok: (g) => Object.values(Ruta.datos(g).juegos).some((x) => x.estrellas === 3) },
    { id: "sin_pistas", ico: "🧠", t: "Sin pistas", d: "Terminaste un juego sin pedir pistas.", ok: (g, r, ult) => !!ult && ult.pistas === 0 },
    { id: "constancia", ico: "🔥", t: "Constancia", d: "Practicaste en 3 días distintos.", ok: (g) => Ruta.datos(g).dias.length >= 3 },
    { id: "no_me_rindo", ico: "💪", t: "¡No me rindo!", d: "Seguiste intentando hasta lograrlo.", ok: (g, r, ult) => !!ult && ult.errores >= 3 },
    { id: "estrellas20", ico: "✨", t: "Coleccionista", d: "Juntaste 20 estrellas.", ok: (g, r) => r.estrellas >= 20 },
    { id: "trofeo", ico: "🏆", t: "Trofeo de la ruta", d: "Completaste los 5 niveles.", ok: (g, r) => r.todo }
  ];
  Ruta.PREMIOS = PREMIOS;
  function revisarPremios(g, ult) {
    const d = Ruta.datos(g), r = Ruta.resumen(g), nuevos = [];
    PREMIOS.forEach((pr) => {
      if (d.premios.some((x) => x.id === pr.id)) return;
      try { if (pr.ok(g, r, ult)) { d.premios.push({ id: pr.id, fecha: Date.now() }); nuevos.push(pr); } } catch (e) {}
    });
    return nuevos;
  }

  /* ---------- Fuentes de ejercicios ---------- */
  function deBanco(banco, nvFijo, nv, g, usados) {
    const b = A.Motor.banco(banco, g);
    let lv = nvFijo || nv;
    while (lv > 1 && !b[lv].length) lv--;
    if (!b[lv].length) lv = [1, 2, 3].find((l) => b[l].length);
    const lista = b[lv];
    let e = null;
    for (let k = 0; k < 8; k++) {
      const c = A.pick(lista);
      e = Object.assign({}, typeof c === "function" ? c() : c);
      const clave = e.clave || e.q + JSON.stringify(e.ops ? e.ops.map((o) => o.t) : "");
      if (!usados.has(clave)) { usados.add(clave); break; }
    }
    e._nv = lv;
    return e;
  }

  /* ---------- Sesión de juego ---------- */
  Ruta.sesion = function (id) {
    const info = Ruta.buscar(id);
    if (!info) return null;
    const { g, nivel, def } = info;
    const r = Ruta.reg(g, id);
    if (!r.parcial || r.parcial.hechas >= r.parcial.total) r.parcial = { hechas: 0, total: Ruta.rondas(def), limpias: 0, errores: 0, pistas: 0, inicio: Date.now() };
    const usados = new Set();
    const nv = Ruta.dificultad(nivel.n);
    let resultado = null;
    const totalSesion = r.parcial.total;
    const s = {
      // Al terminar, r.parcial se borra: entonces la sesión cuenta como completa
      estado: () => (r.parcial ? { hechas: r.parcial.hechas, total: r.parcial.total } : { hechas: totalSesion, total: totalSesion }),
      terminado: () => !!resultado || !r.parcial || r.parcial.hechas >= r.parcial.total,
      siguiente() {
        const fuentes = def.src;
        for (let intento = 0; intento < fuentes.length + 2; intento++) {
          const f = fuentes[(r.parcial.hechas + intento) % fuentes.length];
          try {
            const ex = typeof f === "function" ? Object.assign({}, f(nv, g)) : deBanco(f.banco, f.nvFijo, nv, g, usados);
            if (!ex._nv) ex._nv = nv;
            return ex;
          } catch (e) { console.warn("Fuente con problema en " + id, e); }
        }
        throw new Error("No se pudo crear un ejercicio para " + id);
      },
      ronda(st) {
        const p = r.parcial;
        if (!p) return; // el juego ya terminó: no se cuenta dos veces
        p.hechas++; if (st.limpio) p.limpias++; p.errores += st.errores; p.pistas += st.pistas;
        r.rondas++; if (st.limpio) r.limpias++; r.errores += st.errores; r.pistas += st.pistas; r.ultima = Date.now();
        const d = Ruta.datos(g);
        if (!d.dias.includes(hoy())) d.dias.push(hoy());
        if (p.hechas >= p.total) completar();
        A.guardar();
      },
      fin(cont) { pantallaResultado(cont, info, resultado || { estrellas: r.estrellas, nuevos: [], abrioNivel: null }); }
    };
    function completar() {
      const p = r.parcial;
      const antes = Ruta.niveles(g).filter((x) => Ruta.disponible(g, x.n)).length;
      const est = estrellasDe(p.limpias, p.total);
      const primera = !r.completado;
      r.completado = true; r.intentos++; r.partidas++;
      r.estrellas = Math.max(r.estrellas || 0, est);
      const ult = { estrellas: est, limpias: p.limpias, total: p.total, errores: p.errores, pistas: p.pistas };
      r.ultimoResultado = Object.assign({ fecha: Date.now() }, ult);
      r.parcial = null;
      const despues = Ruta.niveles(g).filter((x) => Ruta.disponible(g, x.n)).length;
      const d = Ruta.datos(g);
      const abrioNivel = despues > antes ? despues : null;
      if (abrioNivel) d.desbloq = Math.max(d.desbloq || 1, abrioNivel);
      resultado = Object.assign({ primera, nuevos: revisarPremios(g, ult), abrioNivel }, ult);
      A.guardar();
    }
    return {
      id: "ruta-" + id, cat: "juegos", t: def.t, img: "puzzle", ruta: s, def, g, nivel
    };
  };

  /* =================== Piezas visuales =================== */
  const ESTADO_TXT = { bloqueado: "Bloqueado", disponible: "Disponible", completado: "Completado" };
  const ESTADO_ICO = { bloqueado: "🔒", disponible: "▶", completado: "✔" };
  const estrellasUI = (n, max = 3) => el("span", { class: "estrellas-r", role: "img", "aria-label": n + " de " + max + " estrellas" }, A.rango(1, max).map((i) => el("i", { class: i <= n ? "on" : "" }, "★")));
  const anillo = (pct, centro, etiqueta) => {
    const r = 42, c = 2 * Math.PI * r;
    const d = el("div", { class: "anillo", role: "img", "aria-label": etiqueta || pct + "% de avance" });
    d.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${r}" class="an-f"/><circle cx="50" cy="50" r="${r}" class="an-v" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}"/></svg>`;
    d.append(el("span", { class: "anillo-c", "aria-hidden": "true" }, centro));
    return d;
  };
  Ruta.anillo = anillo;
  Ruta.estrellasUI = estrellasUI;
  const barraR = (pct, etiqueta) => el("div", { class: "barra-r", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": pct, "aria-label": etiqueta }, el("i", { style: { width: pct + "%" } }));

  /** Mapa de los 5 niveles */
  Ruta.mapa = function (g) {
    const cont = el("ol", { class: "mapa-ruta", "aria-label": "Niveles de aprendizaje" });
    Ruta.niveles(g).forEach((nv) => {
      const e = Ruta.estadoNivel(g, nv.n);
      const card = btn([
        el("span", { class: "mr-num", "aria-hidden": "true" }, e.estado === "bloqueado" ? "🔒" : e.estado === "completado" ? "✔" : String(nv.n)),
        el("span", { class: "mr-txt" },
          el("small", {}, "Nivel " + nv.n),
          el("strong", {}, e.nombre),
          el("span", { class: "mr-meta" }, e.completados + " de " + e.total + " juegos · " + e.pct + "%"),
          barraR(e.pct, "Avance del nivel " + nv.n)),
        el("span", { class: "mr-der" }, el("span", { class: "chip-estado " + e.estado }, ESTADO_ICO[e.estado] + " " + ESTADO_TXT[e.estado]), estrellasUI(e.estrellas, e.estrellasMax), e.medalla ? el("span", { class: "mr-medalla", role: "img", "aria-label": "Medalla" }, PREMIOS[nv.n].ico) : null)
      ], () => abrirNivel(g, nv.n), "mr-card " + e.estado, {
        "aria-label": "Nivel " + nv.n + ", " + e.nombre + ". " + ESTADO_TXT[e.estado] + ". " + e.completados + " de " + e.total + " juegos completados. " + e.estrellas + " estrellas.",
        "aria-disabled": e.estado === "bloqueado" ? "true" : null, style: "--i:" + nv.n
      });
      cont.append(el("li", { class: "mr-item " + e.estado }, card));
    });
    return cont;
  };
  function abrirNivel(g, n) {
    if (!Ruta.disponible(g, n)) {
      A.sfx.animo();
      const t = "Este nivel todavía está cerrado. Completa todos los juegos del Nivel " + (n - 1) + " para abrirlo.";
      App.aviso("🔒 " + t); A.Sol.decir(t, "point");
      return;
    }
    App.ir("nivel", { n });
  }
  Ruta.abrirNivel = abrirNivel;

  /** Tarjeta de un juego dentro de un nivel */
  Ruta.tarjetaJuego = function (g, j, abierto) {
    const r = Ruta.datos(g).juegos[j.id] || {};
    const enCurso = !r.completado && r.parcial && r.parcial.hechas > 0;
    const estado = !abierto ? "bloqueado" : r.completado ? "completado" : enCurso ? "encurso" : "disponible";
    const accion = { bloqueado: "🔒 Bloqueado", completado: "↺ Jugar otra vez", encurso: "▶ Continuar", disponible: "▶ Jugar" }[estado];
    const pctJ = r.completado ? 100 : enCurso ? Math.round((r.parcial.hechas / r.parcial.total) * 100) : 0;
    return btn([
      el("span", { class: "jg-ico", "aria-hidden": "true" }, el("span", {}, j.ico)), j.es3d ? el("span", { class: "jg-3d" }, "🎮 3D") : null,
      el("span", { class: "jg-txt" }, el("strong", {}, j.t), el("small", {}, j.desc),
        el("span", { class: "jg-meta" }, estrellasUI(r.estrellas || 0), enCurso ? el("span", {}, "Ronda " + r.parcial.hechas + " de " + r.parcial.total) : null), barraR(pctJ, "Avance de " + j.t)),
      el("span", { class: "jg-accion" }, accion)
    ], () => {
      if (!abierto) { App.aviso("🔒 Completa el nivel anterior para jugar aquí."); return; }
      App.ir("jugar", { id: j.id });
    }, "jg-card tema-" + (j.tema || "juego") + " " + estado, { "aria-label": j.t + ". " + j.desc + ". " + accion.replace(/^[^\wÁÉÍÓÚ]+/, "") + ". " + (r.estrellas || 0) + " estrellas." });
  };

  /** Fila de insignias obtenidas */
  Ruta.premiosUI = function (g, max) {
    const d = Ruta.datos(g);
    const lista = el("ul", { class: "premios", "aria-label": "Recompensas obtenidas" });
    const obt = d.premios.slice().sort((a, b) => b.fecha - a.fecha).slice(0, max || 99);
    obt.forEach((x) => { const pr = PREMIOS.find((p) => p.id === x.id); if (pr) lista.append(el("li", { class: "premio " + (pr.medalla ? "medalla" : "insignia") }, el("span", { class: "pr-ico", "aria-hidden": "true" }, pr.ico), el("span", {}, el("strong", {}, pr.t), el("small", {}, pr.d)))); });
    if (!obt.length) lista.append(el("li", { class: "premio vacio" }, el("span", { class: "pr-ico", "aria-hidden": "true" }, "🎁"), el("span", {}, el("strong", {}, "Tu primera recompensa te espera"), el("small", {}, "Completa un juego para ganarla."))));
    return lista;
  };
  /** Todas las insignias, con las que faltan en gris */
  Ruta.vitrina = function (g) {
    const d = Ruta.datos(g);
    const v = el("ul", { class: "vitrina", "aria-label": "Todas las recompensas" });
    PREMIOS.forEach((pr) => {
      const ok = d.premios.find((x) => x.id === pr.id);
      v.append(el("li", { class: "vt " + (ok ? "ok" : "falta") + (pr.medalla ? " medalla" : "") },
        el("span", { class: "pr-ico", "aria-hidden": "true" }, ok ? pr.ico : "🔒"), el("strong", {}, pr.t), el("small", {}, ok ? "¡Obtenida!" : pr.d)));
    });
    return v;
  };

  /* =================== Pantallas =================== */
  PANT.nivel = function ({ n }) {
    const g = A.grupo;
    if (!g) return App.inicio();
    n = Number(n) || 1;
    // Nadie entra a un nivel bloqueado (aunque use el botón atrás o el historial)
    if (!Ruta.disponible(g, n)) { App.aviso("🔒 Ese nivel todavía está cerrado."); return App.ir("inicio", {}, true); }
    const nv = Ruta.niveles(g)[n - 1], e = Ruta.estadoNivel(g, n);
    const cont = el("section", { class: "pant-nivel" },
      el("div", { class: "nivel-hero" },
        el("div", {}, el("p", { class: "eyebrow" }, "Nivel " + n + " de 5"), el("h1", {}, e.nombre), el("p", { class: "lead" }, nv.desc),
          el("div", { class: "nivel-datos" },
            el("span", { class: "dato" }, el("b", {}, String(e.total)), " juegos"),
            el("span", { class: "dato" }, el("b", {}, String(e.completados)), " completados"),
            el("span", { class: "dato" }, el("b", {}, e.estrellas + "/" + e.estrellasMax), " ★"),
            el("span", { class: "chip-estado " + e.estado }, ESTADO_ICO[e.estado] + " " + ESTADO_TXT[e.estado])),
          btn("🔊 Escuchar", () => A.voz.hablar("Nivel " + n + ", " + e.nombre + ". " + nv.desc + " Tienes " + e.total + " juegos. Completaste " + e.completados + ".", { forzar: true }), "btn sec chico")),
        anillo(e.pct, e.pct + "%", "Avance del nivel: " + e.pct + "%")));
    const grid = el("div", { class: "juegos-nivel" });
    nv.juegos.forEach((j) => grid.append(Ruta.tarjetaJuego(g, j, true)));
    cont.append(el("h2", { class: "sec-titulo" }, "Juegos del nivel"), grid);
    if (e.medalla) cont.append(el("div", { class: "aviso-logro" }, el("span", { "aria-hidden": "true" }, PREMIOS[n].ico), " ¡Nivel completado! Ganaste la " + PREMIOS[n].t.toLowerCase() + ".",
      n < 5 ? btn("Ir al Nivel " + (n + 1) + " ➜", () => App.ir("nivel", { n: n + 1 }), "btn") : null));
    else cont.append(el("p", { class: "nota" }, "💡 Completa los " + nv.juegos.length + " juegos para abrir el " + (n < 5 ? "Nivel " + (n + 1) + "." : "trofeo final.") + " Puedes repetir cualquier juego para ganar más estrellas."));
    App.pantalla().append(cont);
  };

  /** Pantalla de juego: primero una instrucción corta con imagen, después las rondas */
  PANT.jugar = function ({ id, directo }) {
    const info = Ruta.buscar(id);
    if (!info || !A.grupo || info.g !== A.grupo) return App.inicio();
    if (!Ruta.disponible(info.g, info.nivel.n)) { App.aviso("🔒 Ese juego está en un nivel cerrado."); return App.ir("inicio", {}, true); }
    const act = Ruta.sesion(id);
    const cont = el("section", { class: "actividad ruta-juego", style: "--c:var(--cer)" });
    App.pantalla().append(cont);
    const r = Ruta.reg(info.g, id);
    const empezar = () => {
      const p = A.perfil();
      if (p) { p.ultimo = { grupo: A.grupo, ruta: id, t: Date.now() }; A.guardar(); }
      A.Motor.abrir(act, cont);
      const titulo = $(".act-cab", cont);
      if (titulo) titulo.prepend(el("span", { class: "jg-chip", "aria-hidden": "true" }, info.def.ico));
    };
    if (directo) return empezar();
    const enCurso = r.parcial && r.parcial.hechas > 0;
    const instr = info.def.desc;
    cont.append(el("div", { class: "intro-juego" },
      el("div", { class: "ij-ico", "aria-hidden": "true" }, el("span", {}, info.def.ico)),
      el("p", { class: "eyebrow" }, "Nivel " + info.nivel.n + " · " + A.NOMBRES_NIVEL[info.nivel.n - 1]),
      el("h1", {}, info.def.t),
      el("p", { class: "ij-instr" }, instr),
      el("ul", { class: "ij-datos" },
        el("li", {}, "🎯 ", el("b", {}, String(act.ruta.estado().total)), " rondas"),
        el("li", {}, "💡 Pistas cuando quieras"),
        el("li", {}, "🐢 Sin tiempo: a tu ritmo")),
      enCurso ? el("p", { class: "nota" }, "Vas en la ronda " + (r.parcial.hechas + 1) + " de " + r.parcial.total + ". Seguimos donde te quedaste.") : null,
      el("div", { class: "fila-btns centro" },
        btn("🔊 Escuchar", () => A.voz.hablar(info.def.t + ". " + instr + " Son " + act.ruta.estado().total + " rondas. Puedes pedir pistas cuando quieras.", { forzar: true }), "btn sec"),
        btn(enCurso ? "▶ Continuar" : "▶ ¡Empezar!", () => { cont.replaceChildren(); empezar(); }, "btn grande primario"))));
    A.Sol.decir(info.def.t + ". " + instr, "wave");
    setTimeout(() => { const b = $(".primario", cont); if (b) b.focus({ preventScroll: true }); }, 60);
  };

  const MENSAJES = { 3: "¡Excelente trabajo!", 2: "¡Muy bien!", 1: "¡Lo lograste! Sigue practicando." };
  function pantallaResultado(cont, info, res) {
    const { g, nivel, def } = info;
    const est = res.estrellas || 1;
    const sig = (() => {
      const nv = Ruta.niveles(g)[nivel.n - 1];
      const pend = nv.juegos.find((j) => j.id !== def.id && !(Ruta.datos(g).juegos[j.id] || {}).completado);
      if (pend) return { t: "Siguiente juego: " + pend.t, f: () => App.ir("jugar", { id: pend.id }, true) };
      if (res.abrioNivel) return { t: "Ir al Nivel " + res.abrioNivel, f: () => App.ir("nivel", { n: res.abrioNivel }, true) };
      return null;
    })();
    const estrellas = el("div", { class: "res-estrellas", role: "img", "aria-label": est + " de 3 estrellas" }, [1, 2, 3].map((i) => el("span", { class: "res-e " + (i <= est ? "on" : ""), style: "--i:" + i }, "★")));
    const tarjeta = el("div", { class: "resultado", role: "status" },
      el("div", { class: "res-trofeo", "aria-hidden": "true" }, est === 3 ? "🏆" : est === 2 ? "🎉" : "👏"),
      el("h1", {}, MENSAJES[est]),
      el("p", { class: "lead" }, "Completaste «" + def.t + "»."),
      estrellas,
      res.total ? el("ul", { class: "res-datos" },
        el("li", {}, el("b", {}, res.total), " rondas completadas"),
        el("li", {}, el("b", {}, res.limpias), " sin ayuda"),
        el("li", {}, el("b", {}, res.pistas), " pistas usadas")) : null,
      res.abrioNivel ? el("div", { class: "res-desbloqueo" }, el("span", { "aria-hidden": "true" }, "🔓"), el("div", {}, el("strong", {}, "¡Has desbloqueado un nuevo nivel!"), el("small", {}, "Nivel " + res.abrioNivel + ": " + A.NOMBRES_NIVEL[res.abrioNivel - 1]))) : null,
      res.nuevos && res.nuevos.length ? el("div", { class: "res-premios" }, el("h2", {}, "Nuevas recompensas"),
        el("ul", { class: "premios" }, res.nuevos.map((pr) => el("li", { class: "premio nuevo " + (pr.medalla ? "medalla" : "insignia") }, el("span", { class: "pr-ico", "aria-hidden": "true" }, pr.ico), el("span", {}, el("strong", {}, pr.t), el("small", {}, pr.d)))))) : null,
      el("div", { class: "fila-btns centro" },
        sig ? btn("➜ " + sig.t, sig.f, "btn grande primario") : null,
        btn("↺ Jugar otra vez", () => App.ir("jugar", { id: def.id, directo: true }, true), "btn sec"),
        btn("🗺️ Volver al nivel", () => App.ir("nivel", { n: nivel.n }, true), "btn sec"),
        btn("🏆 Mi progreso", () => App.ir("logros"), "btn sec")));
    cont.replaceChildren(tarjeta);
    A.sfx.premio();
    A.Sol.celebrar();
    if (A.ajustes().anim) setTimeout(() => A.Sol.celebrar(), 700);
    const decir = MENSAJES[est] + " Ganaste " + est + (est === 1 ? " estrella." : " estrellas.") + (res.abrioNivel ? " ¡Has desbloqueado un nuevo nivel!" : "") + (res.nuevos && res.nuevos.length ? " Y una nueva recompensa: " + res.nuevos.map((x) => x.t).join(", ") + "." : "");
    A.Sol.decir(decir, "dance");
    App.alProgresar();
    const b = $(".primario", tarjeta) || $("button", tarjeta);
    if (b) setTimeout(() => b.focus({ preventScroll: true }), 80);
    window.scrollTo(0, 0);
  }
})();
