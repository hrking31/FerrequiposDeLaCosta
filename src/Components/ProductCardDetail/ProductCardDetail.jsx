import { useState } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  Stack,
  ButtonBase,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import Add from "@mui/icons-material/Add";
import Remove from "@mui/icons-material/Remove";
import PropTypes from "prop-types";
import { useDispatch, useSelector  } from "react-redux";
import { addToCart } from "../../Store/Slices/cartSlice.js";
import { Camion } from "../../Components/Camion/Camion.jsx";
import DatosClienteModal from "../DatosClienteModal/DatosClienteModal.jsx";
import useSnackbar from "../../Hooks/useSnackbar";
import AppSnackbar from "../AppSnackbar/AppSnackbar";

// ⚠️ GEMELO: KioskProductCardDetail.jsx es casi una copia de este archivo (tienda ↔ kiosco).
// Si cambias uno, revisa el otro y pásale el cambio. Diferencias a propósito: El kiosco lee el carrito desde Redux (state.cart.items); la tienda, desde localStorage.
export default function ProductCardDetail({ product, alineacion = "center" }) {
  const dispatch = useDispatch();
  const cliente = useSelector((state) => state.cliente);
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down("sm"));
  // `alineacion`: en computador el texto va a la izquierda (como el título); en
  // celular y tableta, centrado. Días y cantidad van siempre centrados.

  const [quantity, setQuantity] = useState(1);
  const [days, setDays] = useState(1);
  const [varianteSeleccionada, setVarianteSeleccionada] = useState(
    () => product?.variantes?.[0] ?? null,
  );
  const [modalAbierto, setModalAbierto] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [valorTemp, setValorTemp] = useState(1);

  const { snackbar, showSnackbar, closeSnackbar } = useSnackbar("success");

  const handleOpenModal = (type) => {
    setActiveModal(type);
    if (type === "days") {
      setValorTemp(days);
    } else if (type === "quantity") {
      setValorTemp(quantity);
    }
  };

  const handleCloseModal = () => setActiveModal(null);

  const handleSaveModal = () => {
    if (valorTemp < 1 || isNaN(valorTemp)) {
      setValorTemp(1);
      return;
    }

    if (activeModal === "days") {
      setDays(valorTemp);
    } else if (activeModal === "quantity") {
      setQuantity(valorTemp);
    }

    handleCloseModal();
  };

  const handleAgregarAlCarrito = () => {
    const datosClienteVacios =
      ["nombre", "identificacion", "tipo"].every(
        (campo) => (cliente[campo] ?? "").trim() === ""
      ) &&
      (cliente.direccion && typeof cliente.direccion === "object"
        ? Object.values(cliente.direccion).every(
            (v) => (v ?? "").trim?.() === ""
          )
        : true);

    if (datosClienteVacios) {
      setModalAbierto(true);
    } else {
      handleAdd();
    }
  };

  const handleAdd = () => {
    const lineId = varianteSeleccionada
      ? `${product.id}-${varianteSeleccionada}`
      : product.id;
    const newItem = { ...product, quantity, days, varianteSeleccionada, lineId };

    const storedCart = JSON.parse(localStorage.getItem("cart")) || {
      items: [],
    };

    const exists = storedCart.items.some((item) => item.lineId === lineId);

    if (!exists) {
      const updatedItems = [...storedCart.items, newItem];
      localStorage.setItem("cart", JSON.stringify({ items: updatedItems }));
      dispatch(addToCart(newItem));
      showSnackbar("Producto agregado al carrito", "success");
    } else {
      showSnackbar("El producto ya está en el carrito", "warning");
    }
  };

  const handleIncrement = (setValue, value) => () => setValue(value + 1);
  const handleDecrement = (setValue, value) => () =>
    setValue(value > 1 ? value - 1 : 1);

  const ControlBox = ({ type, value, setValue }) => (
    <Box>
      <Stack direction="row" spacing={2} alignItems="center">
        <Button
          onClick={handleDecrement(setValue, value)}
          disableRipple
          sx={{
            ...theme.botonDeCantidad,
            borderRadius: "50%",
            minHeight: 0,
          }}
        >
          <Remove
            sx={{
              color:
                theme.palette.custom.accent,
            }}
          />
        </Button>

        <Typography
          variant="body2"
          onClick={() => handleOpenModal(type)}
          sx={{ width: 32, textAlign: "center" }}
        >
          {value}
        </Typography>

        <Button
          onClick={handleIncrement(setValue, value)}
          disableRipple
          sx={{
            ...theme.botonDeCantidad,
          }}
        >
          <Add
            sx={{
              color:
                theme.palette.custom.accent,
            }}
          />
        </Button>
      </Stack>
    </Box>
  );

  ControlBox.propTypes = {
    type: PropTypes.string.isRequired,
    value: PropTypes.number.isRequired,
    setValue: PropTypes.func.isRequired,
  };

  if (!product) return null;

  // Etiquetas pequeñas en mayúsculas (estilo escaparate).
  const etiqueta = {
    mb: 0.75,
    fontSize: "0.78rem",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: theme.palette.text.secondary,
  };

  return (
    <Box sx={{ p: 2 }}>
      {product.variantes && product.variantes.length > 0 && (
        <Box sx={{ mb: 4, textAlign: alineacion }}>
          <Typography variant="body2" sx={etiqueta}>
            {product.varianteNombre || "Variante"}
          </Typography>

          {/* Tarjetas de selección (estilo escaparate). */}
          <Box sx={{ display: "grid", gap: 1, textAlign: "left" }}>
            {product.variantes.map((variante) => {
              const elegida = varianteSeleccionada === variante;
              const acento = theme.palette.custom.accent;
              return (
                <ButtonBase
                  key={variante}
                  onClick={() => setVarianteSeleccionada(variante)}
                  aria-pressed={elegida}
                  sx={{
                    justifyContent: "flex-start",
                    gap: 1.5,
                    px: 2,
                    py: 1.25,
                    borderRadius: "14px",
                    fontFamily: "inherit",
                    fontSize: "0.95rem",
                    color: theme.palette.text.primary,
                    border: `1.5px solid ${elegida ? acento : theme.palette.divider}`,
                    boxShadow: elegida ? `0 0 0 3px ${alpha(acento, 0.22)}` : "none",
                    transition: "border-color 0.2s, box-shadow 0.2s",
                  }}
                >
                  <Box
                    sx={{
                      flex: "0 0 auto",
                      width: 18,
                      height: 18,
                      borderRadius: "50%",
                      border: `2px solid ${elegida ? acento : theme.palette.divider}`,
                      display: "grid",
                      placeItems: "center",
                      "&::after": elegida
                        ? {
                            content: '""',
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            backgroundColor: acento,
                          }
                        : {},
                    }}
                  />
                  <Box component="span" sx={{ overflowWrap: "anywhere" }}>
                    {variante}
                  </Box>
                </ButtonBase>
              );
            })}
          </Box>
        </Box>
      )}

      {product.textoExtra && product.textoExtra.trim() !== "" && (
        <Box
          sx={{
            mb: 4,
            textAlign: alineacion,
            p: 1.25,
            border: `1px dashed ${theme.palette.divider}`,
            borderRadius: 3,
          }}
        >
          <Typography variant="body2" color="text.secondary">
            {product.textoExtra}
          </Typography>
        </Box>
      )}

      <Stack
        direction="row"
        spacing={4}
        sx={{ mb: 5 }}
        justifyContent="center"
      >
        <Box display="flex" flexDirection="column" alignItems="center">
          <Typography variant="body2" sx={{ ...etiqueta, width: "100%", textAlign: "center" }}>
            Días
          </Typography>

          <Box
            sx={{
              ...theme.marcoDeCantidad,
              px: 1.5,
              minHeight: 10,
              display: "flex",
              alignItems: "center",
            }}
          >
            <ControlBox
              value={days}
              setValue={setDays}
              type="days"
              handleOpenModal={handleOpenModal}
            />
          </Box>
        </Box>

        <Box display="flex" flexDirection="column" alignItems="center">
          <Typography variant="body2" sx={{ ...etiqueta, width: "100%", textAlign: "center" }}>
            Cantidad
          </Typography>

          <Box
            sx={{
              ...theme.marcoDeCantidad,
              px: 1.5,
              minHeight: 10,
              display: "flex",
              alignItems: "center",
            }}
          >
            <ControlBox
              value={quantity}
              setValue={setQuantity}
              type="quantity"
              handleOpenModal={handleOpenModal}
            />
          </Box>
        </Box>
      </Stack>

      {/* Resumen de lo elegido, en una línea, justo sobre el botón. */}
      <Typography
        variant="body2"
        sx={{ mt: 1, mb: 2.5, textAlign: alineacion, color: theme.palette.text.secondary }}
      >
        <b style={{ color: theme.palette.text.primary }}>
          {days} {days === 1 ? "día" : "días"}
        </b>
        {" · "}
        <b style={{ color: theme.palette.text.primary }}>
          {quantity} {quantity === 1 ? "unidad" : "unidades"}
        </b>
        {varianteSeleccionada && (
          <>
            {" · "}
            <b style={{ color: theme.palette.text.primary }}>{varianteSeleccionada}</b>
          </>
        )}
      </Typography>

      <Box sx={{ textAlign: alineacion, pb: 2 }}>
        <>
          <Button
            fullWidth
            variant="contained"
            color="success"
            sx={{ borderRadius: "14px", py: 1 }}
            onClick={handleAgregarAlCarrito}
          >
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1 }}>
              <Typography variant="button">Agregar al</Typography>
              <Camion
                size={isXs ? 28 : 38}
                color={
                  theme.palette.custom.accent
                }
              />
            </Box>
          </Button>

          <DatosClienteModal
            modoAdmin
            open={modalAbierto}
            onClose={() => setModalAbierto(false)}
            onSuccess={() => {
              setModalAbierto(false);
              handleAdd();
            }}
          />
        </>
      </Box>

      <Dialog open={Boolean(activeModal)} onClose={handleCloseModal} maxWidth="xs" fullWidth>
        <DialogTitle>
          Editar {activeModal === "days" ? "dias" : "cantidad"}
        </DialogTitle>
        <DialogContent>
          <TextField
            type="number"
            inputProps={{ min: 1 }}
            value={valorTemp || ""}
            onChange={(e) => setValorTemp(Number(e.target.value))}
            label={activeModal === "days" ? "Dias" : "Cantidad"}
            variant="outlined"
            fullWidth
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button variant="contained" color="success" onClick={handleSaveModal} fullWidth>
            Guardar
          </Button>
        </DialogActions>
      </Dialog>

      <AppSnackbar snackbar={snackbar} onClose={closeSnackbar} />
    </Box>
  );
}

ProductCardDetail.propTypes = {
  product: PropTypes.object,
  alineacion: PropTypes.oneOf(["left", "center"]),
};
