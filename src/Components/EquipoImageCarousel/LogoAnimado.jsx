import { useEffect, useState } from "react";
import { Box } from "@mui/material";
import PropTypes from "prop-types";
// El mismo logo animado de la portada de GitHub: no hay una copia del dibujo.
import dibujo from "../../../docs/logo/logo-claro.svg?raw";

// Sin el nombre: se quitan las dos piezas de las letras y se recorta a las
// iniciales.
const soloIniciales = dibujo
  .replace(/(<\/g>)[\s\S]*(<\/svg>)/, "$1$2")
  .replace('viewBox="0 0 1270 400"', 'viewBox="0 0 348.9 400"');

// Cada arranque lleva un número distinto: así el navegador lo toma como una
// imagen nueva y la animación empieza desde cero.
let vuelta = 0;
const armar = (svg) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`${svg}<!--${++vuelta}-->`)}`;

export default function LogoAnimado({ solo = false, activo }) {
  const svg = solo ? soloIniciales : dibujo;
  const [src, setSrc] = useState(() => armar(svg));

  // Vuelve a empezar cuando le toca el turno en el carrusel.
  useEffect(() => {
    if (activo) setSrc(armar(svg));
  }, [activo, svg]);

  return (
    <Box
      component="img"
      src={src}
      alt="Ferrequipos"
      // Medidas fijas dentro de la diapositiva: así se ajusta al alto y al
      // ancho, sea alargado (con nombre) o alto (solo las iniciales).
      sx={{
        position: "absolute",
        top: "15%",
        left: "10%",
        width: "80%",
        height: "70%",
        objectFit: "contain",
      }}
    />
  );
}

LogoAnimado.propTypes = {
  solo: PropTypes.bool,
  activo: PropTypes.bool,
};
