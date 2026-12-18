// Las notificaciones que llegan con la app CERRADA.
//
// La campanita que ya existe solo suena si alguien tiene la app abierta. Esto
// es lo otro: el servidor le manda el aviso al teléfono aunque la app esté
// cerrada, como hace WhatsApp.
//
// CÓMO FUNCIONA, EN CORTO
//
//   1. La persona toca "Activar" una vez. El navegador le pregunta si permite
//      notificaciones (eso lo pregunta el navegador, no la app).
//   2. Si acepta, el navegador entrega una "dirección" única de ESE aparato.
//   3. Esa dirección se guarda en la ficha del usuario (`avisosTokens`), y el
//      servidor le manda ahí los avisos.
//
// Cada aparato tiene la suya, por eso es una lista: la misma persona puede
// tener el móvil y el computador de la oficina.
//
// EL BOTÓN NO SE FÍA DE LO QUE GUARDÓ EL NAVEGADOR (2026-12-18)
//
// Antes se daba por activado si el permiso estaba dado y el aparato tenía una
// dirección guardada acá. Pero el servidor puede haberla borrado de la ficha
// (app reinstalada, dirección vencida) y entonces el botón desaparecía y no
// llegaba nada, sin que nadie se enterara. Ahora `revisarRegistro` pregunta a
// la ficha y, si falta, la repara sola: el permiso ya estaba dado, así que no
// hay nada nuevo que pedirle a la persona.
//
// DOS COSAS QUE CONVIENE SABER ANTES DE PERSEGUIR UN FANTASMA
//
//   · En iPhone esto SOLO funciona con la app instalada en la pantalla de
//     inicio (iOS 16.4 o más nuevo). Abierta en Safari, el navegador dice que
//     no soporta avisos, y es cierto.
//   · El sonido lo pone el sistema operativo, no la app. No se puede usar la
//     campana propia (notification.mp3); esa es solo para la app abierta.
import {
  deleteToken,
  getMessaging,
  getToken,
  isSupported,
} from "firebase/messaging";
import { arrayRemove, arrayUnion, doc, getDoc, updateDoc } from "firebase/firestore";
import { app, db, LLAVE_AVISOS } from "../Components/Firebase/Firebase";

// El ayudante que recibe los avisos con la app cerrada. Se registra en su
// propio rincón para no pelearse con el de la PWA, que vive en la raíz.
const RUTA_AYUDANTE = "/firebase-messaging-sw.js";
const RINCON_AYUDANTE = "/firebase-cloud-messaging-push-scope";

// Lo que este aparato tiene registrado: su dirección y de QUIÉN es.
//
// El uid importa: si en el mismo equipo entra otra persona, el aparato ya está
// registrado pero los avisos irían a la ficha del anterior. Guardando el uid,
// la app sabe que a esta persona todavía le falta activarlos acá.
const CLAVE_LOCAL = "avisos_token";

const leerRegistroLocal = () => {
  const guardado = localStorage.getItem(CLAVE_LOCAL);
  if (!guardado) return null;

  try {
    const registro = JSON.parse(guardado);
    return registro?.token ? registro : null;
  } catch {
    // Formato viejo: solo el token, sin dueño. Vale igual —era de quien estaba
    // usando el equipo— y se actualiza sola la próxima vez que se active.
    return { token: guardado, uid: null };
  }
};

/**
 * Las palabras con que se nombra este aparato en los textos: "este móvil" en
 * un celular o tableta, "este computador" en lo demás. Así la persona lee
 * siempre lo que de verdad tiene en la mano.
 */
export const palabrasDelAparato = () => {
  const esMovil = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");

  return esMovil
    ? { esMovil, este: "este móvil", El: "El móvil", otros: "Tu computador u otros móviles" }
    : { esMovil, este: "este computador", El: "El computador", otros: "Tu móvil u otros computadores" };
};

/**
 * Si el navegador puede recibir avisos. Da `false` en Safari sin instalar la
 * app y en navegadores viejos; la campana no debe mostrarse ahí.
 */
