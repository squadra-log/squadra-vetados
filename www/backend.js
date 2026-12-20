/* Conexión con Firebase (base de datos y cuentas) */
(function(){
  var cfg = window.FIREBASE_CONFIG;
  var B = {};
  var DOMAIN = "@squadra-vetados.app";
  function email(u){ return u + DOMAIN; }
  function ts(){ return firebase.firestore.FieldValue.serverTimestamp(); }
  function native(){ return !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()); }
  function plugin(name){ if (!native()) return null; try{ return (Capacitor.Plugins && Capacitor.Plugins[name]) || (Capacitor.registerPlugin ? Capacitor.registerPlugin(name) : null); }catch(e){ return null; } }
  B.isNative = native;

  /* Identificación del dispositivo (para que Soporte vea dónde hay sesión iniciada) */
  function deviceId(){
    try { var d = localStorage.getItem("squadra.device"); if (!d) { d = "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); localStorage.setItem("squadra.device", d); } return d; }
    catch(e) { return "sin-id"; }
  }
  function deviceInfo(){
    var ua = navigator.userAgent || "", tipo, detalle = "";
    var m = ua.match(/Android [\d.]+; ([^;)]+?)(?: Build|\))/);
    if (native()) { tipo = "App Android"; detalle = m ? m[1].trim() : ""; }
    else if (/iPhone/.test(ua)) tipo = "Página web en iPhone";
    else if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) tipo = "Página web en iPad";
    else if (/Android/.test(ua)) { tipo = "Página web en celular Android"; detalle = m ? m[1].trim() : ""; }
    else tipo = "Página web en computador";
    var nav = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "";
    var so = /Windows/.test(ua) ? "Windows" : /Mac OS X/.test(ua) && !/iPhone|iPad/.test(ua) ? "Mac" : /Linux/.test(ua) && !/Android/.test(ua) ? "Linux" : "";
    if (!native()) detalle = [detalle, nav, so].filter(Boolean).join(" · ");
    return { tipo: tipo, detalle: detalle, version: (window.SQUADRA && window.SQUADRA.v) || 0 };
  }
  B.deviceId = deviceId;
  B.deviceInfo = deviceInfo;

  if (typeof firebase === "undefined") {
    // Sin la librería de Firebase no se puede hacer nada: se muestra un aviso claro.
    B.onSession = function(cb){ setTimeout(function(){ cb(null, "No hay conexión a internet. Revise la conexión y vuelva a abrir la app."); }, 0); };
    ["needsSetup","login","setup","logout","watchPeople","getPhotos","createPerson","addVeto","setVetos","updatePerson","deletePerson","listAccounts","createAccount","updateAccount","deleteAccount","changePassword","shareImage","listDevices","closeDevice","closeAllDevices","resetPassword","saveLocales","getLog","getClaves"].forEach(function(k){
      B[k] = function(){ return Promise.reject(new Error("offline")); };
    });
    B.needsSetup = function(){ return Promise.resolve(false); };
    B.watchPeople = function(){ return function(){}; };
    B.watchCuadra = function(){ return function(){}; };
    B.watchLocales = function(cb){ cb(null); return function(){}; };
    B.message = function(){ return "No hay conexión a internet."; };
    B.protectScreen = function(){}; B.localNotify = function(){}; B.askNotifications = function(){}; B.notifState = function(){ return "no"; };
    window.Backend = B; return;
  }

  firebase.initializeApp(cfg);
  var auth = firebase.auth(), db = firebase.firestore();
  try { db.enablePersistence({ synchronizeTabs: true }).catch(function(){}); } catch(e) {}

  B.message = function(err){
    var c = (err && err.code) || "", m = (err && err.message) || "";
    if (/invalid-credential|wrong-password|user-not-found|invalid-login|invalid-email/.test(c)) return "Usuario o contraseña incorrectos.";
    if (c === "usuario-tomado") return "Ese usuario ya existe. Escoja otro.";
    if (/too-many-requests/.test(c)) return "Demasiados intentos. Espere unos minutos y vuelva a intentar.";
    if (/network|unavailable/.test(c) || /offline/.test(m)) return "No hay conexión a internet. Intente de nuevo.";
    if (/email-already-in-use/.test(c)) return "Ese usuario ya existe. Escoja otro.";
    if (/weak-password/.test(c)) return "La contraseña es muy débil. Use al menos 6 caracteres.";
    if (/not-found/.test(c)) return "Esa cuenta ya no existe.";
    if (/requires-recent-login/.test(c)) return "Por seguridad, salga y vuelva a entrar antes de cambiar la contraseña.";
    if (/permission-denied/.test(c)) return "Su cuenta no tiene permiso para hacer esto.";
    if (/resource-exhausted/.test(c)) return "Se llegó al límite gratis de hoy. Mañana vuelve a funcionar.";
    if (/invalid-argument/.test(c) && /longer than|size/.test(m)) return "Las fotos son muy pesadas. Quite alguna e intente de nuevo.";
    return "No se pudo completar. Intente de nuevo." + (c ? " (" + c + ")" : "");
  };

  /* ---------- Sesión ---------- */
  var stopMe = null, stopDev = null, kickReason = "", freshLogin = false, beat = null;
  function devRef(uid){ return db.doc("cuentas/" + uid + "/dispositivos/" + deviceId()); }
  function startDevice(uid, solo){
    var ref = devRef(uid), info = deviceInfo(), reg = false;
    try { reg = localStorage.getItem("squadra.devreg") === uid; } catch(e) {}
    if (freshLogin || !reg) {
      freshLogin = false;
      var nuevo = function(otro){ var o = { tipo: info.tipo, detalle: info.detalle, version: info.version, inicio: ts(), ultimoUso: ts(), enLinea: true }; if (otro) o.desplazo = otro; ref.set(o).catch(function(){}); };
      if (!solo) nuevo("");
      else db.collection("cuentas/" + uid + "/dispositivos").get().then(function(s){
        // Los filtros solo pueden tener un celular: se cierra la sesión en los demás
        var otros = s.docs.filter(function(d){ return d.id !== ref.id; }), b = db.batch();
        otros.forEach(function(d){ b.delete(d.ref); });
        nuevo(otros.length ? (otros[0].data().detalle || otros[0].data().tipo || "otro celular") : "");
        return otros.length ? b.commit() : null;
      }).catch(function(){ nuevo(""); });
      try { localStorage.setItem("squadra.devreg", uid); } catch(e) {}
    } else {
      ref.update({ ultimoUso: ts(), version: info.version, enLinea: true, tipo: info.tipo, detalle: info.detalle }).catch(function(){});
    }
    // Si Soporte cierra la sesión de este dispositivo, se sale de inmediato.
    stopDev = ref.onSnapshot({ includeMetadataChanges: true }, function(d){
      if (!d.exists && !d.metadata.fromCache && !d.metadata.hasPendingWrites) B.logout("Se cerró la sesión en este celular.", true);
    }, function(){});
    // "En línea": se avisa cada 3 minutos mientras la app está abierta, y al cerrarla o dejarla en segundo plano.
    clearInterval(beat);
    beat = setInterval(function(){ if (!document.hidden) ref.update({ ultimoUso: ts(), enLinea: true }).catch(function(){}); }, 3 * 60 * 1000);
    curRef = ref;
  }
  var curRef = null, meUser = "", SUPREMO = "soporte";
  function protegida(u){ return u === SUPREMO; }
  function presence(on){ if (curRef) curRef.update(on ? { ultimoUso: ts(), enLinea: true } : { enLinea: false }).catch(function(){}); }
  document.addEventListener("visibilitychange", function(){ presence(!document.hidden); });
  window.addEventListener("pagehide", function(){ presence(false); });
  function stopDevice(){ if (stopDev) { stopDev(); stopDev = null; } clearInterval(beat); beat = null; curRef = null; }
  // Cada vez que se abre o vuelve a la app se revisa en el servidor si la cuenta sigue vigente
  function revisar(){
    var u = auth.currentUser; if (!u) return;
    db.doc("cuentas/" + u.uid).get({ source: "server" }).then(function(d){
      if (!d.exists) B.logout("Esta cuenta no tiene acceso. Hable con Soporte.", true);
      else if (d.data().reemplazada) B.logout("Le cambiaron la clave. Entre con la clave nueva.", true);
      else if (!d.data().activo) B.logout("Esta cuenta está apagada. Hable con su coordinador.", true);
    }, function(){});
  }
  document.addEventListener("visibilitychange", function(){ if (!document.hidden) revisar(); });
  window.addEventListener("focus", revisar);
  setInterval(revisar, 60000);
  B.onSession = function(cb){
    auth.onAuthStateChanged(function(user){
      if (stopMe) { stopMe(); stopMe = null; }
      stopDevice();
      if (!user) { var r = kickReason; kickReason = ""; cb(null, r); return; }
      var started = false;
      stopMe = db.doc("cuentas/" + user.uid).onSnapshot(function(d){
        if (!d.exists) { B.logout("Esta cuenta no tiene acceso. Hable con Soporte.", true); return; }
        var a = d.data();
        meUser = a.usuario || "";
        if (a.reemplazada) { B.logout("Le cambiaron la clave. Entre con la clave nueva.", true); return; }
        if (!a.activo) { B.logout("Esta cuenta está apagada. Hable con su coordinador.", true); return; }
        if (!started) { started = true; if (meUser !== SUPREMO) startDevice(user.uid, a.rol === "consulta"); }
        cb({ uid: user.uid, user: a.usuario, name: a.nombre, role: a.rol, cargo: a.cargo || "", lugar: a.lugar || "" });
      }, function(){ B.logout("No se pudo verificar la cuenta. Vuelva a entrar.", true); });
    });
  };
  B.needsSetup = function(){ return db.doc("sistema/listo").get().then(function(d){ return !d.exists; }); };
  function emailOf(u){ return db.doc("usuarios/" + u).get({ source: "server" }).then(function(d){ return d.exists && d.data().email ? d.data().email : email(u); }, function(){ return email(u); }); }
  B.login = function(u, p){ freshLogin = true; return emailOf(u).then(function(e){ return auth.signInWithEmailAndPassword(e, p); }).catch(function(e){ freshLogin = false; throw e; }); };
  B.logout = function(reason, kicked){
    kickReason = reason || "";
    stopDevice();
    try { localStorage.removeItem("squadra.devreg"); } catch(e) {}
    var u = auth.currentUser;
    // Al salir por su cuenta, se borra este dispositivo de la lista de sesiones.
    var clean = (!kicked && u) ? devRef(u.uid).delete().catch(function(){}) : Promise.resolve();
    return clean.then(function(){ return auth.signOut(); });
  };
  B.setup = function(o){
    freshLogin = true;
    return auth.createUserWithEmailAndPassword(email(o.user), o.pass).then(function(c){
      var b = db.batch();
      b.set(db.doc("cuentas/" + c.user.uid), { usuario: o.user, nombre: o.name, rol: "supremo", activo: true, creado: ts() });
      b.set(db.doc("usuarios/" + o.user), { email: email(o.user) });
      b.set(db.doc("sistema/listo"), { creado: ts(), por: c.user.uid });
      return b.commit();
    });
  };
  B.changePassword = function(oldP, newP){
    var u = auth.currentUser;
    var cred = firebase.auth.EmailAuthProvider.credential(u.email, oldP);
    return u.reauthenticateWithCredential(cred).then(function(){ return u.updatePassword(newP); }).then(function(){
      db.doc("claves/" + u.uid).set({ clave: newP }).catch(function(){});
      // Al cambiar la clave se cierran las sesiones de los demás dispositivos.
      return db.collection("cuentas/" + u.uid + "/dispositivos").get().then(function(s){
        var b = db.batch(), mine = deviceId(); s.docs.forEach(function(d){ if (d.id !== mine) b.delete(d.ref); }); return b.commit();
      });
    });
  };

  /* ---------- Personas ---------- */
  function conv(d){
    var x = d.data();
    return { id: d.id, name: x.nombre || "", thumb: x.thumb || "", fv: x.fv || 0, nFotos: x.nFotos || 0, vetos: x.vetos || [], at: x.actualizado && x.actualizado.toMillis ? x.actualizado.toMillis() : 0 };
  }
  B.watchPeople = function(onData, onError){
    return db.collection("personas").onSnapshot({ includeMetadataChanges: true }, function(s){
      var changes = s.docChanges().map(function(ch){ return { type: ch.type, id: ch.doc.id, local: ch.doc.metadata.hasPendingWrites }; });
      onData(s.docs.map(conv), changes, s.metadata.fromCache);
    }, onError);
  };
  B.getPhotos = function(id){
    return db.collection("personas/" + id + "/fotos").orderBy("orden").get().then(function(s){
      return s.docs.map(function(d){ return { id: d.id, data: d.data().data }; });
    });
  };
  /* ---------- En cuadra: avisos del día (se reinicia a las 6 a. m.) ---------- */
  function achicar(src, max){
    return new Promise(function(ok, no){
      var i = new Image(); i.onload = function(){
        var s = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement("canvas");
        c.width = Math.round(i.width * s); c.height = Math.round(i.height * s);
        c.getContext("2d").drawImage(i, 0, 0, c.width, c.height);
        ok(c.toDataURL("image/jpeg", 0.7));
      }; i.onerror = no; i.src = src;
    });
  }
  B.watchCuadra = function(dia, cb){
    return db.collection("cuadra").where("dia", "==", dia).onSnapshot(function(s){
      cb(s.docs.map(function(d){ var x = d.data(); return { id: d.id, pid: x.pid, nota: x.nota || "", foto: x.foto || "", lugar: x.lugar || "", nombre: x.nombre || "", por: x.por, cuando: x.cuando && x.cuando.toDate ? x.cuando.toDate().getTime() : Date.now() }; }));
    }, function(){ cb([]); });
  };
  B.addCuadra = function(o){
    var u = auth.currentUser;
    return (o.foto ? achicar(o.foto, 720) : Promise.resolve("")).then(function(f){
      return db.collection("cuadra").add({ pid: o.pid, dia: o.dia, nota: o.nota || "", foto: f, lugar: o.lugar || "", nombre: o.nombre || "", por: u.uid, cuando: ts() });
    });
  };
  B.delCuadra = function(id){ return db.doc("cuadra/" + id).delete(); };
  // Fotos de los avisos que Soporte todavía no ha revisado
  B.cuadraPendientes = function(pid){
    return db.collection("cuadra").where("pid", "==", pid).get().then(function(s){
      return s.docs.map(function(d){ var x = d.data(); return { id: d.id, foto: x.foto || "", nombre: x.nombre || "", revisada: !!x.revisada, cuando: x.cuando && x.cuando.toDate ? x.cuando.toDate().getTime() : Date.now() }; })
        .filter(function(x){ return x.foto && !x.revisada; }).sort(function(a, b){ return b.cuando - a.cuando; });
    });
  };
  B.revisarCuadra = function(id){ return db.doc("cuadra/" + id).update({ revisada: true }); };

  function thumbOf(src){
    return new Promise(function(ok, no){
      var i = new Image(); i.onload = function(){
        var c = document.createElement("canvas"); c.width = c.height = 220;
        var s = Math.max(220 / i.width, 220 / i.height);
        c.getContext("2d").drawImage(i, (220 - i.width * s) / 2, (220 - i.height * s) / 2, i.width * s, i.height * s);
        ok(c.toDataURL("image/jpeg", 0.72));
      }; i.onerror = no; i.src = src;
    });
  }
  B.createPerson = function(o){
    return thumbOf(o.photos[0]).then(function(th){
      function run(log){
        var ref = db.collection("personas").doc(), b = db.batch();
        b.set(ref, { nombre: o.name || "", thumb: th, fv: Date.now(), nFotos: o.photos.length, vetos: o.vetos, creado: ts(), actualizado: ts() });
        o.photos.forEach(function(src, k){ b.set(ref.collection("fotos").doc(), { data: src, orden: k }); });
        addLog(b, ref.id, log);
        return b.commit().then(function(){ return ref.id; });
      }
      return run(o.log).catch(function(e){ if (o.log && noPerm(e)) return run(null); throw e; });
    });
  };
  B.addVeto = function(id, vetos, newPhotos, log){
    var ref = db.doc("personas/" + id), b = db.batch(), base = Date.now();
    var upd = { vetos: vetos, actualizado: ts() };
    if (newPhotos.length) {
      upd.nFotos = firebase.firestore.FieldValue.increment(newPhotos.length);
      upd.fv = Date.now();
      newPhotos.forEach(function(src, k){ b.set(ref.collection("fotos").doc(), { data: src, orden: base + k }); });
    }
    b.update(ref, upd);
    addLog(b, id, log);
    return b.commit().then(function(){ return id; }).catch(function(e){ if (log && noPerm(e)) return B.addVeto(id, vetos, newPhotos, null); throw e; });
  };
  /* Registro de quién desvetó (solo lo puede leer Soporte) */
  function addLog(b, pid, log){
    if (!log || !auth.currentUser) return;
    [].concat(log).forEach(function(l){
      b.set(db.collection("registro").doc(), { pid: pid, oculto: meUser === SUPREMO, tipo: l.tipo, detalle: l.detalle || "", por: auth.currentUser.uid, usuario: l.usuario || "", nombre: l.nombre || "", lugar: l.lugar || "", cuando: ts() });
    });
  }
  function noPerm(e){ return /permission/.test((e && e.code) || ""); }
  B.setVetos = function(id, vetos, log){
    var b = db.batch();
    b.update(db.doc("personas/" + id), { vetos: vetos, actualizado: ts() });
    addLog(b, id, log);
    return b.commit().catch(function(e){
      // Si las reglas del registro aún no están publicadas, igual se guarda el desveto
      if (log && noPerm(e)) return B.setVetos(id, vetos, null);
      throw e;
    });
  };
  B.getLog = function(pid){
    var q = db.collection("registro").where("pid", "==", pid);
    if (meUser !== SUPREMO) q = q.where("oculto", "==", false);
    return q.get().then(function(s){
      return s.docs.map(function(d){ var x = d.data(); return { tipo: x.tipo, detalle: x.detalle, usuario: x.usuario, nombre: x.nombre, lugar: x.lugar || "", cuando: x.cuando && x.cuando.toMillis ? x.cuando.toMillis() : 0 }; })
        .sort(function(a, b){ return b.cuando - a.cuando; });
    });
  };
  B.updatePerson = function(id, o){
    var ref = db.doc("personas/" + id);
    var work = o.photosChanged ? thumbOf(o.photos[0]) : Promise.resolve(null);
    return work.then(function(th){
      var b = db.batch();
      var upd = { nombre: o.name || "", vetos: o.vetos, actualizado: ts() };
      if (o.photosChanged) {
        upd.thumb = th; upd.fv = Date.now(); upd.nFotos = o.photos.length;
        o.remove.forEach(function(fid){ b.delete(ref.collection("fotos").doc(fid)); });
        o.photos.forEach(function(src, k){
          var fid = o.keepOrder[k];
          if (fid) b.update(ref.collection("fotos").doc(fid), { orden: k });
          else b.set(ref.collection("fotos").doc(), { data: src, orden: k });
        });
      }
      b.update(ref, upd);
      addLog(b, id, o.log);
      return b.commit().catch(function(e){
        if (o.log && noPerm(e)) { var o2 = Object.assign({}, o, { log: null }); return B.updatePerson(id, o2); }
        throw e;
      });
    });
  };
  B.deletePerson = function(id){
    var ref = db.doc("personas/" + id);
    return ref.collection("fotos").get().then(function(s){
      var b = db.batch();
      s.docs.forEach(function(d){ b.delete(d.ref); });
      b.delete(ref);
      return b.commit();
    });
  };

  /* ---------- Locales (los edita Soporte) ---------- */
  B.watchLocales = function(cb){ return db.doc("sistema/locales").onSnapshot(function(d){ cb(d.exists && d.data().lista ? d.data().lista : null); }, function(){ cb(null); }); };
  B.saveLocales = function(lista){ return db.doc("sistema/locales").set({ lista: lista, actualizado: ts() }); };

  /* ---------- Cuentas de filtro (para el coordinador) ---------- */
  B.listFiltros = function(){
    return db.collection("cuentas").where("rol", "==", "consulta").get().then(function(s){
      var l = s.docs.filter(function(d){ return !d.data().reemplazada; }).map(function(d){ var a = d.data(); return { uid: d.id, user: a.usuario, name: a.nombre, role: a.rol, off: !a.activo, cargo: a.cargo || "", lugar: a.lugar || "" }; });
      return Promise.all(l.map(function(c){
        return Promise.all([
          db.doc("claves/" + c.uid).get().then(function(d){ c.clave = d.exists ? d.data().clave : ""; }, function(){}),
          db.collection("cuentas/" + c.uid + "/dispositivos").get().then(function(s){ var ds = s.docs.map(devConv); c.devs = ds; }, function(){ c.devs = []; })
        ]);
      })).then(function(){ return l; });
    });
  };
  B.setFiltro = function(uid, o){ return db.doc("cuentas/" + uid).update(o); };
  /* Cambiar el propio usuario (coordinador o jefe) */
  B.changeUser = function(nuevo){
    var u = auth.currentUser, ref = db.doc("cuentas/" + u.uid);
    return db.doc("usuarios/" + nuevo).get({ source: "server" }).then(function(d){
      if (d.exists) throw { code: "usuario-tomado" };
      return ref.get();
    }).then(function(c){
      var old = c.data().usuario, b = db.batch();
      b.set(db.doc("usuarios/" + nuevo), { email: u.email });
      b.update(ref, { usuario: nuevo });
      if (old) b.delete(db.doc("usuarios/" + old));
      return b.commit();
    });
  };

  /* ---------- Cuentas (solo Soporte) ---------- */
  B.listAccounts = function(){
    return db.collection("cuentas").get().then(function(s){
      return s.docs.filter(function(d){ return !d.data().reemplazada; }).map(function(d){ var a = d.data(); return { uid: d.id, user: a.usuario, name: a.nombre, role: a.rol, off: !a.activo, cargo: a.cargo || "", lugar: a.lugar || "" }; });
    });
  };
  var second = null;
  B.createAccount = function(o){
    // Se usa una segunda conexión para crear la cuenta sin cerrar la sesión de Soporte.
    if (!second) second = firebase.initializeApp(cfg, "crear-cuentas");
    var a2 = second.auth(), mail = email(o.user);
    if (protegida(o.user)) return Promise.reject({ code: "auth/email-already-in-use" });
    return db.doc("usuarios/" + o.user).get({ source: "server" }).then(function(d){
      if (d.exists) throw { code: "auth/email-already-in-use" };
      // Si el usuario fue borrado antes, su acceso viejo sigue en Firebase: se crea uno nuevo con otro correo interno.
      return a2.createUserWithEmailAndPassword(mail, o.pass).catch(function(e){
        if (e && e.code === "auth/email-already-in-use") { mail = o.user + ".r" + Date.now().toString(36) + DOMAIN; return a2.createUserWithEmailAndPassword(mail, o.pass); }
        throw e;
      });
    }).then(function(c){
      var uid = c.user.uid;
      return a2.signOut().then(function(){
        var b = db.batch();
        function mk(conClave){
          var b = db.batch();
          b.set(db.doc("cuentas/" + uid), { usuario: o.user, nombre: o.name, rol: o.role, cargo: o.cargo || "", lugar: o.lugar || "", activo: true, creado: ts() });
          b.set(db.doc("usuarios/" + o.user), { email: mail });
          if (conClave) b.set(db.doc("claves/" + uid), { clave: o.pass });
          return b.commit();
        }
        return mk(true).catch(function(e){ if (noPerm(e)) return mk(false); throw e; });
      });
    });
  };
  /* Clave nueva generada por Soporte: se crea un acceso nuevo para el mismo usuario y el anterior queda sin efecto,
     así se cierran todas las sesiones abiertas con la clave vieja. */
  B.resetPassword = function(uid, pass){
    if (!second) second = firebase.initializeApp(cfg, "crear-cuentas");
    var a2 = second.auth(), old;
    return db.doc("cuentas/" + uid).get().then(function(d){
      if (!d.exists) throw { code: "not-found" };
      old = d.data();
      if (protegida(old.usuario)) throw { code: "permission-denied" };
      var mail = old.usuario + ".r" + Date.now().toString(36) + DOMAIN;
      return a2.createUserWithEmailAndPassword(mail, pass).then(function(c){ return a2.signOut().then(function(){ return { uid: c.user.uid, mail: mail }; }); });
    }).then(function(n){
      return db.collection("cuentas/" + uid + "/dispositivos").get().then(function(s){
        var b = db.batch();
        b.set(db.doc("cuentas/" + n.uid), { usuario: old.usuario, nombre: old.nombre, rol: old.rol, cargo: old.cargo || "", lugar: old.lugar || "", activo: true, creado: ts() });
        b.set(db.doc("usuarios/" + old.usuario), { email: n.mail, uid: n.uid });
        b.set(db.doc("cuentas/" + uid), { usuario: old.usuario, nombre: old.nombre, rol: old.rol, activo: false, reemplazada: true });
        s.docs.forEach(function(x){ b.delete(x.ref); });
        var b2 = db.batch(); b2.set(db.doc("claves/" + n.uid), { clave: pass }); b2.delete(db.doc("claves/" + uid));
        return b.commit().then(function(){ return b2.commit().catch(function(){}); }).then(function(){ return n.uid; });
      });
    });
  };
  B.getClaves = function(){
    return db.collection("claves").get().then(function(s){ var m = {}; s.docs.forEach(function(d){ m[d.id] = d.data().clave; }); return m; }, function(){ return {}; });
  };
  B.updateAccount = function(uid, o){
    return db.doc("cuentas/" + uid).get().then(function(d){
      if (d.exists && protegida(d.data().usuario)) throw { code: "permission-denied" };
      return db.doc("cuentas/" + uid).update({ nombre: o.name, rol: o.role, cargo: o.cargo || "", lugar: o.lugar || "", activo: !o.off });
    });
  };
  B.deleteAccount = function(uid){
    return db.collection("cuentas/" + uid + "/dispositivos").get().then(function(s){
      return db.doc("cuentas/" + uid).get().then(function(c){
        if (c.exists && protegida(c.data().usuario)) throw { code: "permission-denied" };
        var b = db.batch(); s.docs.forEach(function(d){ b.delete(d.ref); }); b.delete(db.doc("cuentas/" + uid));
        if (c.exists && c.data().usuario) b.delete(db.doc("usuarios/" + c.data().usuario));
        return b.commit().then(function(){ return db.doc("claves/" + uid).delete().catch(function(){}); });
      });
    });
  };
  function devConv(d){ var x = d.data(); return { id: d.id, uid: d.ref.parent.parent.id, tipo: x.tipo || "Dispositivo", detalle: x.detalle || "", version: x.version || 0,
    enLinea: !!x.enLinea, inicio: x.inicio && x.inicio.toDate ? x.inicio.toDate().getTime() : 0, ultimoUso: x.ultimoUso && x.ultimoUso.toDate ? x.ultimoUso.toDate().getTime() : 0, desplazo: x.desplazo || "" }; }
  B.listDevices = function(){ return db.collectionGroup("dispositivos").get().then(function(s){ return s.docs.map(devConv); }); };
  B.closeDevice = function(uid, id){ return db.doc("cuentas/" + uid + "/dispositivos/" + id).delete(); };
  B.closeAllDevices = function(uid){
    return db.collection("cuentas/" + uid + "/dispositivos").get().then(function(s){ var b = db.batch(); s.docs.forEach(function(d){ b.delete(d.ref); }); return b.commit(); });
  };

  /* ---------- Funciones del celular ---------- */
  var Seguridad = plugin("Seguridad"), Share = plugin("Share"), Files = plugin("Filesystem"), Local = plugin("LocalNotifications");
  B.protectScreen = function(on){ if (Seguridad) { try { (on ? Seguridad.bloquear() : Seguridad.permitir()).catch(function(){}); } catch(e) {} } };
  B.askNotifications = function(){
    if (Local) { try { Local.requestPermissions().catch(function(){}); } catch(e) {} }
  };
  // En la página web las notificaciones salen por el service worker (así funcionan en Android y en iPhone instalada)
  var swReg = null;
  if (!Local && "serviceWorker" in navigator) { navigator.serviceWorker.register("sw.js").then(function(r){ swReg = r; }).catch(function(){}); }
  B.notifState = function(){ if (Local) return "app"; if (!("Notification" in window)) return "no"; return Notification.permission; };
  B.askWebNotif = function(){ if (!("Notification" in window)) return Promise.resolve("no"); return Promise.resolve(Notification.requestPermission()).then(function(r){ return r || Notification.permission; }); };
  var nid = 1;
  B.localNotify = function(title, body){
    if (Local) { try { Local.schedule({ notifications: [{ id: nid++, title: title, body: body }] }).catch(function(){}); } catch(e) {} return; }
    if ("Notification" in window && Notification.permission === "granted" && document.hidden) {
      var o = { body: body, icon: "img/icono-192.png", badge: "img/icono-192.png", tag: "veto-" + Date.now() };
      if (swReg && swReg.showNotification) swReg.showNotification(title, o).catch(function(){});
      else { try { new Notification(title, o); } catch(e) {} }
    }
  };
  B.shareImage = function(dataUrl, text){
    var b64 = dataUrl.split(",")[1];
    if (Share && Files) {
      return Files.writeFile({ path: "ficha-veto.png", data: b64, directory: "CACHE" }).then(function(r){
        var o = { title: "Ficha de veto", files: [r.uri], dialogTitle: "Compartir ficha" }; if (text) o.text = text; return Share.share(o);
      });
    }
    var bin = atob(b64), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    var file = new File([arr], "ficha-veto.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { var d = { files: [file] }; if (text) d.text = text; return navigator.share(d); }
    return Promise.reject(new Error("no-share"));
  };

  /* ---------- Copia de seguridad: descarga todo en un archivo .json ---------- */
  function limpio(v){
    if (v && typeof v.toDate === "function") return v.toDate().toISOString();
    if (Array.isArray(v)) return v.map(limpio);
    if (v && typeof v === "object") { var o = {}; Object.keys(v).forEach(function(k){ o[k] = limpio(v[k]); }); return o; }
    return v;
  }
  function todo(col){ return col.get().then(function(s){ return s.docs.map(function(d){ var o = limpio(d.data()); o._id = d.id; return o; }); }); }
  B.backup = function(){
    var soy = meUser === SUPREMO, out = { app: "Squadra Vetados", fecha: new Date().toISOString() };
    return todo(db.collection("personas")).then(function(ps){
      out.personas = ps;
      return Promise.all(ps.map(function(p){ return todo(db.collection("personas/" + p._id + "/fotos")).then(function(f){ p._fotos = f; }); }));
    }).then(function(){
      return Promise.all([
        todo(db.collection("cuentas")).then(function(l){ out.cuentas = l; }),
        todo(db.collection("claves")).then(function(l){ out.claves = l; }, function(){}),
        todo(soy ? db.collection("registro") : db.collection("registro").where("oculto", "==", false)).then(function(l){ out.registro = l; }, function(){}),
        db.doc("sistema/locales").get().then(function(d){ out.locales = d.exists ? limpio(d.data()) : null; })
      ]);
    }).then(function(){
      var txt = JSON.stringify(out), nombre = "squadra-copia-" + new Date().toISOString().slice(0, 10) + ".json";
      if (Share && Files) {
        return Files.writeFile({ path: nombre, data: txt, directory: "CACHE", encoding: "utf8" }).then(function(r){
          return Share.share({ title: "Copia de seguridad", files: [r.uri], dialogTitle: "Guardar copia" });
        });
      }
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "application/json" })); a.download = nombre;
      document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    });
  };

  window.Backend = B;
})();
