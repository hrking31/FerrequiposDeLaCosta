import { Box, Typography, useTheme } from "@mui/material";
import PropTypes from "prop-types";
import svgDelLogo from "../../assets/LogoFerrequipos.svg?raw";
import { Camion } from "../Camion/Camion.jsx";
import "./loadingLogo.css";

// EL LOGO QUE SE ARMA SOLO (pedido del dueño, 2026-11-06): la "C" azul se
// dibuja y se rellena, y la "f" roja cae, rebota y encaja. Las dos piezas se
// leen del MISMO SVG que usa toda la app —no hay una copia de los trazos acá—:
// si el logo cambia, esto cambia con él. El movimiento vive en loadingLogo.css.
const vistaDelLogo = svgDelLogo.match(/viewBox="([^"]+)"/)[1];
const [trazoC, trazoF] = [
  ...svgDelLogo.matchAll(/<path fill="([^"]+)"[^>]*?\sd="([^"]+)"/g),
].map(([, color, d]) => ({ color, d }));

// `variante="camion"`: al enviar la solicitud, en lugar del logo pasa el camión.
const LoadingLogo = ({ height = "90vh", text = "Cargando...", variante }) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === "dark";

  return (
    <Box
      display="flex"
      flexDirection="column"
      justifyContent="center"
      alignItems="center"
      height={height}
      width="100%"
      sx={{
        backgroundColor: "transparent",
        userSelect: "none",
      }}
    >
      {variante === "camion" ? (
        <Box className="camion-escena" aria-hidden="true">
          <Box className="camion-andando">
            <Camion size={130} color="var(--ff-acento)" />
            {/* Sobre el camión, en sus mismas medidas: el logo en la caja, el
                humo y los rines que giran dentro de las llantas (centros 256 y
                768). */}
            <svg className="camion-detalles" viewBox="0 0 1024 1024">
              <circle className="camion-humo" cx="40" cy="640" r="26" />
              <circle className="camion-humo camion-humo-2" cx="40" cy="640" r="26" />
              {/* El logo sin fondo y con sus colores; de noche, los tonos de su
                  versión para fondo oscuro. */}
              <svg x="196" y="298" width="376" height="300" viewBox={vistaDelLogo}>
                <path fill={isDarkMode ? "#5B6FE0" : trazoC.color} fillRule="evenodd" d={trazoC.d} />
                <path fill={isDarkMode ? "#E5394A" : trazoF.color} fillRule="evenodd" d={trazoF.d} />
              </svg>
              {[256, 768].map((cx) => (
                <g key={cx} className="camion-rueda">
                  <circle cx={cx} cy="704" r="12" fill="var(--ff-acento)" />
                  <path
                    d={`M${cx} 656v96M${cx - 48} 704h96M${cx - 34} 670l68 68M${cx + 34} 670l-68 68`}
                    stroke="var(--ff-acento)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    fill="none"
                  />
                </g>
              ))}
            </svg>
          </Box>
          <Box className="camion-ruta" />
        </Box>
      ) : (
        <Box className="logo-container-industrial">
          <svg className="logo-armandose" viewBox={vistaDelLogo} role="img" aria-label="Ferrequipos Logo">
            {/* pathLength="1": el contorno mide 1 sin importar su largo real,
                así el dibujo se anima de 1 a 0 (ver .logo-c). */}
            <path className="logo-c" pathLength="1" fill={trazoC.color} fillRule="evenodd" d={trazoC.d} />
            <path className="logo-f" fill={trazoF.color} fillRule="evenodd" d={trazoF.d} />
          </svg>
        </Box>
      )}

      <Typography
        variant="h5"
        className={isDarkMode ? "shimmer-text-dark" : "shimmer-text-light"}
        sx={{
          fontWeight: 700,
          letterSpacing: "2px",
          textTransform: "uppercase",
          mb: 1.5,
        }}
      >
        {text}
      </Typography>
    </Box>
  );
};

LoadingLogo.propTypes = {
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  text: PropTypes.string,
  variante: PropTypes.oneOf(["camion"]),
};

export default LoadingLogo;
