import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Grid, IconButton, Box, useTheme, useMediaQuery } from "@mui/material";
import Fullscreen from "@mui/icons-material/Fullscreen";
import ChevronLeft from "@mui/icons-material/ChevronLeft";
import ChevronRight from "@mui/icons-material/ChevronRight";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import FullscreenExit from "@mui/icons-material/FullscreenExit";
import { alpha, styled } from "@mui/material/styles";
import PropTypes from "prop-types";
import { miniaturaDe } from "../CatalogoEquipos/catalogoEquipos";
import FotoEntera from "../FotoEntera/FotoEntera";

const GalleryContainer = styled(Box)(({ theme }) => ({
  position: "relative",
  width: "100%",
  height: "100%",
  overflow: "hidden",
  // Blanco fijo en ambos modos, a propósito: las fotos de los equipos vienen
  // recortadas sobre fondo blanco, así que esta es una "superficie de
  // producto", no una superficie de la UI.
  backgroundColor: theme.palette.common.white,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
}));


const ThumbnailContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  justifyContent: "center",
  gap: theme.spacing(1),
  padding: theme.spacing(1),
  overflowX: "auto",
}));

// Miniatura: la misma foto entera que la principal.
function ThumbnailImage({ selected, escaparate, ...resto }) {
  const theme = useTheme();
  return (
    <FotoEntera
      {...resto}
      sx={{
        flexShrink: 0,
        // Medidas de AliExpress (2026-12-12): miniaturas de 61 px en la tienda.
        width: escaparate ? "61px" : "60px",
        height: escaparate ? "61px" : "60px",
        boxSizing: "border-box",
        // En la tienda, esquinas rectas (como AliExpress, 2026-12-12).
        borderRadius: escaparate ? 0 : `${theme.shape.borderRadius * 2.5}px`,
        cursor: "pointer",
        // La elegida se marca con el acento del tema —azul de día, amarillo de
        // noche— y las demás con la línea gris de siempre.
        border: selected
          ? `2px solid ${theme.palette.custom.accent}`
          : `1px solid ${theme.palette.divider}`,
        opacity: selected ? 1 : 0.6,
        transition: "all 0.25s ease",
        "&:hover": { opacity: 1 },
      }}
    />
  );
}

ThumbnailImage.propTypes = { selected: PropTypes.bool, escaparate: PropTypes.bool };

const NavButton = styled(IconButton)(({ theme }) => ({
  position: "absolute",
  top: "50%",
  transform: "translateY(-50%)",
  backgroundColor: theme.palette.custom.veloFoto,
  color: theme.palette.common.white,
  "&:hover": {
    backgroundColor: theme.palette.custom.veloFotoHover,
  },
}));

// Cuánto corre la fila cada flecha: dos miniaturas (60px) con su espacio.
const PASO_MINIATURAS = 2 * (61 + 8);

// Cuántas miniaturas se ven a la vez; las demás quedan ocultas y se muestran
// con las flechas o deslizando con el dedo.
const MINIATURAS_VISIBLES = 5;

// Columna lateral (computador), como AliExpress pero con la foto más grande
// (600 px, a pedido del dueño, para acercarla a la info): la columna de
// miniaturas (61 px cada una) tiene su misma altura, con 7 a la vez
// y el espacio entre ellas repartido para que llenen justo ese alto.
const ALTO_FOTO = 600;
const MINI = 61;
const VISIBLES_V = 7;
const ESPACIO_V = (ALTO_FOTO - VISIBLES_V * MINI) / (VISIBLES_V - 1);
const PASO_V = 3 * (MINI + ESPACIO_V);
const ANCHO_TIRA = MINIATURAS_VISIBLES * 61 + (MINIATURAS_VISIBLES - 1) * 8 + 16; // + relleno

