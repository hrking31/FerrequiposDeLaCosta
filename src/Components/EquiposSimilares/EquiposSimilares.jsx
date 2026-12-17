import { useCallback, useEffect, useRef, useState } from "react";
import { Box, IconButton, Typography, useTheme } from "@mui/material";
import ChevronLeft from "@mui/icons-material/ChevronLeft";
import ChevronRight from "@mui/icons-material/ChevronRight";
import { Link } from "react-router-dom";
import PropTypes from "prop-types";
import { miniaturaDe } from "../CatalogoEquipos/catalogoEquipos";
import FotoEntera from "../FotoEntera/FotoEntera";

// «MÁS DEL CATÁLOGO» (2026-12-12), con el estilo de «Artículos similares» de las
// tiendas grandes: título en negrita, tarjetas blancas de borde fino y esquinas
// casi rectas, la foto cuadrada y redondeada adentro, y solo el nombre debajo
// (la app no maneja precios ni otros datos). Fila que se desliza, con flechas
// grises a los lados cuando no caben todas.
export default function EquiposSimilares({ equipos, rutaBase = "/detail" }) {
  const theme = useTheme();
  const filaRef = useRef(null);
  const [flechas, setFlechas] = useState({ izq: false, der: false });

  const medir = useCallback(() => {
    const fila = filaRef.current;
    if (!fila) return;
    const izq = fila.scrollLeft > 1;
    const der = fila.scrollLeft + fila.clientWidth < fila.scrollWidth - 1;
    setFlechas((previa) =>
      previa.izq === izq && previa.der === der ? previa : { izq, der },
    );
  }, []);

  useEffect(() => {
    const fila = filaRef.current;
    if (!fila) return undefined;
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(fila);
    return () => observador.disconnect();
  }, [equipos.length, medir]);

  const correr = (sentido) =>
    filaRef.current?.scrollBy({
      left: sentido * filaRef.current.clientWidth * 0.8,
      behavior: "smooth",
    });

  const flecha = (sentido, etiqueta, Icono, visible) =>
    visible && (
      <IconButton
        aria-label={etiqueta}
        onClick={() => correr(sentido)}
        sx={{
          position: "absolute",
          top: "50%",
          transform: "translateY(-50%)",
          [sentido < 0 ? "left" : "right"]: 0,
          zIndex: 2,
          width: 28,
          height: 64,
          borderRadius: "14px",
          color: theme.palette.common.white,
          backgroundColor: theme.palette.custom.veloFoto,
          "&:hover": { backgroundColor: theme.palette.custom.veloFotoHover },
        }}
      >
        <Icono />
      </IconButton>
    );

  if (!equipos.length) return null;

  return (
    <Box
      sx={{ width: "100%", maxWidth: 1440, mx: "auto", px: { xs: 1, sm: "7%", lg: "4%", xl: 2 }, pb: 4 }}
    >
      <Typography
        variant="h5"
        component="h2"
        sx={{ fontWeight: 700, color: theme.palette.text.primary, mb: 1.5, pl: 1 }}
      >
        Más del catálogo
      </Typography>

      <Box sx={{ position: "relative" }}>
        {flecha(-1, "Ver anteriores", ChevronLeft, flechas.izq)}
        {flecha(1, "Ver siguientes", ChevronRight, flechas.der)}

        <Box
          ref={filaRef}
          onScroll={medir}
          sx={{
            display: "flex",
            gap: 1.5,
            overflowX: "auto",
            scrollSnapType: "x mandatory",
            pb: 1,
            // Centradas si sobra espacio; si no caben, arrancan a la izquierda
            // y se deslizan (con justify-content se cortaría el inicio).
            "& > :first-of-type": { ml: "auto" },
            "& > :last-of-type": { mr: "auto" },
            scrollbarWidth: "none",
            "&::-webkit-scrollbar": { display: "none" },
          }}
        >
          {equipos.map((equipo) => {
            const nombre = (equipo.name || "").split("\n")[0];
            return (
              <Box
                key={equipo.id}
                component={Link}
                to={`${rutaBase}/${equipo.id}`}
                aria-label={nombre}
                sx={{
                  display: "block",
                  // Es un enlace: sin subrayado ni el color morado de «visitado».
                  textDecoration: "none",
                  color: "inherit",
                  flex: { xs: "0 0 40%", sm: "0 0 26%", md: "0 0 190px", lg: "1 1 0" },
                  // En computador grande se ajustan para caber las 7 sin deslizar.
                  maxWidth: { lg: 190 },
                  minWidth: 0,
                  scrollSnapAlign: "start",
                  p: { xs: 1.25, md: 2 },
                  borderRadius: "4px",
                  border: `1px solid ${theme.palette.divider}`,
                  backgroundColor: theme.palette.background.paper,
                  transition: "box-shadow 0.2s, border-color 0.2s",
                  "&:hover": {
                    borderColor: theme.palette.custom.accent,
                    boxShadow: "0 6px 18px -8px rgba(0,0,0,0.5)",
                  },
                }}
              >
                <FotoEntera
                  src={
                    equipo.images && equipo.images.length > 0
                      ? miniaturaDe(equipo.images[0])
                      : "default-image-url.jpg"
                  }
                  alt={nombre}
                  sx={{
                    width: "100%",
                    aspectRatio: "1 / 1",
                    borderRadius: "10px",
                    mb: 1.25,
                  }}
                />
                <Typography
                  variant="body2"
                  sx={{
                    lineHeight: 1.35,
                    overflowWrap: "anywhere",
                    color: theme.palette.text.primary,
                  }}
                >
                  {nombre}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}

EquiposSimilares.propTypes = {
  // Adónde lleva cada tarjeta: "/detail" en la tienda, "/kioskdetail" en el kiosco.
  rutaBase: PropTypes.string,
  equipos: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      name: PropTypes.string,
      images: PropTypes.array,
    }),
  ).isRequired,
};
