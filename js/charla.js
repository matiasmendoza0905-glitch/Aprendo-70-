/* =====================================================================
   APRENDO · charla.js — Conversar con Sol por voz
   - Botón 🎤 junto a Sol: el micrófono escucha SOLO cuando se toca.
   - Dentro de un juego se puede responder en voz alta ("tres", "rojo",
     "la manzana") y pedir "pista", "repite", "siguiente" o "salir".
   - Fuera de los juegos Sol conversa: saluda por la hora, pregunta cómo
     te sientes, propone jugar y recuerda lo que acaba de preguntar.
   Usa el reconocimiento de voz del navegador (Chrome, Edge, Android).
   En Chrome el audio lo procesa el servicio de voz de Google.
   ===================================================================== */
(function () {
  "use strict";
  const A = window.A, $ = A.$;
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const Charla = (A.Charla = { ok: !!Rec, escuchando: false });
  let rec = null, espera = null, ultima = "", activa = false; // activa: la persona ya usó el micrófono

  const azar = (l) => l[Math.floor(Math.random() * l.length)];
  const nombre = () => { const p = A.perfil && A.perfil(); return p && p.nombre ? p.nombre : ""; };
  const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ\s.]/g, " ").replace(/\s+/g, " ").trim();
  const NUM = { cero: 0, uno: 1, una: 1, un: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, treinta: 30, cuarenta: 40, cincuenta: 50, cien: 100 };
  const aDigitos = (t) => t.split(" ").map((w) => (w in NUM ? String(NUM[w]) : w)).join(" ");
  const tiene = (t, ...ps) => ps.some((p) => new RegExp("(^| )" + p + "( |$)").test(t));
  const enJuego = () => document.body.dataset.pantalla === "actividad";
  const visible = (b) => b && !b.disabled && b.offsetParent !== null;

  /* ---------- Sol habla y, si hizo una pregunta, vuelve a escuchar ---------- */
  function decir(t, anim, preguntar) {
    ultima = t;
    espera = preguntar || null;
    A.Sol.decir(t, anim || "wave", preguntar && Charla.ok && activa ? { fin: () => setTimeout(() => { if (espera) escuchar(); }, 250) } : undefined);
  }

  Charla.saludar = function () {
    const h = new Date().getHours(), n = nombre();
    const hola = h < 12 ? "¡Buenos días" : h < 19 ? "¡Buenas tardes" : "¡Buenas noches";
    const t = hola + (n ? ", " + n : "") + "! " + azar(["¿Cómo te sientes hoy?", "¿Cómo estás?", "¿Qué tal tu día?"]);
    decir(t + (Charla.ok ? " Toca el micrófono y dímelo." : ""), "wave", "animo");
  };

  /* ---------- Respuestas dentro de un juego ---------- */
  function opciones() {
    const ej = $(".ej") || document;
    return [...ej.querySelectorAll("button.op, .op[role='button'], .opciones button, .ops button, button[data-valor]")].filter(visible);
  }
  function textoDe(b) { return norm(aDigitos(norm((b.getAttribute("aria-label") || "") + " " + (b.textContent || "") + " " + (b.dataset.valor || "")))); }
  function responderJuego(t) {
    const ctl = (sel) => document.querySelector(sel);
    if (tiene(t, "pista", "ayuda", "ayudame", "no se", "no entiendo")) { const b = ctl(".controles .btn.ctl.pista"); if (visible(b)) { b.click(); return true; } }
    if (tiene(t, "repite", "repetir", "otra vez", "que dijiste", "escuchar", "no escuche")) { const b = [...document.querySelectorAll(".controles .btn.ctl")].find((x) => /Escuchar|Oír/.test(x.textContent)); if (b) { b.click(); return true; } }
    if (tiene(t, "siguiente", "listo", "continuar", "seguir", "terminar")) { const b = ctl(".controles .btn.ctl.sig"); if (visible(b)) { b.click(); return true; } decir("Primero resolvemos este. Tú puedes.", "animo"); return true; }
    if (tiene(t, "salir", "inicio", "volver", "ya no quiero", "estoy cansado", "estoy cansada")) { decir("Está bien. Descansamos y luego seguimos.", "wave"); setTimeout(() => A.App.ir("inicio"), 1200); return true; }
    const ops = opciones();
    if (!ops.length) { decir(azar(["En este juego usa tus manos: toca o arrastra.", "Aquí se juega tocando. Si quieres, di pista."]), "point"); return true; }
    const dicho = aDigitos(t), palabras = dicho.split(" ").filter((w) => w.length > 1 || /\d/.test(w));
    // 1) coincidencia exacta con el texto de una opción  2) la opción contiene un número o palabra dicha
    let elegida = ops.find((b) => textoDe(b) === dicho);
    if (!elegida) {
      const puntos = ops.map((b) => { const tx = textoDe(b).split(" "); return palabras.filter((w) => tx.includes(w) && !/^(el|la|los|las|un|una|de|es|y|soles?)$/.test(w)).length; });
      const max = Math.max(...puntos);
      if (max > 0 && puntos.filter((p) => p === max).length === 1) elegida = ops[puntos.indexOf(max)];
    }
    if (elegida) { A.Sol.burbuja("🎤 " + t); elegida.click(); return true; }
    decir(azar(["No te entendí bien. Dilo otra vez o toca tu respuesta.", "¿Me lo repites? También puedes tocar la respuesta."]), "animo");
    return true;
  }

  /* ---------- Conversación libre ---------- */
  function conversar(t) {
    const n = nombre();
    if (espera === "animo") {
      espera = null;
      if (tiene(t, "bien", "feliz", "contento", "contenta", "super", "genial", "muy bien", "alegre")) return decir(azar(["¡Qué alegría! " , "¡Me encanta escuchar eso! "]) + "¿Quieres jugar conmigo?", "cheer", "jugar");
      if (tiene(t, "mal", "triste", "cansado", "cansada", "aburrido", "aburrida", "enojado", "enojada", "miedo")) return decir("Gracias por contármelo. Respira conmigo: aire por la nariz… y suéltalo despacio. ¿Jugamos algo tranquilo?", "animo", "jugar");
      return decir("¡Gracias por contarme! ¿Quieres jugar un ratito?", "wave", "jugar");
    }
    if (espera === "jugar") {
      espera = null;
      if (tiene(t, "si", "claro", "ya", "vamos", "dale", "ok", "bueno", "quiero")) return jugar();
      if (tiene(t, "no", "despues", "luego", "ahora no")) return decir("Está bien. Cuando quieras, toca el micrófono y me dices «jugar».", "wave");
    }
    if (tiene(t, "jugar", "juego", "jugamos", "empezar", "comenzar")) return jugar();
    if (tiene(t, "hola", "buenos dias", "buenas tardes", "buenas noches", "buenas")) return Charla.saludar();
    if (tiene(t, "como estas", "que tal")) return decir(azar(["¡Estoy muy feliz de verte!", "¡Muy bien! Con ganas de aprender contigo."]) + " ¿Y tú cómo estás?", "cheer", "animo");
    if (tiene(t, "quien eres", "como te llamas", "tu nombre")) return decir("Soy Sol, un girasol que te acompaña a aprender. " + (n ? "Y tú eres " + n + ". " : "") + "¿Jugamos?", "wave", "jugar");
    if (tiene(t, "como me llamo", "mi nombre")) return decir(n ? "Te llamas " + n + ". ¡Qué bonito nombre!" : "Todavía no sé tu nombre. Crea tu perfil y me lo dices.", "cheer");
    if (tiene(t, "chiste", "algo gracioso")) return decir(azar(["¿Qué le dice un número 1 al 10? Para ser como yo, tienes que ser sincero.", "¿Por qué el libro de matemáticas estaba triste? ¡Porque tenía muchos problemas!", "¿Qué hace una abeja en el gimnasio? ¡Zum-ba!"]) + " ¿Otro o jugamos?", "dance", "jugar");
    if (tiene(t, "dato", "cuentame algo", "sabias")) return decir(azar(["¿Sabías que el corazón late unas cien mil veces cada día?", "¿Sabías que la llama vive en los Andes, como en el Perú?", "¿Sabías que la Tierra da una vuelta completa cada día? Por eso hay día y noche."]) + " ¿Quieres jugar?", "point", "jugar");
    if (tiene(t, "gracias")) return decir(azar(["¡De nada! Me gusta aprender contigo.", "¡Con gusto!"]), "cheer");
    if (tiene(t, "adios", "chau", "chao", "hasta luego", "me voy")) return decir("¡Chau" + (n ? ", " + n : "") + "! Hoy lo hiciste muy bien. Te espero.", "wave");
    if (tiene(t, "estrellas", "logros", "premios", "como voy")) { decir("Vamos a ver tus logros.", "point"); return setTimeout(() => A.App.ir("logros"), 900); }
    return decir(azar(["Mmm, no entendí. Puedes decirme «jugar», «un chiste» o «cuéntame algo».", "Dímelo otra vez, despacito. O di «jugar»."]), "animo");
  }
  function jugar() {
    const b = [...document.querySelectorAll(".hola-panel .btn, .btn.primario, .aviso-logro .btn")].find(visible);
    if (b) { decir(azar(["¡Vamos!", "¡A jugar!", "¡Qué bien, empezamos!"]), "jump"); setTimeout(() => b.click(), 700); }
    else if (A.perfil && A.perfil()) { decir("¡Vamos a jugar!", "jump"); setTimeout(() => A.App.ir("inicio"), 700); }
    else decir("Primero elige o crea tu perfil, y luego jugamos.", "point");
  }

  /* ---------- Micrófono ---------- */
  function escuchar() {
    if (!Charla.ok || Charla.escuchando) return;
    try { A.voz.parar(); } catch (e) {}
    rec = new Rec();
    rec.lang = "es-PE"; rec.interimResults = false; rec.maxAlternatives = 3; rec.continuous = false;
    const b = $("#bHablarSol");
    rec.onstart = () => { Charla.escuchando = true; b && b.classList.add("escucha"); document.body.classList.add("mic-on"); A.Sol.burbuja("🎤 Te escucho…", "point"); };
    rec.onend = () => { Charla.escuchando = false; b && b.classList.remove("escucha"); document.body.classList.remove("mic-on"); };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") activa = false, decir("Para hablar conmigo, permite usar el micrófono.", "point");
      else if (e.error === "no-speech") { espera = null; A.Sol.burbuja("No escuché nada. Toca 🎤 y habla cerca.", "animo"); }
      else if (e.error === "network") decir("Para escucharte necesito internet. Puedes tocar las respuestas.", "animo");
    };
    rec.onresult = (e) => {
      const alts = [...e.results[0]].map((r) => norm(r.transcript));
      const t = alts[0] || "";
      if (!t) return;
      if (enJuego()) { espera = null; responderJuego(t); }
      else conversar(t);
    };
    try { rec.start(); } catch (e) { Charla.escuchando = false; }
  }
  Charla.escuchar = escuchar;
  Charla.parar = () => { espera = null; try { rec && rec.stop(); } catch (e) {} };
  Charla._probar = (t) => (enJuego() ? responderJuego(norm(t)) : conversar(norm(t))); // para pruebas sin micrófono

  /* ---------- Botón 🎤 junto a Sol ---------- */
  function montar() {
    const caja = $(".sol-btns");
    if (!caja || !Charla.ok || $("#bHablarSol")) return;
    const b = document.createElement("button");
    b.type = "button"; b.id = "bHablarSol"; b.className = "sol-mini mic"; b.textContent = "🎤";
    b.setAttribute("aria-label", "Hablar con Sol");
    b.addEventListener("click", () => { if (Charla.escuchando) return Charla.parar(); activa = true; escuchar(); });
    caja.prepend(b);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", montar); else montar();
})();
