# Qué cambió en APRENDO (versión 6)

**«Toco mi cuerpo» con un niño dibujado.** Antes la figura tenía muchas bolitas amarillas encimadas. Ahora es un niño a colores, como la ficha «Mi cuerpo»: cabeza, ojos, orejas, nariz, boca, pecho, barriga, brazos, manos, piernas, rodillas y pies. Cada parte del dibujo se toca directamente. Si acierta, la parte brilla, aparece su nombre con una línea, salen estrellitas, el niño salta y saluda, y al lado se ve la parte en grande con para qué sirve. Si toca otra parte, se le dice cuál tocó («Esa es la nariz. Busca una oreja»). En «Conoce tu cuerpo» los nombres están alrededor, como en la ficha. El pecho y la rodilla aparecen desde el nivel 2. Hay un botón «Elegir con botones» para quien usa teclado. Archivo: `js/tipos/cuerpo_nino.js`.

**Nombres que no se repiten entre etapas.** Si ya existe «Eva» en Niños, no se puede crear «Eva» en Adolescentes ni en Adultos, porque la persona crece y pasa de etapa. No importan mayúsculas, tildes, espacios ni puntos («eva.» = «Eva»). Para otra persona con el mismo nombre se agrega el apellido o una inicial: «Eva T.» sí se permite. Mientras se escribe aparece un aviso, y el mensaje trae la tarjeta del perfil que ya existe y un botón «Agregar apellido o inicial». La revisión se hace en pantalla y en la base de datos.

**Sol ayuda con más claridad.** Los botones junto a Sol ahora tienen nombre: 🔊 Oír, 🎤 Hablar, ❓ Ayuda y ✕ Ocultar. «❓ Ayuda» abre la guía «¿Cómo juego con Sol?», con dibujos y voz en cada paso: escuchar (con prueba de sonido), tocar con un dedo, arrastrar, hablar con el micrófono, pedir pista y descansar. La guía aparece sola la primera vez que un perfil abre un juego, y dentro de un juego se abre tocando a Sol. Si hay 2 errores seguidos, Sol señala el botón Pista; a los 3 muestra la pista. Si la persona se queda quieta unos 30 segundos, Sol le recuerda cómo escuchar y cómo pedir ayuda (máximo 2 veces). Archivos: `js/ayuda_sol.js` y `js/motor.js`.

**El mundo y sus países.** Nuevo mapa del mundo interactivo con los 7 continentes en colores y el Perú en rojo con su marca. Se toca un continente y el mapa se acerca; aparecen los países con su bandera. Se toca un país y sale su ficha: bandera, capital, idioma, comida típica, un animal, un lugar famoso y un dato curioso, con voz. Hay 26 países con ficha completa (Perú, sus vecinos y países de todos los continentes); los demás muestran su nombre y su continente. Juegos: explorar (visitar 3, 5 u 8 países), buscar continentes, buscar el Perú, buscar países, y preguntas con banderas. Está en la ruta (Niños nivel 5, Adolescentes niveles 3 y 5) y en Práctica libre. Los contornos son de Natural Earth (dominio público). Archivos: `js/tipos/mapa.js` y `js/datos/mapa_geo.js`.

**Cruzo la calle en 3D.** Los controles ◀ ▶ estaban al revés: ahora ▶ va a la derecha de la pantalla y ◀ a la izquierda, y los avisos «está a tu izquierda/derecha» también se corrigieron. Hay una calle lateral con veredas y tiendas: se puede caminar hasta la esquina, doblar y llegar a la tienda con calma. Muchas misiones ahora tienen la tienda «a la vuelta de la esquina», con avisos que guían («Camina hasta la esquina», «Dobla la esquina», «Sigue por la vereda»). Para cruzar la calle lateral hay un cruce peatonal y hay que mirar a los dos lados antes. Se cambió «cebra» por «cruce peatonal» en todos los textos y el dibujo 🦓 por 🚸. Se dejó «vereda», que es como se dice en el Perú. También se corrigió un error: al abrir la página, el juego daba por hecho que ya se había mirado a los lados.

