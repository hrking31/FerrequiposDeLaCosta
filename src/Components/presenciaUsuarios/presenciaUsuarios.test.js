import { apagarPresencia, resumirPresencia } from "./presenciaUsuarios";

// Una luz por aparato: la persona está "en línea" si alguna está encendida.
//
// El caso que originó esto: el dueño tenía la app abierta en el móvil y en el
// computador, cerraba sesión en uno y lo veían desconectado con el otro
// todavía abierto.
const base = vi.hoisted(() => ({ set: vi.fn(() => Promise.resolve()) }));

vi.mock("firebase/database", () => ({
  ref: (_bd, ruta) => ruta,
  set: base.set,
  onValue: vi.fn(),
  onDisconnect: vi.fn(),
}));

vi.mock("../../Components/Firebase/Firebase.js", () => ({ database: {} }));
vi.mock("../../Utils/aparatos", () => ({ idDeEsteAparato: () => "movil" }));

describe("resumirPresencia", () => {
  it("en línea si ALGUNA luz está encendida", () => {
    const resumen = resumirPresencia({
      u1: {
        movil: { online: true, timestamp: 100 },
        pc: { online: false, timestamp: 200 },
      },
    });

    expect(resumen.u1.online).toBe(true);
  });

  it("desconectado solo cuando se apagan todas, con la hora más reciente", () => {
    const resumen = resumirPresencia({
      u1: {
        movil: { online: false, timestamp: 100 },
        pc: { online: false, timestamp: 300 },
      },
    });

    expect(resumen.u1).toEqual({ online: false, timestamp: 300 });
  });

  it("sigue entendiendo el formato viejo (una sola luz por persona)", () => {
    const resumen = resumirPresencia({ u1: { online: true, timestamp: 50 } });

    expect(resumen.u1).toEqual({ online: true, timestamp: 50 });
  });

  it("y la mezcla de los dos, mientras algún aparato tenga la versión anterior", () => {
    const resumen = resumirPresencia({
      u1: { online: false, timestamp: 10, movil: { online: true, timestamp: 20 } },
    });

    expect(resumen.u1).toEqual({ online: true, timestamp: 20 });
  });

  it("sin datos o con basura, no inventa a nadie", () => {
    expect(resumirPresencia(null)).toEqual({});
    expect(resumirPresencia({ u1: null, u2: "x", u3: {} })).toEqual({});
  });
});

describe("apagarPresencia", () => {
  it("apaga solo la luz de ESTE aparato", async () => {
    await apagarPresencia("u1");

    expect(base.set).toHaveBeenCalledWith(
      "usuariosConectados/u1/movil",
      expect.objectContaining({ online: false }),
    );
  });
});
