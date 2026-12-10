/* =====================================================================
   APRENDO · db.js
   Base de datos de perfiles en el navegador (IndexedDB).
   - Cada perfil tiene un identificador único (id).
   - Índice ÚNICO "clave" = nombre normalizado + categoría. La propia base
     de datos rechaza un segundo perfil con el mismo nombre y categoría,
     aunque la pantalla fallara en detectarlo.
   - localStorage sigue siendo la copia rápida; IndexedDB es la copia
     validada. Al abrir, se sincronizan las dos sin borrar nada.
   ===================================================================== */
(function () {
  "use strict";
  const A = window.A;
  const NOMBRE = "aprendo_db", VERSION = 1, TABLA = "perfiles";
  const DB = (A.DB = { ok: false, error: null });
  let conexion = null;

  /** Registro que se guarda en la base: el perfil completo + su clave única */
  const registro = (p) => Object.assign({}, p, { clave: A.claveUnica(p.nombre, p.grupo) });

  DB.abrir = function () {
    if (conexion) return Promise.resolve(conexion);
    return new Promise((ok, mal) => {
      if (!("indexedDB" in window)) return mal(new Error("Sin IndexedDB"));
      let req;
      try { req = indexedDB.open(NOMBRE, VERSION); } catch (e) { return mal(e); }
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(TABLA)) {
          const t = db.createObjectStore(TABLA, { keyPath: "id" });
          t.createIndex("clave", "clave", { unique: true });
        }
      };
      req.onsuccess = () => { conexion = req.result; DB.ok = true; ok(conexion); };
      req.onerror = () => { DB.error = req.error; mal(req.error); };
      req.onblocked = () => mal(new Error("Base de datos bloqueada"));
    });
  };

  function tx(modo, fn) {
    return DB.abrir().then((db) => new Promise((ok, mal) => {
      const t = db.transaction(TABLA, modo), s = t.objectStore(TABLA);
      let res;
      try { res = fn(s); } catch (e) { return mal(e); }
      t.oncomplete = () => ok(res && "result" in res ? res.result : res);
      t.onerror = (e) => { e.preventDefault(); mal(t.error || (e.target && e.target.error)); };
      t.onabort = () => mal(t.error || new Error("Transacción cancelada"));
    }));
  }

  /** Busca por clave única (nombre + categoría) */
  /** Busca un perfil con el mismo nombre en cualquier etapa (no se repiten nombres entre etapas) */
  DB.buscar = (nombre) => DB.todos().then((lista) => {
    const n = A.normComparar(nombre);
    return (lista || []).find((r) => A.normComparar(r.nombre) === n) || null;
  });
  DB.todos = () => tx("readonly", (s) => s.getAll());

  /** Registra un perfil NUEVO. add() falla si ya existe el id o la clave (ConstraintError):
      así nunca se sobrescribe ni se duplica un perfil. */
  DB.registrar = function (p) {
    return tx("readwrite", (s) => s.add(registro(p))).then(() => ({ ok: true }), (e) => {
      if (e && e.name === "ConstraintError") return { ok: false, duplicado: true };
      throw e;
    });
  };

  /** Actualiza un perfil existente (progreso, ajustes, nombre...). Si el cambio de nombre o
      categoría choca con otro perfil, la base lo rechaza y devuelve duplicado. */
  DB.actualizar = function (p) {
    return tx("readwrite", (s) => s.put(registro(p))).then(() => ({ ok: true }), (e) => {
      if (e && e.name === "ConstraintError") return { ok: false, duplicado: true };
      throw e;
    });
  };
  DB.borrar = (id) => tx("readwrite", (s) => s.delete(id));

  /* ---------- Guardado automático (agrupa muchos cambios seguidos) ---------- */
  let timer = 0;
  DB.programarGuardado = function () {
    if (!DB.ok) return;
    clearTimeout(timer);
    timer = setTimeout(DB.guardarTodo, 400);
  };
  DB.guardarTodo = function () {
    if (!DB.ok) return Promise.resolve();
    const lista = Object.values(A.datos.perfiles);
    return DB.todos().then((enBase) => {
      const ids = new Set(lista.map((p) => p.id));
      // Los perfiles borrados desde el modo cuidador también se borran de la base
      const quitar = enBase.filter((r) => !ids.has(r.id)).map((r) => DB.borrar(r.id));
      return Promise.all(quitar.concat(lista.map((p) => DB.actualizar(p).catch(() => null))));
    }).catch(() => null);
  };

  /** Al abrir APRENDO: une lo que hay en la base y en localStorage, sin borrar nada.
      - Un perfil que solo está en la base (por ejemplo, si se limpió localStorage) se recupera.
      - Un perfil que solo está en localStorage (versiones anteriores) se copia a la base. */
  DB.sincronizar = function () {
    return DB.abrir().then(() => DB.todos()).then((enBase) => {
      let recuperados = 0;
      enBase.forEach((r) => {
        if (!A.datos.perfiles[r.id]) {
          const p = Object.assign({}, r); delete p.clave;
          A.datos.perfiles[p.id] = p; recuperados++;
        }
      });
      if (recuperados) { try { localStorage.setItem("aprendo_v3", JSON.stringify(A.datos)); } catch (e) {} }
      const enBaseIds = new Set(enBase.map((r) => r.id));
      return Promise.all(Object.values(A.datos.perfiles).filter((p) => !enBaseIds.has(p.id)).map((p) => DB.registrar(p).catch(() => null)))
        .then(() => ({ recuperados }));
    }).catch((e) => { DB.ok = false; DB.error = e; return { recuperados: 0, sinBase: true }; });
  };
})();
