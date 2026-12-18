import { ref, set, onValue, onDisconnect } from "firebase/database";
import { database } from "../../Components/Firebase/Firebase.js";
import { idDeEsteAparato } from "../../Utils/aparatos";

// UNA LUZ POR APARATO (2026-12-18).
//
// Antes había una sola luz por persona: `usuariosConectados/{uid}`. Si abrías
// la app en el móvil y en el computador y cerrabas uno, ese apagaba la luz de
// los dos y te veían desconectado con el otro todavía abierto.
//
// Ahora cada aparato maneja la suya: `usuariosConectados/{uid}/{idAparato}`.
// La persona está "en línea" si ALGUNA está encendida (ver resumirPresencia),
// y las pantallas que muestran el punto verde no se enteran del cambio.

// Si el navegador no deja guardar el identificador del aparato (ventana
// privada), esta página usa uno propio hasta que se cierre.
const idDeEstaPagina = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const miLuz = (uid) =>
  ref(database, `usuariosConectados/${uid}/${idDeEsteAparato() ?? idDeEstaPagina}`);

export const registrarConexion = (uid) => {
  const userRef = miLuz(uid);
  const connectedRef = ref(database, ".info/connected");

  return onValue(connectedRef, (snapshot) => {
    if (!snapshot.val()) return;

    onDisconnect(userRef)
      .set({
        online: false,
        timestamp: Date.now(),
      })
      .then(() =>
        set(userRef, {
          online: true,
          timestamp: Date.now(),
        }),
      )
      .catch((error) => {
        console.error(
          "Error crítico de seguridad en RTDB (Reglas bloqueadas):",
          error,
        );
      });
  });
};

// Apaga la luz de ESTE aparato (al cerrar sesión). La de los demás no se toca.
export const apagarPresencia = (uid) =>
  set(miLuz(uid), { online: false, timestamp: Date.now() });

// Junta las luces de cada aparato en una sola respuesta por persona, con la
// forma de siempre: { [uid]: { online, timestamp } }.
//
//   · en línea  → alguna de sus luces está encendida
//   · timestamp → el más reciente de todos (para "desconectado desde hace…")
//
// También entiende el formato viejo (la luz suelta con online/timestamp en la
// misma persona) y la mezcla de los dos, que se ve mientras algún aparato
// siga con la versión anterior de la app.
export const resumirPresencia = (datos) => {
  const resumen = {};

  Object.entries(datos || {}).forEach(([uid, valor]) => {
    if (!valor || typeof valor !== "object") return;

    const luces = [];
    if (typeof valor.online === "boolean") luces.push(valor);
    Object.entries(valor).forEach(([clave, luz]) => {
      if (clave === "online" || clave === "timestamp") return;
      if (luz && typeof luz === "object") luces.push(luz);
    });
    if (luces.length === 0) return;

    const ultimo = Math.max(0, ...luces.map((luz) => Number(luz.timestamp) || 0));
    resumen[uid] = {
      online: luces.some((luz) => luz.online === true),
      ...(ultimo > 0 && { timestamp: ultimo }),
    };
  });

  return resumen;
};
