import {
  estadoAvisos,
  activarAvisos,
  desactivarAvisos,
  palabrasDelAparato,
  revisarRegistro,
} from "./avisos";

// Los avisos que llegan con la app cerrada. Lo que se puede probar sin un
// navegador de verdad es la parte que decide: en qué estado está este aparato y
// qué se le dice a la persona cuando algo no se puede.
//
// Esa segunda parte importa más de lo que parece. Cuando alguien dice "no me
// llegan los avisos", casi siempre es una de tres cosas —los bloqueó, está en
// Safari sin instalar la app, o no inició sesión—, y el mensaje tiene que
// decírselo en castellano en vez de dejarlo adivinando.
const mensajeria = vi.hoisted(() => ({
  soportado: vi.fn(() => Promise.resolve(true)),
  getToken: vi.fn(() => Promise.resolve("token-de-este-equipo")),
  deleteToken: vi.fn(() => Promise.resolve()),
}));

vi.mock("firebase/messaging", () => ({
  isSupported: mensajeria.soportado,
  getMessaging: () => ({}),
  getToken: mensajeria.getToken,
  deleteToken: mensajeria.deleteToken,
}));

vi.mock("../Components/Firebase/Firebase", () => ({
  app: {},
  db: {},
  LLAVE_AVISOS: "llave-de-prueba",
}));

// Lo que hay en la nube: la ficha de la persona y lo que se le escribe.
const nube = vi.hoisted(() => ({
  ficha: vi.fn(),
  actualizar: vi.fn(() => Promise.resolve()),
}));

vi.mock("firebase/firestore", () => ({
  doc: (_db, ...partes) => partes.join("/"),
  getDoc: nube.ficha,
  updateDoc: nube.actualizar,
  arrayUnion: (...valores) => ({ union: valores }),
  arrayRemove: (...valores) => ({ remove: valores }),
}));

// Deja el navegador simulado en un estado concreto: qué respondió la persona al
// permiso y si este aparato ya estaba registrado.
const navegadorCon = ({ permiso, registradoPor = null }) => {
  window.Notification = { permission: permiso, requestPermission: vi.fn() };
  if (registradoPor) {
    localStorage.setItem(
      "avisos_token",
      JSON.stringify({ uid: registradoPor, token: "token-de-este-equipo" }),
    );
  }
};

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  mensajeria.soportado.mockResolvedValue(true);
});

describe("estadoAvisos", () => {
  it("dice que están activados cuando este aparato ya está registrado", () => {
    navegadorCon({ permiso: "granted", registradoPor: "u1" });

    expect(estadoAvisos("u1")).toBe("activados");
  });

  it("si en este equipo entra OTRA persona, a ella le falta activarlos", () => {
    // El aparato está registrado, pero a nombre del anterior: los avisos irían
    // a su ficha, no a la de quien está usando la app ahora.
    navegadorCon({ permiso: "granted", registradoPor: "u1" });

    expect(estadoAvisos("u2")).toBe("sin activar");
  });

  it("un registro del formato viejo (sin dueño) sigue valiendo", () => {
    // Los que ya lo tenían activado antes de guardar el uid no deben ver el
    // botón de nuevo sin motivo.
    window.Notification = { permission: "granted", requestPermission: vi.fn() };
    localStorage.setItem("avisos_token", "token-de-este-equipo");

    expect(estadoAvisos("u1")).toBe("activados");
  });

  it("con el permiso dado pero sin registrar acá, todavía no están", () => {
    // Pasa cuando la persona los activó en su celular y abre el computador: el
    // permiso es del navegador, el registro es de cada aparato.
    navegadorCon({ permiso: "granted" });

    expect(estadoAvisos("u1")).toBe("sin activar");
  });

  it("reconoce cuando la persona los bloqueó", () => {
    navegadorCon({ permiso: "denied" });

    expect(estadoAvisos("u1")).toBe("bloqueados");
  });

  it("y cuando nunca se le preguntó", () => {
    navegadorCon({ permiso: "default" });

    expect(estadoAvisos("u1")).toBe("sin activar");
  });
});

describe("activarAvisos — cuando no se puede, lo explica", () => {
  it("sin sesión iniciada no hace nada", async () => {
    navegadorCon({ permiso: "default" });

    const resultado = await activarAvisos(undefined);

    expect(resultado.ok).toBe(false);
    expect(resultado.mensaje).toMatch(/Inicia sesión/);
    expect(mensajeria.getToken).not.toHaveBeenCalled();
  });

  it("en un navegador que no puede, nombra el caso del iPhone", async () => {
    // Es el reclamo más frecuente: en iPhone hay que instalar la app en la
    // pantalla de inicio; abierta en Safari no hay avisos posibles.
    mensajeria.soportado.mockResolvedValue(false);
    navegadorCon({ permiso: "default" });

    const resultado = await activarAvisos("u1");

    expect(resultado.ok).toBe(false);
    expect(resultado.mensaje).toMatch(/iPhone/);
    expect(mensajeria.getToken).not.toHaveBeenCalled();
  });

  it("si la persona dice que no, avisa que hay que habilitarlos a mano", async () => {
    // El navegador no vuelve a preguntar nunca más: sin esta explicación, la
    // persona toca el botón una y otra vez sin entender por qué no pasa nada.
    navegadorCon({ permiso: "default" });
    window.Notification.requestPermission = vi.fn(() => Promise.resolve("denied"));

    const resultado = await activarAvisos("u1");

    expect(resultado.ok).toBe(false);
    expect(resultado.mensaje).toMatch(/configuración del navegador/);
    expect(mensajeria.getToken).not.toHaveBeenCalled();
  });
});

