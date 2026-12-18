import { Link } from "react-router-dom";
import {
  Card,
  CardActionArea,
  Grid,
  Typography,
  Box,
  useTheme,
} from "@mui/material";
import PropTypes from "prop-types";
import FotoEntera from "../FotoEntera/FotoEntera";

// ⚠️ GEMELO: KioskCard.jsx es casi una copia de este archivo (tienda ↔ kiosco).
// Si cambias uno, revisa el otro y pásale el cambio. Diferencias a propósito: El kiosco enlaza a /kioskdetail y la tienda a /detail.
export default function CardEquipos({ name, url, id }) {
  const theme = useTheme();

  return (
    <Grid item xs={12}>
      <Link to={`/detail/${id}`} style={{ textDecoration: "none" }}>
        <Card
          sx={{
            display: "flex",
            flexDirection: "column",
            ...theme.tarjetaDeCatalogo,
          }}
        >
          <CardActionArea sx={{ flexDirection: "column" }}>
            {/* Caja cuadrada (1:1) en cualquier pantalla; la foto entera,
                de cualquier forma, sobre blanco. */}
            <FotoEntera
              src={url}
              alt={name}
              sx={{ width: "100%", aspectRatio: "1 / 1" }}
            />
            <Box
              py={1}
              pl={1}
              sx={{
                display: "flex",
                height: { xs: 55, sm: 50, md: 70 },
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Typography
                variant="body1"
                title={name}
                sx={{
                  color: theme.palette.text.primary,
                  display: "-webkit-box",
                  WebkitBoxOrient: "vertical",
                  WebkitLineClamp: 3,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "normal",
                  letterSpacing: "0.3px",
                  width: "100%",
                }}
              >
                {name}
              </Typography>
            </Box>
          </CardActionArea>
        </Card>
      </Link>
    </Grid>
  );
}

CardEquipos.propTypes = {
  name: PropTypes.string.isRequired,
  url: PropTypes.string.isRequired,
  id: PropTypes.string.isRequired,
};

