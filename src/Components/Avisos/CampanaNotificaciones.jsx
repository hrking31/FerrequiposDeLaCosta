import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  useTheme,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import NotificationImportantIcon from "@mui/icons-material/NotificationImportant";
import NotificationsOffIcon from "@mui/icons-material/NotificationsOff";
import NotificationsPausedIcon from "@mui/icons-material/NotificationsPaused";
import {
  activarAvisos,
  desactivarAvisos,
  palabrasDelAparato,
  revisarAyudante,
  revisarRegistro,
} from "../../Utils/avisos";
import useSnackbar from "../../Hooks/useSnackbar";
import AppSnackbar from "../AppSnackbar/AppSnackbar";

// Cómo se ve cada estado. El color y la FORMA de la campana cambian a la vez:
// quien no distingue el verde del rojo igual los reconoce por el dibujo.
const ESTADOS = {
  activadas: { Icono: NotificationsIcon, etiqueta: "Activadas" },
  desactivadas: { Icono: NotificationImportantIcon, etiqueta: "Desactivadas" },
  bloqueadas: { Icono: NotificationsOffIcon, etiqueta: "Bloqueadas" },
  "sin internet": { Icono: NotificationsPausedIcon, etiqueta: "Sin internet" },
  revisando: { Icono: NotificationsPausedIcon, etiqueta: "Revisando" },
};

const colorDelEstado = (theme, estado) =>
  ({
    activadas: theme.palette.custom.online,
    desactivadas: theme.palette.warning.main,
    bloqueadas: theme.palette.error.main,
  })[estado] || theme.palette.grey[600];

const textoDelEstado = (estado, palabras) =>
  ({
    activadas: `Te avisamos cuando llegue una solicitud nueva. Solo en ${palabras.este}.`,
    desactivadas: "Actívalas para enterarte de las solicitudes nuevas.",
    bloqueadas: palabras.esMovil
      ? "Tu móvil no deja enviar notificaciones. Actívalas en Ajustes → Apps → Personal → Notificaciones."
      : "Tu computador no deja enviar notificaciones. Actívalas en la configuración del navegador, en los permisos de este sitio.",
    "sin internet":
      "No hay internet por el momento. Cuando vuelva, revisamos el estado de tus notificaciones.",
    revisando: "Revisando el estado de tus notificaciones…",
  })[estado];

// Los diálogos viven DENTRO del recuadro de la foto, y en React un toque en
// un diálogo "sube" también a quien lo contiene (aunque se dibuje aparte).
// Sin esto, cada toque aquí abría además el diálogo de la foto.
const noSubir = (evento) => evento.stopPropagation();

/**
 * La campana de las notificaciones, pegada a la esquina de la foto del
 * encabezado. Siempre se ve (salvo donde no puede funcionar, como Safari sin
 * instalar la app) y su color dice cómo están las notificaciones EN ESTE
 * aparato. Al tocarla se abre el diálogo para verlas, activarlas o
 * desactivarlas; cada cambio pide confirmación.
 *
 * `borde` es el color del fondo donde está pegada: el anillo de la campana lo
 * usa para "recortarla" de la foto.
 */