describe("activarAvisos — cuando sí se puede", () => {
  it("registra este aparato y lo recuerda", async () => {
    navegadorCon({ permiso: "default" });
    window.Notification.requestPermission = vi.fn(() => Promise.resolve("granted"));
    navigator.serviceWorker = { register: vi.fn(() => Promise.resolve({})) };

    const resultado = await activarAvisos("u1");

    expect(resultado.ok).toBe(true);
    expect(mensajeria.getToken).toHaveBeenCalled();
    // Queda anotado cuál es el de este aparato, para poder darlo de baja
    // después sin tocar los de los demás.
    expect(JSON.parse(localStorage.getItem("avisos_token"))).toEqual({
      uid: "u1",
      token: "token-de-este-equipo",
    });
  });
});

// La ficha de la persona tal como la devuelve Firestore.
const fichaCon = (avisosTokens) => ({ data: () => ({ avisosTokens }) });

describe("revisarRegistro — el estado real, comprobado contra la ficha", () => {
  beforeEach(() => {
    navigator.serviceWorker = { register: vi.fn(() => Promise.resolve({})) };
  });

  it("activadas cuando la ficha tiene la dirección de este aparato", async () => {
    navegadorCon({ permiso: "granted", registradoPor: "u1" });
    nube.ficha.mockResolvedValue(fichaCon(["token-de-este-equipo", "otro"]));

    expect(await revisarRegistro("u1")).toBe("activadas");
    expect(nube.actualizar).not.toHaveBeenCalled();
  });

  it("si el permiso está dado pero la ficha perdió este aparato, lo repara solo", async () => {
    // Es lo que le pasó al dueño: el botón se había ocultado y no llegaba nada.
    navegadorCon({ permiso: "granted", registradoPor: "u1" });
    nube.ficha.mockResolvedValue(fichaCon(["de-otro-aparato"]));

    expect(await revisarRegistro("u1")).toBe("activadas");
    expect(nube.actualizar).toHaveBeenCalledWith("users/u1", {
      avisosTokens: { union: ["token-de-este-equipo"] },
    });
  });

  it("si la dirección cambió, anota la nueva y saca la vieja", async () => {
    navegadorCon({ permiso: "granted", registradoPor: "u1" });
    localStorage.setItem("avisos_token", JSON.stringify({ uid: "u1", token: "vieja" }));
    nube.ficha.mockResolvedValue(fichaCon(["vieja-que-no-esta-aca"]));

    expect(await revisarRegistro("u1")).toBe("activadas");
    expect(nube.actualizar).toHaveBeenCalledWith("users/u1", {
      avisosTokens: { remove: ["vieja"] },
    });
    expect(JSON.parse(localStorage.getItem("avisos_token")).token).toBe("token-de-este-equipo");
  });

  it("sin internet no puede comprobar y lo dice", async () => {
    navegadorCon({ permiso: "granted", registradoPor: "u1" });
    nube.ficha.mockRejectedValue(new Error("offline"));

    expect(await revisarRegistro("u1")).toBe("sin internet");
  });

  it("si repararlo también falla, queda en sin internet", async () => {
    navegadorCon({ permiso: "granted", registradoPor: "u1" });
    nube.ficha.mockResolvedValue(fichaCon([]));
    mensajeria.getToken.mockRejectedValueOnce(new Error("sin red"));

    expect(await revisarRegistro("u1")).toBe("sin internet");
  });

  it("desactivadas cuando nunca se activaron acá (y ni pregunta a la nube)", async () => {
    navegadorCon({ permiso: "granted" });

    expect(await revisarRegistro("u1")).toBe("desactivadas");
    expect(nube.ficha).not.toHaveBeenCalled();
  });

  it("bloqueadas cuando la persona dijo que no", async () => {
    navegadorCon({ permiso: "denied" });

    expect(await revisarRegistro("u1")).toBe("bloqueadas");
  });

  it("sin soporte donde el navegador no puede", async () => {
    mensajeria.soportado.mockResolvedValue(false);
    navegadorCon({ permiso: "default" });

    expect(await revisarRegistro("u1")).toBe("sin soporte");
  });
});

describe("desactivarAvisos", () => {
  it("saca este aparato de la ficha, lo da de baja y lo olvida", async () => {
    navegadorCon({ permiso: "granted", registradoPor: "u1" });

    const resultado = await desactivarAvisos("u1");

    expect(resultado.ok).toBe(true);
    expect(nube.actualizar).toHaveBeenCalledWith("users/u1", {
      avisosTokens: { remove: ["token-de-este-equipo"] },
    });
    expect(mensajeria.deleteToken).toHaveBeenCalled();
    expect(localStorage.getItem("avisos_token")).toBeNull();
  });

  it("si se cae el internet, el aparato queda como estaba", async () => {
    navegadorCon({ permiso: "granted", registradoPor: "u1" });
    nube.actualizar.mockRejectedValueOnce(new Error("offline"));

    const resultado = await desactivarAvisos("u1");

    expect(resultado.ok).toBe(false);
    expect(localStorage.getItem("avisos_token")).not.toBeNull();
  });
});

describe("palabrasDelAparato", () => {
  it("nombra el móvil en un celular y el computador en lo demás", () => {
    expect(palabrasDelAparato().este).toBe("este computador");

    const agente = vi
      .spyOn(navigator, "userAgent", "get")
      .mockReturnValue("Mozilla/5.0 (Linux; Android 14) Chrome/120 Mobile");
    expect(palabrasDelAparato().este).toBe("este móvil");
    agente.mockRestore();
  });
});
