import { Card, Grid, Box, useTheme } from "@mui/material";
import PropTypes from "prop-types";
import Logo from "../../assets/LogoFerrequipos.svg";
import "./cardsEsqueleto.css";

// Tarjetas "fantasma" para el catálogo mientras llegan los equipos.
// Usan la misma cuadrícula, los mismos tamaños y el mismo borde que
// CardEquipos, así que la pantalla no salta cuando llegan las reales.
// El estilo (brillo, logo que late) vive en cardsEsqueleto.css.
export default function CardsEsqueleto({ cantidad = 6 }) {
  const theme = useTheme();

  return Array.from({ length: cantidad }, (_, i) => (
    <Grid item xs={6} sm={6} md={6} lg={4} key={i} aria-hidden="true">
      <Card
        sx={{
          display: "flex",
          flexDirection: "column",
          ...theme.tarjetaDeCatalogo,
        }}
      >
        <Box
          className="ll-esq-foto"
          sx={{ width: "100%", aspectRatio: "1 / 1" }}
        >
          <img src={Logo} alt="" className="ll-esq-logo" />
        </Box>
        <Box
          sx={{
            display: "flex",
            height: { xs: 55, sm: 50, md: 70 },
            alignItems: "center",
            px: 1,
          }}
        >
          <div className="ll-esq-linea" />
        </Box>
      </Card>
    </Grid>
  ));
}

CardsEsqueleto.propTypes = {
  cantidad: PropTypes.number,
};
