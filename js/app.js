/* =====================================================================
   APRENDO · app.js
   Pantallas, navegación (Inicio, Volver, Salir), mascota Sol, perfiles,
   ajustes de accesibilidad, logros y modo cuidador con PIN.
   ===================================================================== */
(function () {
  "use strict";
  const A = window.A;
  const { el, btn, $, $$ } = A;
  const App = (A.App = {});
  const pantalla = () => $("#pantalla");
  App.pantalla = pantalla;
  const AVATARES = ["🌻", "🦙", "🐱", "🐶", "🦋", "🚀", "⚽", "🎨", "🎵", "🌈", "🐢", "⭐", "🧑🏽", "👩🏻", "👨🏾", "👵🏽"];

  /* =================== SOL, la mascota =================== */
  const Sol = (A.Sol = {});
  let timerBurbuja = 0;
  /** Sol habla: muestra el texto y lo dice en voz alta. */
  Sol.decir = function (texto, anim = "wave", opciones) {
    const b = $("#burbuja");
    if (b) b.textContent = texto;
    clearTimeout(timerBurbuja);
    // Las pistas también se ven escritas junto al ejercicio
    if (anim === "point" && document.body.dataset.pantalla === "actividad" && A.Motor.fbActual) {
      A.Motor.fbActual.className = "ej-fb parcial"; A.Motor.fbActual.textContent = "💡 " + texto;
    }
    A.voz.hablar(texto, opciones);
    if (opciones && opciones.fin && (!A.voz.ok || !A.ajustes().voz)) setTimeout(opciones.fin, 600);
    Sol.mover(anim);
  };
  /** Sol solo muestra el texto, sin hablar (para no hablar a cada toque). */
  Sol.burbuja = function (texto, anim) {
    const b = $("#burbuja");
    if (b) b.textContent = texto;
    if (anim) Sol.mover(anim);
  };
  Sol.mover = function (anim) {
    const s = $("#sol");
    if (!s || !A.ajustes().anim) return;
    s.classList.remove("wave", "jump", "cheer", "dance", "animo", "point");
    void s.getBoundingClientRect();
    s.classList.add(anim);
  };
  Sol.celebrar = function () {
    // Estrella grande en el centro (se ve aunque las animaciones estén apagadas, pero sin moverse)
    const pop = el("div", { class: "celebra-pop", "aria-hidden": "true" }, A.pick(["⭐", "🌟", "🎉", "👏", "🏅"]));
    document.body.append(pop);
    setTimeout(() => pop.remove(), 1300);
    if (!A.ajustes().anim) return;
    const caja = $("#confeti");
    for (let i = 0; i < 14; i++) {
      const c = el("span", { class: "conf", style: { left: Math.random() * 100 + "%", animationDelay: Math.random() * 0.4 + "s" } }, ["⭐", "🌻", "✨"][i % 3]);
      caja.append(c);
      setTimeout(() => c.remove(), 2600);
    }
  };
  function pintarPetalos() {
    let m = "";
    for (let i = 0; i < 12; i++) m += `<ellipse cx="100" cy="42" rx="17" ry="30" fill="#ffc400" stroke="#e59a00" stroke-width="2.5" transform="rotate(${i * 30} 100 90)"/>`;
    $("#petalos").innerHTML = m;
  }

  /* =================== Ajustes visuales =================== */
  App.aplicarAjustes = function () {
    const a = A.ajustes(), h = document.documentElement;
    h.classList.remove("tam0", "tam1", "tam2");
    h.classList.add("tam" + a.tam);
    h.classList.toggle("contraste", a.contraste);
    h.classList.toggle("sin-anim", !a.anim);
    h.classList.toggle("lento", a.velElem === "lenta");
    document.body.classList.toggle("sin-sol", !a.sol);
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = "#050606";
  };

  /* =================== Navegación ===================
     Cada pantalla se guarda en el historial del navegador,
     así el botón "atrás" del celular también funciona. */
  const PANT = {};
  App.PANT = PANT;
  let actual = { p: "bienvenida", args: {} };
  App.ir = function (p, args = {}, reemplazar = false) {
    const st = { p, args, prof: (history.state && history.state.prof || 0) + (reemplazar ? 0 : 1) };
    try { reemplazar ? history.replaceState(st, "") : history.pushState(st, ""); } catch (e) {}
    mostrar(st);
  };
  function mostrar(st) {
    A.Motor.cerrar();
    actual = st;
    document.body.dataset.pantalla = st.p;
    document.body.dataset.grupo = A.grupo || "";
    const f = PANT[st.p] || PANT.inicio;
    document.documentElement.dataset.grupo = A.grupo || "";
    pantalla().replaceChildren();
    pantalla().classList.remove("entra"); void pantalla().offsetWidth; pantalla().classList.add("entra");
    f(st.args || {});
    window.scrollTo(0, 0);
    const h = $("h1", pantalla());
    if (h && st.p !== "actividad") { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }
  window.addEventListener("popstate", (e) => { if (e.state && e.state.p) mostrar(e.state); else App.inicio(); });
  App.volver = () => { if (history.state && history.state.prof > 1) history.back(); else App.inicio(); };
  App.inicio = () => {
    const p = A.perfil();
    if (!p) return App.ir("bienvenida");
    if (!A.grupo) return App.ir("grupo");
    App.ir("inicio");
  };
  App.salir = () => {
    A.Motor.cerrar();
    A.guardar();
    const n = A.perfil() && A.perfil().nombre;
    App.ir("bienvenida", { despedida: true });
    Sol.decir("¡Hasta pronto" + (n ? ", " + n : "") + "! Guardé tu avance.", "wave");
  };

  /* =================== Componentes =================== */
  const tarjeta = (img, titulo, desc, onclick, extra = {}) =>
    btn([A.img(img, { cls: "tarjeta-img", decorativa: true }), el("span", { class: "tarjeta-txt" }, el("strong", {}, titulo), desc ? el("small", {}, desc) : null, extra.pie || null)],
      onclick, "tarjeta " + (extra.cls || ""), Object.assign({ "aria-label": titulo + (desc ? ". " + desc : "") }, extra.attrs || {}));
  const barra = (pct, etiqueta) => el("div", { class: "barra", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": Math.round(pct), "aria-label": etiqueta },
    el("i", { style: { width: Math.min(100, pct) + "%" } }));
  const hechosCat = (cat) => A.actsDe(cat, A.grupo).reduce((s, a) => s + A.Progreso.de(a.id).hechos, 0);

  /** Ventana de confirmación accesible (sin alert ni confirm del navegador) */
  App.confirmar = (mensaje, si = "Sí", no = "No") => new Promise((ok) => {
    const prev = document.activeElement;
    const cerrar = (v) => { capa.remove(); if (prev) prev.focus(); ok(v); };
    const bSi = btn(si, () => cerrar(true), "btn"), bNo = btn(no, () => cerrar(false), "btn sec");
    const capa = el("div", { class: "modal-capa", onkeydown: (e) => { if (e.key === "Escape") cerrar(false); } },
      el("div", { class: "modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "modalTxt" }, el("p", { id: "modalTxt" }, mensaje), el("div", { class: "fila-btns" }, bNo, bSi)));
    document.body.append(capa);
    A.voz.hablar(mensaje);
    bNo.focus();
  });
  App.aviso = (texto) => {
    const t = el("div", { class: "aviso", role: "status" }, texto);
    document.body.append(t);
    setTimeout(() => t.remove(), 3500);
  };
  App.alProgresar = () => pintarPerfil();
  function pintarPerfil() {
    const p = A.perfil();
    $("#bLogros .ico").textContent = p ? p.avatar : "🏆";
    $("#bLogros .lbl").textContent = p && p.nombre ? p.nombre.split(" ")[0] : "Logros";
  }
  App.pintarPerfil = pintarPerfil;

  /* =================== PANTALLAS =================== */

  /* ---- Bienvenida: elegir o crear perfil ---- */
  PANT.bienvenida = function (args) {
    const perfiles = Object.values(A.datos.perfiles);
    const titular = (args.despedida ? "¡Hasta pronto!" : "Aprender para la vida").split(" ");
    const arte = el("div", { class: "hero-escena", "aria-hidden": "true" });
    arte.innerHTML = `<div class="he-halo"></div><svg class="he-flor" viewBox="0 0 200 200">${Array.from({ length: 12 }, (_, i) => `<ellipse cx="100" cy="44" rx="17" ry="34" fill="#ffc400" stroke="#e59a00" stroke-width="2" transform="rotate(${i * 30} 100 100)"/>`).join("")}<circle cx="100" cy="100" r="38" fill="#7a4b25"/><circle cx="88" cy="94" r="5" fill="#fff"/><circle cx="112" cy="94" r="5" fill="#fff"/><path d="M86 110 Q100 124 114 110" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></svg>` +
      [["🌍", "Planeta"], ["❤️", "Cuerpo"], ["🛒", "Compras"], ["🚦", "Calle 3D"], ["📚", "Cuentos"], ["🧩", "Juegos"]].map(([e, t], i) => `<span class="he-chip" style="--i:${i}"><b>${e}</b>${t}</span>`).join("");
    const hero = el("div", { class: "hero hero-v4" },
      el("div", { class: "hero-txt" },
        el("p", { class: "hero-eyebrow" }, "🌻 APRENDO"),
        el("h1", { class: "hero-titular", "aria-label": titular.join(" ") }, titular.map((w, i) => el("span", { style: "--i:" + i, "aria-hidden": "true" }, w + " "))),
        el("p", { class: "lead" }, args.despedida ? "Guardamos tu avance. Vuelve cuando quieras." : "Juegos para explorar, tocar y aprender haciendo. A tu ritmo."),
        btn("🔊 Escuchar", () => A.voz.hablar("Hola. Bienvenido a APRENDO. Elige tu nombre o crea uno nuevo.", { forzar: true }), "btn sec")),
      arte);
    // Las fichas flotan siguiendo el dedo o el ratón (efecto de profundidad)
    hero.addEventListener("pointermove", (e) => {
      if (!A.ajustes().anim) return;
      const r = hero.getBoundingClientRect();
      arte.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      arte.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
    const cont = el("section", { class: "bienvenida" }, hero,
      el("div", { class: "pasos-inicio", "aria-hidden": "true" }, ["1 · Elige tu perfil", "2 · Tu etapa", "3 · Tu ruta de niveles"].map((t) => el("span", {}, t))),
      el("h2", { id: "tituloPerfiles" }, perfiles.length ? "¿Quién va a aprender hoy?" : "Vamos a empezar: crea tu perfil"));
    // Buscador para cuando hay muchos perfiles en el equipo (aula, centro)
    const grid = el("div", { class: "grid-perfiles", role: "list", "aria-labelledby": "tituloPerfiles" });
    const pintar = (filtro) => {
      grid.replaceChildren();
      perfiles.filter((p) => !filtro || A.normNombre(p.nombre).includes(A.normNombre(filtro)))
        .sort((a, b) => (b.ultimoUso || 0) - (a.ultimoUso || 0)).forEach((p) => grid.append(App.tarjetaPerfil(p)));
      grid.append(btn([el("span", { class: "avatar-grande", "aria-hidden": "true" }, "➕"), el("strong", {}, "Nuevo perfil"), el("small", {}, "Nombre, etapa y dibujo")], () => App.ir("perfil", { nuevo: true }), "perfil-card nuevo", { role: "listitem" }));
    };
    if (perfiles.length > 6) {
      const buscar = el("input", { type: "search", class: "input-grande", placeholder: "Buscar mi nombre…", "aria-label": "Buscar perfil por nombre", autocomplete: "off" });
      buscar.addEventListener("input", () => pintar(buscar.value));
      cont.append(el("label", { class: "campo buscar-perfil" }, el("span", {}, "🔎 Buscar"), buscar));
    }
    pintar("");
    cont.append(grid, el("p", { class: "nota" }, "💡 Cada perfil guarda su propio avance en este equipo. No pedimos datos personales."));
    pantalla().append(cont);
  };

  /** Tarjeta de un perfil registrado: nombre, etapa, nivel y estrellas */
  App.tarjetaPerfil = function (p, extra = {}) {
    const g = p.grupo, d = g && p.ruta && p.ruta[g];
    const est = d ? Object.values(d.juegos || {}).reduce((s, r) => s + (r.estrellas || 0), 0) : 0;
    const hechos = d ? Object.values(d.juegos || {}).filter((r) => r.completado).length : 0;
    const nivel = d && A.RUTA ? Math.min(5, Math.floor(hechos / 3) + 1) : 1;
    return btn([
      el("span", { class: "avatar-grande", "aria-hidden": "true" }, p.avatar),
      el("strong", {}, p.nombre || "Sin nombre"),
      el("span", { class: "chip-etapa e-" + (g || "ninguna") }, g ? A.GRUPOS[g].t : "Elegir etapa"),
      g ? el("small", {}, "Nivel " + nivel + " · ★ " + est) : null
    ], () => App.entrar(p), "perfil-card " + (extra.cls || ""), { role: "listitem", "aria-label": "Entrar como " + (p.nombre || "perfil sin nombre") + (g ? ", " + A.GRUPOS[g].t + ", nivel " + nivel + ", " + est + " estrellas" : "") });
  };
  /** Entrar con un perfil existente (nunca se crea otro) */
  App.entrar = function (p) {
    A.datos.actual = p.id; p.ultimoUso = Date.now(); A.grupo = p.grupo; A.guardar();
    App.aplicarAjustes(); pintarPerfil(); bienvenidaDada = false;
    App.inicio();
  };

  const MSG_DUPLICADO = "Este usuario ya se encuentra registrado. Por favor, selecciona su perfil existente.";
  /** Mensaje claro cuando el nombre ya existe (en la misma etapa o en otra) */
  function msgDuplicado(p, grupo) {
    const etapa = p && p.grupo && A.GRUPOS[p.grupo] ? A.GRUPOS[p.grupo].t : "";
    const otra = p && p.grupo && grupo && p.grupo !== grupo;
    // Corto y claro. (Un nombre tampoco se repite en otra etapa: la persona crece y cambia de etapa.)
    return (otra ? "Ya existe «" + p.nombre + "» en " + etapa + "." : "Este usuario ya se encuentra registrado" + (etapa ? " en " + etapa : "") + ".") +
      " Si es la misma persona, toca su perfil. Si es otra persona, agrega su apellido o una inicial. Por ejemplo: " + (p ? p.nombre.split(" ")[0] : "Eva") + " T.";
  }
  App.msgDuplicado = msgDuplicado;
  const ETAPAS_UI = { ninos: { ico: "🧸", d: "Juegos coloridos con personajes" }, adol: { ico: "🎧", d: "Retos modernos y tecnológicos" }, adultos: { ico: "🧭", d: "Habilidades para la vida diaria" } };
  /** Validación completa de un perfil: en pantalla y en la base de datos.
      Devuelve { ok } o { ok:false, duplicado: perfilExistente|null, msg }. */
  App.validarPerfil = async function (nombre, grupo, exceptoId) {
    const limpio = String(nombre || "").replace(/\s+/g, " ").trim();
    if (!limpio) return { ok: false, msg: "Escribe el nombre de la persona." };
    if (!grupo) return { ok: false, msg: "Elige la etapa: niño, adolescente o adulto." };
    const enPantalla = A.perfilDuplicado(limpio, grupo, exceptoId);
    if (enPantalla) return { ok: false, duplicado: enPantalla, msg: msgDuplicado(enPantalla, grupo), distinguir: true };
    if (A.DB && A.DB.ok) {
      try {
        const enBase = await A.DB.buscar(limpio, grupo);
        if (enBase && enBase.id !== exceptoId) { const d = A.datos.perfiles[enBase.id] || enBase; return { ok: false, duplicado: A.datos.perfiles[enBase.id] || null, msg: msgDuplicado(d, grupo), distinguir: true }; }
      } catch (e) { /* si la base falla, vale la validación en pantalla */ }
    }
    return { ok: true, nombre: limpio };
  };

  /* ---- Registrar o editar perfil: nombre, etapa y dibujo ---- */
  PANT.perfil = function (args) {
    const p = args.nuevo ? null : A.perfil();
    let avatar = p ? p.avatar : "🌻", grupoSel = p ? p.grupo : null, guardando = false;
    const inp = el("input", { type: "text", id: "nombrePerfil", class: "input-grande", maxlength: "24", value: p ? p.nombre : "", autocomplete: "off", "aria-describedby": "avisoNombre", required: true });
    const aviso = el("div", { class: "aviso-nombre", id: "avisoNombre", role: "alert", hidden: true });
    const limpiarAviso = () => { aviso.hidden = true; inp.removeAttribute("aria-invalid"); };
    const pista = el("p", { class: "nota pista-nombre", "aria-live": "polite", hidden: true });
    inp.addEventListener("input", () => {
      limpiarAviso();
      const d = A.perfilDuplicado(inp.value, grupoSel, p ? p.id : null);
      pista.hidden = !d;
      if (d) pista.textContent = "⚠️ Ya hay un perfil «" + d.nombre + "»" + (d.grupo && A.GRUPOS[d.grupo] ? " en " + A.GRUPOS[d.grupo].t : "") + ". Si es otra persona, agrega su apellido o una inicial.";
    });
    const etapas = el("div", { class: "etapas-sel", role: "radiogroup", "aria-label": "Etapa" });
    Object.entries(A.GRUPOS).forEach(([k, g]) => {
      const b = btn([el("span", { class: "et-ico", "aria-hidden": "true" }, ETAPAS_UI[k].ico), el("strong", {}, g.t), el("small", {}, ETAPAS_UI[k].d)], () => {
        grupoSel = k; limpiarAviso(); A.sfx.toque();
        $$(".etapa-btn", etapas).forEach((x) => x.setAttribute("aria-checked", String(x === b)));
      }, "etapa-btn e-" + k, { role: "radio", "aria-checked": String(k === grupoSel) });
      etapas.append(b);
    });
    const avs = el("div", { class: "avatares", role: "radiogroup", "aria-label": "Elige tu dibujo" });
    AVATARES.forEach((a) => {
      const b = btn(a, () => { avatar = a; $$(".av", avs).forEach((x) => x.setAttribute("aria-checked", String(x === b))); A.sfx.toque(); }, "av", { role: "radio", "aria-checked": String(a === avatar), "aria-label": "Dibujo " + a });
      avs.append(b);
    });
    const mostrarAviso = (res) => {
      aviso.replaceChildren(el("p", {}, "⚠️ " + res.msg));
      if (res.duplicado || res.distinguir) aviso.append(el("div", { class: "fila-btns" }, res.duplicado ? App.tarjetaPerfil(res.duplicado, { cls: "mini" }) : null,
        btn("✏️ Agregar apellido o inicial", () => { inp.value = inp.value.replace(/\s+$/, "") + " "; limpiarAviso(); inp.focus(); try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {} Sol.decir("Escribe el apellido o la primera letra del apellido.", "point"); }, "btn sec")));
      aviso.hidden = false; inp.setAttribute("aria-invalid", "true");
      A.sfx.animo(); Sol.decir(res.msg, "point");
      aviso.scrollIntoView({ block: "center", behavior: A.ajustes().anim ? "smooth" : "auto" });
    };
    const guardar = async () => {
      if (guardando) return;
      guardando = true;
      try {
        const res = await App.validarPerfil(inp.value, grupoSel, p ? p.id : null);
        if (!res.ok) { mostrarAviso(res); if (!res.duplicado) inp.focus(); return; }
        if (p) {
          // Editar: el progreso de cada etapa se conserva
          const antes = { nombre: p.nombre, grupo: p.grupo };
          p.nombre = res.nombre; p.avatar = avatar; p.grupo = grupoSel;
          if (A.DB && A.DB.ok) {
            const r = await A.DB.actualizar(p).catch(() => ({ ok: true }));
            if (!r.ok && r.duplicado) { Object.assign(p, antes); return mostrarAviso({ msg: MSG_DUPLICADO, duplicado: null }); }
          }
          A.grupo = p.grupo; A.guardar(); pintarPerfil(); App.aviso("✔ Perfil actualizado."); App.inicio();
          return;
        }
        // Nuevo: se registra primero en la base (rechaza duplicados) y luego en el equipo
        const nuevo = A.armarPerfil(res.nombre, avatar, grupoSel);
        if (A.DB && A.DB.ok) {
          const r = await A.DB.registrar(nuevo).catch(() => ({ ok: true }));
          if (!r.ok && r.duplicado) { const d = A.perfilDuplicado(res.nombre, grupoSel); return mostrarAviso({ msg: msgDuplicado(d, grupoSel), duplicado: d, distinguir: true }); }
        }
        if (A.perfilDuplicado(res.nombre, grupoSel)) { const d = A.perfilDuplicado(res.nombre, grupoSel); return mostrarAviso({ msg: msgDuplicado(d, grupoSel), duplicado: d, distinguir: true }); }
        nuevo.ultimoUso = Date.now();
        A.datos.perfiles[nuevo.id] = nuevo; A.datos.actual = nuevo.id; A.grupo = grupoSel;
        A.guardar(); App.aplicarAjustes(); pintarPerfil(); bienvenidaDada = false;
        App.aviso("✔ Perfil creado. ¡Bienvenido, " + nuevo.nombre + "!");
        App.ir("inicio", {}, true);
      } finally { guardando = false; }
    };
    pantalla().append(el("section", { class: "panel form-perfil" },
      el("h1", {}, p ? "Mi perfil" : "Nuevo perfil"),
      el("label", { class: "campo", for: "nombrePerfil" }, el("span", {}, "1. Nombre"), inp), pista,
      el("h2", {}, "2. Etapa"), etapas,
      p ? el("p", { class: "nota" }, "Si cambias de etapa, el avance de cada etapa se guarda por separado.") : null,
      el("h2", {}, "3. Elige tu dibujo"), avs,
      aviso,
      p ? el("p", { class: "nota" }, "🆔 Identificador: " + String(p.uid || p.id).slice(0, 8) + " · Registrado el " + new Date(p.creado || Date.now()).toLocaleDateString("es-PE")) : null,
      el("div", { class: "fila-btns" }, btn(p ? "✔ Guardar cambios" : "✔ Crear perfil", guardar, "btn grande primario"), btn("Cancelar", () => App.volver(), "btn sec"))));
  };

  /* ---- Elegir etapa (para perfiles de versiones anteriores o para cambiar de etapa) ---- */
  PANT.grupo = function () {
    const p = A.perfil();
    const cont = el("section", {}, el("h1", {}, "¿En qué etapa estás?"), el("p", { class: "lead" }, "Cada etapa tiene sus propios juegos y niveles. El avance de cada una se guarda por separado."));
    const grid = el("div", { class: "etapas-sel grande" });
    Object.entries(A.GRUPOS).forEach(([k, g]) => grid.append(btn([el("span", { class: "et-ico", "aria-hidden": "true" }, ETAPAS_UI[k].ico), el("strong", {}, g.t), el("small", {}, ETAPAS_UI[k].d)], async () => {
      if (p && p.grupo !== k) {
        const res = await App.validarPerfil(p.nombre || "", k, p.id);
        if (!res.ok && res.duplicado) { App.aviso("⚠️ " + res.msg); Sol.decir(res.msg, "point"); return; }
        if (!res.ok && !p.nombre) { App.aviso("Primero escribe un nombre en tu perfil."); return App.ir("perfil"); }
        p.grupo = k; A.guardar();
      }
      A.grupo = k;
      Sol.burbuja(g.saludo, "wave"); App.ir("inicio", {}, true);
    }, "etapa-btn e-" + k, { "aria-current": p && p.grupo === k ? "true" : null })));
    cont.append(grid);
    pantalla().append(cont);
  };

  /* ---- Inicio del grupo: secciones y categorías ---- */
  let bienvenidaDada = false;
  /** Sol da la bienvenida en voz alta. Si el navegador aún no deja hablar, espera el primer toque. */
  App.bienvenida = function () {
    if (bienvenidaDada) return;
    bienvenidaDada = true;
    const p = A.perfil();
    const txt = "¡Hola" + (p && p.nombre ? ", " + p.nombre : "") + "! Bienvenido a APRENDO. ¿Qué quieres aprender hoy?";
    Sol.decir(txt, "wave");
    const reintentar = () => { if (!document.body.classList.contains("voz-on")) A.voz.hablar(txt); document.removeEventListener("pointerdown", reintentar); };
    setTimeout(() => { if (!document.body.classList.contains("voz-on")) document.addEventListener("pointerdown", reintentar, { once: true }); }, 900);
  };
  PANT.inicio = function () {
    if (!A.grupo) return PANT.grupo();
    const p = A.perfil();
    if (!p) return App.ir("bienvenida", {}, true);
    App.bienvenida();
    const g = A.grupo, R = A.Ruta, res = R.resumen(g), sig = R.siguienteJuego(g);
    const nvAct = res.nivel, eAct = R.estadoNivel(g, nvAct);
    const cont = el("section", { class: "inicio" });
    // 1. Bienvenida y resumen del progreso
    cont.append(el("div", { class: "hola-panel" },
      el("div", { class: "hola-txt" },
        el("p", { class: "eyebrow" }, el("span", { class: "chip-etapa e-" + g }, A.GRUPOS[g].t), " · Nivel " + nvAct + ": " + A.NOMBRES_NIVEL[nvAct - 1]),
        el("h1", {}, "¡Hola, " + (p.nombre || "amigo") + "! " + p.avatar),
        el("p", { class: "lead" }, res.todo ? "¡Completaste toda tu ruta! Puedes repetir juegos para ganar más estrellas." : sig ? "Tu siguiente juego: " + sig.t + "." : "Elige un nivel para jugar."),
        el("div", { class: "fila-btns" },
          sig ? btn([el("span", { "aria-hidden": "true" }, "▶ "), (R.datos(g).juegos[sig.id] || {}).parcial ? "Continuar" : "Jugar ahora"], () => App.ir("jugar", { id: sig.id }), "btn grande primario") : null,
          btn("🔊 Escuchar", () => A.voz.hablar("Hola " + (p.nombre || "") + ". Estás en el nivel " + nvAct + ". Completaste " + res.completados + " de " + res.total + " juegos y tienes " + res.estrellas + " estrellas.", { forzar: true }), "btn sec"))),
      el("div", { class: "hola-stats" },
        R.anillo(res.pct, res.pct + "%", "Progreso general: " + res.pct + "%"),
        el("ul", { class: "stats" },
          el("li", { class: "st verde" }, el("b", {}, res.completados + "/" + res.total), el("span", {}, "juegos")),
          el("li", { class: "st rosa" }, el("b", {}, "★ " + res.estrellas), el("span", {}, "estrellas")),
          el("li", { class: "st azul" }, el("b", {}, res.desbloqueados + "/5"), el("span", {}, "niveles abiertos")),
          el("li", { class: "st rosa" }, el("b", {}, "🏅 " + res.premios), el("span", {}, "recompensas"))))));
    // 2. Acceso a los niveles
    cont.append(el("div", { class: "sec-cab" }, el("h2", { class: "sec-titulo" }, el("span", { "aria-hidden": "true" }, "🗺️ "), "Mi ruta de aprendizaje"),
      el("span", { class: "sec-ayuda" }, "Completa todos los juegos de un nivel para abrir el siguiente.")), R.mapa(g));
    // 3. Juegos disponibles del nivel actual
    const grid = el("div", { class: "juegos-nivel" });
    R.niveles(g)[nvAct - 1].juegos.forEach((j) => grid.append(R.tarjetaJuego(g, j, eAct.estado !== "bloqueado")));
    cont.append(el("div", { class: "sec-cab" }, el("h2", { class: "sec-titulo" }, el("span", { "aria-hidden": "true" }, "🎮 "), "Juegos de tu nivel"),
      btn("Ver nivel " + nvAct + " ➜", () => App.ir("nivel", { n: nvAct }), "btn-link")), grid);
    // 4. Recompensas y accesos rápidos
    cont.append(el("div", { class: "dos-col" },
      el("div", { class: "bloque" }, el("div", { class: "sec-cab" }, el("h2", { class: "sec-titulo" }, el("span", { "aria-hidden": "true" }, "🏆 "), "Mis recompensas"), btn("Ver todo ➜", () => App.ir("logros"), "btn-link")), R.premiosUI(g, 3)),
      el("div", { class: "bloque" }, el("h2", { class: "sec-titulo" }, el("span", { "aria-hidden": "true" }, "♿ "), "Cómo me siento cómodo"),
        el("div", { class: "accesos" },
          btn([el("span", { "aria-hidden": "true" }, "🔠"), " Letra más grande"], () => { const a = A.ajustes(); a.tam = (a.tam + 1) % 3; A.guardar(); App.aplicarAjustes(); App.aviso("Tamaño de letra: " + ["normal", "grande", "extra grande"][a.tam] + "."); }, "acceso"),
          btn([el("span", { "aria-hidden": "true" }, A.ajustes().sonidos ? "🔊" : "🔇"), A.ajustes().sonidos ? " Quitar sonidos" : " Poner sonidos"], (e) => { const a = A.ajustes(); a.sonidos = !a.sonidos; A.guardar(); App.ir("inicio", {}, true); }, "acceso"),
          btn([el("span", { "aria-hidden": "true" }, "🐢"), A.ajustes().velElem === "lenta" ? " Velocidad normal" : " Todo más lento"], () => { const a = A.ajustes(); a.velElem = a.velElem === "lenta" ? "normal" : "lenta"; A.guardar(); App.aplicarAjustes(); App.ir("inicio", {}, true); }, "acceso"),
          btn([el("span", { "aria-hidden": "true" }, "⚙️"), " Más ajustes"], () => App.ir("ajustes"), "acceso")))));
    // 5. Práctica libre: todas las actividades que ya existían
    const libre = el("details", { class: "practica-libre" }, el("summary", {}, el("span", { "aria-hidden": "true" }, "📚 "), "Práctica libre: todas las actividades"));
    cont.append(libre, el("div", { class: "fila-btns" }, btn("Cambiar de etapa (" + A.GRUPOS[g].t + ")", () => App.ir("grupo"), "btn sec chico"), btn("👤 Cambiar de perfil", () => App.ir("bienvenida"), "btn sec chico")));
    const cont2 = libre;
    // Continuar donde me quedé
    if (p && p.ultimo && p.ultimo.grupo === A.grupo && A.actividad(p.ultimo.act)) {
      const act = A.actividad(p.ultimo.act), n = A.Progreso.nivel(act.id);
      cont2.append(btn([A.img(act.img, { cls: "tarjeta-img", decorativa: true }), el("span", { class: "tarjeta-txt" }, el("small", {}, "Continuar donde me quedé"), el("strong", {}, A.titulo(act)), el("small", {}, "Nivel: " + ["", "Fácil", "Medio", "Difícil"][n]))],
        () => App.ir("actividad", { id: act.id }), "tarjeta continuar"));
    }
    // Niños: fila grande de juegos para empezar a jugar con un solo toque
    const DEST = {
      ninos: ["com-calle3d", "des-viaje", "des-cuerpo", "vida-higiene", "vida-mesa", "j-rompe", "j-memoria", "j-colorear", "des-animales", "j-atrapar"],
      adol: ["cien-tierra", "cue-viaje", "com-calle3d", "cue-partes", "vida-higiene", "vida-mesa", "din-vuelto", "din-bodega", "j-rompe", "soc-redes", "j-memoria"],
      adultos: ["com-calle3d", "sal-viaje", "sal-partes", "vida-higiene", "din-vuelto", "din-mercado", "din-celular", "din-cajero", "tra-entrevista", "j-rompe"]
    };
    {
      const juegos = DEST[A.grupo].map(A.actividad).filter(Boolean);
      const fila = el("div", { class: "a-jugar" });
      juegos.forEach((a, i) => fila.append(btn([A.img(a.img, { cls: "aj-img", decorativa: true }), el("span", {}, A.titulo(a))], () => App.ir("actividad", { id: a.id }), "aj-btn c" + (i % 6), { "aria-label": A.titulo(a) })));
      cont2.append(el("h2", { class: "sec-titulo" }, el("span", { "aria-hidden": "true" }, "🎈 "), A.grupo === "ninos" ? "¡A jugar!" : "¡A practicar!"), fila);
    }
    A.SECCIONES.forEach((sec) => {
      const cats = sec.cats.filter((c) => A.catsDe(A.grupo).includes(c));
      if (!cats.length) return;
      const grid = el("div", { class: "grid-tarjetas" });
      cats.forEach((c) => {
        const h = hechosCat(c);
        grid.append(tarjeta(A.CATEGORIAS[c].img, A.tituloCat(c), "", () => App.ir("categoria", { cat: c }),
          { cls: "cat-card", attrs: { style: "--c:" + A.CATEGORIAS[c].color }, pie: el("span", { class: "mini-prog" }, barra(Math.min(100, h * 2), "Avance en " + A.tituloCat(c))) }));
      });
      cont2.append(el("h2", { class: "sec-titulo" }, el("span", { "aria-hidden": "true" }, sec.icono + " "), sec.t), grid);
    });
    // Recordar si la práctica libre estaba abierta
    try { libre.open = sessionStorage.getItem("aprendo_libre") === "1"; } catch (e) {}
    libre.addEventListener("toggle", () => { try { sessionStorage.setItem("aprendo_libre", libre.open ? "1" : "0"); } catch (e) {} });
    pantalla().append(cont);
  };

  /* ---- Categoría: lista de actividades ---- */
  PANT.categoria = function ({ cat }) {
    if (!A.CATEGORIAS[cat] || !A.grupo) return App.inicio();
    const cont = el("section", { style: "--c:" + A.CATEGORIAS[cat].color }, el("h1", {}, A.tituloCat(cat)));
    const grid = el("div", { class: "grid-tarjetas" });
    A.actsDe(cat, A.grupo).forEach((a) => {
      const pr = A.Progreso.de(a.id), n = A.Progreso.nivel(a.id);
      grid.append(tarjeta(a.img, A.titulo(a), A.grupo === "ninos" ? "" : a.desc, () => App.ir("actividad", { id: a.id }),
        { cls: "act-card", pie: el("span", { class: "estrellas", "aria-label": "Nivel " + n + " de 3" }, "★".repeat(n) + "☆".repeat(3 - n)) }));
    });
    cont.append(grid);
    pantalla().append(cont);
  };

  /* ---- Actividad ---- */
  PANT.actividad = function ({ id }) {
    const act = A.actividad(id);
    if (!act || !A.grupo) return App.inicio();
    const p = A.perfil();
    if (p) { p.ultimo = { grupo: A.grupo, act: id, cat: act.cat, t: Date.now() }; A.guardar(); }
    const cont = el("section", { class: "actividad", style: "--c:" + A.CATEGORIAS[act.cat].color });
    pantalla().append(cont);
    A.Motor.abrir(act, cont);
  };

  /* ---- Mis logros ---- */
  function plantaSVG(total) {
    const etapa = total >= 100 ? 5 : total >= 60 ? 4 : total >= 30 ? 3 : total >= 15 ? 2 : total >= 5 ? 1 : 0;
    const alto = [0, 40, 80, 120, 150, 170][etapa];
    let s = `<svg viewBox="0 0 200 260" class="planta" role="img" aria-label="Tu girasol: etapa ${etapa + 1} de 6"><rect x="40" y="215" width="120" height="40" rx="8" fill="#b5651d"/><rect x="30" y="205" width="140" height="18" rx="6" fill="#8b4513"/>`;
    if (etapa === 0) s += `<ellipse cx="100" cy="205" rx="10" ry="7" fill="#7a4b25"/>`;
    else {
      s += `<rect x="96" y="${205 - alto}" width="8" height="${alto}" fill="#3f9a4b"/>`;
      if (etapa >= 2) s += `<ellipse cx="80" cy="${205 - alto * 0.4}" rx="20" ry="8" fill="#4caf50"/><ellipse cx="120" cy="${205 - alto * 0.6}" rx="20" ry="8" fill="#4caf50"/>`;
      if (etapa === 1) s += `<ellipse cx="90" cy="${205 - alto}" rx="12" ry="6" fill="#66bb6a"/><ellipse cx="110" cy="${205 - alto}" rx="12" ry="6" fill="#66bb6a"/>`;
      if (etapa === 3) s += `<circle cx="100" cy="${205 - alto}" r="14" fill="#9ccc65"/>`;
      if (etapa >= 4) {
        const cy = 205 - alto, r = etapa === 5 ? 32 : 24;
        for (let i = 0; i < 12; i++) s += `<ellipse cx="100" cy="${cy - r}" rx="${r * 0.4}" ry="${r * 0.75}" fill="#ffc400" transform="rotate(${i * 30} 100 ${cy})"/>`;
        s += `<circle cx="100" cy="${cy}" r="${r * 0.7}" fill="#7a4b25"/>`;
        if (etapa === 5) s += `<circle cx="92" cy="${cy - 3}" r="3" fill="#fff"/><circle cx="108" cy="${cy - 3}" r="3" fill="#fff"/><path d="M90 ${cy + 7} Q100 ${cy + 15} 110 ${cy + 7}" stroke="#fff" stroke-width="3" fill="none"/>`;
      }
    }
    return { svg: s + "</svg>", etapa, siguiente: [5, 15, 30, 60, 100, null][etapa] };
  }
  PANT.logros = function () {
    const p = A.perfil(), total = A.Progreso.total();
    const pl = plantaSVG(total);
    const cont = el("section", { class: "pant-logros" }, el("h1", {}, "Mi progreso y recompensas"));
    if (A.grupo && A.Ruta) {
      const g = A.grupo, R = A.Ruta, res = R.resumen(g);
      const filas = R.niveles(g).map((nv) => {
        const e = R.estadoNivel(g, nv.n);
        return el("tr", { class: e.estado },
          el("th", { scope: "row" }, "Nivel " + nv.n + " · " + e.nombre),
          el("td", {}, el("span", { class: "chip-estado " + e.estado }, { bloqueado: "🔒 Bloqueado", disponible: "▶ Disponible", completado: "✔ Completado" }[e.estado])),
          el("td", {}, e.completados + " / " + e.total),
          el("td", {}, e.pct + "%"),
          el("td", {}, R.estrellasUI(e.estrellas, e.estrellasMax)));
      });
      const pendientes = [];
      R.niveles(g).forEach((nv) => { if (R.disponible(g, nv.n)) nv.juegos.forEach((j) => { if (!(R.datos(g).juegos[j.id] || {}).completado) pendientes.push([nv.n, j]); }); });
      cont.append(
        el("div", { class: "logro-resumen" },
          R.anillo(res.pct, res.pct + "%", "Progreso general: " + res.pct + "%"),
          el("ul", { class: "stats" },
            el("li", { class: "st azul" }, el("b", {}, "Nivel " + res.nivel), el("span", {}, "nivel actual")),
            el("li", { class: "st verde" }, el("b", {}, String(res.completados)), el("span", {}, "juegos completados")),
            el("li", { class: "st" }, el("b", {}, String(res.pendientes)), el("span", {}, "juegos pendientes")),
            el("li", { class: "st rosa" }, el("b", {}, "★ " + res.estrellas), el("span", {}, "estrellas ganadas")),
            el("li", { class: "st verde" }, el("b", {}, res.desbloqueados + " / 5"), el("span", {}, "niveles desbloqueados")),
            el("li", { class: "st rosa" }, el("b", {}, String(res.premios)), el("span", {}, "insignias y medallas"))),
          btn("🔊 Escuchar", () => A.voz.hablar("Estás en el nivel " + res.nivel + ". Completaste " + res.completados + " juegos. Te faltan " + res.pendientes + ". Ganaste " + res.estrellas + " estrellas y " + res.premios + " recompensas.", { forzar: true }), "btn sec")),
        el("h2", {}, "Mis niveles"),
        el("div", { class: "tabla-scroll" }, el("table", { class: "tabla-niveles" }, el("thead", {}, el("tr", {}, ["Nivel", "Estado", "Juegos", "Avance", "Estrellas"].map((t) => el("th", { scope: "col" }, t)))), el("tbody", {}, filas))),
        pendientes.length ? el("h2", {}, "Juegos que me faltan") : null,
        pendientes.length ? el("div", { class: "pendientes" }, pendientes.slice(0, 6).map(([n, j]) => btn([el("span", { "aria-hidden": "true" }, j.ico + " "), j.t, el("small", {}, " · Nivel " + n)], () => App.ir("jugar", { id: j.id }), "chip-juego"))) : null,
        el("h2", {}, "Medallas, insignias y trofeo"), R.vitrina(g));
    }
    cont.append(el("h2", {}, "Mi girasol de práctica libre"));
    const arte = el("div", { class: "planta-caja" }); arte.innerHTML = pl.svg;
    cont.append(el("div", { class: "logros-top panel" }, arte, el("div", {},
      el("p", { class: "numero-grande" }, String(total)), el("p", {}, "ejercicios terminados"),
      el("p", {}, pl.siguiente ? "Tu girasol crece cuando terminas ejercicios. Faltan " + (pl.siguiente - total) + " para que crezca." : "¡Tu girasol está completo! Sigue aprendiendo."),
      btn("🔊 Escuchar", () => A.voz.hablar("Terminaste " + total + " ejercicios. ¡Muy bien!", { forzar: true }), "btn sec"))));
    // Medallas y avance por tema
    const lista = el("div", { class: "lista-avance" });
    A.catsDe(A.grupo || "ninos").forEach((c) => {
      const h = hechosCat(c);
      const med = h >= 60 ? "🥇" : h >= 30 ? "🥈" : h >= 10 ? "🥉" : "";
      lista.append(el("div", { class: "fila-avance" }, A.img(A.CATEGORIAS[c].img, { cls: "mini-img", decorativa: true }), el("div", {}, el("strong", {}, A.tituloCat(c) + " " + med), barra(Math.min(100, (h / 60) * 100), "Avance en " + A.tituloCat(c)), el("small", {}, h + " ejercicios · medallas a los 10, 30 y 60"))));
    });
    cont.append(el("h2", {}, "Mi avance por tema"), lista,
      el("div", { class: "fila-btns" }, btn("✏️ Editar mi perfil", () => App.ir("perfil"), "btn sec")));
    pantalla().append(cont);
  };

  /* ---- Ajustes de accesibilidad ---- */
  PANT.ajustes = function () {
    const a = A.ajustes();
    const fila = (titulo, ...ctrl) => el("div", { class: "ajuste" }, el("span", { class: "ajuste-t" }, titulo), el("div", { class: "ajuste-c" }, ctrl));
    const grupoBtns = (valores, actualV, onSel, nombre) => {
      const g = el("div", { class: "segmentos", role: "radiogroup", "aria-label": nombre });
      valores.forEach(([v, t]) => { const b = btn(t, () => { onSel(v); A.guardar(); App.aplicarAjustes(); $$("button", g).forEach((x) => x.setAttribute("aria-checked", String(x === b))); }, "seg", { role: "radio", "aria-checked": String(v === actualV) }); g.append(b); });
      return g;
    };
    const interruptor = (clave, nombre, alCambiar) => {
      const b = btn(a[clave] ? "Sí" : "No", () => { a[clave] = !a[clave]; b.textContent = a[clave] ? "Sí" : "No"; b.setAttribute("aria-checked", String(a[clave])); A.guardar(); App.aplicarAjustes(); alCambiar && alCambiar(a[clave]); }, "interruptor", { role: "switch", "aria-checked": String(a[clave]), "aria-label": nombre });
      return b;
    };
    A.voz.cargar();
    const sel = el("select", { class: "select-grande", "aria-label": "Elegir voz", onchange: (e) => { a.vozNombre = e.target.value; A.guardar(); A.voz.hablar("Hola, esta es mi voz.", { forzar: true }); } },
      A.voz.lista.length ? A.voz.lista.map((v) => el("option", { value: v.name, selected: v.name === (A.voz.elegida() || {}).name }, v.name + " (" + v.lang + ")")) : el("option", {}, "Voz del sistema"));
    const grupoAj = (titulo, ico, ...filas) => el("fieldset", { class: "grupo-ajustes" }, el("legend", {}, el("span", { "aria-hidden": "true" }, ico + " "), titulo), filas);
    pantalla().append(el("section", { class: "panel ajustes" }, el("h1", {}, "Ajustes de accesibilidad"),
      el("p", { class: "lead" }, "Ajusta APRENDO para que sea cómodo. Los cambios se guardan solos en tu perfil."),
      grupoAj("Ver mejor", "👁️",
        fila("Tamaño de letra", grupoBtns([[0, "Normal"], [1, "Grande"], [2, "Extra grande"]], a.tam, (v) => (a.tam = v), "Tamaño de letra")),
        fila("Alto contraste", interruptor("contraste", "Alto contraste"))),
      grupoAj("Escuchar", "🔊",
        fila("Leer en voz alta", interruptor("voz", "Leer en voz alta", (v) => v && A.voz.hablar("Voz activada.", { forzar: true }))),
        fila("Leer la pregunta al aparecer", interruptor("autoLeer", "Leer la pregunta automáticamente")),
        fila("Velocidad de la voz", grupoBtns([["lenta", "🐢 Lenta"], ["normal", "Normal"]], a.velocidad, (v) => { a.velocidad = v; A.voz.hablar("Así hablo ahora.", { forzar: true }); }, "Velocidad de la voz")),
        fila("Voz", sel, btn("🔊 Probar", () => A.voz.hablar("Hola, soy Sol. Así suena mi voz.", { forzar: true }), "btn sec")),
        fila("Sonidos de juego", interruptor("sonidos", "Sonidos de juego")),
        fila("Volumen de los sonidos", grupoBtns([[1, "Bajo"], [2, "Medio"], [3, "Alto"]], a.volumen || 2, (v) => { a.volumen = v; setTimeout(() => A.sfx.bien(), 50); }, "Volumen de los sonidos"))),
      grupoAj("Movimiento (evitar sobrecarga)", "🌙",
        fila("Animaciones", interruptor("anim", "Animaciones")),
        fila("Velocidad de lo que se mueve", grupoBtns([["lenta", "🐢 Más lenta"], ["normal", "Normal"]], a.velElem || "normal", (v) => (a.velElem = v), "Velocidad de los elementos"))),
      grupoAj("Aprender a mi ritmo", "🧩",
        fila("Nivel de apoyo", grupoBtns([[0, "Mucho apoyo"], [1, "Algo de apoyo"], [2, "Poco apoyo"]], a.apoyo == null ? 1 : a.apoyo, (v) => (a.apoyo = v), "Nivel de apoyo")),
        el("p", { class: "nota" }, "«Mucho apoyo»: menos rondas, ejercicios más sencillos y solo 2 respuestas. «Poco apoyo»: más rondas y retos un poco más difíciles. La edad no decide sola la dificultad."),
        fila("Mostrar a Sol", interruptor("sol", "Mostrar a Sol"))),
      A.voz.ok ? null : el("p", { class: "nota" }, "Este navegador no tiene voz. Prueba con Chrome o Safari actualizados."),
      el("div", { class: "fila-btns" }, btn("👤 Cambiar de perfil", () => App.ir("bienvenida"), "btn sec"), btn("🔒 Modo cuidador o docente", () => App.ir("cuidador"), "btn sec"))));
  };

  /** Informe de la ruta para el cuidador: resultados de cada juego */
  function informeRuta(p) {
    const g = p.grupo;
    if (!g || !A.RUTA[g]) return el("p", {}, "Este perfil todavía no tiene etapa.");
    const d = (p.ruta && p.ruta[g]) || { juegos: {} };
    const filas = [];
    A.RUTA[g].forEach((nv) => nv.juegos.forEach((j) => {
      const r = d.juegos[j.id] || {};
      filas.push(el("tr", {}, el("td", {}, nv.n), el("td", {}, j.t), el("td", {}, r.completado ? "✔ Completado" : r.parcial && r.parcial.hechas > 0 ? "En curso (" + r.parcial.hechas + "/" + r.parcial.total + ")" : "—"),
        el("td", {}, "★".repeat(r.estrellas || 0) || "—"), el("td", {}, r.partidas || 0), el("td", {}, r.rondas ? r.limpias + "/" + r.rondas : "—"), el("td", {}, r.pistas || 0),
        el("td", {}, r.ultima ? new Date(r.ultima).toLocaleDateString("es-PE") : "—")));
    }));
    return el("div", { class: "tabla-scroll" }, el("table", { class: "informe" },
      el("thead", {}, el("tr", {}, ["Nivel", "Juego", "Estado", "Estrellas", "Veces", "Rondas sin ayuda", "Pistas", "Última vez"].map((t) => el("th", {}, t)))), el("tbody", {}, filas)));
  }

  /* ---- Modo cuidador o docente (con PIN) ---- */
  let cuidadorOk = false;
  function tecladoPIN(titulo, alTerminar) {
    let pin = "";
    const vis = el("div", { class: "tel-monto", "aria-live": "polite" }, "_ _ _ _");
    const pintar = () => (vis.textContent = ("•".repeat(pin.length) + "_".repeat(4 - pin.length)).split("").join(" "));
    return el("section", { class: "panel pin" }, el("h1", {}, titulo), vis,
      A.tecladoNum((k) => { if (k === "⌫") pin = pin.slice(0, -1); else if (pin.length < 4) pin += k; pintar(); if (pin.length === 4) { const v = pin; pin = ""; setTimeout(() => { pintar(); alTerminar(v); }, 150); } }));
  }
  PANT.cuidador = function (args) {
    if (!A.datos.pin) {
      const crear = (primero) => pantalla().replaceChildren(tecladoPIN(primero ? "Repite el PIN" : "Crea un PIN de 4 números para el modo cuidador", (v) => {
        if (!primero) return crear(v);
        if (v !== primero) { App.aviso("Los PIN no coinciden. Prueba otra vez."); return crear(null); }
        A.datos.pin = v; A.guardar(); cuidadorOk = true; App.aviso("PIN guardado."); PANT.cuidador({});
      }));
      return crear(null);
    }
    if (!cuidadorOk) {
      pantalla().replaceChildren(tecladoPIN("Escribe el PIN del cuidador", (v) => {
        if (v === A.datos.pin) { cuidadorOk = true; PANT.cuidador({}); }
        else App.aviso("PIN incorrecto. Inténtalo otra vez.");
      }));
      pantalla().append(el("p", { class: "nota" }, "¿Olvidaste el PIN? ",
        btn("Quitar el PIN y borrar el progreso de todos", async () => {
          if (await App.confirmar("Esto borra el PIN y el avance de todos los perfiles. ¿Continuar?", "Sí, borrar", "Cancelar")) {
            Object.values(A.datos.perfiles).forEach((p) => { p.progreso = {}; p.stickers = []; p.ultimo = null; p.ruta = {}; });
            A.datos.pin = null; A.guardar(); App.aviso("Se borró el PIN y el progreso."); App.ir("cuidador", {}, true);
          }
        }, "btn-link")));
      return;
    }
    const p = A.perfil();
    pantalla().replaceChildren();
    if (!p) { pantalla().append(el("section", { class: "panel" }, el("h1", {}, "Modo cuidador"), el("p", {}, "Primero crea o elige un perfil."), btn("Ir a perfiles", () => App.ir("bienvenida"), "btn"))); return; }
    const a = A.ajustes();
    const segm = (valores, actualV, onSel, nombre) => {
      const g = el("div", { class: "segmentos", role: "radiogroup", "aria-label": nombre });
      valores.forEach(([v, t]) => { const b = btn(t, () => { onSel(v); A.guardar(); $$("button", g).forEach((x) => x.setAttribute("aria-checked", String(x === b))); }, "seg", { role: "radio", "aria-checked": String(v === actualV) }); g.append(b); });
      return g;
    };
    // Informe
    const filas = Object.entries(p.progreso).filter(([, r]) => r.hechos > 0).sort((x, y) => y[1].ultima - x[1].ultima);
    const tabla = filas.length ? el("table", { class: "informe" },
      el("thead", {}, el("tr", {}, el("th", {}, "Actividad"), el("th", {}, "Hechos"), el("th", {}, "Nivel"), el("th", {}, "Última vez"))),
      el("tbody", {}, filas.map(([id, r]) => { const act = A.actividad(id); return el("tr", {}, el("td", {}, act ? A.titulo(act) : id), el("td", {}, r.hechos), el("td", {}, ["", "Fácil", "Medio", "Difícil"][r.nivel]), el("td", {}, r.ultima ? new Date(r.ultima).toLocaleDateString("es-PE") + " " + new Date(r.ultima).toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" }) : "—")); })))
      : el("p", {}, "Todavía no hay ejercicios terminados.");
    const c = p.contacto || (p.contacto = {});
    const campo = (k, t, tipo) => el("label", { class: "campo" }, el("span", {}, t), el("input", { type: tipo || "text", value: c[k] || "", autocomplete: "off", oninput: (e) => { c[k] = e.target.value.slice(0, 80); A.guardar(); } }));
    const perfiles = el("ul", { class: "lista-perfiles" });
    Object.values(A.datos.perfiles).forEach((x) => perfiles.append(el("li", {}, el("span", {}, x.avatar + " " + (x.nombre || "Sin nombre") + (x.id === p.id ? " (actual)" : "")),
      x.id === p.id ? null : btn("Borrar perfil", async () => { if (await App.confirmar("¿Borrar el perfil de " + (x.nombre || "sin nombre") + " y todo su avance?", "Sí, borrar", "Cancelar")) { delete A.datos.perfiles[x.id]; A.guardar(); PANT.cuidador({}); } }, "btn sec chico"))));
    pantalla().append(el("section", { class: "panel cuidador" },
      el("h1", {}, "Modo cuidador o docente"),
      el("p", {}, "Perfil: ", el("strong", {}, p.avatar + " " + (p.nombre || "Sin nombre")), " · Grupo: " + (p.grupo ? A.GRUPOS[p.grupo].t : "sin elegir") + " · Total: " + A.Progreso.total() + " ejercicios"),
      el("h2", {}, "Ruta de aprendizaje (" + (p.grupo ? A.GRUPOS[p.grupo].t : "sin etapa") + ")"), informeRuta(p),
      el("h2", {}, "¿Qué practicó en la práctica libre?"), tabla,
      el("div", { class: "fila-btns" }, btn("🖨️ Imprimir informe", () => window.print(), "btn sec")),
      el("h2", {}, "Aprendizaje"),
      el("div", { class: "ajuste" }, el("span", { class: "ajuste-t" }, "Nivel"), segm([[0, "Automático"], [1, "Fácil"], [2, "Medio"], [3, "Difícil"]], a.nivelFijo, (v) => (a.nivelFijo = v), "Nivel")),
      el("div", { class: "ajuste" }, el("span", { class: "ajuste-t" }, "Número de opciones"), segm([[0, "Según nivel"], [2, "2 opciones"], [3, "3 opciones"]], a.opciones, (v) => (a.opciones = v), "Número de opciones")),
      el("div", { class: "ajuste" }, el("span", { class: "ajuste-t" }, "Voz"), segm([[true, "Activada"], [false, "Desactivada"]], a.voz, (v) => (a.voz = v), "Voz")),
      el("div", { class: "ajuste" }, el("span", { class: "ajuste-t" }, "Leer preguntas solas"), segm([[true, "Sí"], [false, "No"]], a.autoLeer, (v) => (a.autoLeer = v), "Leer preguntas solas")),
      el("h2", {}, "Datos para practicar «Mi dirección y mi teléfono»"),
      el("p", { class: "nota" }, "Opcional. Se guardan solo en este equipo y solo se usan en esa actividad."),
      campo("direccion", "Dirección"), campo("distrito", "Distrito"), campo("telefono", "Teléfono de contacto", "tel"), campo("nombre", "Nombre del contacto (ej.: mi mamá)"),
      el("h2", {}, "Perfiles en este equipo"), perfiles,
      el("h2", {}, "Otras opciones"),
      el("div", { class: "fila-btns" },
        btn("🔁 Reiniciar el progreso de este perfil", async () => { if (await App.confirmar("¿Borrar todo el avance de " + (p.nombre || "este perfil") + "?", "Sí, reiniciar", "Cancelar")) { p.progreso = {}; p.stickers = []; p.ultimo = null; p.ruta = {}; A.guardar(); App.aviso("Progreso reiniciado."); PANT.cuidador({}); } }, "btn sec"),
        btn("🔑 Cambiar PIN", () => { A.datos.pin = null; A.guardar(); PANT.cuidador({}); }, "btn sec"),
        btn("🔒 Salir del modo cuidador", () => { cuidadorOk = false; App.volver(); }, "btn")),
      el("h2", {}, "Créditos"),
      el("p", { class: "nota" }, "Pictogramas: los pictogramas definitivos de la carpeta imagenes/pictogramas y imagenes/personas deben ser de ARASAAC (https://arasaac.org), autor Sergio Palao, propiedad del Gobierno de Aragón (España), con licencia Creative Commons BY-NC-SA. Mientras no estén, APRENDO muestra dibujos temporales propios.")));
  };

  /* ---- Pantalla de ayuda/créditos simple para cuando falta algo ---- */
  PANT.desconocida = () => App.inicio();

  /* =================== Arranque =================== */
  function iniciar() {
    pintarPetalos();
    const p = A.perfil();
    if (p) A.grupo = p.grupo;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches && !p) A.ajustes().anim = false;
    App.aplicarAjustes();
    if (A.intro) A.intro();
    pintarPerfil();
    $("#bInicio").addEventListener("click", () => App.inicio());
    $("#bVolver").addEventListener("click", () => App.volver());
    $("#bSalir").addEventListener("click", () => App.salir());
    $("#bAjustes").addEventListener("click", () => App.ir("ajustes"));
    $("#bLogros").addEventListener("click", () => (A.perfil() ? App.ir("logros") : App.ir("bienvenida")));
    $("#bOcultarSol").addEventListener("click", () => { A.ajustes().sol = false; A.guardar(); App.aplicarAjustes(); App.aviso("Sol se ocultó. Puedes mostrarlo en Ajustes o con el botón 🌻."); });
    $("#bMostrarSol").addEventListener("click", () => { A.ajustes().sol = true; A.guardar(); App.aplicarAjustes(); Sol.decir("¡Aquí estoy otra vez!", "wave"); });
    $("#bOirSol").addEventListener("click", () => A.voz.hablar($("#burbuja").textContent, { forzar: true }));
    $("#burbuja").addEventListener("click", () => A.voz.hablar($("#burbuja").textContent, { forzar: true }));
    const saludar = () => (A.Charla ? A.Charla.saludar() : Sol.decir("¡Hola! Soy Sol. Estoy aquí para aprender contigo.", "wave"));
    $("#sol").addEventListener("click", saludar);
    $("#sol").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); saludar(); } });
    // Pantalla inicial: si hay perfil, ir directo a su inicio
    const st = p ? (p.grupo ? { p: "inicio", args: {} } : { p: "grupo", args: {} }) : { p: "bienvenida", args: {} };
    st.prof = 1;
    try { history.replaceState(st, ""); } catch (e) {}
    mostrar(st);
    $("#burbuja").textContent = p ? "¡Hola" + (p.nombre ? ", " + p.nombre : "") + "! Elige qué quieres aprender." : "¡Hola! Soy Sol. Toca un perfil o crea uno nuevo.";
    // Base de datos de perfiles: une lo guardado sin borrar nada y recupera perfiles perdidos
    if (A.DB) A.DB.sincronizar().then((r) => {
      if (r && r.recuperados && actual.p === "bienvenida") mostrar(actual);
      if (r && r.recuperados) App.aviso("Se recuperaron " + r.recuperados + " perfil(es) guardados.");
    });
    // Service worker para usar sin internet (solo funciona desde http/https)
    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
      window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