// LAS MINIATURAS CON FLECHAS (solo el detalle de la tienda, pedido del dueño,
// 2026-10-26): si no entran todas debajo de la foto grande, flechas a los
// lados de la fila avisan que hay más y la van corriendo; las siguientes
// entran por la derecha. Con el dedo se sigue deslizando. Si entran todas,
// no hay flechas y la fila queda centrada como siempre.
//
// Se mide si sobran al cambiar el ancho y al deslizar; no entra en bucle: las
// flechas no cambian cuántas miniaturas hay, solo dónde se ven.
function MiniaturasConFlechas({ images, selectedIndex, onSelect, vertical = false }) {
  const theme = useTheme();
  const tiraRef = useRef(null);
  const [tira, setTira] = useState({ sobran: false, alInicio: true, alFinal: true });

  const medir = useCallback(() => {
    const nodo = tiraRef.current;
    if (!nodo) return;
    const sobran = vertical
      ? nodo.scrollHeight > nodo.clientHeight + 1
      : nodo.scrollWidth > nodo.clientWidth + 1;
    const alInicio = (vertical ? nodo.scrollTop : nodo.scrollLeft) <= 1;
    const alFinal = vertical
      ? nodo.scrollTop + nodo.clientHeight >= nodo.scrollHeight - 1
      : nodo.scrollLeft + nodo.clientWidth >= nodo.scrollWidth - 1;
    setTira((previa) =>
      previa.sobran === sobran && previa.alInicio === alInicio && previa.alFinal === alFinal
        ? previa
        : { sobran, alInicio, alFinal },
    );
  }, [vertical]);

  useEffect(() => {
    const nodo = tiraRef.current;
    if (!nodo) return undefined;
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(nodo);
    return () => observador.disconnect();
  }, [images.length, medir]);

  // Al cambiar de foto con las flechas de la foto grande, la fila trae a la
  // vista su miniatura.
  useEffect(() => {
    const nodo = tiraRef.current;
    const miniatura = nodo?.firstElementChild?.children[selectedIndex];
    if (!miniatura) return;
    if (vertical) {
      const arriba = miniatura.offsetTop - nodo.firstElementChild.offsetTop;
      if (arriba < nodo.scrollTop) nodo.scrollTop = arriba;
      else if (arriba + miniatura.offsetHeight > nodo.scrollTop + nodo.clientHeight) {
        nodo.scrollTop = arriba + miniatura.offsetHeight - nodo.clientHeight;
      }
      return;
    }
    const izquierda = miniatura.offsetLeft - nodo.firstElementChild.offsetLeft;
    if (izquierda < nodo.scrollLeft) nodo.scrollLeft = izquierda;
    else if (izquierda + miniatura.offsetWidth > nodo.scrollLeft + nodo.clientWidth) {
      nodo.scrollLeft = izquierda + miniatura.offsetWidth - nodo.clientWidth;
    }
  }, [selectedIndex, vertical]);

  const correr = (sentido) =>
    tiraRef.current?.scrollBy(
      vertical
        ? { top: sentido * PASO_V, behavior: "smooth" }
        : { left: sentido * PASO_MINIATURAS, behavior: "smooth" },
    );

  // La flecha de un extremo desaparece cuando ya no hay más fotos de ese lado.
  // Deja su lugar vacío (40 px) para que la fila no salte de un lado a otro.
  const flecha = (sentido, etiqueta, Icono, enElExtremo) => {
    if (!tira.sobran) return null;
    if (enElExtremo) return <Box aria-hidden="true" sx={{ width: 40, flexShrink: 0 }} />;
    return (
      <IconButton
        aria-label={etiqueta}
        onClick={() => correr(sentido)}
        sx={{ flexShrink: 0, color: theme.palette.custom.accent }}
      >
        <Icono />
      </IconButton>
    );
  };

  if (vertical) {
    // Flechas sobre la columna (no le quitan lugar); cada una desaparece
    // cuando ya no hay más fotos de ese lado.
    const flechaV = (sentido, etiqueta, Icono, enElExtremo) =>
      tira.sobran &&
      !enElExtremo && (
        <IconButton
          aria-label={etiqueta}
          onClick={() => correr(sentido)}
          sx={{
            position: "absolute",
            [sentido < 0 ? "top" : "bottom"]: 0,
            left: 0,
            width: MINI,
            height: 20,
            zIndex: 2,
            opacity: 0.9,
            padding: 0,
            borderRadius: 0,
            color: theme.palette.common.white,
            backgroundColor: theme.palette.custom.veloFoto,
            "&:hover": { backgroundColor: theme.palette.custom.veloFotoHover },
          }}
        >
          <Icono />
        </IconButton>
      );
    return (
      <Box
        sx={{ position: "relative", flex: `0 0 ${MINI}px`, width: MINI, height: ALTO_FOTO, order: -1 }}
      >
        {flechaV(-1, "Fotos anteriores", ExpandLess, tira.alInicio)}
        <Box
          ref={tiraRef}
          onScroll={medir}
          sx={{
            height: "100%",
            overflowY: "auto",
            scrollBehavior: "smooth",
            scrollbarWidth: "none",
            "&::-webkit-scrollbar": { display: "none" },
          }}
        >
          <Box sx={{ display: "flex", flexDirection: "column", gap: `${ESPACIO_V}px` }}>
            {images.map((image, index) => (
              <ThumbnailImage
                key={index}
                src={miniaturaDe(image)}
                alt={`Miniatura ${index + 1}`}
                escaparate
                selected={index === selectedIndex}
                onClick={() => onSelect(index)}
              />
            ))}
          </Box>
        </Box>
        {flechaV(1, "Más fotos", ExpandMore, tira.alFinal)}
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
      {flecha(-1, "Fotos anteriores", ChevronLeft, tira.alInicio)}
      <Box
        ref={tiraRef}
        onScroll={medir}
        sx={{
          flex: 1,
          minWidth: 0,
          maxWidth: `${ANCHO_TIRA}px`,
          p: 1,
          overflowX: "auto",
          scrollBehavior: "smooth",
          // Sin barra: lo avisan las flechas.
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
        }}
      >
        {/* Centrada con margen automático: con justify-content, si no
            entran, las de la izquierda quedarían fuera de alcance. */}
        <Box sx={{ display: "flex", gap: 1, width: "max-content", mx: "auto" }}>
          {images.map((image, index) => (
            <ThumbnailImage
              key={index}
              src={miniaturaDe(image)}
              alt={`Miniatura ${index + 1}`}
              escaparate
              selected={index === selectedIndex}
              onClick={() => onSelect(index)}
            />
          ))}
        </Box>
      </Box>
      {flecha(1, "Más fotos", ChevronRight, tira.alFinal)}
    </Box>
  );
}

MiniaturasConFlechas.propTypes = {
  images: PropTypes.arrayOf(PropTypes.shape({ url: PropTypes.string })).isRequired,
  selectedIndex: PropTypes.number.isRequired,
  onSelect: PropTypes.func.isRequired,
  vertical: PropTypes.bool,
};

// Cuánto quedan a la vista las flechas de la foto grande después de tocarla.
const FLECHAS_VISIBLES_MS = 2500;

// `deLaTienda`: lo que el dueño pidió para el detalle de la tienda
// (2026-10-26), y que el kiosco no lleva:
// - la fila de miniaturas con sus flechas (ver MiniaturasConFlechas);
// - las flechas de la foto grande, con su círculo oscuro, invisibles
//   mientras no se toca la foto: así no la tapan. Aparecen al tocarla o al
//   pasarle el mouse y se van solas.
export default function DetailGallery({ isFullscreen, setIsFullscreen, deLaTienda = false }) {
  const theme = useTheme();
  const isMobile = useMediaQuery("(max-width:915px)");
   const fullScreen = useMediaQuery("(max-width:1200px)");
  // Por debajo de "lg" el detalle va en una sola columna: la foto se centra.
  const unaColumna = useMediaQuery(theme.breakpoints.down("lg"));
  const imagenes = useSelector(
    (state) => state.equipoDetail.selectedEquipo?.images || [],
  );
  const images = Array.isArray(imagenes) ? imagenes : [];
  // En computador, las miniaturas van en columna a la izquierda de la foto.
  const lateral = deLaTienda && !isMobile && !isFullscreen && images.length > 1;
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Las flechas de la foto grande a la vista (en el kiosco, siempre).
  const [flechasALaVista, setFlechasALaVista] = useState(false);
  const temporizadorRef = useRef(null);
  const mostrarFlechas = () => {
    setFlechasALaVista(true);
    clearTimeout(temporizadorRef.current);
    temporizadorRef.current = setTimeout(() => setFlechasALaVista(false), FLECHAS_VISIBLES_MS);
  };
  // Solo con el mouse: en el celular, al levantar el dedo el navegador también
  // avisa que el puntero "salió", y las escondía apenas aparecían. Ahí se van
  // solas, con el tiempo.
  const esconderFlechas = (e) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(temporizadorRef.current);
    setFlechasALaVista(false);
  };
  useEffect(() => () => clearTimeout(temporizadorRef.current), []);

  // Deslizar con el dedo para cambiar de foto. Solo en la tienda. (La lupa con
  // el puntero se quitó a pedido del dueño, 2026-12-12: el zoom es el botón de
  // pantalla completa.)
  const toqueInicioRef = useRef(null);
  const empezarToque = (e) => {
    toqueInicioRef.current = e.touches[0].clientX;
  };
  const terminarToque = (e) => {
    const inicio = toqueInicioRef.current;
    toqueInicioRef.current = null;
    if (inicio === null) return;
    const dx = e.changedTouches[0].clientX - inicio;
    if (Math.abs(dx) > 40) (dx < 0 ? handleNext : handlePrev)();
  };

  // Teclado en la foto a pantalla completa (solo en la tienda): flechas para
  // cambiar de foto y Escape para salir.
  const totalFotos = images.length;
  useEffect(() => {
    if (!deLaTienda || !isFullscreen) return undefined;
    const alTeclear = (e) => {
      if (e.key === "Escape") setIsFullscreen(false);
      else if (e.key === "ArrowLeft") setSelectedImageIndex((p) => (p === 0 ? totalFotos - 1 : p - 1));
      else if (e.key === "ArrowRight") setSelectedImageIndex((p) => (p === totalFotos - 1 ? 0 : p + 1));
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [deLaTienda, isFullscreen, totalFotos, setIsFullscreen]);

  const flechasVisibles = !deLaTienda || flechasALaVista;
  const estiloFlecha = {
    opacity: flechasVisibles ? 1 : 0,
    // Invisibles no se pueden tocar: el primer toque solo las muestra.
    pointerEvents: flechasVisibles ? "auto" : "none",
    transition: "opacity 0.3s ease",
  };

  const handleImageClick = (index) => {
    setSelectedImageIndex(index);
  };

  const handlePrev = () => {
    setSelectedImageIndex((prev) =>
      prev === 0 ? images.length - 1 : prev - 1,
    );
  };

  const handleNext = () => {
    setSelectedImageIndex((prev) =>
      prev === images.length - 1 ? 0 : prev + 1,
    );
  };

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => !prev);
  };

  const selectedImage = images[selectedImageIndex]?.url || "";

  if (images.length === 0) {
    return (
      <GalleryContainer
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: theme.palette.text.secondary,
        }}
      >
        No hay imágenes disponibles
      </GalleryContainer>
    );
  }

  return (
    <Grid container spacing={2} justifyContent="center">
      <Grid
        item
        xs={12}
        sx={
          lateral
            ? {
                display: "flex",
                gap: "18px",
                alignItems: "flex-start",
                justifyContent: unaColumna ? "center" : "flex-start",
              }
            : undefined
        }
      >
        <GalleryContainer
          sx={{
            // Caja cuadrada (1:1). En pantalla completa, toda la pantalla.
            ...(isFullscreen
              ? { height: "100vh" }
              : {
                  height: "auto",
                  aspectRatio: "1 / 1",
                  // En la tienda la página baja con scroll, así que la foto
                  // puede ser más grande que cuando todo cabía en una pantalla.
                  width: isMobile
                    ? "100%"
                    : deLaTienda
                      ? // Con miniaturas al lado, se les deja su lugar.
                        `min(${lateral ? `calc(100% - ${MINI + 18}px)` : "100%"}, ${ALTO_FOTO}px)`
                      : "min(100%, min(56vh, 540px))",
                  // En computador, la foto de la tienda se alinea a la izquierda,
                  // con las migas y la descripción.
                  mx: deLaTienda && !isMobile && (lateral || !unaColumna) ? 0 : "auto",
                  flexShrink: 0,
                }),
            // En la tienda, el deslizar horizontal es de la galería.
            ...(deLaTienda && { touchAction: "pan-y" }),
            position: isFullscreen ? "fixed" : "relative",
            top: isFullscreen ? 0 : "auto",
            left: isFullscreen ? 0 : "auto",
            zIndex: isFullscreen ? theme.zIndex.modal : "auto",
            // En la tienda, esquinas rectas (como AliExpress, 2026-12-12).
            borderRadius: isMobile || fullScreen || isFullscreen || deLaTienda ? 0 : "28px",
            // Estilo escaparate: sombra larga con el color de acento.
            ...(deLaTienda &&
              !isMobile &&
              !fullScreen &&
              !isFullscreen && {
                boxShadow: `0 30px 70px -24px ${alpha(theme.palette.custom.accent, 0.55)}, 0 0 0 1px ${alpha(theme.palette.common.white, 0.08)}`,
              }),
          }}
          {...(deLaTienda && {
            onPointerDown: mostrarFlechas,
            onPointerMove: mostrarFlechas,
            onPointerLeave: esconderFlechas,
            onTouchStart: empezarToque,
            onTouchEnd: terminarToque,
          })}
        >
          <Box sx={{ width: "100%", height: "100%" }}>
            <FotoEntera
              src={selectedImage}
              alt={`Imagen ${selectedImageIndex + 1}`}
              sx={{ width: "100%", height: "100%" }}
            />
          </Box>

          {/* Barritas de progreso arriba de la foto (como las historias): se
              ve cuántas fotos hay y en cuál va, y se tocan para saltar. */}
          {deLaTienda && images.length > 1 && (
            <>
              <Box
                sx={{
                  position: "absolute",
                  top: 12,
                  left: 14,
                  right: 14,
                  display: "flex",
                  gap: "5px",
                  zIndex: 3,
                }}
              >
                {images.map((_, i) => (
                  <Box
                    key={i}
                    role="button"
                    aria-label={`Ver foto ${i + 1}`}
                    onClick={() => handleImageClick(i)}
                    sx={{
                      flex: 1,
                      height: 5,
                      borderRadius: "3px",
                      cursor: "pointer",
                      backgroundColor:
                        i <= selectedImageIndex ? "#fff" : "rgba(255,255,255,0.45)",
                      // Zona de toque más grande que la barrita.
                      boxShadow: "0 0 0 7px transparent, 0 1px 3px rgba(0,0,0,0.35)",
                      transition: "background-color 0.25s",
                    }}
                  />
                ))}
              </Box>
              <Box
                sx={{
                  position: "absolute",
                  top: 26,
                  right: 14,
                  zIndex: 3,
                  px: 1.25,
                  borderRadius: 999,
                  fontSize: 12,
                  lineHeight: "20px",
                  color: theme.palette.common.white,
                  backgroundColor: theme.palette.custom.veloFoto,
                }}
              >
                {selectedImageIndex + 1} / {images.length}
              </Box>
            </>
          )}

          {images.length > 1 && (
            <>
              <NavButton
                onClick={handlePrev}
                sx={{ left: theme.spacing(2), ...estiloFlecha }}
                size="large"
              >
                <ChevronLeft fontSize="large" />
              </NavButton>

              <NavButton
                onClick={handleNext}
                sx={{ right: theme.spacing(2), ...estiloFlecha }}
                size="large"
              >
                <ChevronRight fontSize="large" />
              </NavButton>
            </>
          )}

          <IconButton
            onClick={toggleFullscreen}
            sx={{
              position: "absolute",
              right: theme.spacing(2),
              bottom: theme.spacing(2),
              ...theme.botonSobreFoto,
            }}
          >
            {isFullscreen ? <FullscreenExit /> : <Fullscreen />}
          </IconButton>
        </GalleryContainer>

        {!isFullscreen && images.length > 1 && deLaTienda && (
          <MiniaturasConFlechas
            vertical={lateral}
            images={images}
            selectedIndex={selectedImageIndex}
            onSelect={handleImageClick}
          />
        )}

        {!isFullscreen && images.length > 1 && !deLaTienda && (
          <ThumbnailContainer>
            {images.map((image, index) => (
              <ThumbnailImage
                key={index}
                src={miniaturaDe(image)}
                alt={`Miniatura ${index + 1}`}
                selected={index === selectedImageIndex}
                onClick={() => handleImageClick(index)}
              />
            ))}
          </ThumbnailContainer>
        )}
      </Grid>
    </Grid>
  );
}

DetailGallery.propTypes = {
  isFullscreen: PropTypes.bool.isRequired,
  setIsFullscreen: PropTypes.func.isRequired,
  deLaTienda: PropTypes.bool,
};
