/* =====================================================================
   APRENDO · datos/interactivos.js
   Bancos de los juegos muy visuales: poner la mesa, cepillar los dientes
   y partes del cuerpo.
   ===================================================================== */
(function () {
  "use strict";
  const A = window.A;
  const { E, gen } = A;

  /* ---- Poner la mesa ---- */
  const MENUS = {
    almuerzo: { cosas: { 1: ["plato", "tenedor", "vaso"], 2: ["plato", "tenedor", "cuchillo", "vaso", "servilleta"], 3: ["plato", "tenedor", "cuchillo", "cuchara", "vaso", "servilleta"] }, comida: ["🍝", "🍛", "🍗", "🥘"], q: "Pon la mesa para el almuerzo." },
    desayuno: { cosas: { 1: ["taza", "plato", "cuchara"], 2: ["taza", "plato", "cuchara", "platito", "servilleta"], 3: ["taza", "plato", "cuchara", "platito", "servilleta", "cuchillo"] }, comida: ["🥞", "🍳", "🥐"], q: "Pon la mesa para el desayuno." },
    sopa: { cosas: { 1: ["plato", "cuchara", "vaso"], 2: ["plato", "cuchara", "vaso", "servilleta", "platito"], 3: ["plato", "cuchara", "vaso", "servilleta", "platito", "tenedor"] }, comida: ["🍲", "🥣"], q: "Pon la mesa para tomar sopa." }
  };
  A.BANCOS.mesa = () => [1, 2, 3].flatMap((nv) => gen(12, (i) => {
    const k = Object.keys(MENUS)[i % 3], m = MENUS[k];
    const comida = A.pick(m.comida);
    const extras = nv === 3 ? A.sample(["pelota", "zapatos", "llaves", "peine", "jabon"], 2) : [];
    return { tipo: "mesa", cosas: m.cosas[nv], comida, extras, q: m.q, img: "mesa_plato", pista: "Mira las sombras en el mantel.", clave: nv + k + comida + extras.join() + i, nv };
  }));

  /* ---- Cepillar los dientes ---- */
  A.BANCOS.dientes = () => [1, 2, 3].flatMap((nv) => gen(12, (i) => ({
    tipo: "cepillar", q: nv === 1 ? "¡Limpia los dientes! Frótalos con tu dedo." : nv === 2 ? "Pon pasta y cepilla los dientes." : "Pon pasta, cepilla todos los dientes y enjuágate.",
    img: "cepillarse", manchas: [0, 3, 5, 7][nv] + (i % 2), clave: "d" + nv + i, nv
  })));

  /* ---- Partes del cuerpo (adolescentes y adultos) ---- */
  const BASICAS = ["cabeza", "pecho", "brazos", "manos", "piernas", "pies", "cuello", "barriga"];
  const ARTIC = ["hombros", "codos", "munecas", "cadera", "rodillas", "tobillos"];
  const CARA = ["ojos", "nariz", "boca", "orejas"];
  const L_BAS = ["cabeza", "cuello", "hombros", "pecho", "abdomen", "brazo", "manos", "muslo", "pies"];
  const L_ART = ["hombros", "codos", "munecas", "cadera", "rodillas", "tobillos", "cuello"];
  const L_CARA = ["ojos", "orejas", "nariz", "boca"], L_EXT = ["antebrazo", "pantorrilla", "brazo", "muslo"];
  const L_TODAS = Object.fromEntries([...L_BAS, ...L_ART, ...L_CARA, ...L_EXT].map((k) => [k, 1]));
  A.BANCOS.partes_cuerpo = () => [
    // Lámina de ciencias: círculos a los lados, líneas y casillas para el nombre
    ...gen(8, () => { const p = A.sample(L_BAS, 5); return { tipo: "lamina", modo: "partes", items: p, q: "Lámina del cuerpo: lleva cada nombre a su casilla.", fin: "¡Lámina completa!", clave: "1" + p.sort().join(), nv: 1 }; }),
    ...gen(8, () => { const p = [...A.sample(L_ART, 5), ...A.sample(L_CARA, 2)]; return { tipo: "lamina", modo: "partes", items: p, q: "Articulaciones y cara: lleva cada nombre a su casilla.", fin: "Conoces las articulaciones.", clave: "2" + p.sort().join(), nv: 2 }; }),
    ...gen(8, () => { const p = [...new Set([...A.sample(L_ART, 4), ...A.sample(L_EXT, 3), ...A.sample(L_BAS, 4), ...A.sample(L_CARA, 1)])].slice(0, 10); const extra = A.sample(Object.keys(L_TODAS).filter((k) => !p.includes(k)), 2); return { tipo: "lamina", modo: "partes", items: p, extra, q: "Lámina completa: 10 partes y 2 nombres de más. ¡Cuidado!", fin: "¡Eres experto en el cuerpo humano!", clave: "3" + p.sort().join(), nv: 3 }; }),    E("¿Dónde se dobla el brazo?", "En el codo", ["En el hombro", "En la cadera"], { img: "mano" }),
    E("¿Dónde se dobla la pierna?", "En la rodilla", ["En el tobillo", "En el cuello"], { img: "pie" }),
    E("¿Qué une la mano con el brazo?", "La muñeca", ["El codo", "La rodilla"], { img: "mano" }),
    E("¿Qué une el pie con la pierna?", "El tobillo", ["La cadera", "La muñeca"], { img: "pie" }),
    E("¿Qué une la cabeza con el cuerpo?", "El cuello", ["El hombro", "La cadera"]),
    E("¿Dónde se pone el reloj?", "En la muñeca", ["En el tobillo", "En el cuello"], { img: "reloj" }),
    E("Te golpeaste la rodilla jugando. ¿Qué parte te duele?", "La pierna", ["El brazo", "La cabeza"], { img: "dolor" })
  ];
})();
