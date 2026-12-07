**Español** · [English](README.en.md)

<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo/logo-oscuro.svg">
    <img alt="Ferrequipos de la Costa" src="docs/logo/logo-claro.svg" width="420">
  </picture>
</h1>

<p align="center">Alquiler de equipos de construcción</p>

<p align="center">
  <a href="https://www.ferrequiposdelacosta.com"><strong>Ver la tienda →</strong></a>
</p>

Aplicación en producción para una empresa de alquiler de equipos en la costa caribe colombiana. El cliente arma su pedido en la tienda y el personal cotiza, factura, despacha y cobra desde su propia app.

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black" alt="React 18">
  <img src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" alt="Vite 6">
  <img src="https://img.shields.io/badge/MUI-5-007FFF?logo=mui&logoColor=white" alt="MUI 5">
  <img src="https://img.shields.io/badge/Firebase-FFCA28?logo=firebase&logoColor=black" alt="Firebase">
  <img src="https://img.shields.io/badge/PWA-instalable-5A0FC8?logo=pwa&logoColor=white" alt="PWA instalable">
</p>

## Capturas

<p align="center">
  <img src="docs/capturas/pc.png" alt="La tienda en un computador: buscador, pasos para alquilar y catálogo de equipos" width="68%">
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
  <img src="docs/capturas/movil.png" alt="La tienda en un celular, en tema claro" width="22%">
</p>

<details>
<summary><b>Ver capturas de la app del personal</b></summary>

<p align="center">
  <img src="docs/capturas/menu.jpg" alt="El menú del personal, con las cifras ocultas" width="68%">
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
  <img src="docs/capturas/acceso-movil.png" alt="Inicio de sesión del personal en un celular" width="22%">
</p>

<p align="center">
  <img src="docs/capturas/equipos.jpg" alt="Catálogo de equipos con la ficha de uno" width="68%">
</p>

<p align="center">
  <img src="docs/capturas/cotizacion.jpg" alt="Una cotización nueva junto a la vista previa del documento" width="68%">
</p>

</details>

## Funciones

| | |
|---|---|
| 🛒 **Tienda** | Catálogo con buscador, variantes y pedido por cantidad y días, sin crear cuenta |
| 🖥️ **Kiosco** | Pantalla para el local, en modo oscuro y con protector por inactividad |
| 🔔 **Solicitudes en vivo** | El pedido llega al buzón sin recargar, con campana y aviso al celular |
| 📄 **Cotizaciones y cuentas de cobro** | Se arman en el panel y salen en PDF |
| 🚜 **Facturas y cartera** | Despachos, devoluciones, abonos, depósitos y seguimiento de vencidos |
| 🧰 **Catálogo y personal** | Equipos con fotos livianas y usuarios con permisos por rol |
| 🔐 **Seguridad** | Verificación en dos pasos, reglas en el servidor y App Check |

## Tecnologías

React 18 · Vite 6 · MUI 5 · Redux Toolkit · React Router · Firebase (Auth, Firestore, Realtime Database, Storage, Functions, Hosting) · jsPDF · vite-plugin-pwa · Vitest

## Cómo funciona

1. El cliente elige equipos y días y envía su solicitud.
2. La solicitud aparece en el buzón del personal.
3. El personal cotiza, factura y despacha.
4. El estado de cada factura se calcula con sus fechas, devoluciones y saldo; no se elige a mano.
5. El equipo que no vuelve sigue sumando días y pasa a seguimiento de cartera.

Son dos apps del mismo código, cada una en su dirección y con su propia instalación:

| App | Dirección | Acceso |
|---|---|---|
| Tienda y kiosco | `www.ferrequiposdelacosta.com` | Abierta |
| Personal | `personal.ferrequiposdelacosta.com` | Solo empleados |

## Probar en local

Necesitas Node.js 22 y un proyecto propio de Firebase.

```bash
git clone https://github.com/hrking31/FerrequiposDeLaCosta.git
cd FerrequiposDeLaCosta
npm install
npm run dev            # la tienda, en localhost:5173
npm run dev:personal   # la app del personal, en localhost:5174
```

## Variables de entorno

No usa variables de entorno. Para arrancar hay que crear `src/Components/Firebase/firebaseConfig.js`, que no está en el repositorio: exporta por defecto el objeto de configuración web de tu proyecto de Firebase.

## Pruebas

Hechas con Vitest y React Testing Library; cubren sobre todo las cuentas de dinero, los permisos y los formularios. El detalle está en [TESTING.md](TESTING.md).

| Comando | Qué hace |
|---|---|
| `npm run test:run` | Corre las pruebas una vez |
| `npm test` | Las repite al guardar cambios |
| `npm run test:coverage` | Informe de cobertura |
| `npm run lint` | Revisa el código |
| `npm run build` | Compila las dos apps |

## Licencia

Proyecto privado, publicado con fines de portafolio.

---

<p align="center">
  <a href="https://hernandorey-31.web.app/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/firma-es-oscuro.svg">
      <img alt="Hernando Rey, Desarrollador Full Stack e Ingeniero Electrónico" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/firma-es-claro.svg" width="100%">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://hernandorey-31.web.app/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-portafolio-oscuro.svg"><img alt="Portafolio" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-portafolio-claro.svg" height="41"></picture></a>
  <a href="https://www.linkedin.com/in/hernandorey/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-linkedin-oscuro.svg"><img alt="LinkedIn" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-linkedin-claro.svg" height="41"></picture></a>
  <a href="https://github.com/hrking31"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-github-oscuro.svg"><img alt="GitHub" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-github-claro.svg" height="41"></picture></a>
  <a href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=hrking31@gmail.com"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-correo-oscuro.svg"><img alt="hrking31@gmail.com" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-correo-claro.svg" height="41"></picture></a>
</p>