export default function CampanaNotificaciones({ borde = "background.paper" }) {
  const theme = useTheme();
  const uid = useSelector((state) => state.user.uid);
  const [estado, setEstado] = useState("revisando");
  // null | "principal" | "activar" | "desactivar"
  const [dialogo, setDialogo] = useState(null);
  const [trabajando, setTrabajando] = useState(false);
  const { snackbar, showSnackbar, closeSnackbar } = useSnackbar();

  useEffect(() => {
    let vigente = true;

    const revisar = () =>
      revisarRegistro(uid).then((nuevo) => {
        if (!vigente) return;
        setEstado(nuevo);
        // De paso se revisa si hay una versión nueva del ayudante que recibe
        // las notificaciones: el navegador no lo hace solo.
        if (nuevo === "activadas") revisarAyudante(uid);
      });

    revisar();
    // Sin internet se vuelve a intentar solo cuando regresa.
    window.addEventListener("online", revisar);

    return () => {
      vigente = false;
      window.removeEventListener("online", revisar);
    };
  }, [uid]);

  if (!uid || estado === "sin soporte") return null;

  const { Icono, etiqueta } = ESTADOS[estado];
  const color = colorDelEstado(theme, estado);
  const contraste = theme.palette.getContrastText(color);
  const palabras = palabrasDelAparato();
  const Este = palabras.este.charAt(0).toUpperCase() + palabras.este.slice(1);

  const confirmar = async () => {
    const activando = dialogo === "activar";
    setTrabajando(true);

    const resultado = activando ? await activarAvisos(uid) : await desactivarAvisos(uid);

    setDialogo(null);
    setTrabajando(false);
    showSnackbar(resultado.mensaje, resultado.ok ? "success" : "warning");
    setEstado(await revisarRegistro(uid));
  };

  return (
    <>
      {/* El área de toque (32px) es más grande que la campana (22px) para que
          no se confunda con la foto, que también se toca. */}
      <Box
        component="button"
        type="button"
        aria-label={`Notificaciones: ${etiqueta}`}
        onClick={(evento) => {
          evento.stopPropagation();
          setDialogo("principal");
        }}
        sx={{
          position: "absolute",
          right: -10,
          bottom: -10,
          width: 32,
          height: 32,
          p: 0,
          border: 0,
          bgcolor: "transparent",
          cursor: "pointer",
          display: "grid",
          placeItems: "center",
          zIndex: 2,
        }}
      >
        <Box
          component="span"
          sx={{
            width: 22,
            height: 22,
            borderRadius: "50%",
            bgcolor: color,
            color: contraste,
            border: "2px solid",
            borderColor: borde,
            boxSizing: "border-box",
            display: "grid",
            placeItems: "center",
          }}
        >
          <Icono sx={{ fontSize: 12 }} />
        </Box>
      </Box>

      <Dialog
        open={dialogo === "principal"}
        onClose={() => setDialogo(null)}
        onClick={noSubir}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            component="span"
            sx={{
              width: 40,
              height: 40,
              borderRadius: "50%",
              bgcolor: color,
              color: contraste,
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            <Icono />
          </Box>
          <Box component="span" sx={{ minWidth: 0 }}>
            <Typography variant="h6" component="span" sx={{ display: "block", lineHeight: 1.2 }}>
              Notificaciones
            </Typography>
            <Typography variant="body2" component="span" sx={{ display: "block", color: "text.secondary" }}>
              {etiqueta}
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            {textoDelEstado(estado, palabras)}
          </Typography>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setDialogo(null)}>Cerrar</Button>
          {estado === "activadas" && (
            <Button variant="danger" onClick={() => setDialogo("desactivar")}>
              Desactivar
            </Button>
          )}
          {estado === "desactivadas" && (
            <Button variant="contained" color="accent" onClick={() => setDialogo("activar")}>
              Activar
            </Button>
          )}
        </DialogActions>
      </Dialog>

      <Dialog
        open={dialogo === "activar" || dialogo === "desactivar"}
        onClose={() => !trabajando && setDialogo(null)}
        onClick={noSubir}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>
          {dialogo === "activar" ? "¿Activar notificaciones?" : "¿Desactivar notificaciones?"}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            {dialogo === "activar"
              ? `Te llegará un aviso cuando entre una solicitud nueva. ${palabras.El} te pedirá permiso.`
              : `${Este} ya no recibirá notificaciones de solicitudes nuevas. ${palabras.otros} no cambian. Puedes volver a activarlas cuando quieras.`}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setDialogo(null)} disabled={trabajando}>
            Cancelar
          </Button>
          <Button
            variant={dialogo === "activar" ? "contained" : "danger"}
            color={dialogo === "activar" ? "accent" : undefined}
            onClick={confirmar}
            disabled={trabajando}
          >
            {dialogo === "activar" ? "Activar" : "Desactivar"}
          </Button>
        </DialogActions>
      </Dialog>

      <AppSnackbar snackbar={snackbar} onClose={closeSnackbar} />
    </>
  );
}

CampanaNotificaciones.propTypes = {
  borde: PropTypes.string,
};
