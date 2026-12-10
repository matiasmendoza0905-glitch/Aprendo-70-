/* =====================================================================
   APRENDO · datos/ruta.js
   RUTA DE APRENDIZAJE: 3 etapas × 5 niveles × 3 juegos = 45 juegos.
   Cada juego tiene varias rondas. Cada ronda sale de una "fuente":
     - un generador nuevo de este archivo (contenido propio de la ruta), o
     - un banco que ya existía en APRENDO (se reutiliza tal cual).
   Para cambiar un juego: busca su id (ej. "n2b") en A.RUTA más abajo.
   ===================================================================== */
(function () {
  "use strict";
  const A = window.A;
  const { el, E } = A;
  const R = (A.RUTA_GEN = {});

  /* ---------- Ayudantes ---------- */
  const numOps = (r, min = 0, max = 999, saltos = [-3, -2, -1, 1, 2, 3, 10, -10]) => {
    const set = new Set([r]);
    let k = 0;
    while (set.size < 3 && k++ < 80) { const v = r + A.pick(saltos); if (v >= min && v <= max) set.add(v); }
    const [ok, ...malos] = [...set];
    return [{ t: String(ok) }, malos.map((m) => ({ t: String(m) }))];
  };
  const dinOps = (c, paso = 50) => {
    const set = new Set([c]);
    let k = 0;
    while (set.size < 3 && k++ < 80) { const v = c + A.pick([-2, -1, 1, 2, 3]) * paso; if (v > 0) set.add(v); }
    const [ok, ...m] = [...set];
    return [{ t: A.soles(ok) }, m.map((x) => ({ t: A.soles(x) }))];
  };
  const hhmm = (min) => { const h = Math.floor(min / 60) % 24, m = min % 60; return h + ":" + String(m).padStart(2, "0"); };
  const horaOps = (min, paso = 15) => {
    const set = new Set([min]);
    let k = 0;
    while (set.size < 3 && k++ < 50) set.add(min + A.pick([-2, -1, 1, 2]) * paso);
    const [ok, ...m] = [...set];
    return [{ t: hhmm(ok) }, m.map((x) => ({ t: hhmm(x) }))];
  };
  /** Fila de emojis para ver cantidades */
  const fila = (e, n) => () => el("div", { class: "fila-emo", role: "img", "aria-label": n + " objetos" }, Array.from({ length: n }, () => el("span", {}, e)));
  // Nombre en español de los dibujos sueltos (para leerlos en voz alta y mostrarlos debajo)
  const NOMBRE_EMO = {
    "🍎": "Manzana", "🍌": "Plátano", "🍇": "Uvas", "🍓": "Fresa", "🍐": "Pera", "🍉": "Sandía", "🐶": "Perro", "🐱": "Gato", "🐰": "Conejo", "🐮": "Vaca", "🐷": "Chancho", "🐴": "Caballo",
    "🚗": "Auto", "🚌": "Bus", "🚲": "Bicicleta", "🚕": "Taxi", "✈️": "Avión", "🚂": "Tren", "👕": "Polo", "👖": "Pantalón", "🧦": "Medias", "👗": "Vestido", "🧢": "Gorra", "🧥": "Casaca",
    "🎸": "Guitarra", "🥁": "Tambor", "🎹": "Piano", "🎺": "Trompeta", "🎻": "Violín", "☀️": "Sol", "🌧️": "Lluvia", "❄️": "Nieve", "⛅": "Nubes", "🌈": "Arcoíris",
    "✏️": "Lápiz", "📏": "Regla", "📓": "Cuaderno", "✂️": "Tijeras", "🖍️": "Crayola", "📱": "Celular", "💻": "Laptop", "🎧": "Audífonos", "⌚": "Reloj", "🖨️": "Impresora",
    "⚽": "Fútbol", "🏀": "Básquet", "🎾": "Tenis", "🏐": "Vóley", "🏈": "Rugby", "🍞": "Pan", "🧀": "Queso", "🍗": "Pollo", "🥗": "Ensalada", "🍝": "Fideos", "🛵": "Moto", "🚆": "Tren eléctrico"
  };
  const opE = (e, t) => ({ t: t || NOMBRE_EMO[e] || "", vis: A.emo(e) });
  const NOMBRES = ["Ana", "Luis", "Rosa", "Tito", "Mía", "Beto", "Carla", "Pedro", "Lucía", "Marco"];

  /* =================== NIÑOS =================== */
  const FRUTAS = [["🍎", "manzanas", "manzana"], ["🍌", "plátanos", "plátano"], ["🍓", "fresas", "fresa"], ["🐥", "pollitos", "pollito"], ["⭐", "estrellas", "estrella"], ["🍊", "naranjas", "naranja"], ["🐟", "peces", "pez"], ["🧁", "pastelitos", "pastelito"]];
  R.sumar3d = (nv) => {
    const max = [0, 5, 8, 10][nv];
    const a = A.rnd(1, max - 1), b = A.rnd(1, max - a), [e, nombre, uno] = A.pick(FRUTAS);
    return { tipo: "sumar3d", a, b, e, nombre, nombreUno: uno, q: `Junta las ${nombre}: ${a} + ${b}`, voz: `Junta las ${nombre}. ${a} más ${b}.`, clave: "s" + a + b + e };
  };
  const QUITA = [["🎈", "globos", "globo", "Toca"], ["⭐", "estrellas", "estrella", "Atrapa"], ["🐦", "pajaritos", "pajarito", "Toca"], ["🍪", "galletas", "galleta", "Cómete"], ["🦋", "mariposas", "mariposa", "Toca"]];
  R.quitar3d = (nv) => {
    const max = [0, 5, 7, 10][nv];
    const a = A.rnd(3, max), b = A.rnd(1, a - 1), [e, nombre, uno, verbo] = A.pick(QUITA);
    return { tipo: "quitar3d", a, b, e, nombre, nombreUno: uno, verbo, q: `Hay ${a} ${nombre}. ${verbo} ${b}.`, clave: "q" + a + b + e };
  };
  const COL_CAJA = { rojo: "🔴 Rojos", azul: "🔵 Azules", amarillo: "🟡 Amarillos", verde: "🟢 Verdes", morado: "🟣 Morados", naranja: "🟠 Naranjas" };
  const FORMA_CAJA = { circulo: "Círculos", cuadrado: "Cuadrados", triangulo: "Triángulos", estrella: "Estrellas", corazon: "Corazones" };
  R.clasifAtributos = (nv) => {
    const modo = A.pick(nv === 1 ? ["color", "forma", "tam"] : ["color", "forma", "tam", "color", "forma"]);
    const nCajas = modo === "tam" ? 2 : nv === 3 ? 3 : 2;
    const colores = Object.keys(COL_CAJA), formas = Object.keys(FORMA_CAJA);
    let cajas, items = [];
    if (modo === "color") {
      const cs = A.sample(colores, nCajas);
      cajas = cs.map((c) => ({ id: c, t: COL_CAJA[c] }));
      for (let i = 0; i < 8; i++) { const c = cs[i % cs.length], f = A.pick(formas); items.push({ t: A.NOMBRE_FORMA[f] + " " + c, vis: () => A.forma3d(f, c, "m"), b: c }); }
    } else if (modo === "forma") {
      const fs = A.sample(formas, nCajas);
      cajas = fs.map((f) => ({ id: f, t: FORMA_CAJA[f] }));
      for (let i = 0; i < 8; i++) { const f = fs[i % fs.length], c = A.pick(colores); items.push({ t: A.NOMBRE_FORMA[f] + " " + c, vis: () => A.forma3d(f, c, "m"), b: f }); }
    } else {
      cajas = [{ id: "g", t: "🐘 Grandes" }, { id: "p", t: "🐭 Pequeños" }];
      for (let i = 0; i < 8; i++) { const g = i % 2 === 0, f = A.pick(formas), c = A.pick(colores); items.push({ t: (g ? "grande " : "pequeño ") + A.NOMBRE_FORMA[f], vis: () => A.forma3d(f, c, g ? "g" : "p"), b: g ? "g" : "p" }); }
    }
    const q = modo === "color" ? "Ordena por color: cada figura a su caja." : modo === "forma" ? "Ordena por forma: cada figura a su caja." : "Ordena por tamaño: grandes y pequeños.";
    return { tipo: "clasificar", q, cajas, items, clave: "c" + modo + Math.random() };
  };
  /** Secuencias lógicas con figuras, emojis o números */
  R.patron = (nv) => {
    const tipoP = nv === 1 ? "AB" : nv === 2 ? A.pick(["AAB", "ABB", "ABC"]) : A.pick(["ABCD", "AABB", "num"]);
    if (tipoP === "num") {
      const paso = A.pick([2, 3, 5, 10]), ini = A.pick([0, 1, 2, 5, 10]);
      const seq = [0, 1, 2, 3].map((i) => ({ n: ini + paso * i, alt: String(ini + paso * i) }));
      const r = ini + paso * 4, resp = { n: r, alt: String(r) };
      return { tipo: "patron", q: "¿Qué número sigue?", seq, resp, malas: [r + 1, r - 1, r + paso].filter((x) => x !== r).map((x) => ({ n: x, alt: String(x) })), pista: "Mira cuánto aumenta cada vez: de " + paso + " en " + paso + ".", explica: "Va de " + paso + " en " + paso + ".", clave: "pn" + paso + ini };
    }
    const usarFormas = Math.random() < 0.55;
    const cuantos = { AB: 2, AAB: 2, ABB: 2, ABC: 3, ABCD: 4, AABB: 2 }[tipoP];
    let fichas;
    if (usarFormas) {
      const fs = A.sample(["circulo", "cuadrado", "triangulo", "estrella", "corazon", "rombo"], cuantos + 1), cs = A.sample(Object.keys(A.COLORES3D), cuantos + 1);
      fichas = fs.map((f, i) => ({ forma: f, color: cs[i], alt: A.NOMBRE_FORMA[f] + " " + cs[i] }));
    } else {
      const set = A.pick([["🍎", "🍌", "🍇", "🍓", "🍊"], ["🐶", "🐱", "🐰", "🐸", "🐵"], ["🚗", "🚌", "🚲", "✈️", "🚀"], ["⭐", "🌙", "☀️", "☁️", "⚡"]]);
      fichas = A.sample(set, cuantos + 1).map((e) => ({ e, alt: e }));
    }
    const base = tipoP.split("").map((ch) => fichas[ch.charCodeAt(0) - 65]);
    const largo = Math.max(5, base.length + 2);
    const total = Array.from({ length: largo + 1 }, (_, i) => base[i % base.length]);
    const seq = total.slice(0, largo), resp = total[largo];
    const malas = fichas.filter((f) => f !== resp);
    return { tipo: "patron", q: "¿Qué sigue en la fila?", seq, resp, malas, clave: "p" + tipoP + seq.map((s) => s.alt).join() };
  };
  R.grupos3d = (nv) => {
    const g = A.rnd(2, [0, 3, 4, 5][nv]), k = A.rnd(2, [0, 3, 4, 5][nv]);
    const [e, nombre] = A.pick([["🍎", "manzanas"], ["🍪", "galletas"], ["🍓", "fresas"], ["🥚", "huevos"], ["🍬", "caramelos"]]);
    return { tipo: "grupos3d", g, k, e, nombre, q: `Hay ${g} platos con ${k} ${nombre} cada uno.`, clave: "g" + g + k + e };
  };
  R.problemaNinos = (nv) => {
    const n = A.pick(NOMBRES), op = A.pick(nv === 1 ? ["mas", "menos"] : nv === 2 ? ["mas", "menos", "mas"] : ["mas", "menos", "repartir", "dobles"]);
    const [e, cosa] = A.pick([["🍬", "caramelos"], ["🖍️", "crayones"], ["⚽", "pelotas"], ["🍪", "galletas"], ["🌸", "flores"], ["🐠", "peces"]]);
    const max = [0, 6, 10, 14][nv];
    if (op === "mas") { const a = A.rnd(1, max - 2), b = A.rnd(1, max - a); const [ok, m] = numOps(a + b, 0, 30, [-2, -1, 1, 2]); return E(`${n} tiene ${a} ${cosa}. Le regalan ${b} más. ¿Cuántos tiene ahora?`, ok, m, { vis: () => el("div", { class: "operacion" }, fila(e, a)(), el("span", { class: "signo" }, "+"), fila(e, b)()), pista: "Junta los dos grupos y cuenta.", explica: `${a} + ${b} = ${a + b}.`, clave: "pm" + a + b + cosa }); }
    if (op === "menos") { const a = A.rnd(3, max), b = A.rnd(1, a - 1); const [ok, m] = numOps(a - b, 0, 30, [-2, -1, 1, 2]); return E(`${n} tiene ${a} ${cosa}. Regala ${b}. ¿Cuántos le quedan?`, ok, m, { vis: fila(e, a), pista: "Quita los que regaló y cuenta los que quedan.", explica: `${a} − ${b} = ${a - b}.`, clave: "pr" + a + b + cosa }); }
    if (op === "repartir") { const p = A.rnd(2, 3), c = A.rnd(2, 4); const [ok, m] = numOps(c, 1, 20, [-1, 1, 2]); return E(`${n} reparte ${p * c} ${cosa} entre ${p} amigos por igual. ¿Cuántos recibe cada uno?`, ok, m, { vis: fila(e, p * c), pista: "Da uno a cada amigo, por turnos, hasta que se acaben.", explica: `${p * c} entre ${p} es ${c}.`, clave: "pp" + p + c }); }
    const a = A.rnd(2, 6); const [ok, m] = numOps(a * 2, 0, 30, [-2, -1, 1, 2]); return E(`${n} tiene ${a} ${cosa} y su hermano tiene los mismos. ¿Cuántos tienen juntos?`, ok, m, { vis: () => el("div", { class: "operacion" }, fila(e, a)(), el("span", { class: "signo" }, "+"), fila(e, a)()), pista: "Es el doble: el mismo número dos veces.", explica: `${a} + ${a} = ${a * 2}.`, clave: "pd" + a });
  };
  /** Modelos para construir con bloques (1 = bloque) */
  const MASCARAS = {
    1: [[[1, 1, 1]], [[1], [1], [1]], [[1, 1], [1, 1]], [[1, 0], [1, 1]], [[1, 1, 1], [0, 1, 0]]],
    2: [[[1, 1, 1], [1, 0, 1], [1, 1, 1]], [[0, 1, 0], [1, 1, 1], [0, 1, 0]], [[1, 0, 0], [1, 1, 0], [1, 1, 1]], [[1, 1, 1], [0, 1, 0], [0, 1, 0]], [[1, 0, 1], [1, 1, 1], [1, 0, 1]]],
    3: [[[0, 1, 1, 0], [1, 1, 1, 1], [1, 1, 1, 1], [0, 1, 1, 0]], [[1, 0, 0, 1], [1, 1, 1, 1], [1, 0, 0, 1], [1, 0, 0, 1]], [[1, 1, 1, 1], [1, 0, 0, 0], [1, 1, 1, 0], [1, 0, 0, 0]], [[0, 0, 0, 1], [0, 0, 1, 1], [0, 1, 1, 1], [1, 1, 1, 1]]]
  };
  R.construir3d = (nv) => {
    const mask = A.pick(MASCARAS[nv]);
    const cols = A.sample(["rojo", "azul", "amarillo", "verde", "morado", "naranja"], nv === 1 ? A.pick([1, 2]) : nv === 2 ? 2 : 3);
    const porFila = Math.random() < 0.5;
    const modelo = mask.map((f, y) => f.map((v, x) => (v ? cols[(porFila ? y : x) % cols.length] : "")));
    return { tipo: "construir3d", modelo, q: "Construye la figura igual al modelo.", clave: "b" + JSON.stringify(modelo) };
  };
  R.combinado = (nv) => {
    const n = A.pick(NOMBRES), [e, cosa] = A.pick([["🍬", "caramelos"], ["💰", "monedas"], ["🃏", "cartas"], ["🍓", "fresas"]]);
    if (nv < 3 || Math.random() < 0.5) {
      const a = A.rnd(3, 8), b = A.rnd(1, 5), c = A.rnd(1, Math.min(a + b - 1, 6)), r = a + b - c;
      const [ok, m] = numOps(r, 0, 40, [-2, -1, 1, 2]);
      return E(`${n} tiene ${a} ${cosa}. Le dan ${b}. Después regala ${c}. ¿Cuántos tiene al final?`, ok, m, { vis: fila(e, a), pista: "Hazlo en dos pasos: primero suma lo que le dan, después quita lo que regala.", explica: `${a} + ${b} = ${a + b}, y ${a + b} − ${c} = ${r}.`, clave: "cb" + a + b + c });
    }
    const g = A.rnd(2, 4), k = A.rnd(2, 4), c = A.rnd(1, 4), r = g * k + c;
    const [ok, m] = numOps(r, 0, 40, [-2, -1, 1, 2]);
    return E(`${n} tiene ${g} bolsas con ${k} ${cosa} cada una, y ${c} ${cosa} sueltos. ¿Cuántos tiene en total?`, ok, m, { pista: "Primero cuenta las bolsas de " + k + " en " + k + ", después suma los sueltos.", explica: `${g} × ${k} = ${g * k}, más ${c} = ${r}.`, clave: "cx" + g + k + c });
  };
  const GRUPOS_INTRUSO = {
    frutas: ["🍎", "🍌", "🍇", "🍓", "🍐", "🍉"], animales: ["🐶", "🐱", "🐰", "🐮", "🐷", "🐴"], transporte: ["🚗", "🚌", "🚲", "🚕", "✈️", "🚂"],
    ropa: ["👕", "👖", "🧦", "👗", "🧢", "🧥"], musica: ["🎸", "🥁", "🎹", "🎺", "🎻"], clima: ["☀️", "🌧️", "❄️", "⛅", "🌈"]
  };
  const NOMBRE_GRUPO = { frutas: "frutas", animales: "animales", transporte: "transportes", ropa: "ropa", musica: "instrumentos de música", clima: "cosas del clima" };
  const PAREJAS = [["🌧️", "Lluvia", "☂️", "Paraguas"], ["✏️", "Lápiz", "📓", "Cuaderno"], ["🔑", "Llave", "🚪", "Puerta"], ["🐝", "Abeja", "🍯", "Miel"], ["🐄", "Vaca", "🥛", "Leche"], ["🐔", "Gallina", "🥚", "Huevo"],
    ["🧦", "Media", "👟", "Zapatilla"], ["🍽️", "Plato", "🥄", "Cuchara"], ["🧼", "Jabón", "👐", "Manos"], ["🐟", "Pez", "🌊", "Agua"], ["🌙", "Luna", "⭐", "Estrella"], ["🐶", "Perro", "🦴", "Hueso"], ["🐰", "Conejo", "🥕", "Zanahoria"], ["⚽", "Pelota", "🥅", "Arco"]];
  R.razonar = (nv, g) => {
    if (Math.random() < 0.5) {
      const ks = Object.keys(GRUPOS_INTRUSO), [k1, k2] = A.sample(ks, 2);
      const iguales = A.sample(GRUPOS_INTRUSO[k1], 3), raro = A.pick(GRUPOS_INTRUSO[k2]);
      return E("¿Cuál NO va con los demás?", opE(raro, ""), iguales.map((x) => opE(x, "")), { n: 4, pista: "Tres son " + NOMBRE_GRUPO[k1] + ". ¿Cuál es distinto?", explica: "Los otros son " + NOMBRE_GRUPO[k1] + ".", clave: "i" + raro + iguales.join() });
    }
    const [p, ...otras] = A.sample(PAREJAS, 4);
    return E(`¿Qué va con: ${p[1]}?`, opE(p[2], p[3]), otras.slice(0, 2).map((o) => opE(o[2], o[3])), { vis: A.emo(p[0], "grande"), pista: "Piensa: ¿qué usamos o encontramos junto a " + p[1].toLowerCase() + "?", explica: p[1] + " va con " + p[3].toLowerCase() + ".", clave: "a" + p[1] });
  };

  /* =================== ADOLESCENTES =================== */
  R.operaciones = (nv) => {
    const op = A.pick(nv === 1 ? ["+", "−"] : nv === 2 ? ["+", "−", "×"] : ["×", "÷", "+", "−"]);
    let a, b, r;
    if (op === "+") { a = A.rnd(nv === 1 ? 5 : 15, nv === 1 ? 30 : 70); b = A.rnd(3, nv === 1 ? 20 : 29); r = a + b; }
    else if (op === "−") { a = A.rnd(nv === 1 ? 10 : 30, nv === 1 ? 40 : 99); b = A.rnd(2, a - 2); r = a - b; }
    else if (op === "×") { a = A.rnd(2, nv === 2 ? 5 : 9); b = A.rnd(2, 10); r = a * b; }
    else { b = A.rnd(2, 6); r = A.rnd(2, 9); a = b * r; }
    const [ok, m] = numOps(r, 0, 999, op === "×" || op === "÷" ? [-2, -1, 1, 2, a, -a] : [-10, -2, -1, 1, 2, 10]);
    return E(`Resuelve: ${a} ${op} ${b}`, ok, m, { vis: () => el("div", { class: "calc3d", "aria-hidden": "true" }, el("span", {}, `${a} ${op} ${b} =`), el("b", {}, "?")), voz: `${a} ${{ "+": "más", "−": "menos", "×": "por", "÷": "entre" }[op]} ${b}`, pista: op === "×" ? `Es sumar ${a}, ${b} veces.` : op === "÷" ? `¿Qué número por ${b} da ${a}?` : "Puedes ayudarte contando de 10 en 10.", explica: `${a} ${op} ${b} = ${r}.`, clave: "o" + a + op + b });
  };
  R.problemaAdol = (nv) => {
    const t = A.pick(nv === 1 ? ["vuelto", "cantidad"] : nv === 2 ? ["vuelto", "cantidad", "hora", "precio"] : ["hora", "precio", "vuelto", "duracion"]);
    if (t === "vuelto") { const p = A.pick([350, 450, 600, 750, 800, 1250]), pago = p <= 1000 ? 1000 : 2000; const [ok, m] = dinOps(pago - p); return E(`Compras un menú de ${A.soles(p)} y pagas con ${A.soles(pago)}. ¿Cuánto vuelto te dan?`, ok, m, { vis: A.emo("🍛"), pista: `Resta: ${A.soles(pago)} menos ${A.soles(p)}.`, explica: `${A.soles(pago)} − ${A.soles(p)} = ${A.soles(pago - p)}.`, clave: "v" + p }); }
    if (t === "cantidad") { const a = A.rnd(12, 30), b = A.rnd(3, 10); const [ok, m] = numOps(a - b, 0, 99, [-2, -1, 1, 2]); return E(`Tienes ${a} figuritas en tu álbum y regalas ${b} repetidas. ¿Cuántas te quedan?`, ok, m, { vis: A.emo("🃏"), pista: "Es una resta.", explica: `${a} − ${b} = ${a - b}.`, clave: "c" + a + b }); }
    if (t === "precio") { const n = A.rnd(2, 4), p = A.pick([150, 200, 250, 300, 400]); const [ok, m] = dinOps(n * p); return E(`Necesitas ${n} cuadernos de ${A.soles(p)} cada uno. ¿Cuánto pagas en total?`, ok, m, { vis: fila("📓", n), pista: `Suma ${A.soles(p)}, ${n} veces.`, explica: `${n} × ${A.soles(p)} = ${A.soles(n * p)}.`, clave: "p" + n + p }); }
    if (t === "hora") { const ini = A.pick([7 * 60 + 30, 8 * 60, 13 * 60, 15 * 60 + 30]), dem = A.pick([15, 20, 30, 45]); const [ok, m] = horaOps(ini - dem, 15); return E(`Tu clase empieza a las ${hhmm(ini)} y demoras ${dem} minutos en llegar. ¿A qué hora tienes que salir?`, ok, m, { vis: A.emo("⏰"), pista: `Resta ${dem} minutos a las ${hhmm(ini)}.`, explica: `${hhmm(ini)} menos ${dem} minutos = ${hhmm(ini - dem)}.`, clave: "h" + ini + dem }); }
    const ini = A.pick([16 * 60, 17 * 60 + 30, 10 * 60]), dur = A.pick([45, 60, 90]); const [ok, m] = horaOps(ini + dur, 15);
    return E(`El partido empieza a las ${hhmm(ini)} y dura ${dur} minutos. ¿A qué hora termina?`, ok, m, { vis: A.emo("⚽"), pista: `Suma ${dur} minutos a las ${hhmm(ini)}.`, explica: `${hhmm(ini)} + ${dur} min = ${hhmm(ini + dur)}.`, clave: "d" + ini + dur });
  };
  const HORARIO_COLE = [["Matemática", "📐"], ["Comunicación", "📖"], ["Arte", "🎨"], ["Recreo", "🍎"], ["Educación física", "🏃"], ["Ciencia", "🔬"], ["Inglés", "🗣️"], ["Música", "🎵"]];
  const HORARIO_ADULTO = [["Abrir la tienda", "🏪"], ["Tomar desayuno", "☕"], ["Cita médica", "🩺"], ["Almuerzo", "🍛"], ["Pagar la luz", "💡"], ["Taller de cocina", "🍳"], ["Llamar a mamá", "📞"], ["Caminar", "🚶"]];
  const tablaHorario = (filas) => () => el("table", { class: "tabla-horario" }, el("tbody", {}, filas.map(([t, e, h]) => el("tr", {}, el("td", { class: "th-h" }, h), el("td", {}, el("span", { "aria-hidden": "true" }, e + " "), t)))));
  R.horario = (nv, g) => {
    const base = g === "adultos" ? HORARIO_ADULTO : HORARIO_COLE;
    const inicio = A.pick([7, 8, 9]) * 60, paso = g === "adultos" ? A.pick([60, 90]) : 45;
    const filas = A.sample(base, 4).map(([t, e], i) => [t, e, hhmm(inicio + paso * i)]);
    const modo = nv === 1 ? "cuando" : nv === 2 ? A.pick(["cuando", "que"]) : A.pick(["que", "despues", "cuanto"]);
    const i = A.rnd(0, modo === "despues" ? 2 : 3), f = filas[i];
    const vis = tablaHorario(filas);
    if (modo === "cuando") return E(`Mira el horario. ¿A qué hora es «${f[0]}»?`, { t: f[2] }, filas.filter((x) => x !== f).map((x) => ({ t: x[2] })), { vis, pista: "Busca «" + f[0] + "» y mira la hora de su fila.", clave: "hc" + f.join() });
    if (modo === "que") return E(`Mira el horario. ¿Qué hay a las ${f[2]}?`, opE(f[1], f[0]), filas.filter((x) => x !== f).map((x) => opE(x[1], x[0])), { vis, pista: "Busca la hora " + f[2] + " en la columna de la izquierda.", clave: "hq" + f.join() });
    if (modo === "despues") { const s = filas[i + 1]; return E(`¿Qué viene después de «${f[0]}»?`, opE(s[1], s[0]), filas.filter((x) => x !== s && x !== f).map((x) => opE(x[1], x[0])), { vis, pista: "Mira la fila de abajo de «" + f[0] + "».", clave: "hd" + f.join() }); }
    const [ok, m] = [{ t: paso + " minutos" }, [{ t: (paso + 15) + " minutos" }, { t: (paso - 15) + " minutos" }]];
    return E(`¿Cuánto tiempo hay entre una actividad y la siguiente?`, ok, m, { vis, pista: "Resta las horas de dos filas seguidas.", clave: "hm" + paso });
  };
  const TAREAS_DIA = {
    adol: { m: [["Desayunar", "🥣"], ["Ir al colegio", "🏫"], ["Lavarme la cara al despertar", "🚿"], ["Tender la cama", "🛏️"]], t: [["Almorzar", "🍛"], ["Hacer la tarea", "📝"], ["Jugar fútbol", "⚽"], ["Tomar la merienda", "🍌"]], n: [["Cenar", "🍽️"], ["Ponerme el pijama", "🌙"], ["Cepillarme antes de dormir", "🦷"], ["Preparar la mochila para mañana", "🎒"]] },
    adultos: { m: [["Tomar desayuno", "☕"], ["Ir al trabajo", "🚌"], ["Tomar la pastilla de la mañana", "💊"], ["Ducharme", "🚿"]], t: [["Almorzar", "🍛"], ["Hacer las compras", "🛒"], ["Ir al taller", "🧰"], ["Recoger la ropa del tendedero", "👕"]], n: [["Cenar", "🍽️"], ["Dejar lista la ropa de mañana", "👔"], ["Cerrar la puerta con llave", "🔑"], ["Cargar el celular", "🔌"]] }
  };
  R.agenda = (nv, g) => {
    const T = TAREAS_DIA[g === "adultos" ? "adultos" : "adol"];
    const items = [];
    ["m", "t", "n"].forEach((k) => A.sample(T[k], 3).forEach(([t, e]) => items.push({ t, vis: A.emo(e), b: k })));
    return { tipo: "clasificar", q: "Organiza tu día: ¿cuándo haces cada cosa?", cajas: [{ id: "m", t: "☀️ Mañana" }, { id: "t", t: "🌤️ Tarde" }, { id: "n", t: "🌙 Noche" }], items, clave: "ag" + Math.random() };
  };
  const PLANES = {
    adol: [
      ["Organiza una salida al cine", [["Pedir permiso en casa", "🙋"], ["Ver el horario de la película", "🕒"], ["Juntar el dinero", "💰"], ["Ir con mis amigos", "🎬"]]],
      ["Prepara una exposición", [["Elegir el tema", "💡"], ["Buscar información", "🔎"], ["Hacer el papelógrafo", "🖍️"], ["Practicar en voz alta", "🗣️"], ["Exponer en clase", "👩‍🏫"]]],
      ["Celebra un cumpleaños", [["Hacer la lista de invitados", "📝"], ["Enviar las invitaciones", "✉️"], ["Comprar lo necesario", "🛒"], ["Decorar", "🎈"], ["Recibir a los invitados", "🎉"]]]
    ],
    adultos: [
      ["Planifica una visita al médico", [["Pedir la cita", "📞"], ["Anotar la fecha y la hora", "📅"], ["Preparar mi DNI y mis papeles", "💳"], ["Salir con tiempo", "🚌"], ["Ir a admisión", "🏥"]]],
      ["Planifica la limpieza de la casa", [["Abrir las ventanas", "🖼️"], ["Recoger y ordenar", "🧺"], ["Barrer", "🧹"], ["Trapear", "🧽"], ["Sacar la basura", "🗑️"]]],
      ["Planifica un almuerzo con visitas", [["Elegir el menú", "📋"], ["Hacer la lista de compras", "📝"], ["Comprar los ingredientes", "🛒"], ["Cocinar", "🍳"], ["Servir la mesa", "🍽️"]]]
    ]
  };
  R.planificar = (nv, g) => {
    const lista = PLANES[g === "adultos" ? "adultos" : "adol"];
    if (Math.random() < 0.5 || nv === 1) {
      const [titulo, pasos] = A.pick(lista);
      const n = nv === 1 ? 3 : nv === 2 ? 4 : pasos.length;
      return { tipo: "ordenar", q: titulo + ": ordena los pasos.", pasos: pasos.slice(0, n).map(([t, e]) => ({ t, vis: A.emo(e) })), clave: "pl" + titulo + n };
    }
    const T = TAREAS_DIA[g === "adultos" ? "adultos" : "adol"], todas = [...T.m, ...T.t, ...T.n];
    const n = nv === 2 ? 4 : 5, ini = A.pick([8, 9, 14]) * 60;
    const elegidas = A.sample(todas, n);
    return { tipo: "ordenar", q: "Ordena tu agenda según la hora, de la más temprana a la más tarde.", pasos: elegidas.map(([t, e], i) => ({ t: hhmm(ini + i * 60) + " · " + t, vis: A.emo(e) })), clave: "ph" + elegidas.map((x) => x[0]).join() };
  };
  const INTRUSO_ADOL = { "útiles": ["✏️", "📏", "📓", "✂️", "🖍️"], "tecnología": ["📱", "💻", "🎧", "⌚", "🖨️"], "deportes": ["⚽", "🏀", "🎾", "🏐", "🏈"], "alimentos": ["🍞", "🧀", "🍗", "🥗", "🍝"], "transporte": ["🚌", "🚕", "🚲", "🛵", "🚆"] };
  R.logica = (nv, g) => {
    const r = Math.random();
    if (r < 0.34) return R.patron(Math.max(2, nv));
    if (r < 0.67 || nv < 3) {
      const ks = Object.keys(INTRUSO_ADOL), [k1, k2] = A.sample(ks, 2), iguales = A.sample(INTRUSO_ADOL[k1], 3), raro = A.pick(INTRUSO_ADOL[k2]);
      return E("¿Cuál NO pertenece al grupo?", opE(raro, ""), iguales.map((x) => opE(x, "")), { n: 4, pista: "Tres son de " + k1 + ".", explica: "Los demás son de " + k1 + ".", clave: "li" + raro + iguales.join() });
    }
    const nums = A.sample(A.rango(2, 40).filter((x) => x % 2 === 0), 3), impar = A.pick(A.rango(3, 39).filter((x) => x % 2 === 1));
    return E("¿Qué número NO va con los demás?", { t: String(impar) }, nums.map((x) => ({ t: String(x) })), { n: 4, pista: "Mira si se pueden repartir en dos partes iguales.", explica: "Los otros son números pares.", clave: "ln" + impar + nums.join() });
  };

  /* =================== ADULTOS =================== */
  const OBJ_PAR = [["🔑", "Llave", "🚪", "Puerta"], ["🧹", "Escoba", "🗑️", "Recogedor"], ["📱", "Celular", "🔌", "Cargador"], ["🧼", "Jabón", "🧻", "Toalla"], ["🍽️", "Plato", "🍴", "Cubiertos"], ["👞", "Zapatos", "🧦", "Medias"],
    ["✏️", "Lápiz", "📄", "Papel"], ["👛", "Monedero", "💰", "Monedas"], ["🍳", "Sartén", "🔥", "Cocina"], ["🧼", "Jabón", "👐", "Manos"], ["☂️", "Paraguas", "🌧️", "Lluvia"], ["💡", "Foco", "🔦", "Linterna"]];
  R.unirObjetos = (nv) => {
    const pares = A.sample(OBJ_PAR, 6).map(([e1, t1, e2, t2]) => ({ a: { t: t1, vis: A.emo(e1) }, b: { t: t2, vis: A.emo(e2) } }));
    return { tipo: "unir", q: "Une cada objeto con lo que va con él.", pares, ayuda: "Toca un objeto de la izquierda y luego su pareja de la derecha.", clave: "uo" + pares.map((p) => p.a.t).join() };
  };
  const ALIM = {
    "lácteo": [["🥛", "Leche"], ["🧀", "Queso"], ["🥤", "Yogur"]], fruta: [["🍎", "Manzana"], ["🍌", "Plátano"], ["🍊", "Naranja"], ["🍇", "Uvas"]], verdura: [["🥕", "Zanahoria"], ["🥬", "Lechuga"], ["🍅", "Tomate"], ["🧅", "Cebolla"]],
    carne: [["🍗", "Pollo"], ["🐟", "Pescado"], ["🥩", "Carne"]], cereal: [["🍞", "Pan"], ["🍚", "Arroz"], ["🍝", "Fideos"]], limpieza: [["🧽", "Esponja"], ["🧴", "Lejía"], ["🧼", "Detergente"]]
  };
  const FRIO = [["🥛", "Leche"], ["🧀", "Queso"], ["🍗", "Pollo crudo"], ["🐟", "Pescado"], ["🥤", "Yogur"]], SECO = [["🍚", "Arroz"], ["🍝", "Fideos"], ["🧂", "Sal"], ["🥫", "Lata de atún cerrada"], ["🍪", "Galletas"]];
  R.alimentos = (nv) => {
    if (Math.random() < 0.35) {
      const frio = Math.random() < 0.5, [ok] = A.sample(frio ? FRIO : SECO, 1), malas = A.sample(frio ? SECO : FRIO, 2);
      return E(frio ? "¿Qué se guarda en la refrigeradora?" : "¿Qué se puede guardar en el estante, fuera de la refrigeradora?", opE(ok[0], ok[1]), malas.map(([e, t]) => opE(e, t)),
        { pista: frio ? "Los lácteos, carnes y pescados se malogran si no están en frío." : "Los productos secos o cerrados aguantan fuera del frío.", explica: ok[1] + (frio ? " necesita frío." : " se guarda en el estante."), clave: "fr" + ok[1] });
    }
    const cats = Object.keys(ALIM).filter((c) => nv > 1 || c !== "limpieza"), [c, ...otras] = A.sample(cats, 3);
    const [ok] = A.sample(ALIM[c], 1);
    return E(c === "limpieza" ? "¿Cuál es un producto de limpieza (no se come)?" : `¿Cuál es ${c === "carne" ? "una carne" : c === "cereal" ? "un cereal o harina" : "un" + (c === "fruta" || c === "verdura" ? "a " : " ") + c}?`,
      opE(ok[0], ok[1]), otras.map((o) => { const [x] = A.sample(ALIM[o], 1); return opE(x[0], x[1]); }), { pista: "Piensa dónde lo encuentras en el mercado.", explica: ok[1] + " es " + (c === "limpieza" ? "de limpieza." : c + "."), clave: "al" + ok[1] });
  };
  const RUTINAS = [
    ["Preparar un café", [["Hervir el agua", "🔥"], ["Poner café en la taza", "☕"], ["Echar el agua caliente", "♨️"], ["Endulzar y mover", "🥄"]]],
    ["Lavar los platos", [["Retirar los restos de comida", "🍽️"], ["Echar detergente a la esponja", "🧽"], ["Frotar los platos", "🧼"], ["Enjuagar con agua", "🚰"], ["Dejar secar", "🧺"]]],
    ["Salir de casa", [["Revisar que llevo las llaves", "🔑"], ["Apagar las luces", "💡"], ["Cerrar las ventanas", "🖼️"], ["Cerrar la puerta con llave", "🚪"]]],
    ["Pagar en la caja", [["Hacer la fila", "🧍"], ["Poner los productos", "🛒"], ["Escuchar el total", "👂"], ["Pagar", "💵"], ["Revisar el vuelto", "💰"]]],
    ["Lavarse las manos", [["Mojar las manos", "🚰"], ["Poner jabón", "🧼"], ["Frotar 20 segundos", "👐"], ["Enjuagar", "💧"], ["Secar con la toalla", "🧻"]]]
  ];
  R.secuencia = (nv) => {
    const [titulo, pasos] = A.pick(RUTINAS), n = nv === 1 ? 3 : nv === 2 ? 4 : pasos.length;
    return { tipo: "ordenar", q: titulo + ": ordena los pasos.", pasos: pasos.slice(0, n).map(([t, e]) => ({ t, vis: A.emo(e) })), clave: "sq" + titulo + n };
  };
  const PRIORIDAD = { hoy: [["Tomar mi medicina", "💊"], ["Pagar la luz que vence hoy", "💡"], ["Ir a mi cita de las 10:00", "🩺"], ["Comprar pan para el desayuno", "🍞"], ["Recoger a mi sobrino del colegio", "🏫"]], luego: [["Ordenar el ropero", "👚"], ["Pintar la silla", "🖌️"], ["Llamar a un amigo para saludar", "📞"], ["Limpiar la ventana", "🖼️"], ["Buscar una receta nueva", "📖"]] };
  R.prioridades = () => {
    const items = [...A.sample(PRIORIDAD.hoy, 4).map(([t, e]) => ({ t, vis: A.emo(e), b: "hoy" })), ...A.sample(PRIORIDAD.luego, 4).map(([t, e]) => ({ t, vis: A.emo(e), b: "luego" }))];
    return { tipo: "clasificar", q: "¿Qué es urgente y qué puede esperar?", cajas: [{ id: "hoy", t: "⏰ Hacer hoy" }, { id: "luego", t: "🗓️ Puede esperar" }], items, clave: "pr" + Math.random() };
  };
  R.problemaAdulto = (nv) => {
    const t = A.pick(nv <= 2 ? ["compra", "queda", "pastilla"] : ["compra", "queda", "cita", "pastilla", "receta"]);
    if (t === "compra") { const n = A.rnd(2, 6), p = A.pick([30, 40, 50, 120, 250]); const [ok, m] = dinOps(n * p, p <= 50 ? 10 : 50); return E(`Compras ${n} unidades a ${A.soles(p)} cada una. ¿Cuánto pagas?`, ok, m, { vis: fila(p <= 50 ? "🍞" : "🥫", n), pista: `Suma ${A.soles(p)} ${n} veces.`, explica: `${n} × ${A.soles(p)} = ${A.soles(n * p)}.`, clave: "ac" + n + p }); }
    if (t === "queda") { const tiene = A.pick([2000, 5000, 10000]), gasta = A.rnd(5, tiene / 100 - 2) * 100; const [ok, m] = dinOps(tiene - gasta, 100); return E(`Tienes ${A.soles(tiene)} y gastas ${A.soles(gasta)} en el mercado. ¿Cuánto te queda?`, ok, m, { vis: A.emo("👛"), pista: "Resta lo que gastaste.", explica: `${A.soles(tiene)} − ${A.soles(gasta)} = ${A.soles(tiene - gasta)}.`, clave: "aq" + tiene + gasta }); }
    if (t === "pastilla") { const c = A.pick([6, 8, 12]), ini = A.pick([6, 7, 8]) * 60; const [ok, m] = horaOps(ini + c * 60, 60); return E(`Tomas una pastilla cada ${c} horas. Tomaste la primera a las ${hhmm(ini)}. ¿A qué hora toca la siguiente?`, ok, m, { vis: A.emo("💊"), pista: `Suma ${c} horas a las ${hhmm(ini)}.`, explica: `${hhmm(ini)} + ${c} horas = ${hhmm(ini + c * 60)}.`, clave: "ap" + c + ini }); }
    if (t === "cita") { const cita = A.pick([9 * 60 + 30, 10 * 60, 11 * 60 + 15, 15 * 60]), dem = A.pick([30, 40, 45, 60]); const [ok, m] = horaOps(cita - dem, 15); return E(`Tu cita es a las ${hhmm(cita)} y el viaje dura ${dem} minutos. ¿A qué hora debes salir, como muy tarde?`, ok, m, { vis: A.emo("🩺"), pista: `Resta ${dem} minutos a la hora de la cita.`, explica: `${hhmm(cita)} − ${dem} min = ${hhmm(cita - dem)}.`, clave: "at" + cita + dem }); }
    const tazas = A.pick([1, 2, 3]), por = A.pick([2, 3]); const [ok, m] = numOps(tazas * por, 1, 20, [-1, 1, 2]);
    return E(`Una receta lleva ${tazas} ${tazas === 1 ? "taza" : "tazas"} de arroz para 2 personas. Quieres cocinar para ${2 * por}. ¿Cuántas tazas necesitas?`, ok, m, { vis: A.emo("🍚"), pista: `Son ${por} veces más personas: multiplica por ${por}.`, explica: `${tazas} × ${por} = ${tazas * por} tazas.`, clave: "ar" + tazas + por });
  };
  const LOCALES = [["Farmacia", "💊"], ["Centro de salud", "🏥"], ["Banco", "🏦"], ["Municipalidad", "🏛️"]];
  R.horarioLocal = (nv) => {
    const [lugar, e] = A.pick(LOCALES), abre = A.pick([7, 8, 9]), cierra = A.pick([17, 18, 20]), sab = A.pick([12, 13]);
    const filas = [["Lunes a viernes", abre + ":00 a " + cierra + ":00"], ["Sábado", (abre + 1) + ":00 a " + sab + ":00"], ["Domingo", "Cerrado"]];
    const vis = () => el("div", { class: "cartel-horario" }, el("strong", {}, e + " " + lugar), el("table", { class: "tabla-horario" }, el("tbody", {}, filas.map(([d, h]) => el("tr", {}, el("td", { class: "th-h" }, d), el("td", {}, h))))));
    const modo = A.pick(nv === 1 ? ["abre", "domingo"] : ["abre", "domingo", "sabado", "cierra"]);
    if (modo === "abre") return E(`¿A qué hora abre la ${lugar.toLowerCase()} de lunes a viernes?`, { t: abre + ":00" }, [{ t: (abre + 2) + ":00" }, { t: cierra + ":00" }], { vis, pista: "Mira la primera fila: el primer número es cuando abre.", clave: "la" + lugar + abre });
    if (modo === "cierra") return E(`¿Hasta qué hora atiende de lunes a viernes?`, { t: cierra + ":00" }, [{ t: abre + ":00" }, { t: sab + ":00" }], { vis, pista: "El segundo número de la primera fila es cuando cierra.", clave: "lc" + lugar + cierra });
    if (modo === "sabado") return E(`Quieres ir el sábado a las ${sab + 2}:00. ¿Estará abierto?`, { t: "No, ya cerró" }, [{ t: "Sí, está abierto" }], { n: 2, vis, pista: "El sábado cierra a las " + sab + ":00.", clave: "ls" + lugar + sab });
    return E(`¿Puedes ir el domingo?`, { t: "No, el domingo está cerrado" }, [{ t: "Sí, abre todo el día" }], { n: 2, vis, pista: "Mira la fila del domingo.", clave: "ld" + lugar });
  };

  /* =================== DEFINICIÓN DE LA RUTA ===================
     Cada juego: id, título, ícono, descripción corta, tipo de color
     (edu = educativo, azul · juego = interactivo), rondas base y fuentes.
     Fuente: R.xxx (generador nuevo) o ["banco_existente"]. */
  const G = (fn) => fn, B = (banco, nvFijo) => ({ banco, nvFijo });
  const NIVELES = ["Básico", "Inicial", "Intermedio", "Avanzado", "Desafío"];
  A.NOMBRES_NIVEL = NIVELES;
  /* tema: color de la tarjeta (mate, cuerpo, mundo, calle, dinero, mente, vida, juego)
     es3d: juego en 3D (se marca con 🎮 3D) · fijas: rondas que no cambian con el nivel de apoyo */
  const J = (id, t, ico, tema, desc, rondas, src, extra) => Object.assign({ id, t, ico, tema, desc, rondas, src }, extra || {});
  const D3 = { es3d: true }, ESC = { es3d: true, fijas: true };
  A.RUTA = {
    ninos: [
      { n: 1, desc: "Contar, colores, los 5 sentidos y mi cuerpo.", juegos: [
        J("n1a", "Sumas con frutas", "🍎", "mate", "Toca las frutas, llévalas a la canasta y cuenta.", 4, [G(R.sumar3d)], D3),
        J("n1b", "Colores y formas", "🔷", "juego", "Encuentra el color y la figura.", 4, [B("colores_formas", 1), G(R.clasifAtributos)]),
        J("n1c", "Los cinco sentidos", "👀", "cuerpo", "Vista, oído, olfato, gusto y tacto.", 4, [B("sentidos", 1)]),
        J("n1d", "Toco mi cuerpo", "🖐️", "cuerpo", "Toca la parte del cuerpo que te piden.", 4, [B("cuerpo", 1)])] },
      { n: 2, desc: "Restar, animales, cruzar la calle y armar el cuerpo.", juegos: [
        J("n2a", "Restas visuales", "🎈", "mate", "Quita y cuenta lo que queda.", 4, [G(R.quitar3d)], D3),
        J("n2b", "Animales y sus sonidos", "🐮", "mundo", "Escucha y reconoce animales.", 4, [B("animales")]),
        J("n2c", "Cruzo la calle en 3D", "🚦", "calle", "Mira el semáforo, cruza por el cruce peatonal y llega a la tienda.", 2, [B("calle3d", 1)], ESC),
        J("n2d", "Armo mi cuerpo", "🧍", "cuerpo", "Pon cada parte del cuerpo en su lugar.", 1, [B("cuerpo_armar", 1)], { fijas: true })] },
      { n: 3, desc: "Secuencias, rompecabezas, señales y dientes limpios.", juegos: [
        J("n3a", "Sumo y resto", "➕", "mate", "Con más objetos.", 4, [G(R.sumar3d), B("restas", 2), G(R.quitar3d), B("sumas", 2)], D3),
        J("n3b", "Secuencias lógicas", "🔺", "mente", "¿Qué sigue en la fila?", 4, [G(R.patron)], D3),
        J("n3c", "Rompecabezas", "🧩", "juego", "Arma la imagen pieza por pieza.", 2, [B("rompecabezas", 1)]),
        J("n3d", "Cruzo seguro: semáforos", "🚸", "calle", "Ciudad 3D con más autos y señales.", 2, [B("calle3d", 2), B("cruzar", 1)], ESC)] },
      { n: 4, desc: "Multiplicar, construir, viajar por el cuerpo y comprar.", juegos: [
        J("n4a", "Multiplico con platos", "🍪", "mate", "Cuenta de 2 en 2, de 3 en 3.", 4, [G(R.grupos3d)], D3),
        J("n4b", "Construyo figuras 3D", "🧱", "juego", "Copia el modelo con bloques y gíralo.", 3, [G(R.construir3d)], D3),
        J("n4c", "Bichitos en los dientes", "🦷", "cuerpo", "¡Límpialos con tu dedo antes de que se escapen!", 2, [B("dientes")], { fijas: true }),
        J("n4d", "Compro en la bodega", "🏪", "dinero", "Compra lo de tu lista y paga.", 2, [B("bodega", 1)])] },
      { n: 5, desc: "Grandes retos: ciudad 3D, naturaleza y lógica.", juegos: [
        J("n5a", "Retos matemáticos", "🏅", "mate", "Suma, resta y multiplica.", 4, [G(R.combinado), G(R.grupos3d)], D3),
        J("n5b", "Ciudad 3D: experto", "🏙️", "calle", "Cruza calles grandes y busca señales.", 2, [B("calle3d", 3)], ESC),
        J("n5c", "El mundo y sus países", "🗺️", "mundo", "Mapa: continentes, el Perú, banderas, comidas y animales.", 3, [B("mapa_mundo", 1), B("mapa_preguntas", 1), B("mundo_ninos", 1)], { fijas: true }),
        J("n5d", "Pienso y relaciono", "🧠", "mente", "¿Qué va junto? ¿Qué sobra? Laberintos.", 4, [G(R.razonar), B("laberinto", 2)])] }
    ],
    adol: [
      { n: 1, desc: "Cálculo, nombres del cuerpo, emociones y señales.", juegos: [
        J("t1a", "Operaciones", "🧮", "mate", "Sumas y restas sin apuro.", 4, [G(R.operaciones)]),
        J("t1b", "Nombres del cuerpo", "💪", "cuerpo", "Pon cada nombre en su lugar en la lámina.", 2, [B("partes_cuerpo", 1)], { fijas: true }),
        J("t1c", "Emociones y situaciones", "😊", "vida", "¿Cómo se siente? ¿Qué hago?", 4, [B("emociones")]),
        J("t1d", "Señales de tránsito", "⛔", "calle", "Qué significa cada señal.", 4, [B("senales", 1)])] },
      { n: 2, desc: "Monedas, órganos, ciudad 3D y concentración.", juegos: [
        J("t2a", "Compras y monedas", "💰", "dinero", "Reconoce y paga justo.", 4, [B("reconocer", 1), B("pagar", 1)]),
        J("t2b", "El cuerpo y sus órganos", "🔬", "cuerpo", "Lámina de ciencias: órganos y articulaciones.", 1, [B("organos", 1)], { fijas: true }),
        J("t2c", "Ciudad 3D: cruzo seguro", "🚦", "calle", "Semáforos, cruce peatonal, esquinas y tiendas.", 2, [B("calle3d", 1)], ESC),
        J("t2d", "Memoria y concentración", "🎯", "mente", "Parejas y Simón dice.", 2, [B("memoria", 2), B("simon", 1)])] },
      { n: 3, desc: "Planeta Tierra 3D, horarios y viajar en bus.", juegos: [
        J("t3a", "Explora el mundo", "🌍", "mundo", "Mapa de países, banderas, continentes y la Tierra 3D.", 3, [B("mapa_mundo", 2), B("tierra", 1), B("mapa_preguntas", 2)], ESC),
        J("t3b", "Problemas cotidianos", "💡", "mate", "Dinero, cantidades y tiempo.", 4, [G(R.problemaAdol)]),
        J("t3c", "Horas y horarios", "⏰", "vida", "Lee relojes y horarios.", 4, [B("reloj_leer"), G(R.horario)]),
        J("t3d", "Viajo solo en bus", "🚌", "calle", "Ruta, paradero y seguridad.", 3, [B("bus", 2)])] },
      { n: 4, desc: "Sistemas del cuerpo, dinero, agenda y redes.", juegos: [
        J("t4a", "Sistemas del cuerpo", "🧬", "cuerpo", "Digestivo, respiratorio, circulatorio y más.", 1, [B("sistemas", 2)], ESC),
        J("t4b", "Administro mi dinero", "💳", "dinero", "Reparte y decide si alcanza.", 3, [B("presupuesto"), B("alcanza")]),
        J("t4c", "Organizo mi día", "🗓️", "vida", "Mañana, tarde y noche.", 3, [G(R.agenda), G(R.planificar)]),
        J("t4d", "Redes y amistades seguras", "📲", "vida", "Cuido mis datos y digo que no.", 4, [B("redes"), B("limites")])] },
      { n: 5, desc: "La Tierra por dentro, ciudad experta y lógica.", juegos: [
        J("t5a", "Vuelta al mundo 3D", "🌋", "mundo", "Países del mundo, océanos, lugares famosos y capas.", 3, [B("mapa_mundo", 3), B("tierra", 2), B("tierra", 3)], ESC),
        J("t5b", "Ciudad 3D: experto", "🏙️", "calle", "Calles grandes, señales y peligros.", 2, [B("calle3d", 3), B("peligro", 3)], ESC),
        J("t5c", "Juegos de lógica", "🧩", "mente", "Patrones, intrusos y laberintos.", 4, [G(R.logica), G(R.patron), B("laberinto", 3)], D3),
        J("t5d", "Emergencias: ¿quién me ayuda?", "🚑", "vida", "Números de emergencia y personas que ayudan.", 3, [B("emergencias", 2), B("quien_ayuda", 3)])] }
    ],
    adultos: [
      { n: 1, desc: "Números, monedas, objetos y señales.", juegos: [
        J("a1a", "Números y cantidades", "🔢", "mate", "Cuenta y compara.", 4, [B("contar"), B("mayor_menor", 2)]),
        J("a1b", "Monedas y billetes", "💵", "dinero", "Conoce el dinero peruano.", 4, [B("reconocer", 1)]),
        J("a1c", "Objetos cotidianos", "🔑", "vida", "Une lo que va junto.", 3, [G(R.unirObjetos)]),
        J("a1d", "Leo carteles", "🚻", "calle", "Salida, baños, horarios y avisos de la calle.", 4, [B("carteles")])] },
      { n: 2, desc: "Contar dinero, alimentos, ciudad 3D y aseo.", juegos: [
        J("a2a", "Cuento dinero", "💵", "dinero", "¿Cuánto dinero hay?", 4, [B("contar_dinero", 1), B("reconocer", 2)]),
        J("a2b", "Alimentos y productos", "🥕", "vida", "Reconoce y guarda bien.", 4, [G(R.alimentos)]),
        J("a2c", "Ciudad 3D: cruzo seguro", "🚦", "calle", "Semáforos, cruce peatonal, esquinas y tiendas.", 2, [B("calle3d", 1)], ESC),
        J("a2d", "Aseo y cuidado personal", "🧴", "cuerpo", "Higiene y cuidado de mi cuerpo.", 3, [B("aseo"), B("cuidado_personal")])] },
      { n: 3, desc: "Supermercado, ser cajero, horarios y bus.", juegos: [
        J("a3a", "Compras en el supermercado", "🛒", "dinero", "Sigue la lista y paga.", 2, [B("mercado"), B("bodega")]),
        J("a3b", "Doy vuelto: soy cajero", "🧾", "dinero", "El cliente paga y tú das el vuelto.", 3, [B("vuelto", 1)]),
        J("a3c", "Horarios", "🕒", "vida", "Relojes, agendas y carteles.", 4, [B("reloj_leer"), G(R.horario), G(R.horarioLocal)]),
        J("a3d", "Viajo en bus", "🚌", "calle", "Ruta, paradero y seguridad.", 3, [B("bus", 2)])] },
      { n: 4, desc: "Contabilidad de la casa, cajero y pagos con celular.", juegos: [
        J("a4a", "Mi presupuesto del mes", "📊", "dinero", "Reparte el dinero y decide si alcanza.", 3, [B("presupuesto"), B("alcanza")]),
        J("a4b", "Uso el cajero automático", "🏧", "dinero", "Retira dinero con seguridad.", 2, [B("cajero")]),
        J("a4c", "Pago con celular", "📱", "dinero", "Practica un pago paso a paso.", 2, [B("celupago")]),
        J("a4d", "Recibos y celular", "📄", "vida", "Leer recibos y usar el celular sin caer en engaños.", 4, [B("recibos"), B("celular")])] },
      { n: 5, desc: "Retos completos: compras, cuentas, ciudad y salud.", juegos: [
        J("a5a", "Una compra completa", "🧺", "dinero", "Lista, pago, vuelto y precios.", 3, [B("mercado", 3), B("recibir_vuelto", 3), B("comparar")]),
        J("a5b", "Cuentas del hogar", "🧮", "dinero", "Recibos, vuelto y presupuesto difícil.", 3, [B("recibos", 3), B("vuelto", 3), B("presupuesto", 3)]),
        J("a5c", "Ciudad 3D y emergencias", "🚑", "calle", "Cruza calles grandes y pide ayuda.", 2, [B("calle3d", 3), B("emergencias", 2)], ESC),
        J("a5d", "Mi salud y mis derechos", "🩺", "vida", "Citas médicas, derechos y cómo pedir apoyo.", 4, [B("citas"), B("derechos")])] }
    ]
  };
})();
