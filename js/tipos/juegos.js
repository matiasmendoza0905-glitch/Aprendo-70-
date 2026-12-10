/* =====================================================================
   APRENDO · tipos/juegos.js
   Juegos clásicos: memoria, rompecabezas, colorear, laberinto,
   diferencias, simon (Simón dice), atrapar. Ninguno tiene vidas,
   puntos que se pierdan ni cronómetro.
   ===================================================================== */
(function () {
  "use strict";
  const A = window.A;
  const { el, btn } = A;

  /* ---- MEMORIA ---- */
  A.TIPOS.memoria = function (ex, ctx) {
    const n = ex.cant || [0, 3, 6, 8][ctx.nivel];
    const pares = A.sample(ex.pares, Math.min(n, ex.pares.length));
    const cartas = A.shuffle([...pares, ...pares].map((p, i) => ({ p, i })));
    let abiertas = [], halladas = 0, bloqueo = false;
    const grid = el("div", { class: "memoria m" + cartas.length });
    cartas.forEach((c) => {
      const b = btn(el("span", { class: "dorso", "aria-hidden": "true" }, "❔"), () => {
        if (bloqueo || b.classList.contains("abierta") || ctx.resuelto) return;
        A.sfx.toque();
        b.classList.add("abierta"); b.replaceChildren(A.Motor.contenido(c.p)); b.setAttribute("aria-label", c.p.t);
        abiertas.push({ b, c });
        if (abiertas.length < 2) return;
        const [x, y] = abiertas; abiertas = [];
        if (x.c.p.t === y.c.p.t) {
          x.b.classList.add("bien"); y.b.classList.add("bien"); x.b.disabled = y.b.disabled = true;
          halladas++;
          if (halladas === pares.length) ctx.correcto("Encontraste todas las parejas.");
          else ctx.parcial("¡Pareja encontrada! " + c.p.t + ".");
        } else {
          bloqueo = true;
          const t = setTimeout(() => {
            [x.b, y.b].forEach((b2) => { b2.classList.remove("abierta"); b2.replaceChildren(el("span", { class: "dorso", "aria-hidden": "true" }, "❔")); b2.setAttribute("aria-label", "Carta tapada"); });
            bloqueo = false;
          }, 1300);
          ctx.alSalir(() => clearTimeout(t));
        }
      }, "carta", { "aria-label": "Carta tapada" });
      grid.append(b);
    });
    ctx.cuerpo.append(grid);
    ctx.pistaFn = () => {
      // muestra todas las cartas un momento
      const tapadas = A.$$(".carta:not(.abierta)", grid);
      tapadas.forEach((b, i) => { const c = cartas[A.$$(".carta", grid).indexOf(b)]; b.classList.add("vistazo"); b.replaceChildren(A.Motor.contenido(c.p)); });
      bloqueo = true;
      const t = setTimeout(() => { tapadas.forEach((b) => { b.classList.remove("vistazo"); if (!b.classList.contains("abierta")) b.replaceChildren(el("span", { class: "dorso", "aria-hidden": "true" }, "❔")); }); bloqueo = false; }, 2500);
      ctx.alSalir(() => clearTimeout(t));
      A.Sol.decir("Mira bien dónde está cada carta.", "point");
    };
  };

  /* ---- Escenas dibujadas (para rompecabezas y diferencias) ---- */
  // Cada escena: colores vivos, degradados y un personaje grande al centro (se ve bien al cortarla en piezas)
  const cielo = (id, a, b) => `<defs><linearGradient id='${id}' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs><rect width='300' height='300' fill='url(#${id})'/>`;
  const solBrillo = (x, y, r) => `<circle cx='${x}' cy='${y}' r='${r * 1.7}' fill='#ffe066' opacity='.35'/><circle cx='${x}' cy='${y}' r='${r}' fill='#ffd60a' stroke='#ffb703' stroke-width='4'/>`;
  const nube = (x, y, s) => `<g fill='#fff' transform='translate(${x} ${y}) scale(${s})'><ellipse cx='0' cy='0' rx='26' ry='16'/><ellipse cx='22' cy='-8' rx='20' ry='16'/><ellipse cx='42' cy='2' rx='22' ry='14'/></g>`;
  const emo = (e, x, y, t) => `<text x='${x}' y='${y}' font-size='${t}' text-anchor='middle'>${e}</text>`;
  A.ESCENAS = {
    casa: () => cielo("cC", "#3fa9f5", "#bde6ff") + solBrillo(248, 52, 26) + nube(40, 50, 1) + nube(150, 34, .8) +
      `<path d='M0 215 Q150 180 300 215 V300 H0Z' fill='#5cc94a'/><path d='M0 245 Q150 220 300 250 V300 H0Z' fill='#3fae3a'/>` +
      `<rect x='62' y='128' width='146' height='108' rx='4' fill='#ffb74d' stroke='#c2661a' stroke-width='5'/><polygon points='46,134 135,62 224,134' fill='#e63946' stroke='#9d1c26' stroke-width='5' stroke-linejoin='round'/>` +
      `<rect x='116' y='172' width='38' height='64' rx='4' fill='#8d5524' stroke='#5c3311' stroke-width='4'/><circle cx='146' cy='206' r='3.5' fill='#ffd60a'/>` +
      `<rect x='76' y='148' width='30' height='30' fill='#90e0ef' stroke='#fff' stroke-width='5'/><rect x='164' y='148' width='30' height='30' fill='#90e0ef' stroke='#fff' stroke-width='5'/>` +
      `<circle cx='254' cy='196' r='34' fill='#2d9a3e'/><circle cx='238' cy='182' r='22' fill='#38b24a'/><rect x='248' y='214' width='13' height='38' fill='#7a4b25'/>` +
      emo("🐕", 210, 270, 38) + emo("🌷", 40, 268, 30) + emo("🌷", 72, 280, 26),
    mar: () => cielo("cM", "#ff9e57", "#ffe0a3") + solBrillo(150, 150, 42) +
      `<rect y='160' width='300' height='140' fill='#0096c7'/><rect y='160' width='300' height='22' fill='#48cae4'/>` +
      `<path d='M0 196 Q20 186 40 196 T80 196 T120 196 T160 196 T200 196 T240 196 T280 196 T320 196' stroke='#caf0f8' stroke-width='4' fill='none'/><path d='M0 236 Q20 226 40 236 T80 236 T120 236 T160 236 T200 236 T240 236 T280 236 T320 236' stroke='#90e0ef' stroke-width='4' fill='none'/>` +
      `<polygon points='96,186 214,186 194,222 116,222' fill='#d62828' stroke='#7a0e0e' stroke-width='4'/><rect x='152' y='96' width='6' height='92' fill='#5b3a1d'/><polygon points='158,100 158,180 222,180' fill='#fff' stroke='#ddd' stroke-width='2'/><polygon points='150,110 150,176 104,176' fill='#ffd60a'/>` +
      `<path d='M0 270 Q150 250 300 270 V300 H0Z' fill='#f4d58d'/>` + emo("🐬", 60, 248, 44) + emo("🐠", 240, 256, 36) + emo("🐚", 40, 294, 26) + emo("🦀", 262, 296, 28),
    llama: () => cielo("cL", "#4cc9f0", "#c8f1ff") + solBrillo(46, 48, 22) + nube(210, 46, .9) +
      `<polygon points='-10,200 70,86 150,200' fill='#8d99ae'/><polygon points='52,112 70,86 88,112' fill='#fff'/><polygon points='90,200 190,58 290,200' fill='#6c7a91'/><polygon points='166,92 190,58 214,92' fill='#fff'/>` +
      `<path d='M0 190 Q150 160 300 190 V300 H0Z' fill='#80c157'/><path d='M0 240 Q150 214 300 236 V300 H0Z' fill='#5fa83a'/>` +
      `<g opacity='.95'>${[0, 1, 2, 3, 4].map((k) => `<rect x='${18 + k * 56}' y='262' width='40' height='10' rx='5' fill='${["#e63946", "#ffb703", "#2a9d8f", "#8338ec", "#ff006e"][k]}'/>`).join("")}</g>` +
      emo("🦙", 150, 248, 112) + emo("🌵", 40, 236, 34) + emo("🌼", 262, 240, 28),
    ciudad: () => cielo("cCi", "#5aa9ff", "#d8ecff") + nube(40, 40, .8) + nube(200, 30, .7) +
      `<rect x='14' y='62' width='62' height='152' fill='#ff7b54'/><rect x='88' y='30' width='72' height='184' fill='#6a4c93'/><rect x='172' y='84' width='56' height='130' fill='#1982c4'/><rect x='238' y='54' width='54' height='160' fill='#8ac926'/>` +
      [[14, 62, 62, 152], [88, 30, 72, 184], [172, 84, 56, 130], [238, 54, 54, 160]].map(([x, y, w, h]) => Array.from({ length: Math.floor((h - 20) / 26) }, (_, f) => [0, 1].map((k) => `<rect x='${x + 10 + k * (w / 2)}' y='${y + 12 + f * 26}' width='${w / 2 - 18}' height='14' fill='#fff3b0'/>`).join("")).join("")).join("") +
      `<rect y='212' width='300' height='88' fill='#3d4451'/><rect y='212' width='300' height='10' fill='#9aa5b1'/>` + [0, 1, 2, 3, 4, 5].map((k) => `<rect x='${8 + k * 52}' y='252' width='30' height='6' fill='#fff'/>`).join("") +
      emo("🚌", 140, 250, 72) + emo("🚦", 268, 208, 34) + emo("🚗", 40, 296, 34),
    girasol: () => cielo("cG", "#7bdff2", "#e0fbfc") + solBrillo(256, 42, 20) +
      `<path d='M0 238 Q150 214 300 238 V300 H0Z' fill='#70c94a'/><rect x='144' y='136' width='12' height='130' fill='#2d8a3e'/><ellipse cx='118' cy='212' rx='30' ry='12' fill='#3fae3a' transform='rotate(-20 118 212)'/><ellipse cx='182' cy='196' rx='30' ry='12' fill='#3fae3a' transform='rotate(20 182 196)'/>` +
      Array.from({ length: 14 }, (_, i) => `<ellipse cx='150' cy='54' rx='17' ry='38' fill='${i % 2 ? "#ffb703" : "#ffd60a"}' stroke='#f48c06' stroke-width='2' transform='rotate(${i * (360 / 14)} 150 104)'/>`).join("") +
      `<circle cx='150' cy='104' r='40' fill='#6f4518' stroke='#3e2208' stroke-width='4'/>` + Array.from({ length: 18 }, (_, i) => `<circle cx='${150 + Math.cos(i) * (i % 3) * 11}' cy='${104 + Math.sin(i) * (i % 3) * 11}' r='3' fill='#3e2208'/>`).join("") +
      emo("🐝", 70, 80, 36) + emo("🦋", 236, 132, 40) + emo("🌻", 44, 270, 34) + emo("🌻", 262, 276, 30),
    selva: () => cielo("cS", "#38b000", "#ccff33") +
      `<circle cx='250' cy='46' r='26' fill='#ffd60a' opacity='.9'/><path d='M0 222 Q150 196 300 222 V300 H0Z' fill='#2b9348'/><path d='M0 258 Q150 240 300 258 V300 H0Z' fill='#007f5f'/>` +
      `<rect x='26' y='80' width='18' height='160' fill='#7f4f24'/><circle cx='34' cy='78' r='46' fill='#006400'/><circle cx='12' cy='96' r='26' fill='#1b7a1b'/><rect x='238' y='104' width='16' height='134' fill='#7f4f24'/><circle cx='246' cy='98' r='42' fill='#0a7a2e'/>` +
      `<path d='M70 0 Q78 60 64 110' stroke='#55a630' stroke-width='5' fill='none'/><path d='M200 0 Q206 50 196 86' stroke='#55a630' stroke-width='5' fill='none'/>` +
      emo("🦁", 150, 222, 100) + emo("🐒", 70, 140, 42) + emo("🦜", 200, 96, 40) + emo("🐍", 60, 290, 40) + emo("🦋", 250, 290, 34),
    cumple: () => cielo("cCu", "#ff70a6", "#ffd6e8") +
      Array.from({ length: 26 }, (_, i) => `<rect x='${(i * 53) % 290}' y='${(i * 37) % 150}' width='7' height='12' rx='2' fill='${["#ffd60a", "#3a86ff", "#8338ec", "#06d6a0", "#fff"][i % 5]}' transform='rotate(${i * 29} ${(i * 53) % 290} ${(i * 37) % 150})'/>`).join("") +
      emo("🎈", 44, 92, 58) + emo("🎈", 256, 100, 58) + `<rect y='256' width='300' height='44' fill='#9b5de5'/>` +
      `<rect x='64' y='178' width='172' height='84' rx='14' fill='#ff8fab' stroke='#c9184a' stroke-width='5'/><path d='M64 200 Q85 214 106 200 T150 200 T194 200 T236 200' stroke='#fff' stroke-width='6' fill='none'/>` +
      `<rect x='88' y='126' width='124' height='58' rx='12' fill='#ffd60a' stroke='#e09f00' stroke-width='5'/><path d='M88 144 Q104 156 120 144 T150 144 T182 144 T212 144' stroke='#fff' stroke-width='5' fill='none'/>` +
      [112, 150, 188].map((x) => `<rect x='${x - 4}' y='94' width='8' height='34' fill='#4cc9f0'/><ellipse cx='${x}' cy='86' rx='7' ry='12' fill='#ff6d00'/><ellipse cx='${x}' cy='88' rx='3' ry='6' fill='#ffd60a'/>`).join("") +
      emo("🎁", 30, 290, 38) + emo("🎉", 272, 290, 36),
    espacio: () => cielo("cE", "#10002b", "#3c096c") +
      Array.from({ length: 40 }, (_, i) => `<circle cx='${(i * 71) % 300}' cy='${(i * 43) % 300}' r='${1 + (i % 3) * .7}' fill='#fff' opacity='${.5 + (i % 4) * .15}'/>`).join("") +
      `<circle cx='236' cy='70' r='42' fill='#ff9e00'/><ellipse cx='236' cy='70' rx='66' ry='14' fill='none' stroke='#ffd166' stroke-width='6' transform='rotate(-18 236 70)'/>` +
      `<circle cx='56' cy='236' r='56' fill='#00b4d8'/><path d='M22 214 Q44 196 70 214 Q60 236 34 240Z' fill='#52b788'/><path d='M66 254 Q90 246 100 264 Q80 282 62 270Z' fill='#52b788'/>` +
      emo("🚀", 160, 186, 96) + emo("⭐", 56, 66, 34) + emo("🌙", 120, 50, 34) + emo("👽", 250, 262, 42) + emo("✨", 270, 160, 26),
    granja: () => cielo("cGr", "#4ea8de", "#cdeaff") + solBrillo(258, 44, 22) + nube(60, 40, .8) +
      `<path d='M0 168 Q150 140 300 168 V300 H0Z' fill='#95d5b2'/><path d='M0 200 Q150 182 300 204 V300 H0Z' fill='#52b788'/>` +
      `<rect x='26' y='92' width='116' height='96' fill='#d00000' stroke='#6a040f' stroke-width='4'/><polygon points='16,98 84,46 152,98' fill='#9d0208' stroke='#6a040f' stroke-width='4'/><rect x='64' y='130' width='40' height='58' fill='#fff'/><path d='M64 130 L104 188 M104 130 L64 188' stroke='#d00000' stroke-width='5'/>` +
      [0, 1, 2, 3, 4, 5, 6].map((k) => `<rect x='${160 + k * 20}' y='176' width='6' height='30' fill='#fff'/>`).join("") + `<rect x='158' y='182' width='142' height='5' fill='#fff'/><rect x='158' y='196' width='142' height='5' fill='#fff'/>` +
      emo("🐄", 214, 256, 70) + emo("🐓", 60, 270, 46) + emo("🐑", 130, 292, 44) + emo("🐖", 274, 296, 34)
  };
  const svgEscena = (k, px) => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 300' width='${px}' height='${px}' font-family='"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'>${A.ESCENAS[k]()}</svg>`;
  /* Fotos reales (Wikimedia Commons, ver imagenes/rompecabezas/CREDITOS.txt). Cuadradas de 1000 px. */
  const F = (t, autor, lic) => ({ t, credito: "Foto: " + autor + " · " + lic + " · Wikimedia Commons" });
  A.FOTOS = {
    llama_foto: F("una llama", "kallerna", "CC BY-SA 4.0"),
    machupicchu: F("Machu Picchu", "Diego Delso", "CC BY-SA 4.0"),
    girasol_foto: F("un girasol", "böhringer friedrich", "CC BY-SA 2.5"),
    perro: F("un perrito", "Timothy A. Gonsalves", "CC BY-SA 4.0"),
    gato: F("un gatito", "Marie-Lan Nguyen", "CC BY 2.5"),
    guacamayo: F("un guacamayo", "Charles J. Sharp", "CC BY-SA 4.0"),
    leon: F("un león", "Charles J. Sharp", "CC BY-SA 4.0"),
    elefante: F("una elefanta y su cría", "Charles J. Sharp", "CC BY-SA 4.0"),
    frutas: F("un puesto de frutas", "Daderot", "CC BY-SA 3.0"),
    playa: F("una playa", "Vyacheslav Argenberg", "CC BY 4.0"),
    mariposa: F("una mariposa monarca", "Thomas Bresson", "CC BY 2.0")
  };
  const rutaFoto = (k) => "imagenes/rompecabezas/" + k.replace(/_foto$/, "") + ".jpg";
  A.escenaURI = (k) => (A.FOTOS[k] && !A.ESCENAS[k] ? rutaFoto(k) : "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgEscena(k, 900)));
  // Versión en PNG grande (1200 px) para que al ampliar las piezas no se vea borrosa
  const nitidas = {};
  A.escenaNitida = (k, px = 1200) => nitidas[k] || (nitidas[k] = A.FOTOS[k] && !A.ESCENAS[k] ? Promise.resolve(rutaFoto(k)) : new Promise((ok) => {
    const img = new Image();
    img.onload = () => { try { const c = document.createElement("canvas"); c.width = c.height = px; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, px, px); ok(c.toDataURL("image/png")); } catch (e) { ok(null); } };
    img.onerror = () => ok(null);
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgEscena(k, px));
  }));

  /* ---- ROMPECABEZAS 4, 9 o 16 piezas: tocar dos piezas para cambiarlas ---- */
  A.TIPOS.rompecabezas = function (ex, ctx) {
    const n = ex.lado || [0, 2, 3, 4][ctx.nivel], N = n * n, uri = A.escenaURI(ex.escena);
    let orden;
    do { orden = A.shuffle(A.rango(0, N - 1)); } while (orden.every((v, i) => v === i));
    let elegida = null;
    const tablero = el("div", { class: "puzzle", style: { gridTemplateColumns: `repeat(${n},1fr)` }, role: "grid", "aria-label": "Rompecabezas de " + N + " piezas" });
    const pintar = () => {
      tablero.replaceChildren();
      orden.forEach((pieza, pos) => {
        const x = pieza % n, y = Math.floor(pieza / n);
        const b = btn("", null, "pieza-pz" + (pieza === pos ? " en-su-lugar" : ""), {
          "data-item": "1", "data-zone": "1", "data-pos": pos, "aria-label": "Pieza " + (pieza + 1) + (pieza === pos ? ", en su lugar" : ""),
          style: `background-image:url("${uri}");background-size:${n * 100}% ${n * 100}%;background-position:${n > 1 ? (x * 100) / (n - 1) : 0}% ${n > 1 ? (y * 100) / (n - 1) : 0}%`
        });
        if (elegida === pos) b.classList.add("elegido");
        tablero.append(b);
      });
    };
    const cambiar = (a, b) => {
      [orden[a], orden[b]] = [orden[b], orden[a]];
      elegida = null; A.sfx.toque(); pintar();
      if (orden.every((v, i) => v === i)) ctx.correcto("Armaste el rompecabezas.");
    };
    pintar();
    ctx.cuerpo.append(el("div", { class: "puzzle-caja" }, tablero,
      el("div", { class: "modelo" }, el("p", {}, "Modelo"), el("img", { src: uri, alt: "Imagen completa del rompecabezas" }))),
      el("p", { class: "ayuda-txt" }, "Toca una pieza y luego otra para cambiarlas de lugar. También puedes arrastrarlas."));
    A.dnd(tablero, {
      onTap: (b) => { if (ctx.resuelto) return; const p = Number(b.dataset.pos); if (elegida === null) { elegida = p; pintar(); } else if (elegida === p) { elegida = null; pintar(); } else cambiar(elegida, p); },
      onDrop: (b, z) => { if (!ctx.resuelto && b !== z) cambiar(Number(b.dataset.pos), Number(z.dataset.pos)); }
    });
    ctx.pistaFn = () => {
      const pos = orden.findIndex((v, i) => v !== i);
      const donde = orden.indexOf(pos);
      [pos, donde].forEach((p) => { const b = tablero.children[p]; b.classList.add("brilla"); setTimeout(() => b.classList.remove("brilla"), 3500); });
      A.Sol.decir("Cambia las dos piezas que brillan.", "point");
    };
  };

  /* ---- COLOREAR ---- */
  A.DIBUJOS = {
    casa: `<polygon class='z' points='40,140 150,50 260,140'/><rect class='z' x='60' y='140' width='180' height='130'/><rect class='z' x='130' y='195' width='45' height='75'/><rect class='z' x='80' y='165' width='35' height='35'/><rect class='z' x='190' y='165' width='35' height='35'/><circle class='z' cx='255' cy='45' r='28'/><rect class='z' x='0' y='270' width='300' height='30'/>`,
    flor: `<circle class='z' cx='150' cy='60' r='32'/><circle class='z' cx='205' cy='100' r='32'/><circle class='z' cx='190' cy='160' r='32'/><circle class='z' cx='110' cy='160' r='32'/><circle class='z' cx='95' cy='100' r='32'/><circle class='z' cx='150' cy='112' r='30'/><rect class='z' x='143' y='190' width='14' height='100'/><ellipse class='z' cx='110' cy='245' rx='34' ry='14'/><ellipse class='z' cx='190' cy='225' rx='34' ry='14'/>`,
    pez: `<ellipse class='z' cx='140' cy='150' rx='95' ry='60'/><polygon class='z' points='230,150 290,95 290,205'/><polygon class='z' points='120,92 160,50 175,95'/><circle class='z' cx='85' cy='135' r='14'/><path class='z' d='M120 110 Q140 150 120 190 L135 190 Q155 150 135 110Z'/><path class='z' d='M160 105 Q180 150 160 195 L175 195 Q195 150 175 105Z'/>`,
    auto: `<rect class='z' x='30' y='140' width='240' height='70' rx='18'/><path class='z' d='M80 140 L110 90 L200 90 L230 140Z'/><rect class='z' x='118' y='100' width='38' height='34'/><rect class='z' x='162' y='100' width='38' height='34'/><circle class='z' cx='85' cy='215' r='28'/><circle class='z' cx='215' cy='215' r='28'/><rect class='z' x='0' y='243' width='300' height='57'/>`,
    mandala: (() => { let s = ""; [120, 90, 60, 30].forEach((r, k) => { for (let i = 0; i < 8; i++) { const a1 = (i * 45) * Math.PI / 180, a2 = ((i + 1) * 45) * Math.PI / 180, r2 = r - 30; s += `<path class='z' d='M${150 + r2 * Math.cos(a1)} ${150 + r2 * Math.sin(a1)} L${150 + r * Math.cos(a1)} ${150 + r * Math.sin(a1)} A${r} ${r} 0 0 1 ${150 + r * Math.cos(a2)} ${150 + r * Math.sin(a2)} L${150 + r2 * Math.cos(a2)} ${150 + r2 * Math.sin(a2)} ${r2 > 0 ? `A${r2} ${r2} 0 0 0 ${150 + r2 * Math.cos(a1)} ${150 + r2 * Math.sin(a1)}` : ""}Z'/>`; } }); return s; })()
  };
  A.TIPOS.colorear = function (ex, ctx) {
    const colores = [["#e53935", "rojo"], ["#fb8c00", "naranja"], ["#fdd835", "amarillo"], ["#43a047", "verde"], ["#1e88e5", "azul"], ["#8e24aa", "morado"], ["#8d6e63", "marrón"], ["#f48fb1", "rosado"], ["#ffffff", "blanco"], ["#37474f", "gris oscuro"]];
    let actual = colores[A.rnd(0, 5)][0];
    const lienzo = el("div", { class: "colorear" });
    lienzo.innerHTML = `<svg viewBox='0 0 300 300' role='img' aria-label='Dibujo para colorear'>${A.DIBUJOS[ex.dibujo]}</svg>`;
    const zonas = A.$$(".z", lienzo);
    zonas.forEach((z, i) => {
      z.setAttribute("fill", "#ffffff"); z.setAttribute("stroke", "#222"); z.setAttribute("stroke-width", "3");
      z.setAttribute("tabindex", "0"); z.setAttribute("role", "button"); z.setAttribute("aria-label", "Parte " + (i + 1) + " del dibujo");
      const pintar = () => { z.setAttribute("fill", actual); z.dataset.pintada = "1"; A.sfx.toque(); revisar(false); };
      z.addEventListener("click", pintar);
      z.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pintar(); } });
    });
    const paleta = el("div", { class: "paleta", role: "radiogroup", "aria-label": "Colores" });
    colores.forEach(([c, nombre]) => {
      const b = btn("", () => { actual = c; A.$$(".color", paleta).forEach((x) => x.setAttribute("aria-checked", "false")); b.setAttribute("aria-checked", "true"); A.voz.hablar(nombre); }, "color", { role: "radio", "aria-checked": c === actual ? "true" : "false", "aria-label": nombre, style: "background:" + c });
      paleta.append(b);
    });
    const revisar = (final) => {
      if (ctx.resuelto) return;
      const hechas = zonas.filter((z) => z.dataset.pintada).length;
      if (hechas === zonas.length) ctx.correcto("¡Qué bonito dibujo!");
      else if (final) ctx.parcial("Te faltan " + (zonas.length - hechas) + " partes por pintar.");
    };
    ctx.cuerpo.append(el("div", { class: "colorear-caja" }, lienzo, el("div", {}, el("p", { class: "ayuda-txt" }, "Elige un color y toca una parte del dibujo."), paleta,
      el("div", { class: "fila-btns" }, btn("✔ Terminé", () => revisar(true), "btn"), btn("🧽 Borrar todo", () => zonas.forEach((z) => { z.setAttribute("fill", "#fff"); delete z.dataset.pintada; }), "btn sec")))));
    ctx.pistaFn = () => { const z = zonas.find((x) => !x.dataset.pintada); if (z) { z.classList.add("brilla"); setTimeout(() => z.classList.remove("brilla"), 3000); } A.Sol.decir("Pinta la parte que brilla.", "point"); };
  };

  /* ---- LABERINTO ---- */
  A.TIPOS.laberinto = function (ex, ctx) {
    const N = ex.tam || [0, 5, 7, 9][ctx.nivel];
    // paredes: cada celda tiene [arriba, derecha, abajo, izquierda]
    const muros = Array.from({ length: N * N }, () => [1, 1, 1, 1]);
    const visit = new Set([0]), pila = [0];
    const D = [[-1, 0, 0, 2], [0, 1, 1, 3], [1, 0, 2, 0], [0, -1, 3, 1]];
    while (pila.length) {
      const c = pila[pila.length - 1], y = Math.floor(c / N), x = c % N;
      const vec = D.map(([dy, dx, w, o]) => [(y + dy) * N + (x + dx), y + dy, x + dx, w, o]).filter(([n, yy, xx]) => yy >= 0 && yy < N && xx >= 0 && xx < N && !visit.has(n));
      if (!vec.length) { pila.pop(); continue; }
      const [n, , , w, o] = A.pick(vec);
      muros[c][w] = 0; muros[n][o] = 0; visit.add(n); pila.push(n);
    }
    let pos = 0;
    const meta = N * N - 1;
    const tab = el("div", { class: "laberinto", style: { gridTemplateColumns: `repeat(${N},1fr)` }, role: "grid", "aria-label": "Laberinto. Usa las flechas para moverte." });
    const celdas = muros.map((w, i) => {
      const c = el("div", { class: "lab-c", "data-i": i, style: { borderTopWidth: w[0] ? "4px" : "0", borderRightWidth: w[1] ? "4px" : "0", borderBottomWidth: w[2] ? "4px" : "0", borderLeftWidth: w[3] ? "4px" : "0" } });
      c.addEventListener("click", () => {
        const y = Math.floor(pos / N), x = pos % N, ty = Math.floor(i / N), tx = i % N;
        const k = D.findIndex(([dy, dx]) => y + dy === ty && x + dx === tx);
        if (k >= 0) mover(k);
      });
      tab.append(c); return c;
    });
    const avatar = (A.perfil() && A.perfil().avatar) || "🙂";
    const pintar = () => celdas.forEach((c, i) => { c.textContent = i === pos ? avatar : i === meta ? "🏠" : ""; c.classList.toggle("yo", i === pos); });
    function mover(k) {
      if (ctx.resuelto) return;
      if (muros[pos][D[k][2]]) { A.sfx.tono(220, 0.08, 0, 0.03); A.Sol.burbuja("Por ahí hay pared. Prueba otro camino.", "animo"); return; }
      pos = (Math.floor(pos / N) + D[k][0]) * N + (pos % N) + D[k][1];
      A.sfx.toque(); pintar();
      if (pos === meta) ctx.correcto("¡Llegaste a la casa!");
    }
    pintar();
    const flechas = el("div", { class: "flechas" },
      el("span"), btn("▲", () => mover(0), "flecha", { "aria-label": "Arriba" }), el("span"),
      btn("◀", () => mover(3), "flecha", { "aria-label": "Izquierda" }), btn("▼", () => mover(2), "flecha", { "aria-label": "Abajo" }), btn("▶", () => mover(1), "flecha", { "aria-label": "Derecha" }));
    const tecla = (e) => { const k = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key]; if (k != null && document.activeElement && (document.activeElement.closest(".flechas") || document.activeElement === document.body || document.activeElement.closest(".laberinto"))) { e.preventDefault(); mover(k); } };
    document.addEventListener("keydown", tecla);
    ctx.alSalir(() => document.removeEventListener("keydown", tecla));
    ctx.cuerpo.append(el("div", { class: "lab-caja" }, tab, flechas), el("p", { class: "ayuda-txt" }, "Lleva tu figura hasta la casa 🏠. Usa las flechas o toca la casilla de al lado."));
    ctx.pistaFn = () => {
      // camino más corto (búsqueda en anchura) para indicar la dirección
      const prev = { [pos]: null }, cola = [pos];
      while (cola.length) { const c = cola.shift(); if (c === meta) break; D.forEach(([dy, dx, w], k) => { if (muros[c][w]) return; const n = c + dy * N + dx; if (!(n in prev)) { prev[n] = c; cola.push(n); } }); }
      let c = meta; while (prev[c] !== pos && prev[c] != null) c = prev[c];
      const k = D.findIndex(([dy, dx]) => pos + dy * N + dx === c);
      A.Sol.decir("Muévete hacia " + ["arriba", "la derecha", "abajo", "la izquierda"][k] + ".", "point");
      const b = A.$$(".flecha", flechas)[[0, 3, 1, 2][k]]; if (b) { b.classList.add("brilla"); setTimeout(() => b.classList.remove("brilla"), 3000); }
    };
  };

  /* ---- ENCUENTRA LAS DIFERENCIAS ---- */
  A.TIPOS.diferencias = function (ex, ctx) {
    const k = ex.cant || [0, 3, 4, 5][ctx.nivel];
    const objetos = ex.objetos;
    const pos = A.shuffle([[50, 50], [150, 45], [250, 55], [45, 150], [150, 150], [255, 150], [55, 250], [150, 250], [250, 245]]);
    const izq = pos.slice(0, Math.min(9, k + 4)).map((p) => ({ p, e: A.pick(objetos) }));
    const cambios = A.sample(A.rango(0, izq.length - 1), k);
    const der = izq.map((o, i) => (cambios.includes(i) ? { p: o.p, e: Math.random() < 0.5 ? "" : A.pick(objetos.filter((x) => x !== o.e)), dif: true } : Object.assign({}, o)));
    const dibujo = (lista) => `<svg viewBox='0 0 300 300'><rect width='300' height='300' rx='14' fill='#fffdf5' stroke='#c9b98a' stroke-width='3'/>${lista.map((o) => (o.e ? `<text x='${o.p[0]}' y='${o.p[1]}' font-size='56' text-anchor='middle' dominant-baseline='central'>${o.e}</text>` : "")).join("")}</svg>`;
    const cajaI = el("div", { class: "dif-img" }); cajaI.innerHTML = dibujo(izq);
    const cajaD = el("div", { class: "dif-img" }); cajaD.innerHTML = dibujo(der);
    let halladas = 0;
    der.forEach((o, i) => {
      const b = btn("", () => {
        if (ctx.resuelto || b.classList.contains("hallada")) return;
        if (o.dif) {
          b.classList.add("hallada"); halladas++;
          const marca = el("span", { class: "dif-marca", style: { left: o.p[0] / 3 + "%", top: o.p[1] / 3 + "%" } });
          cajaI.append(marca);
          if (halladas === k) ctx.correcto("Encontraste las " + k + " diferencias.");
          else ctx.parcial("¡Encontraste una! Faltan " + (k - halladas) + ".");
        } else A.Sol.burbuja("Ahí es igual. Mira la otra imagen y compara.", "animo");
      }, "dif-toque", { style: `left:${o.p[0] / 3}%;top:${o.p[1] / 3}%`, "aria-label": o.e ? "Objeto " + (i + 1) : "Espacio " + (i + 1) });
      if (o.dif) b.dataset.ok = "1";
      cajaD.append(b);
    });
    ctx.cuerpo.append(el("p", { class: "ayuda-txt" }, "Busca las " + k + " cosas que cambiaron. Toca en la imagen de la derecha."), el("div", { class: "dif" }, cajaI, cajaD));
  };

  /* ---- SIMÓN DICE: repetir secuencias de colores y sonidos ---- */
  A.TIPOS.simon = function (ex, ctx) {
    const PADS = [["verde", "#2e9d4f", "●", 392], ["rojo", "#d84343", "▲", 330], ["amarillo", "#e6b800", "■", 262], ["azul", "#2f74c0", "★", 196]];
    const inicial = [0, 2, 3, 3][ctx.nivel], meta = [0, 4, 5, 6][ctx.nivel];
    let sec = Array.from({ length: inicial }, () => A.rnd(0, 3)), i = 0, mostrando = false;
    const timers = [];
    ctx.alSalir(() => timers.forEach(clearTimeout));
    const estado = el("p", { class: "simon-estado", "aria-live": "polite" });
    const pads = PADS.map(([n, c, s, f], k) => btn([el("span", { class: "simon-s", "aria-hidden": "true" }, s), el("span", {}, n)], () => tocar(k), "simon-pad", { style: "--c:" + c, "aria-label": n }));
    const brillar = (k) => { pads[k].classList.add("on"); A.sfx.tono(PADS[k][3], 0.35, 0, 0.07, "triangle"); timers.push(setTimeout(() => pads[k].classList.remove("on"), 420)); };
    const mostrar = () => {
      mostrando = true; i = 0;
      estado.textContent = "Mira y escucha… (" + sec.length + " colores)";
      sec.forEach((k, j) => timers.push(setTimeout(() => brillar(k), 700 + j * 750)));
      timers.push(setTimeout(() => { mostrando = false; estado.textContent = "Ahora tú. Toca los colores en el mismo orden."; }, 700 + sec.length * 750));
    };
    function tocar(k) {
      if (mostrando || ctx.resuelto) return;
      brillar(k);
      if (k !== sec[i]) { ctx.intento("Mira otra vez la secuencia."); timers.push(setTimeout(mostrar, 1200)); return; }
      i++;
      if (i === sec.length) {
        if (sec.length >= meta) return ctx.correcto("Repetiste " + sec.length + " colores seguidos.");
        ctx.parcial("¡Muy bien! Ahora uno más.");
        sec.push(A.rnd(0, 3));
        timers.push(setTimeout(mostrar, 1300));
      }
    }
    ctx.cuerpo.append(estado, el("div", { class: "simon" }, pads), el("div", { class: "fila-btns" }, btn("👀 Ver otra vez", () => !mostrando && mostrar(), "btn sec")));
    timers.push(setTimeout(mostrar, 900));
    ctx.pistaFn = () => A.Sol.decir("El siguiente color es " + PADS[sec[i]][0] + ".", "point");
  };

  /* ---- ATRAPAR objetos que caen (sin perder puntos ni vidas) ---- */
  A.TIPOS.atrapar = function (ex, ctx) {
    const meta = ex.meta || [0, 6, 8, 10][ctx.nivel];
    const conTrampa = ctx.nivel > 1 && ex.otros;
    const zona = el("div", { class: "atrapar", "aria-label": "Zona de juego" });
    const cont = el("p", { class: "atrapar-cont", "aria-live": "polite" });
    let atrapados = 0, vivos = [], raf = 0, ultimo = 0, pausa = false;
    const vel = [0, 35, 50, 65][ctx.nivel]; // píxeles por segundo: lento y sin prisa
    const animar = A.ajustes().anim;
    const pintarCont = () => { cont.textContent = "Atrapaste " + atrapados + " de " + meta; };
    const crear = (forzar) => {
      const bueno = forzar || !conTrampa || Math.random() < 0.65;
      const o = bueno ? A.pick(ex.objetivos) : A.pick(ex.otros);
      const b = btn(A.Motor.contenido({ img: o.img }), () => {
        if (ctx.resuelto) return;
        if (bueno) {
          atrapados++; pintarCont(); A.sfx.toque();
          b.classList.add("atrapado"); vivos = vivos.filter((v) => v.b !== b); setTimeout(() => b.remove(), 250);
          if (atrapados >= meta) ctx.correcto("Atrapaste " + meta + " " + ex.nombre + ".");
          else if (!animar) crear(true);
        } else { A.Sol.burbuja(o.t + " no es " + ex.nombreUno + ". Déjalo pasar.", "animo"); }
      }, "cae", { "aria-label": o.t });
      const x = A.rnd(5, 80);
      b.style.left = x + "%";
      const v = { b, y: animar ? -70 : A.rnd(10, 220) };
      b.style.top = v.y + "px";
      vivos.push(v); zona.append(b);
    };
    const paso = (t) => {
      if (!ultimo) ultimo = t;
      const dt = Math.min(0.05, (t - ultimo) / 1000); ultimo = t;
      if (!pausa) {
        const alto = zona.clientHeight;
        vivos.forEach((v) => { v.y += vel * dt; v.b.style.top = v.y + "px"; if (v.y > alto) { v.b.remove(); v.fuera = true; } });
        vivos = vivos.filter((v) => !v.fuera);
        if (vivos.length < 3 && Math.random() < 0.02) crear();
      }
      if (!ctx.resuelto) raf = requestAnimationFrame(paso);
    };
    pintarCont();
    ctx.cuerpo.append(cont, zona, el("div", { class: "fila-btns" }, btn("⏸ Pausa", (e) => { pausa = !pausa; e.currentTarget.textContent = pausa ? "▶ Seguir" : "⏸ Pausa"; }, "btn sec")));
    if (animar) { crear(); raf = requestAnimationFrame(paso); }
    else { crear(true); crear(true); if (conTrampa) crear(); }
    ctx.alSalir(() => cancelAnimationFrame(raf));
    ctx.pistaFn = () => A.Sol.decir("Toca " + ex.nombre + " cuando bajen. No hay apuro.", "point");
  };
})();
