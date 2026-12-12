import { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { Box, useTheme, useMediaQuery } from "@mui/material";
import { Link } from "react-router-dom";
import LogoHorizontal from "../../assets/LogoFerrequiposHorizontal.svg";
import FotoEntera from "../FotoEntera/FotoEntera";
import intercalarMarca from "../../Utils/intercalarMarca.js";
import LogoAnimado from "./LogoAnimado.jsx";

export default function EquipoImageCarousel() {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down("sm"));
  const isSm = useMediaQuery("(max-width:915px)");
  // En celular y tableta (también las anchas, que son táctiles) el carrusel es
  // una banda baja con una foto a la vez; en computador, una caja cuadrada.
  const comoAntes = useMediaQuery("(max-width:915px), (pointer: coarse)");
  const equipos = useSelector((state) => state.equipos.equipos || []);

  const images = equipos
    .filter((equipo) => equipo.images?.[0]?.url)
    .map((equipo) => ({
      url: equipo.images[0].url,
      equipoId: equipo.id,
    }));

  // Cada tres fotos entra el logo animado, una vez con el nombre y la
  // siguiente solo las iniciales. Ver intercalarMarca.
  let marcas = 0;
  const diapos = intercalarMarca(images).map((d) =>
    d.marca ? { ...d, solo: marcas++ % 2 === 1 } : d,
  );
  const extendedImages = [...diapos, diapos[0]];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);

  const containerRef = useRef();

  // El logo se queda un poco más, para que la animación se vea completa.
  const esMarca = Boolean(extendedImages[currentIndex]?.marca);
  useEffect(() => {
    if (extendedImages.length <= 1) return;

    const reloj = setTimeout(() => {
      setCurrentIndex((prevIndex) => prevIndex + 1);
      setIsTransitioning(true);
    }, esMarca ? 4000 : 3000);

    return () => clearTimeout(reloj);
  }, [currentIndex, esMarca, extendedImages.length]);

  useEffect(() => {
    if (currentIndex === extendedImages.length - 1) {
      const timeout = setTimeout(() => {
        setIsTransitioning(false);
        setCurrentIndex(0);
        requestAnimationFrame(() => {
          setIsTransitioning(true); 
        });
      }, 500); 
      return () => clearTimeout(timeout);
    }
  }, [currentIndex, extendedImages.length]);

  if (images.length === 0) return null;

  const flexDirection = isXs || isSm ? "row" : "column";
  const enFila = flexDirection === "row";

  return (
    <Box
      sx={{
        width: "100%",
        ...(comoAntes
          ? {
              maxWidth: { xs: "100%", sm: "100vw", md: "100vw", lg: "50vw" },
              height: { xs: "40vw", sm: "30vw", md: "25vw", lg: "20vw" },
              maxHeight: { xs: 200, sm: 250, md: 300, lg: 350 },
            }
          : // Computador: caja cuadrada (1:1) de todo el ancho de la barra.
            { aspectRatio: "1 / 1" }),
        // Al deslizar puede quedar una rendija de un píxel entre dos fotos:
        // en blanco no se nota.
        backgroundColor: theme.palette.common.white,
        overflow: "hidden",
        mx: "auto",
        position: "relative",
      }}
    >
      <Box
        ref={containerRef}
        sx={{
          display: "flex",
          flexDirection: flexDirection,
          transform: enFila
            ? `translateX(-${currentIndex * 100}%)`
            : `translateY(-${currentIndex * 100}%)`,
          transition: isTransitioning ? "transform 0.5s ease-in-out" : "none",
          // Fuera del flujo: las diapositivas no deben agrandar la columna.
          position: "absolute",
          top: 0,
          left: 0,
          height: "100%",
          width: "100%",
        }}
      >
        {extendedImages.map((img, i) =>
          img.marca ? (
            // El logo no lleva a ningún lado: no es un equipo.
            <Box
              key={i}
              sx={{
                flex: "0 0 100%",
                height: "100%",
                position: "relative",
                // Blanco fijo, como las fotos.
                backgroundColor: theme.palette.common.white,
              }}
            >
              <LogoAnimado
                solo={img.solo}
                activo={i === currentIndex}
              />
            </Box>
          ) : (
            <Link
              key={i}
              to={`/detail/${img.equipoId}`}
              style={{ flex: "0 0 100%", height: "100%" }}
            >
              <FotoEntera
                src={img.url}
                alt={`Equipo ${img.equipoId}`}
                // Si la foto no carga, se muestra el logo en su lugar.
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = LogoHorizontal;
                }}
                sx={{ width: "100%", height: "100%", boxSizing: "border-box", p: comoAntes ? 1 : 0 }}
              />
            </Link>
          ),
        )}
      </Box>
    </Box>
  );
}
