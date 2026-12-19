import { screen, waitFor } from "@testing-library/react";
import { renderConProviders } from "../../test/utils";
import HeaderUsuario from "./HeaderUsuario";

// TERMINAR TURNO = DEVOLVER EL CARNÉ (2026-11-07). El encabezado ya no lleva
// botón de cerrar sesión en ninguna pantalla: le quitaba lo lindo. La sesión
// se cierra solo desde el menú, tocando el carné (`conSalida`): pregunta
// primero y después la cinta se lleva el carné. En las pruebas no hay dibujo
// de verdad, así que la salida termina enseguida y cierra la sesión.
vi.mock("../Firebase/Firebase", () => ({ auth: {}, db: {}, storage: {} }));
const sesion = vi.hoisted(() => ({ logout: vi.fn() }));
vi.mock("../../Context/useAuth", () => ({ useAuth: () => sesion }));

// La campana de las notificaciones: sus diálogos viven dentro del recuadro de
// la foto, así que un toque ahí NO debe abrir además el diálogo de la foto.
vi.mock("../../Utils/avisos", () => ({
  revisarRegistro: vi.fn(() => Promise.resolve("activadas")),
  revisarAyudante: vi.fn(),
  activarAvisos: vi.fn(),
  desactivarAvisos: vi.fn(() => Promise.resolve({ ok: true, mensaje: "Listo" })),
  palabrasDelAparato: () => ({ esMovil: true, este: "este móvil", El: "El móvil", otros: "Tu computador u otros móviles" }),
}));

const datos = { name: "Ana", role: "administrador", vista: "Menú" };

beforeEach(() => sesion.logout.mockClear());

describe.each([
  ["celular", true],
  ["computador", false],
])("HeaderUsuario en %s", (_forma, compacto) => {
  it("fuera del menú no hay cómo salir: solo el carné como marca", () => {
    renderConProviders(<HeaderUsuario {...datos} compacto={compacto} conLogo />);

    expect(screen.getByRole("img", { name: "Ferrequipos Personal" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /cerrar sesión|terminar turno/i })).not.toBeInTheDocument();
  });

  it("en el menú, el carné pregunta antes y luego cierra la sesión", async () => {
    const { usuario } = renderConProviders(
      <HeaderUsuario {...datos} compacto={compacto} conLogo conSalida />,
    );

    await usuario.click(screen.getByRole("button", { name: "Terminar turno" }));
    expect(screen.getByText("¿Terminar turno?")).toBeInTheDocument();
    expect(sesion.logout).not.toHaveBeenCalled();

    await usuario.click(screen.getByRole("button", { name: "Cerrar sesión" }));

    expect(sesion.logout).toHaveBeenCalledTimes(1);
  });

  it("«Seguir trabajando» no cierra nada", async () => {
    const { usuario } = renderConProviders(
      <HeaderUsuario {...datos} compacto={compacto} conLogo conSalida />,
    );

    await usuario.click(screen.getByRole("button", { name: "Terminar turno" }));
    await usuario.click(screen.getByRole("button", { name: "Seguir trabajando" }));

    expect(sesion.logout).not.toHaveBeenCalled();
  });
});

describe("La campana de las notificaciones", () => {
  it("al tocarla y confirmar, no se abre el diálogo de la foto", async () => {
    const { usuario } = renderConProviders(
      <HeaderUsuario {...datos} compacto={false} conNotificaciones />,
      { estadoInicial: { user: { uid: "u1" } } },
    );

    await usuario.click(await screen.findByRole("button", { name: /Notificaciones: Activadas/ }));
    expect(screen.queryByText("Actualizar Foto de Perfil")).not.toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Desactivar" }));
    await usuario.click(screen.getAllByRole("button", { name: "Desactivar" }).at(-1));

    await waitFor(() => expect(screen.queryByText("¿Desactivar notificaciones?")).not.toBeInTheDocument());
    expect(screen.queryByText("Actualizar Foto de Perfil")).not.toBeInTheDocument();
  });
});
