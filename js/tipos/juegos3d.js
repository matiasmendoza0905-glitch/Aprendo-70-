/* =====================================================================
   APRENDO · tipos/juegos3d.js
   Juegos táctiles con objetos en 3D (CSS 3D, sin librerías: ligeros y
   funcionan sin internet en celulares sencillos).
     - sumar3d     : tocar los objetos para llevarlos a la canasta y contar
     - quitar3d    : tocar objetos para que se vayan y contar los que quedan
     - patron      : completar una secuencia lógica
     - grupos3d    : multiplicar contando grupos (platos con objetos)
     - construir3d : construir una figura con bloques 3D siguiendo un modelo
   Todos: un solo toque basta, áreas grandes, sin tiempo ni vidas.
   ===================================================================== */
(function () {
  "use strict";
  const A = window.A;
  const { el, btn } = A;

  /* ---------- Piezas visuales ---------- */
  /** Objeto 3D: un emoji con volumen, sombra y movimiento suave. */
  A.obj3d = function (emoji, extra = {}) {
    const b = btn([el("span", { class: "o3d-cara", "aria-hidden": "true" }, emoji), el("span", { class: "o3d-sombra", "aria-hidden": "true" })],
      null, "o3d " + (extra.cls || ""), Object.assign({ style: "--d:" + (Math.random() * 1.6).toFixed(2) + "s" }, extra.attrs || {}));
    return b;
  };
  /** Emoji grande para usar dentro de opciones (vis) */
  A.emo = (e, cls) => () => el("span", { class: "emo3d " + (cls || ""), role: "img", "aria-label": e }, e);

  let gid = 0;
  const COLORES = { rojo: "#ff4d6d", azul: "#2f9bff", amarillo: "#ffd23f", verde: "#38d26b", morado: "#9b5cff", naranja: "#ff8a3d", rosa: "#ff2d95", celeste: "#22d3ee" };
  A.COLORES3D = COLORES;
  const NOMBRE_FORMA = { circulo: "círculo", cuadrado: "cuadrado", triangulo: "triángulo", estrella: "estrella", corazon: "corazón", rombo: "rombo" };
  A.NOMBRE_FORMA = NOMBRE_FORMA;
  /** Figura con volumen (degradado y brillo). forma: circulo|cuadrado|triangulo|estrella|corazon|rombo */
  A.forma3d = function (forma, color, tam) {
    const c = COLORES[color] || color, id = "g3d" + (++gid);
    const s = tam === "p" ? 54 : tam === "m" ? 76 : 96;
    const grad = `<defs><radialGradient id="${id}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".25" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="1"/></radialGradient><filter id="${id}s" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="6" stdDeviation="4" flood-color="#000" flood-opacity=".35"/></filter></defs>`;
    const F = `fill="url(#${id})" stroke="rgba(0,0,0,.25)" stroke-width="2" filter="url(#${id}s)"`;
    let fig = "";
    if (forma === "circulo") fig = `<circle cx="50" cy="48" r="38" ${F}/>`;
    else if (forma === "cuadrado") fig = `<rect x="14" y="12" width="72" height="72" rx="12" ${F}/>`;
    else if (forma === "triangulo") fig = `<polygon points="50,8 92,86 8,86" stroke-linejoin="round" ${F}/>`;
    else if (forma === "rombo") fig = `<polygon points="50,6 92,48 50,90 8,48" stroke-linejoin="round" ${F}/>`;
    else if (forma === "corazon") fig = `<path d="M50 88 C10 60 6 34 22 20 C34 10 46 16 50 28 C54 16 66 10 78 20 C94 34 90 60 50 88Z" ${F}/>`;
    else fig = `<polygon points="50,6 61,36 93,37 67,57 77,89 50,70 23,89 33,57 7,37 39,36" stroke-linejoin="round" ${F}/>`;
    const span = el("span", { class: "forma3d", "aria-hidden": "true" });
    span.innerHTML = `<svg viewBox="0 0 100 100" width="${s}" height="${s}">${grad}${fig}</svg>`;
    return span;
  };

  const brillar = (e) => { if (!e) return; e.classList.add("brilla"); setTimeout(() => e.classList.remove("brilla"), 3500); };
  /** Botones de respuesta numérica grandes */
  function opcionesNum(ctx, correcta, onOk, rango = [0, 30]) {
    const set = new Set([correcta]);
    let k = 0;
    while (set.size < ctx.n && k++ < 60) { const v = correcta + A.pick([-3, -2, -1, 1, 2, 3]); if (v >= rango[0] && v <= rango[1]) set.add(v); }
    const caja = el("div", { class: "opciones num3d n" + set.size });
    A.shuffle([...set]).forEach((v) => {
      const b = btn(el("span", { class: "num3d-v" }, String(v)), () => {
        if (ctx.resuelto) return;
        if (v === correcta) { b.classList.add("bien"); onOk(); }
        else { b.classList.remove("casi"); void b.offsetWidth; b.classList.add("casi"); ctx.intento("Cuenta otra vez con calma."); }
      }, "op num3d-btn", { "aria-label": String(v) });
      if (v === correcta) b.dataset.ok = "1";
      caja.append(b);
    });
    return caja;
  }

  /* ---- SUMAR 3D: tocar cada objeto para llevarlo a la canasta ---- */
  A.TIPOS.sumar3d = function (ex, ctx) {
    const total = ex.a + ex.b;
    let dentro = 0, fase = 1;
    const cesta = el("div", { class: "cesta3d", "aria-live": "polite" },
      el("div", { class: "cesta-pila", "aria-hidden": "true" }), el("span", { class: "cesta-ico", "aria-hidden": "true" }, ex.cesta || "🧺"),
      el("strong", { class: "cesta-n" }, "0"));
    const isla = (n, lado) => {
      const d = el("div", { class: "isla3d " + lado, role: "group", "aria-label": n + " " + (ex.nombre || "objetos") });
      for (let i = 0; i < n; i++) {
        const o = A.obj3d(ex.e, { attrs: { "aria-label": "Tocar " + (ex.nombreUno || "objeto") } });
        o.addEventListener("click", () => recoger(o));
        d.append(o);
      }
      return d;
    };
    const escena = el("div", { class: "escena3d" }, el("div", { class: "piso3d", "aria-hidden": "true" }),
      el("div", { class: "fila3d" }, isla(ex.a, "izq"), el("span", { class: "signo3d", "aria-hidden": "true" }, "+"), isla(ex.b, "der")), cesta);
    const zona = el("div", { class: "zona-resp" });
    ctx.cuerpo.append(el("p", { class: "ayuda-txt" }, "Toca cada " + (ex.nombreUno || "objeto") + " para ponerlo en la canasta."), escena, zona);
    function recoger(o) {
      if (fase !== 1 || o.classList.contains("recogido") || ctx.resuelto) return;
      o.classList.add("recogido"); o.disabled = true; o.setAttribute("aria-hidden", "true");
      dentro++;
      A.$(".cesta-n", cesta).textContent = String(dentro);
      A.$(".cesta-pila", cesta).append(el("span", {}, ex.e));
      cesta.classList.remove("rebota"); void cesta.offsetWidth; cesta.classList.add("rebota");
      A.sfx.tono(440 + dentro * 40, 0.1);
      A.voz.hablar(String(dentro));
      if (dentro === total) {
        fase = 2;
        ctx.parcial("¡Todo está en la canasta! ¿Cuántos hay?");
        zona.replaceChildren(el("p", { class: "preg-texto" }, "¿Cuántos hay en la canasta?"), opcionesNum(ctx, total, () => ctx.correcto(ex.a + " + " + ex.b + " = " + total + ".")));
        setTimeout(() => A.voz.hablar("¿Cuántos hay en la canasta?"), 600);
      }
    }
    ctx.pistaFn = (k) => {
      if (fase === 1) { brillar(A.$(".o3d:not(.recogido)", escena)); A.Sol.decir("Toca uno por uno y cuenta en voz alta.", "point"); }
      else if (k < 3) A.Sol.decir("Mira el número de la canasta.", "point");
      else { brillar(A.$("[data-ok]", zona)); A.Sol.decir("Mira lo que brilla.", "point"); }
    };
  };

  /* ---- QUITAR 3D: tocar objetos para que se vayan y contar lo que queda ---- */
  A.TIPOS.quitar3d = function (ex, ctx) {
    let quitados = 0, fase = 1;
    const resto = ex.a - ex.b;
    const plataforma = el("div", { class: "isla3d grande", role: "group", "aria-label": ex.a + " " + (ex.nombre || "objetos") });
    for (let i = 0; i < ex.a; i++) {
      const o = A.obj3d(ex.e, { attrs: { "aria-label": "Quitar " + (ex.nombreUno || "objeto") } });
      o.addEventListener("click", () => quitar(o));
      plataforma.append(o);
    }
    const cont = el("div", { class: "contador3d", "aria-live": "polite" }, "Quitaste 0 de " + ex.b);
    const zona = el("div", { class: "zona-resp" });
    ctx.cuerpo.append(el("p", { class: "ayuda-txt" }, (ex.verbo || "Toca") + " " + ex.b + " " + (ex.b === 1 ? (ex.nombreUno || "objeto") : (ex.nombre || "objetos")) + "."),
      el("div", { class: "escena3d" }, el("div", { class: "piso3d", "aria-hidden": "true" }), plataforma), cont, zona);
    function quitar(o) {
      if (fase !== 1 || ctx.resuelto || o.classList.contains("se-va")) return;
      o.classList.add("se-va"); o.disabled = true; o.setAttribute("aria-hidden", "true");
      quitados++;
      cont.textContent = "Quitaste " + quitados + " de " + ex.b;
      A.sfx.tono(700 - quitados * 40, 0.1);
      if (quitados === ex.b) {
        fase = 2;
        A.$$(".o3d:not(.se-va)", plataforma).forEach((x) => { x.disabled = true; x.classList.add("quieto"); });
        ctx.parcial("¡Listo! Ahora cuenta los que quedan.");
        zona.replaceChildren(el("p", { class: "preg-texto" }, "¿Cuántos quedan?"), opcionesNum(ctx, resto, () => ctx.correcto(ex.a + " − " + ex.b + " = " + resto + "."), [0, 30]));
        setTimeout(() => A.voz.hablar("¿Cuántos quedan?"), 600);
      }
    }
    ctx.pistaFn = (k) => {
      if (fase === 1) { brillar(A.$(".o3d:not(.se-va)", plataforma)); A.Sol.decir("Toca " + (ex.b - quitados) + " más.", "point"); }
      else if (k < 3) { A.$$(".o3d.quieto", plataforma).forEach(brillar); A.Sol.decir("Cuenta solo los que se quedaron.", "point"); }
      else { brillar(A.$("[data-ok]", zona)); A.Sol.decir("Mira lo que brilla.", "point"); }
    };
  };

  /* ---- PATRÓN: completar la secuencia ---- */
  const pieza = (t) => (t.forma ? A.forma3d(t.forma, t.color, "m") : t.e ? el("span", { class: "emo3d" }, t.e) : el("span", { class: "num-patron" }, t.n));
  A.TIPOS.patron = function (ex, ctx) {
    const riel = el("div", { class: "riel3d", role: "list", "aria-label": "Secuencia" });
    ex.seq.forEach((t) => riel.append(el("div", { class: "baldosa3d", role: "listitem", "aria-label": t.alt || "" }, pieza(t))));
    const hueco = el("div", { class: "baldosa3d hueco3d", "data-zone": "1", tabindex: "0", role: "button", "aria-label": "Lugar vacío: ¿qué sigue?" }, el("span", { class: "q3d" }, "?"));
    riel.append(hueco);
    const ops = A.shuffle([ex.resp, ...A.sample(ex.malas, Math.min(ctx.n, ex.malas.length + 1) - 1)]);
    const pool = el("div", { class: "pool-patron" });
    ops.forEach((t) => {
      const b = btn(pieza(t), null, "op ficha3d", { "data-item": "1", "aria-label": t.alt || "opción" });
      if (t === ex.resp) b.dataset.ok = "1";
      pool.append(b);
    });
    const poner = (b) => {
      if (ctx.resuelto) return;
      if (b.dataset.ok) {
        hueco.replaceChildren(pieza(ex.resp)); hueco.classList.add("lleno"); b.classList.add("bien");
        ctx.correcto(ex.explica || "Completaste la secuencia.");
      } else { b.classList.remove("casi"); void b.offsetWidth; b.classList.add("casi"); ctx.intento("Mira cómo se repite."); }
    };
    ctx.cuerpo.append(el("div", { class: "escena3d plana" }, riel), el("p", { class: "ayuda-txt" }, "Toca la pieza que sigue, o arrástrala al signo ?."), pool);
    A.dnd(ctx.cuerpo, { onTap: poner, onDrop: (b) => poner(b) });
    ctx.pistaFn = (k) => {
      if (k === 1) { A.$$(".baldosa3d:not(.hueco3d)", riel).forEach((x, i) => setTimeout(() => brillar(x), i * 250)); A.Sol.decir(ex.pista || "Mira cómo se repiten las piezas, una por una.", "point"); }
      else { brillar(A.$("[data-ok]", pool)); A.Sol.decir("Mira lo que brilla.", "point"); }
    };
  };

  /* ---- GRUPOS 3D: multiplicar contando platos ---- */
  A.TIPOS.grupos3d = function (ex, ctx) {
    const total = ex.g * ex.k;
    let contados = 0, fase = 1;
    const mesa = el("div", { class: "mesa3d", role: "group", "aria-label": ex.g + " grupos de " + ex.k });
    for (let i = 0; i < ex.g; i++) {
      const plato = btn([el("span", { class: "plato-obj" }, Array.from({ length: ex.k }, () => el("span", {}, ex.e))), el("span", { class: "plato-n", "aria-hidden": "true" })],
        null, "plato3d", { "aria-label": "Grupo " + (i + 1) + ": " + ex.k + " " + (ex.nombre || "objetos") });
      plato.addEventListener("click", () => {
        if (fase !== 1 || plato.classList.contains("contado") || ctx.resuelto) return;
        contados++;
        plato.classList.add("contado");
        A.$(".plato-n", plato).textContent = String(contados * ex.k);
        A.sfx.tono(420 + contados * 50, 0.12);
        A.voz.hablar(String(contados * ex.k));
        if (contados === ex.g) {
          fase = 2;
          ctx.parcial("¡Contaste de " + ex.k + " en " + ex.k + "!");
          zona.replaceChildren(el("p", { class: "preg-texto" }, "¿Cuántos hay en total?" + (ctx.nivel >= 2 ? "  (" + ex.g + " × " + ex.k + ")" : "")),
            opcionesNum(ctx, total, () => ctx.correcto(ex.g + " grupos de " + ex.k + " son " + total + ". " + ex.g + " × " + ex.k + " = " + total + "."), [1, 60]));
        }
      });
      mesa.append(plato);
    }
    const zona = el("div", { class: "zona-resp" });
    ctx.cuerpo.append(el("p", { class: "ayuda-txt" }, "Toca cada plato para contar de " + ex.k + " en " + ex.k + "."), el("div", { class: "escena3d" }, el("div", { class: "piso3d", "aria-hidden": "true" }), mesa), zona);
    ctx.pistaFn = (k) => {
      if (fase === 1) { brillar(A.$(".plato3d:not(.contado)", mesa)); A.Sol.decir("Cada plato tiene " + ex.k + ". Toca el siguiente.", "point"); }
      else if (k < 3) A.Sol.decir("El último número que apareció es el total.", "point");
      else { brillar(A.$("[data-ok]", zona)); A.Sol.decir("Mira lo que brilla.", "point"); }
    };
  };

  /* ---- CONSTRUIR 3D: poner bloques siguiendo el modelo ---- */
  function cubo(color) {
    const c = COLORES[color] || color;
    return el("span", { class: "cubo3d", style: "--cc:" + c, "aria-hidden": "true" },
      ["t", "f", "b", "l", "r"].map((k) => el("i", { class: "cara " + k })));
  }
  function tablero(modelo, celdaFn) {
    const filas = modelo.length, cols = modelo[0].length;
    const t = el("div", { class: "tablero3d", style: `--cols:${cols};--filas:${filas}` });
    modelo.forEach((fila, y) => fila.forEach((col, x) => t.append(celdaFn(col, x, y))));
    return t;
  }
  A.TIPOS.construir3d = function (ex, ctx) {
    let color = null, faltan = 0, giro = 0;
    const nivel = ctx.nivel;
    // Modelo pequeño (lo que hay que construir)
    const mini = tablero(ex.modelo, (col) => el("div", { class: "celda3d" }, col ? cubo(col) : null));
    const vistaModelo = el("div", { class: "vista3d mini", role: "img", "aria-label": "Modelo para copiar" }, mini);
    // Tablero de construcción
    const grande = tablero(ex.modelo, (col, x, y) => {
      if (!col) return el("div", { class: "celda3d vacia", "aria-hidden": "true" });
      faltan++;
      const c = btn(el("span", { class: "guia3d" }), () => poner(c), "celda3d hueco", {
        "data-color": col, "aria-label": "Lugar " + (y + 1) + "-" + (x + 1) + (nivel === 1 ? ", color " + col : ""),
        style: nivel === 1 ? "--gc:" + (COLORES[col] || col) : nivel === 2 ? "--gc:rgba(255,255,255,.55)" : "--gc:rgba(255,255,255,.35)"
      });
      return c;
    });
    const vista = el("div", { class: "vista3d" }, grande);
    const usados = [...new Set(ex.modelo.flat().filter(Boolean))];
    const paleta = el("div", { class: "paleta3d", role: "radiogroup", "aria-label": "Colores de bloques" });
    const extras = nivel >= 2 ? A.sample(Object.keys(COLORES).filter((c) => !usados.includes(c)), nivel === 3 ? 2 : 1) : [];
    A.shuffle([...usados, ...extras]).forEach((col) => {
      const b = btn([cubo(col), el("span", { class: "pal-t" }, col)], () => {
        color = col; A.sfx.toque();
        A.$$(".pal-btn", paleta).forEach((x) => x.setAttribute("aria-checked", String(x === b)));
      }, "pal-btn", { role: "radio", "aria-checked": "false", "aria-label": "Bloque " + col, "data-col": col });
      paleta.append(b);
    });
    const bGirar = btn([el("span", { "aria-hidden": "true" }, "⟳"), " Girar"], () => {
      giro = (giro + 90) % 360;
      [mini, grande].forEach((t) => t.style.setProperty("--giro", giro + "deg"));
      A.sfx.toque();
    }, "btn sec girar3d", { "aria-label": "Girar la construcción" });
    function poner(c) {
      if (ctx.resuelto || c.classList.contains("lleno")) return;
      if (!color) { brillar(paleta); return ctx.parcial("Primero toca un color de bloque."); }
      if (color !== c.dataset.color) { c.classList.remove("casi"); void c.offsetWidth; c.classList.add("casi"); return ctx.intento(nivel === 1 ? "Ese lugar es de otro color." : "Mira el modelo: ese lugar es de otro color."); }
      c.classList.add("lleno"); c.disabled = true;
      c.replaceChildren(cubo(color));
      faltan--;
      A.sfx.tono(500 + (10 - faltan) * 30, 0.1);
      if (!faltan) { grande.classList.add("terminado"); ctx.correcto(ex.explica || "¡Construiste la figura igual al modelo!"); }
      else ctx.parcial("¡Bloque puesto! Faltan " + faltan + ".");
    }
    ctx.cuerpo.append(
      el("div", { class: "construir" },
        el("div", { class: "construir-modelo" }, el("strong", {}, "Modelo"), vistaModelo, bGirar),
        el("div", { class: "construir-zona" }, vista)),
      el("p", { class: "ayuda-txt" }, "1. Toca un color.  2. Toca el lugar donde va el bloque."), paleta);
    ctx.pistaFn = (k) => {
      const h = A.$(".celda3d.hueco:not(.lleno)", grande);
      if (!h) return;
      const p = A.$(`.pal-btn[data-col="${h.dataset.color}"]`, paleta);
      if (k === 1) { brillar(p); A.Sol.decir("Prueba con el bloque " + h.dataset.color + ".", "point"); }
      else { brillar(p); brillar(h); A.Sol.decir("Toca el bloque " + h.dataset.color + " y luego el lugar que brilla.", "point"); }
    };
  };
})();
