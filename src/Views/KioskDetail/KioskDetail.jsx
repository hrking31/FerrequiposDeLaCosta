import { Typography, Box, Divider, useMediaQuery, useTheme, Button } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import EquiposSimilares from "../../Components/EquiposSimilares/EquiposSimilares";
import { useDispatch, useSelector } from "react-redux";
import { fetchDetailData } from "../../Store/Slices/detailSlice";
import DetailGallery from "../../Components/DetailGallery/DetailGallery";
import LoadingLogo from "../../Components/LoadingLogo/LoadingLogo";
import Footer from "../../Components/Footer/Footer";
import KioskProductCardDetail from "../../Components/KioskProductCardDetail/KioskProductCardDetail.jsx";
import useSnackbar from "../../Hooks/useSnackbar";
import AppSnackbar from "../../Components/AppSnackbar/AppSnackbar";

// ⚠️ GEMELO: Detail.jsx es casi una copia de este archivo (tienda ↔ kiosco).
// Si cambias uno, revisa el otro y pásale el cambio. Diferencias a propósito: El kiosco usa KioskProductCardDetail, el botón «Ver más Equipos» en vez de ButtonContacto y «Más del catálogo» con rutaBase="/kioskdetail".
export default function KioskDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isGalleryFullscreen, setIsGalleryFullscreen] = useState(false);
  const theme = useTheme();
  const isFullScreen = useMediaQuery("(max-width:915px)");
  const isMobile = useMediaQuery("(max-width:1024px)");

  const {
    selectedEquipo: equipo,
    loading,
    error,
  } = useSelector((state) => state.equipoDetail);

  // El catálogo ya cargado en la tienda: de ahí salen «Más del catálogo». Si se
  // entra directo al detalle (sin pasar por la tienda) está vacío y la fila no
  // se muestra.
  const catalogo = useSelector((state) => state.equipos.equipos);
  // Incluye también el equipo que se está viendo: la app sirve para cualquier
  // catálogo y la lista es la misma en todos los detalles.
  const equiposSimilares = (catalogo || []).slice(0, 7);
  // En computador el contenido va alineado a la izquierda, como el título.
  const alineacion = isMobile ? "center" : "left";

  const { snackbar, showSnackbar, closeSnackbar } = useSnackbar("success");

  useEffect(() => {
    dispatch(fetchDetailData(id));
    // Al venir de «Más del catálogo» la página estaba abajo: arranca arriba.
    window.scrollTo(0, 0);
  }, [dispatch, id]);

  useEffect(() => {
    if (error) {
      showSnackbar(error, "error");
    }
  }, [error, showSnackbar]);

  if (loading || !equipo) return <LoadingLogo text="Cargando datos del equipo..." />;

  return (
    // PÁGINA CON SCROLL (2026-12-11): antes el detalle era una pantalla fija
    // (100dvh) con un scroll aparte dentro de la columna derecha, y debajo de
    // la foto quedaba un hueco. Ahora la página baja entera: la foto se queda
    // fija a la izquierda mientras el contenido corre a su lado, y el pie de
    // página va al final.
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        pt: isFullScreen ? 0 : { md: 8, lg: 9 },
        pb: isFullScreen ? { xs: 7, sm: 8 } : 0,
        boxSizing: "border-box",
        // Estilo escaparate: un resplandor suave del color de acento detrás.
        position: "relative",
        // A pantalla completa se suelta: si no, la foto queda debajo de la barra.
        isolation: isGalleryFullscreen ? "auto" : "isolate",
        "&::before": {
          content: '""',
          position: "absolute",
          inset: 0,
          zIndex: -1,
          pointerEvents: "none",
          background: `radial-gradient(circle at 24% 14%, ${alpha(theme.palette.custom.accent, 0.16)}, transparent 55%), radial-gradient(circle at 92% 88%, ${alpha(theme.palette.custom.accent, 0.08)}, transparent 50%)`,
        },
      }}
    >
      <Box
        sx={{
          flex: 1,
          width: "100%",
          maxWidth: 1440,
          mx: "auto",
          // Espacio a los lados según la pantalla: tableta vertical 7 %, girada
          // o portátil 4 %, computador grande como siempre.
          px: { xs: 0, sm: "7%", lg: "4%", xl: 2 },
          pt: { xs: 0, sm: 1, lg: 3 },
          display: "grid",
          columnGap: 5,
          rowGap: 2,
          alignItems: "start",
          // NUEVA UBICACIÓN (2026-12-11): la galería y la descripción forman la
          // columna de lectura (izquierda) y la caja de compra es la que se
          // queda fija (derecha). En pantallas angostas: foto → compra →
          // descripción.
          gridTemplateColumns: { xs: "minmax(0, 1fr)", lg: "minmax(0, 7fr) minmax(0, 5fr)" },
          gridTemplateAreas: {
            xs: '"gal" "buy" "desc"',
            lg: '"gal buy" "desc buy"',
          },
          gridTemplateRows: { lg: "auto 1fr" },
        }}
      >
        {/* El Grid de la galería se corre -16 px a la izquierda: se compensa
            para que la foto alinee con la descripción. */}
        <Box sx={{ gridArea: "gal", minWidth: 0, pl: { xs: 0, lg: 2 } }}>
          <DetailGallery
            isFullscreen={isGalleryFullscreen}
            setIsFullscreen={setIsGalleryFullscreen}
            // Flechas en las miniaturas si no entran todas, y las de la foto
            // grande solo al tocarla (ver DetailGallery).
            deLaTienda
          />
        </Box>

        {/* Caja de compra: en computador se queda a la vista al bajar. */}
        <Box
          sx={{
            gridArea: "buy",
            minWidth: 0,
            p: 2,
            display: "flex",
            flexDirection: "column",
            position: { lg: "sticky" },
            top: { lg: 72 },
            maxHeight: { lg: "calc(100vh - 88px)" },
            overflowY: { lg: "auto" },
            // Si no cabe, se baja igual, pero sin la barra a la vista.
            scrollbarWidth: "none",
            "&::-webkit-scrollbar": { display: "none" },
            // Sin tarjeta: como en el modelo Escaparate, la información va
            // directo sobre el fondo (el panel de vidrio es solo del modelo Cine).
          }}
        >
          <Typography
            variant="h4"
            sx={{
              textAlign: alineacion,
              fontWeight: 700,
              lineHeight: 1.3,
              overflowWrap: "break-word",
              wordBreak: "break-word",
              hyphens: "auto",
              whiteSpace: "pre-line",
            }}
          >
            {equipo.name}
          </Typography>

          <Divider sx={{ my: 2 }} />

          <KioskProductCardDetail product={equipo} alineacion={alineacion} />
        </Box>

        <Box sx={{ gridArea: "desc", minWidth: 0, px: 2, pt: 2, pb: 2 }}>
          <Typography
            variant="h6"
            sx={{ color: theme.palette.custom.accent, mb: 1 }}
          >
            Descripción
          </Typography>

          <Typography
            variant="body1"
            sx={{
              overflowWrap: "break-word",
              wordBreak: "break-word",
              hyphens: "auto",
              whiteSpace: "pre-line",
            }}
          >
            {equipo.description}
          </Typography>
        </Box>
      </Box>

      {/* Banda de contacto a todo el ancho. */}
      <Box
        sx={{
          width: "100%",
          maxWidth: 1440,
          mx: "auto",
          px: { xs: 1, sm: "7%", lg: "4%", xl: 2 },
          my: 3,
          boxSizing: "border-box",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            p: 3,
            borderRadius: 4,
            border: `1px solid ${theme.palette.divider}`,
            bgcolor: "background.paper",
          }}
        >
          <Typography variant="h6" sx={{ textAlign: { xs: "center", md: "left" } }}>
            Contáctenos para consultar disponibilidad, tiempos de alquiler,
            transporte y asesoría sobre el equipo ideal para tu proyecto.
          </Typography>
          <Button variant="contained" color="accent" onClick={() => navigate("/kioskhome")}>
            Ver más Equipos
          </Button>
        </Box>
      </Box>

      <EquiposSimilares equipos={equiposSimilares} rutaBase="/kioskdetail" />

      <Box sx={{ flexShrink: 0 }}>
        <Footer />
      </Box>

      <AppSnackbar snackbar={snackbar} onClose={closeSnackbar} />
    </Box>
  );
}