## Cómo se probó

Se sirvió la carpeta en local y se probó en el navegador (computadora y celular de 390 px): tocar partes correctas e incorrectas del niño; crear «Eva» en Niños y luego «Eva», «EVA.» y «Éva» en otras etapas (bloqueados) y «Eva T.» y «Eva Torres» (permitidos); la guía de Sol; el mapa en modo explorar y buscar; en la calle 3D, que ▶ mueve a la derecha de la pantalla, que no deja cruzar la calle lateral sin mirar, y una misión completa doblando la esquina hasta la tienda. Además se abrieron todos los juegos de la ruta y de Práctica libre de las 3 etapas (más de 1000 aperturas) sin ningún error.

---

# Qué cambió en APRENDO (versión 5.1)

Esta vuelta salió de la revisión de la versión 5. Los colores oscuros no gustaron, faltaban cosas del primer archivo y los rompecabezas se veían mal. Esto es lo que se hizo.

**Colores nuevos.** Se dejó el fondo negro. Ahora la app es clara, en blanco hueso (#F5F3EF) con manchas suaves de color, y la barra de arriba sigue en negro con una línea lima. Se usan los mismos colores de referencia, pero bien repartidos: lima neón para jugar y avanzar, azul cerúleo para las actividades, rosa neón para premios y el micrófono. Cada juego tiene su tarjeta a todo color según el tema: azul para números, rosa para el cuerpo, verde para el mundo, naranja para la calle, lima para el dinero, violeta para pensar. Cada cierto tiempo un brillo cruza las tarjetas y los botones. Los juegos 3D llevan la etiqueta «🎮 3D». Niños tiene confeti de fondo y rebotes, Adolescentes una rejilla suave y Adultos menos movimiento.

**Cada contenido en su etapa.** Los 5 sentidos y «Toco mi cuerpo» están en Niños. Las partes del cuerpo, los órganos y los sistemas están en Adolescentes. El dinero, el cajero, el vuelto, los recibos y el pago con celular están en Adultos. Cruzar la calle en 3D tiene tres niveles en Niños (niveles 2, 3 y 5 de la ruta). Ahora son 4 juegos por nivel, 60 en total. Se quitaron juegos que se repetían entre etapas: «Bichitos en los dientes» reemplaza a los sistemas del cuerpo en Niños, Adolescentes cierra con emergencias y no con otra compra, y en Adultos la salud pasa a citas médicas y derechos.

**La vereda ya no parece cebra.** El paso de cebra estaba girado y se pintaba a lo largo de la vereda. Ahora cruza la pista de vereda a vereda, y la vereda es de adoquines rojizos, con un sardinel más oscuro.

**Más misiones en la Tierra 3D.** Antes solo había continentes, océanos, capas y día y noche. Se agregaron tres misiones: «Animales del mundo» (¿dónde vive la llama, el canguro, el panda, el oso polar…?), «Viaje por el mundo» (Machu Picchu, las pirámides, la Torre Eiffel, la Gran Muralla y otros) y «Partes del planeta» (el Perú, los polos, la línea del ecuador, el Sahara, la Amazonía y los Andes). Lo que se encuentra queda marcado en el globo con su dibujo y Sol cuenta un dato. Niños tiene su propio globo con animales en el nivel 5, y los dos juegos de la Tierra de Adolescentes ahora tienen 3 misiones cada uno.

**«¿Por dónde entra el aire?» se entiende mejor.** El recorrido del aire y el de la comida ahora preguntan paso a paso, con un cartel arriba: «Paso 1 de 3: ¿Por dónde entra el aire? Toca esa parte de la cara», luego el tubo del cuello, luego el pecho. Sol lee cada pregunta y las zonas para tocar laten un poco.

**Rompecabezas nítidos.** Las imágenes eran cuadradas y los tableros no (3×2, 4×3), así que la imagen salía cortada y estirada. Además se ampliaba un dibujo pequeño y se veía borroso. Ahora los tableros son cuadrados (2×2 hasta 6×6), la escena se pinta en grande (1200 px) antes de cortarla y las 9 escenas se redibujaron con colores vivos: casa, mar, llama en los Andes, ciudad, girasol, selva, cumpleaños, espacio y granja. Además se agregaron 11 fotos reales de Wikimedia Commons, todas con licencia libre: una llama, Machu Picchu, un girasol, un perrito, un gatito, un guacamayo, un león, una elefanta con su cría, un puesto de frutas, una playa y una mariposa monarca. Se recortaron en cuadrado a 1000 px y están en `imagenes/rompecabezas`. Desde el nivel 2 los rompecabezas son solo con fotos, y en el nivel 1 se mezclan fotos y dibujos. Debajo de cada rompecabezas con foto sale el nombre del autor y la licencia. La lista completa con enlaces está en `imagenes/rompecabezas/CREDITOS.txt`. No hay foto de vaca porque no se encontró una buena con licencia libre.

**Hablar con Sol.** Junto a Sol hay un botón rosa 🎤. El micrófono solo escucha cuando se toca. Dentro de un juego se puede responder en voz alta («cuatro», «la manzana») y pedir «pista», «repite», «siguiente» o «salir». Fuera de los juegos Sol conversa: saluda según la hora y con el nombre, pregunta cómo te sientes, responde distinto si estás bien o triste, cuenta chistes y datos, y propone jugar. Si hizo una pregunta, vuelve a escuchar solo, pero únicamente si la persona ya usó el micrófono. Funciona en Chrome, Edge y Android. En Chrome la voz la procesa el servicio de Google, así que necesita internet. En Firefox el botón no aparece.

---

# Qué cambió en APRENDO (versión 5)

Esta versión se hizo sobre la carpeta v4.2. Antes de tocar nada se guardó una copia en `E:\APRENDO_respaldo_v4.2_antes_v5.zip`. Todo lo que ya funcionaba sigue en su sitio: las 81 actividades de antes ahora están en «Práctica libre», al final de la pantalla de inicio.

## Lo nuevo

**Ruta de niveles.** Cada etapa (Niños, Adolescentes y Adultos) tiene 5 niveles: Básico, Inicial, Intermedio, Avanzado y Desafío. Cada nivel tiene 3 juegos, o sea 45 juegos en total, y los juegos son distintos en cada etapa. Al inicio solo está abierto el nivel 1. El siguiente se abre cuando se terminan los 3 juegos del anterior. Si alguien entra por un enlace a un nivel cerrado, la app lo devuelve al inicio y Sol le explica qué le falta. Cada tarjeta de nivel muestra su nombre, cuántos juegos tiene y cuántos se terminaron, el porcentaje, las estrellas y si está bloqueado, disponible o completado. Los juegos se pueden repetir todas las veces que se quiera y siempre hay pista. El avance se guarda al terminar cada ronda, así que si se sale a la mitad se sigue después desde ahí.

**La edad no decide sola la dificultad.** En Ajustes hay un control nuevo, «Nivel de apoyo», con tres opciones: mucho, algo y poco. Con mucho apoyo hay menos rondas, solo 2 opciones de respuesta y ejercicios más fáciles. Con poco apoyo pasa lo contrario.

**Juegos 3D.** Se agregaron cinco tipos de juego hechos con CSS 3D, sin librerías pesadas: sumar metiendo frutas en una canasta, restar reventando globos, completar secuencias, multiplicar contando platos y construir figuras con cubos que se pueden girar. Los otros juegos de la ruta reutilizan los bancos que ya había (dinero, reloj, memoria, señales, bus, recibos y más).

**Perfiles sin duplicados.** Cada perfil guarda nombre, etapa, un identificador único, fecha de registro, nivel actual, juegos terminados, progreso y recompensas. No se puede registrar dos veces el mismo nombre en la misma etapa: no importan las mayúsculas, los espacios de más ni las tildes. Si pasa, aparece el mensaje «Este usuario ya se encuentra registrado. Por favor, selecciona su perfil existente» con la tarjeta del perfil que ya existe para entrar con un toque. El mismo nombre en otra etapa sí se permite. La revisión se hace en la pantalla y también en una base de datos IndexedDB (`aprendo_db`) que tiene un índice único por nombre y etapa, así que ningún perfil se pisa ni se borra.

**Recompensas.** Hay estrellas por juego (de 1 a 3, según cuántas rondas salieron sin ayuda), una medalla por cada nivel, insignias como «Sin pistas», «¡No me rindo!» o «Constancia», y un trofeo al completar la ruta. Todo se ve en «Mis logros» y en el modo cuidador, que ahora tiene una tabla con el resultado de cada juego.

**Aspecto.** Fondo negro (#050606 y #0A0A0A), texto y zona de juego en blanco hueso (#F5F3EF), lima neón (#C8FF00) para botones principales y progreso, azul cerúleo (#007BA7) para las actividades y rosa neón (#FF2D95) para premios e insignias. Cada etapa tiene su estilo: Niños más redondeado y de colores, Adolescentes con una rejilla tecnológica y Adultos más sobrio y con menos brillo. Se respetan el alto contraste, el modo sin animaciones y la opción nueva «Movimientos más lentos».

## Cómo se probó

Se sirvió la carpeta en local y se probó en el navegador:

- Registro de «Carlos» en Niños. Luego «  CARLOS  » en Niños: lo bloqueó con el mensaje exacto. «Carlos» en Adultos: lo permitió. Un intento directo contra la base de datos también fue rechazado.
- Los 45 juegos se abrieron 6 veces cada uno con los 3 niveles de apoyo: 810 aperturas sin ningún error. También se revisó que cada pregunta generada tenga una sola respuesta correcta y sin opciones repetidas.
- Nivel 2 cerrado al empezar, abierto justo después del tercer juego del nivel 1. Entrar a un nivel cerrado por enlace devuelve al inicio.
- Una partida de verdad con toques: respuesta equivocada (mensaje de ánimo), respuesta correcta, salir y volver («Seguimos donde te quedaste») y pantalla final con estrellas y recompensa nueva.
- Vista de celular de 375 px y de computadora.

En las pruebas salieron y se corrigieron estos problemas: emojis nuevos que Windows 10 muestra como cuadrados vacíos (🫧, 🪙, 🫀 y otros, incluso en dibujos antiguos), cubos 3D que se veían planos, casillas del juego de construir estiradas por una clase CSS antigua con el mismo nombre, el botón «Terminar» que no aparecía en la última ronda y una función antigua que dejaba crear duplicados.

## Pendiente

- No llegaron las dos imágenes de referencia que se mencionaban, así que los colores se aplicaron tal como estaban escritos.
- Las fotos reales siguen faltando (la app usa dibujos mientras tanto, como antes).
- Conviene probarlo en un celular de verdad y con usuarios reales para ajustar cuántas rondas tiene cada juego.

# Qué cambió en APRENDO (versión 3)

## Lo que se hizo

**Motor de ejercicios.** Ya no hay preguntas fijas. Cada actividad tiene un banco de 30 ejercicios o más, que se mezcla y no repite hasta agotarse; muchos bancos se generan al azar (dinero, números, hora, calendario, juegos), así que nunca se acaban. Hay tres niveles: se sube tras 3 aciertos seguidos sin ayuda y se baja tras 3 errores. Siempre están los botones Pista, Escuchar, Otra vez y Siguiente. La pista primero da una ayuda hablada y, si se vuelve a tocar, hace brillar la respuesta. Las respuestas se mezclan siempre y se puede elegir 2 o 3 opciones. Los errores se muestran en ámbar con frases amables, nunca en rojo, y se puede reintentar sin límite.

**Accesibilidad.** Letra base de 22 px y ningún texto menor a 18 px. El botón de tamaño cambia la letra de toda la página (normal, grande y extra grande). Hay alto contraste, voz lenta o normal, elección de voz (busca primero es-PE y es-419), lectura automática de la pregunta, y se pueden quitar animaciones y sonidos. Todo funciona con teclado, y arrastrar también se puede hacer tocando el objeto y luego el lugar.

**Navegación.** Barra fija con Volver, Inicio, Logros, Ajustes y Salir en todas las pantallas. El botón atrás del celular también funciona. APRENDO recuerda la última actividad y el nivel, y muestra «Continuar donde me quedé». Las tres secciones que estaban ocultas ahora son el menú principal: Aprendo y comprendo, Mi vida diaria y Practico jugando.

**Contenido.** Son 81 actividades en total, separadas por edad: 62 para niños, 62 para adolescentes y 72 para adultos (algunas se comparten con lenguaje adaptado). Incluye abecedario con sonido, trazar con el dedo, armar palabras, sílabas, mi nombre, sopa de letras, cuentos con preguntas propias de cada historia, monedas y billetes peruanos, pagar arrastrando, dar vuelto como cajero en tres niveles, revisar el vuelto, bodega y mercado con lista, ¿me alcanza?, comparar precios, presupuesto semanal, pago con celular de práctica, cajero automático, reloj con agujas que se mueven, calendario, vestir al muñeco según el clima, ropa según la ocasión, botones y cordones, lavar ropa, higiene, recetas, limpieza, aparatos, etiquetas y vencimiento, señales, cruzar la calle, bus con ruta y paradero, emergencias con teclado para marcar, mis datos, peligros, redes sociales, límites, recibos, formularios, celular, citas médicas, derechos, instrucciones de trabajo, entrevista y puntualidad. Los juegos son memoria, rompecabezas de 4, 9 y 16 piezas, colorear, laberinto, diferencias, Simón dice, atrapar sin vidas y clasificar.

**Motivación.** El progreso es por tema y solo cuenta un ejercicio terminado. Hay un sticker cada 5 ejercicios, medallas por tema, un girasol que crece con el avance y celebración de Sol al acertar. Cada perfil tiene nombre y dibujo, sin datos sensibles. El modo cuidador tiene PIN.

**Sol.** Se mantuvo el personaje. Ahora vive en una franja abajo que no tapa el contenido, da instrucciones y pistas, se puede ocultar, y la animación «point» ya existe.

**Imágenes.** Se quitaron las fotos de Unsplash. Cada imagen tiene su nombre de archivo definitivo y un dibujo temporal propio (las monedas, billetes y señales están dibujados con su color y forma). La lista para conseguirlas está en `IMAGENES_A_CONSEGUIR.md`.

**Técnico.** Es una PWA instalable que funciona sin internet. Los datos están separados de la lógica y el código duplicado se eliminó. Se usan fuentes del sistema para no depender de Google Fonts.

## Cómo se probó

Con Chrome automatizado se abrieron las 81 actividades en los tres grupos y en los tres niveles, sin errores. Se resolvieron ejercicios de cada tipo con clics y arrastres, se comprobó que el nivel sube y baja, que el progreso se guarda al recargar, que el modo cuidador cambia el nivel y las opciones, y que la aplicación abre y funciona sin internet. También se revisó en pantallas de 360 px y 390 px de ancho y en computadora.

## Lo que queda pendiente

- **Las fotos reales y los pictogramas ARASAAC** (338 imágenes). Mientras tanto se ven los dibujos temporales.
- **Probar en Safari de iPhone.** Aquí no pude abrir Safari. El código evita funciones nuevas que Safari no tenga, pero conviene probarlo en un iPhone, sobre todo la voz (en iPhone la voz empieza a funcionar después del primer toque en la pantalla).
- **La voz depende del equipo.** Si el celular no tiene voces en español instaladas, la lectura no suena. Se instalan desde los ajustes del celular (Texto a voz).
- **Más cuentos.** Hay 7 para niños, 6 para adolescentes y 6 para adultos. La actividad mezcla cuentos completos con preguntas sueltas para superar los 30 ejercicios, pero valdría la pena escribir más historias.
- **Revisión por una docente de educación especial** del lenguaje de cada grupo y de los temas sensibles (límites, cuidado del cuerpo, Línea 100).
- **Números de emergencia:** confirmar antes de publicar, porque el 911 se está implementando.
- El progreso se guarda solo en el equipo. Si se quiere ver el avance desde otro equipo haría falta un servidor, y eso ya es otro proyecto.

# Versión 3.1: más juego y menos texto

- **Sol habla menos.** Ya no habla a cada toque. Habla al empezar un ejercicio (lee la pregunta), cuando la persona acierta (solo un «¡Muy bien!» corto), cuando se pide una pista y si alguien se equivoca dos veces seguidas. Mientras habla, mueve la boca.
- **Juegos nuevos para niños:** Pongo la mesa (arrastrar plato, tenedor, cuchillo, cuchara, vaso y servilleta a su sombra en el mantel; al terminar aparece la comida) y Cepillo mis dientes (una boca grande con bichitos que se van al frotar con el dedo; en los niveles más altos primero se pone pasta y al final se enjuaga).
- **Rompecabezas que encaja:** las piezas están en una bandeja y se arrastran a su lugar en el tablero, con la imagen de guía de fondo. Hay 9 dibujos.
- **Partes del cuerpo para adolescentes y adultos:** se arrastra cada nombre (codo, rodilla, muñeca, tobillo, hombro, cadera, cuello…) a su número en el cuerpo, o se toca la parte que se pide.
- **Diseño para niños:** fondo de colores, tarjetas grandes de colores con dibujo, fila «¡A jugar!» al inicio y una estrella grande al acertar. Se quitaron las descripciones y los contadores de texto en el menú de niños.
- **Más espacio para jugar en el celular:** los botones Pista, Oír, Otra vez y Siguiente ahora están en la franja de abajo, junto a Sol, y ya no tapan el juego. En los juegos se quitó la imagen repetida de la pregunta.

# Versión 3.2: cuerpo, órganos e higiene con Sol explicando

- **Armo mi cuerpo (niños):** se arrastra cada parte a su sombra: cabeza, tronco, brazos y piernas. Luego se arma la cara (cabello, ojos, nariz, boca y orejas) y después se ponen los órganos dentro del cuerpo (cerebro, pulmones, corazón y estómago). Cada vez que una pieza encaja, Sol explica para qué sirve.
- **El cuerpo y sus órganos (adolescentes y adultos):** es como una lámina de ciencias. Primero se arma el cuerpo, luego van los órganos del pecho, después los del abdomen (hígado, estómago, intestinos y riñones), las articulaciones y, al final, todos los órganos sin sombras. Las explicaciones son más largas e incluyen consejos de cuidado.
- **Me aseo (higiene paso a paso):** como en la imagen de referencia, la persona pone la pasta en el cepillo, lo lleva a la boca, cepilla frotando con el dedo y se enjuaga. Después sigue con lavarse las manos (abrir el caño, jabón, frotar, enjuagar, cerrar el caño, secarse), bañarse (champú, jabón, enjuagar, toalla y, para adolescentes y adultos, desodorante) y peinarse. Después de cada paso Sol dice por qué es bueno.
- **Sube de dificultad al terminar cada juego.** Las actividades del cuerpo y la higiene van en orden y cada una es un poco más difícil. Los juegos (mesa, rompecabezas, memoria, laberinto, etc.) suben de nivel cada vez que se termina uno.
- **Sol habla solo** cuando hay un error (una frase corta y amable) y da la bienvenida con el nombre de la persona al entrar.
- **Se quitó el aviso «Ganaste un sticker»** y la colección de stickers.
- **Opciones cortas:** se acortaron 275 respuestas largas a una palabra o una frase corta. En comprensión lectora se dejó el texto completo.
- **Colores para todos:** adolescentes y adultos también tienen tarjetas grandes de colores y una fila «¡A practicar!» con sus actividades más prácticas (cuerpo, aseo, vuelto, mercado, pago con celular, cajero y entrevista).
- **En celular** la figura y las piezas quedan lado a lado, así se arrastra sin bajar la pantalla.

**Sobre las imágenes reales:** desde aquí no se pueden descargar fotos (la red bloquea los bancos de imágenes). Por eso los órganos, el cuerpo y las escenas de aseo son dibujos propios hechos con código, en el estilo de las imágenes de referencia. Las imágenes que enviaste como ejemplo tienen marca de agua o son de bancos con licencia, así que no se pueden copiar dentro de la página. La lista `IMAGENES_A_CONSEGUIR.md` sigue vigente para poner fotos reales de monedas, ropa, alimentos, lugares y señales.

# Versión 3.3

**Cruzo la calle en 3D.** Es un juego nuevo en Comunidad y aparece primero en el inicio de los tres grupos. El niño camina por una calle con pistas, veredas, cebra, rampas amarillas, semáforo para autos y semáforo peatonal con botón, señal de PARE, zona escolar, límite de 30 km/h y paradero. Pasan autos, taxis, combis, buses y mototaxis que frenan en rojo y tocan el claxon si alguien cruza mal. Para cruzar hay que hacer lo de verdad: ir hasta la cebra, mirar a los dos lados, apretar el botón y esperar el muñequito verde. Si cruza fuera de la cebra, sin mirar o en rojo, Sol explica en voz qué pasó y no deja avanzar.

**Niveles.** El nivel 1 es una calle tranquila con semáforo. En el 2 hay más tráfico y cebras sin semáforo, donde hay que esperar a que no venga ningún carro. El 3 es una avenida más ancha con paradero y mercado. Cada vez que el usuario llega a su destino, la siguiente vez el juego sube un nivel.

**Sin repetir por usuario.** Cada perfil guarda las misiones que ya hizo (ir a la bodega, a la farmacia, al colegio, al mercado, etc.) y no se las vuelve a dar hasta terminar todas las del nivel.

**Motor 3D propio.** El dibujo 3D está hecho con WebGL directo, sin librerías de internet, así que también funciona sin conexión como el resto de APRENDO.

# Versión 4.0

**Entrada animada.** Al abrir APRENDO (una vez por sesión) el girasol se dibuja trazo a trazo sobre fondo azul noche, florece, aparecen las letras de APRENDO una por una y la flor crece hasta abrir la página. Se salta con un toque. No aparece si las animaciones están apagadas. Archivo: `js/intro.js`.

**Portada nueva.** Titular grande «Aprender para la vida» que entra palabra por palabra, el girasol al centro y seis fichas (Planeta, Cuerpo, Compras, Calle 3D, Cuentos, Juegos) que flotan y se mueven con el dedo o el ratón. Las tarjetas del inicio entran escalonadas.

**Viaje por mi cuerpo / Sistemas del cuerpo (niños, adolescentes y adultos).** Silueta azul con cuadrícula, los nombres a la izquierda y líneas que apuntan a cada órgano. Se arrastra cada órgano dibujado desde la bandeja a su nombre; al encajar aparece dentro del cuerpo y Sol explica para qué sirve. Al tocar una pieza se escucha su nombre. Hay recorridos: tocar en orden por dónde pasa la comida (boca, esófago, estómago, intestinos) o el aire (nariz, tráquea, pulmones) mientras una bolita avanza. Al completar, el corazón late y los pulmones respiran. Sistemas: digestivo, respiratorio, circulatorio, nervioso y urinario. En el nivel difícil desaparecen las líneas y las sombras y hay que soltar el órgano en su lugar del cuerpo. Archivo: `js/tipos/sistemas.js`.

**Explora la Tierra 3D (adolescentes, nueva categoría «Ciencia y planeta»).** Planeta en el espacio con estrellas, atmósfera, nubes y el Perú marcado. Se gira con el dedo (con inercia), con flechas o con el teclado, y entra con una toma de cine («PLANETA TIERRA»). Misiones en orden: encontrar continentes, abrir la Tierra y poner el nombre de cada capa, girar el planeta para que en el Perú sea de día o de noche (con reloj que marca la hora del Perú), encontrar océanos y, al final, todo sin ayuda. La pista gira el planeta hasta el lugar y lo hace brillar. Archivo: `js/tipos/tierra.js`.

Estilos nuevos en `css/v4.css`. El service worker sube a la versión 4.0.0.

# Versión 4.1

**Lámina del cuerpo (adolescentes y adultos).** «El cuerpo y sus órganos» y «Nombres del cuerpo» ahora son láminas de ciencias como las del colegio: un cuerpo en color piel al centro, círculos a los dos lados que muestran de cerca cada órgano o parte, una línea que apunta a su lugar y una casilla vacía debajo. Hay que llevar cada nombre a su casilla. Nivel 1: 5 o 6 nombres; nivel 2: 7 (con articulaciones); nivel 3: 10 nombres y 2 que sobran. Ya no hay puntos numerados que se pisan. En celulares la lámina se arma más angosta para que se vea más grande. Archivo: `js/tipos/sistemas.js` (tipo `lamina`).

**Rompecabezas de verdad.** Las piezas tienen pestañas y huecos que encajan, como un rompecabezas de cartón. Se arrastran libremente por la mesa y se pegan solas cerca de su lugar. La cantidad depende de la edad: niños 6, 9 y 12 piezas; adolescentes 12, 20 y 30; adultos 20, 30 y 48. En el nivel difícil de adolescentes y adultos además hay que girar las piezas (se tocan para girar). La pista enseña a empezar por las esquinas y los bordes. También se juega con teclado. Archivo: `js/tipos/rompecabezas.js`.

**Cruzar la calle, mejorado.** El juego ocupa casi toda la pantalla y tiene un botón ⛶ para verlo a pantalla completa. Cada partida tiene encargos: ir a un lugar, luego cruzar de vuelta al paradero o al parque, y en los niveles altos a un tercer lugar. La cámara gira sola hacia el lado donde está el siguiente lugar. Cada grupo tiene sus propias calles: los niños empiezan con una calle tranquila, autos lentos y flechas de ayuda; los adolescentes tienen cruces sin semáforo, avenida de 4 carriles y zona escolar; los adultos tienen más autos, más rápidos y hasta tres cruces.

**Ducha.** En «Mi aseo personal» ya se puede abrir la ducha (antes la zona del cabello la tapaba).

**Actividades por edad.** Dar vuelto, revisar el vuelto, comparar precios, lavar la ropa, leer etiquetas y cocinar ya no aparecen en niños. Colorear ya no aparece en adultos.

El service worker sube a la versión 4.1.0.

# Versión 4.2

**Niveles en todas las actividades: cada 3 juegos se sube.** La regla ahora es la misma en todo APRENDO: al terminar 3 juegos en Fácil se pasa a Medio, y con 3 más a Difícil. Ya no se baja de nivel por equivocarse. Junto a las estrellas hay tres puntitos que se van llenando para que se vea cuánto falta. Las actividades en orden (cuerpo, aseo, sistemas, Tierra) también siguen esta regla: se juegan los ejercicios del nivel actual y después de 3 se pasa al siguiente. Los cuentos y «Mi dirección y mi teléfono», que no tenían niveles, ahora se reparten solos: lo más corto en Fácil y lo más largo en Difícil. «El cuerpo y sus órganos» tiene una lámina más en cada nivel para no repetir.

**Menos actividades repetidas.** Abecedario, trazar letras, contar objetos, buscar la pareja, el cuestionario de cruzar la calle (ya está el juego 3D) y «Higiene: ¿qué está bien?» quedan solo para niños. Unir sílabas, palabra e imagen, sumas y restas con dibujos, días de la semana, Simón dice y Atrapa lo que cae quedan para niños y adolescentes. Ahora hay 62 actividades para niños, 63 para adolescentes y 63 para adultos.

**Perfiles sin nombres repetidos.** No se puede crear (ni renombrar) un perfil con un nombre que ya existe. Se compara sin importar mayúsculas, tildes ni espacios: «Ana» y « ÁNA » cuentan como el mismo. Aparece un aviso amarillo y Sol lo dice en voz alta.

El service worker sube a la versión 4.2.0.