export const avisosSoportados = async () => {
  try {
    return (await isSupported()) && "Notification" in window;
  } catch {
    return false;
  }
};

/**
 * En qué punto está este aparato para esta persona, MIRANDO SOLO LO QUE HAY
 * GUARDADO ACÁ (no habla con el servidor; para eso está `revisarRegistro`):
 *
 *   "activados"  — el permiso está dado y este aparato tiene su dirección
 *   "sin activar" — nunca se activaron en este aparato, o los activó otra
 *                  persona en este mismo equipo
 *   "bloqueados" — dijo que no. El navegador NO deja volver a preguntar: hay
 *                  que habilitarlo a mano en su configuración.
 *
 * @param {string} uid Quién está usando la app ahora.
 * @return {string} El estado.
 */
export const estadoAvisos = (uid) => {
  if (!("Notification" in window)) return "sin soporte";
  if (Notification.permission === "denied") return "bloqueados";

  const registro = leerRegistroLocal();
  const esDeEstaPersona = registro && (!registro.uid || !uid || registro.uid === uid);

  if (Notification.permission === "granted" && esDeEstaPersona) return "activados";

  return "sin activar";
};

const registrarAyudante = () =>
  navigator.serviceWorker.register(RUTA_AYUDANTE, { scope: RINCON_AYUDANTE });

// La dirección de ESTE aparato, tal como la da el navegador hoy.
const pedirDireccion = async () => {
  const ayudante = await registrarAyudante();
  return getToken(getMessaging(app), {
    vapidKey: LLAVE_AVISOS,
    serviceWorkerRegistration: ayudante,
  });
};

// Anota la dirección en la ficha y en este aparato. Si cambió respecto a la que
// había, saca la vieja para que no quede una muerta.
const guardarDireccion = async (uid, token, anterior) => {
  // arrayUnion no repite: activar dos veces en el mismo equipo no deja dos
  // direcciones iguales ni manda el aviso por duplicado.
  await updateDoc(doc(db, "users", uid), { avisosTokens: arrayUnion(token) });
  // Se guarda con el uid: así, si mañana entra otra persona en este mismo
  // equipo, la app sabe que a ella todavía le falta activarlos.
  localStorage.setItem(CLAVE_LOCAL, JSON.stringify({ uid, token }));

  if (anterior && anterior !== token) {
    await updateDoc(doc(db, "users", uid), { avisosTokens: arrayRemove(anterior) }).catch(
      () => {},
    );
  }
};

/**
 * Le pide al navegador que revise si hay una versión nueva del ayudante.
 *
 * Hace falta porque el navegador NO lo revisa solo: lo hace cuando alguien
 * vuelve a registrarlo, o una vez al día. Sin esto, un cambio desplegado —el
 * texto de un aviso, el ícono— puede tardar días en llegar a un teléfono que
 * ya lo tenía activado.
 *
 * Se llama al abrir la app, y no hace nada si este aparato no tiene avisos.
 */
export const revisarAyudante = async (uid) => {
  if (estadoAvisos(uid) !== "activados") return;

  try {
    const ayudante = await registrarAyudante();
    await ayudante.update();
  } catch {
    // Que no se pueda revisar no rompe nada: sigue andando la versión que haya.
  }
};

/**
 * El estado REAL de las notificaciones en este aparato, comprobado contra la
 * ficha de la persona:
 *
 *   "activadas"    — llegan: la ficha tiene la dirección de este aparato
 *   "desactivadas" — nunca se activaron acá, o se desactivaron
 *   "bloqueadas"   — el navegador no las deja (la persona dijo que no)
 *   "sin internet" — no se pudo comprobar; se vuelve a intentar al volver
 *   "sin soporte"  — este navegador no puede (Safari sin instalar la app)
 *
 * Si el permiso está dado pero la ficha perdió la dirección, la repara acá
 * mismo, sin pedir nada.
 */
