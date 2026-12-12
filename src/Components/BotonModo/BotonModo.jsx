import { IconButton, Tooltip, useTheme } from "@mui/material";
import PropTypes from "prop-types";
import Brightness4 from "@mui/icons-material/Brightness4";
import Brightness7 from "@mui/icons-material/Brightness7";
import { useColorMode } from "../../Theme/useColorMode";

// MODO CLARO / OSCURO en la app del personal: en la tienda se cambia desde su
// menú lateral; acá, con este botón del encabezado del menú principal. El modo
// elegido queda guardado en el aparato (ver ThemeProvider).
export default function BotonModo({ color }) {
  const theme = useTheme();
  const { toggleColorMode } = useColorMode();
  const oscuro = theme.palette.mode === "dark";
  const texto = oscuro ? "Modo claro" : "Modo oscuro";

  return (
    <Tooltip title={texto}>
      <IconButton
        aria-label={texto}
        onClick={toggleColorMode}
        sx={{ color: color || theme.palette.custom.accent }}
      >
        {oscuro ? <Brightness7 /> : <Brightness4 />}
      </IconButton>
    </Tooltip>
  );
}

BotonModo.propTypes = {
  color: PropTypes.string,
};
