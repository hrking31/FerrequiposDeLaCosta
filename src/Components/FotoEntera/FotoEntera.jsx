import { forwardRef } from "react";
import { Box } from "@mui/material";
import PropTypes from "prop-types";

// LA FOTO ENTERA SOBRE BLANCO: cualquier foto, cuadrada, horizontal o
// vertical, se ve completa en una caja; lo que sobra queda blanco.
//
// La caja toma su forma de `sx` (ancho, alto o `aspectRatio`); la foto llena la
// caja y el resto de props (onClick, etc.) van a la caja. `onError` se aplica a
// la foto.
const FotoEntera = forwardRef(function FotoEntera(
  { src, alt = "", onError, sx, ...resto },
  ref,
) {
  return (
    <Box
      ref={ref}
      {...resto}
      sx={{
        overflow: "hidden",
        // Blanco fijo en ambos modos: "superficie de producto".
        backgroundColor: (theme) => theme.palette.common.white,
        ...sx,
      }}
    >
      <Box
        component="img"
        src={src}
        alt={alt}
        onError={onError}
        sx={{ display: "block", width: "100%", height: "100%", objectFit: "contain" }}
      />
    </Box>
  );
});

FotoEntera.propTypes = {
  src: PropTypes.string,
  alt: PropTypes.string,
  onError: PropTypes.func,
  sx: PropTypes.object,
};

export default FotoEntera;
