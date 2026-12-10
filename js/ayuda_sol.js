/* =====================================================================
   APRENDO · ayuda_sol.js — Sol explica con claridad cómo usar APRENDO
   - Los botones junto a Sol tienen nombre debajo del dibujo:
     🔊 Oír · 🎤 Hablar · ❓ Ayuda · ✕ Ocultar.
   - «¿Cómo juego?»: una guía corta con dibujos y voz:
       escuchar (con prueba de sonido), tocar con un dedo, arrastrar,
       hablar con el micrófono y pedir una pista.
   - Dentro de un juego, tocar a Sol abre la guía.
   - La primera vez que un perfil abre un juego, la guía aparece sola.
   (En motor.js: si hay 2 errores seguidos Sol señala la pista, a los 3
    la muestra, y si la persona se queda quieta mucho rato Sol le recuerda
    cómo escuchar y cómo pedir ayuda.)
   ===================================================================== */
(function () {
  "use strict";
  const A = window.A;
  const { el, btn, $ } = A;
  const enJuego = () => document.body.dataset.pantalla === "actividad";

  function pasos() {
    const mic = A.Charla && A.Charla.ok;
    return [
      { ico: "👂", t: "Escuchar", d: "Toca 🔊 y Sol lee en voz alta. Si no se oye, sube el volumen del equipo.", voz: "Para escuchar, toca el botón con el parlante. Sol lee en voz alta. Si no se oye, sube el volumen." },
      { ico: "☝️", t: "Tocar con un dedo", d: "Usa un solo dedo y toca despacio. No hace falta apretar fuerte.", voz: "Para responder, toca con un solo dedo, despacio. No hace falta apretar fuerte." },
      { ico: "✋", t: "Arrastrar", d: "Pon el dedo sobre la figura, muévela sin soltar y suéltala en su lugar.", voz: "Para arrastrar, pon el dedo sobre la figura, muévela sin soltar, y suéltala en su lugar." },
      mic ? { ico: "🎤", t: "Hablar con Sol", d: "Toca el micrófono rosado y di tu respuesta: «tres», «la manzana» o «pista».", voz: "Para hablar, toca el micrófono rosado y di tu respuesta. Por ejemplo: tres, la manzana, o pista." }
        : { ico: "🎤", t: "Hablar con Sol", d: "En este navegador Sol no puede oír tu voz. Puedes tocar las respuestas. Para hablar, abre APRENDO en Chrome.", voz: "En este navegador no puedo oír tu voz. Toca las respuestas con el dedo." },
      { ico: "💡", t: "Si no sabes", d: "Toca el botón amarillo «Pista». Sol te ayuda. ¡Equivocarse está bien!", voz: "Si no sabes, toca el botón amarillo, Pista. Yo te ayudo. Equivocarse está bien." },
      { ico: "🙋", t: "Si estás cansado", d: "Toca «Inicio» para descansar. Tu avance se guarda solo.", voz: "Si estás cansado, toca Inicio para descansar. Tu avance se guarda solo." }
    ];
  }

  let abierta = null;
  function cerrar() { if (!abierta) return; const { capa, prev } = abierta; abierta = null; capa.remove(); A.voz.parar(); if (prev && prev.focus) prev.focus(); }
  function abrirGuia(opc = {}) {
    if (abierta) return;
    const prev = document.activeElement;
    const lista = el("ol", { class: "sol-pasos" }, pasos().map((p) => el("li", {},
      el("span", { class: "ico", "aria-hidden": "true" }, p.ico),
      el("div", {}, el("strong", {}, p.t), el("span", { class: "d" }, p.d)),
      btn("🔊", () => A.voz.hablar(p.voz, { forzar: true }), "oir", { "aria-label": "Escuchar: " + p.t }))));
    const resultado = el("p", { class: "sol-resultado", "aria-live": "polite" });
    const probar = el("div", { class: "sol-probar" },
      btn("🔈 Probar el sonido", () => {
        A.sfx.bien();
        setTimeout(() => A.voz.hablar("Hola. Si me escuchas, toca: sí, te escucho.", { forzar: true }), 450);
        resultado.textContent = "¿Escuchaste a Sol?";
        probar.replaceChildren(
          btn("👍 Sí, te escucho", () => { resultado.textContent = "¡Muy bien! El sonido funciona."; A.voz.hablar("¡Qué bien! Vamos a jugar.", { forzar: true }); }, "btn"),
          btn("👎 No escucho", () => {
            resultado.textContent = "1) Sube el volumen del equipo. 2) Revisa que no esté en silencio. 3) En Ajustes, activa «Voz de Sol». También puedes leer lo que dice Sol en su globo.";
            const a = A.ajustes(); if (a && "voz" in a && !a.voz) { a.voz = true; A.guardar(); resultado.textContent += " Ya activé la voz."; }
          }, "btn sec"));
      }, "btn sec"));
    const caja = el("div", { class: "sol-guia-caja", role: "dialog", "aria-modal": "true", "aria-labelledby": "solGuiaT" },
      el("h2", { id: "solGuiaT" }, "🌻 ¿Cómo juego con Sol?"),
      el("p", { class: "sub" }, "Toca 🔊 en cada paso para escucharlo."),
      lista, probar, resultado,
      el("div", { class: "fila-btns" },
        btn("🔊 Leer todo", () => A.voz.hablar(pasos().map((p) => p.voz).join(" "), { forzar: true }), "btn sec"),
        btn("✔ Entendido", cerrar, "btn primario")));
    const capa = el("div", { class: "sol-guia", onclick: (e) => { if (e.target === capa) cerrar(); }, onkeydown: (e) => { if (e.key === "Escape") cerrar(); } }, caja);
    document.body.append(capa);
    abierta = { capa, prev };
    A.Sol.mover("wave");
    A.voz.hablar(opc.primera ? "Hola. Te explico cómo jugar. Toca el parlante de cada paso para escucharlo." : "Te explico cómo jugar.", { forzar: !!opc.forzar });
    const b = caja.querySelector(".btn.primario"); if (b) b.focus({ preventScroll: true });
    caja.scrollTop = 0;
  }
  A.ayudaSol = abrirGuia;

  function montar() {
    const caja = $(".sol-btns");
    if (!caja) return;
    const rotular = (b, ico, txt) => { if (!b) return; b.classList.add("con-txt"); b.replaceChildren(el("span", { "aria-hidden": "true" }, ico), el("small", { "aria-hidden": "true" }, txt)); };
    rotular($("#bOirSol"), "🔊", "Oír");
    rotular($("#bHablarSol"), "🎤", "Hablar");
    rotular($("#bOcultarSol"), "✕", "Ocultar");
    if (!$("#bAyudaSol")) {
      const b = btn([el("span", { "aria-hidden": "true" }, "❓"), el("small", { "aria-hidden": "true" }, "Ayuda")], () => abrirGuia({ forzar: true }), "sol-mini con-txt ayuda-sol", { id: "bAyudaSol", "aria-label": "Ayuda: cómo jugar con Sol" });
      const ocultar = $("#bOcultarSol");
      caja.insertBefore(b, ocultar || null);
    }
    const sol = $("#sol");
    if (sol) sol.setAttribute("aria-label", "Sol, la mascota girasol. Tócala para que te salude. En un juego, tócala para pedir ayuda.");
    // Dentro de un juego, tocar a Sol abre la guía (fuera del juego, Sol saluda como antes)
    document.addEventListener("click", (e) => {
      if (!e.target.closest || !e.target.closest("#sol") || !enJuego()) return;
      e.stopPropagation(); e.preventDefault();
      abrirGuia({ forzar: true });
    }, true);
    // La primera vez que un perfil abre un juego, la guía aparece sola
    if (A.Motor && A.Motor.abrir && !A.Motor._conGuia) {
      const abrir = A.Motor.abrir;
      A.Motor._conGuia = true;
      A.Motor.abrir = function () {
        const r = abrir.apply(this, arguments);
        const p = A.perfil && A.perfil();
        if (p && !p.guiaSol) { p.guiaSol = Date.now(); A.guardar(); setTimeout(() => abrirGuia({ primera: true }), 700); }
        return r;
      };
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", montar); else montar();
})();