export const revisarRegistro = async (uid) => {
  if (!uid || !(await avisosSoportados())) return "sin soporte";

  const local = estadoAvisos(uid);
  if (local === "bloqueados") return "bloqueadas";
  if (local !== "activados") return "desactivadas";

  const registro = leerRegistroLocal();

  try {
    const ficha = await getDoc(doc(db, "users", uid));
    const direcciones = ficha.data()?.avisosTokens;
    if (Array.isArray(direcciones) && direcciones.includes(registro.token)) return "activadas";
  } catch {
    return "sin internet";
  }

  // El permiso está dado pero la ficha no tiene este aparato: se repara.
  try {
    const token = await pedirDireccion();
    if (!token) return "desactivadas";

    await guardarDireccion(uid, token, registro.token);
    return "activadas";
  } catch (error) {
    console.error("No se pudo reparar el registro de las notificaciones:", error);
    return "sin internet";
  }
};

/**
 * Pide el permiso, consigue la dirección de este aparato y la guarda en la
 * ficha del usuario.
 *
 * Devuelve `{ ok, mensaje }` con un texto ya listo para mostrarle a la persona:
 * las razones por las que esto falla son todas cosas que ella tiene que
 * entender (dijo que no, el navegador no puede, se cayó internet).
 */
export const activarAvisos = async (uid) => {
  const palabras = palabrasDelAparato();

  if (!uid) return { ok: false, mensaje: "Inicia sesión para activar las notificaciones." };

  if (!(await avisosSoportados())) {
    return {
      ok: false,
      mensaje:
        "Este navegador no puede recibir notificaciones. En iPhone, instala la app en la pantalla de inicio.",
    };
  }

  const permiso = await Notification.requestPermission();

  if (permiso === "denied") {
    return {
      ok: false,
      mensaje: palabras.esMovil
        ? "Las notificaciones quedaron bloqueadas. Actívalas en Ajustes → Apps → Personal → Notificaciones."
        : "Las notificaciones quedaron bloqueadas. Actívalas en la configuración del navegador, en los permisos de este sitio.",
    };
  }

  if (permiso !== "granted") {
    return { ok: false, mensaje: "Quedó sin activar. Puedes intentarlo de nuevo cuando quieras." };
  }

  try {
    const token = await pedirDireccion();

    if (!token) {
      return { ok: false, mensaje: "No se pudo activar. Intenta de nuevo." };
    }

    await guardarDireccion(uid, token, leerRegistroLocal()?.token);

    return { ok: true, mensaje: `Listo: ${palabras.este} recibirá las notificaciones.` };
  } catch (error) {
    console.error("No se pudieron activar las notificaciones:", error);
    return {
      ok: false,
      mensaje: "No se pudieron activar las notificaciones. Revisa tu internet e intenta de nuevo.",
    };
  }
};

/**
 * Deja de mandarle notificaciones a ESTE aparato: saca su dirección de la ficha
 * y la da de baja en el navegador. Los demás aparatos de la persona no cambian.
 *
 * Primero se saca de la ficha (así el servidor ya no le manda nada) y solo si
 * eso salió bien se borra lo de acá: si se cayó el internet a la mitad, el
 * aparato sigue como estaba y la persona puede volver a intentarlo.
 */
export const desactivarAvisos = async (uid) => {
  const palabras = palabrasDelAparato();
  const registro = leerRegistroLocal();

  try {
    if (registro?.token && uid) {
      await updateDoc(doc(db, "users", uid), { avisosTokens: arrayRemove(registro.token) });
    }
  } catch (error) {
    console.error("No se pudieron desactivar las notificaciones:", error);
    return {
      ok: false,
      mensaje: "No se pudo desactivar. Revisa tu internet e intenta de nuevo.",
    };
  }

  try {
    await deleteToken(getMessaging(app));
  } catch {
    // Ya no está en la ficha: aunque el navegador no la dé de baja, no llega nada.
  }
  localStorage.removeItem(CLAVE_LOCAL);

  return { ok: true, mensaje: `Listo: ${palabras.este} ya no recibirá notificaciones.` };
};
