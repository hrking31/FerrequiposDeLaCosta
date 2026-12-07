[Español](README.md) · **English**

<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo/logo-oscuro.svg">
    <img alt="Ferrequipos de la Costa" src="docs/logo/logo-claro.svg" width="420">
  </picture>
</h1>

<p align="center">Construction equipment rental</p>

<p align="center">
  <a href="https://www.ferrequiposdelacosta.com"><strong>Visit the store →</strong></a>
</p>

A production application for an equipment rental company on Colombia's Caribbean coast. Customers build their request in the store, and staff quote, invoice, dispatch and collect from their own app. The interface is in Spanish.

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black" alt="React 18">
  <img src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" alt="Vite 6">
  <img src="https://img.shields.io/badge/MUI-5-007FFF?logo=mui&logoColor=white" alt="MUI 5">
  <img src="https://img.shields.io/badge/Firebase-FFCA28?logo=firebase&logoColor=black" alt="Firebase">
  <img src="https://img.shields.io/badge/PWA-installable-5A0FC8?logo=pwa&logoColor=white" alt="Installable PWA">
</p>

## Screenshots

<p align="center">
  <img src="docs/capturas/pc.png" alt="The store on a computer: search box, rental steps and equipment catalog" width="68%">
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
  <img src="docs/capturas/movil.png" alt="The store on a phone, light theme" width="22%">
</p>

<details>
<summary><b>See screenshots of the staff app</b></summary>

<p align="center">
  <img src="docs/capturas/menu.jpg" alt="Staff menu, with figures hidden" width="68%">
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
  <img src="docs/capturas/acceso-movil.png" alt="Staff sign-in on a phone" width="22%">
</p>

<p align="center">
  <img src="docs/capturas/equipos.jpg" alt="Equipment catalog showing one record" width="68%">
</p>

<p align="center">
  <img src="docs/capturas/cotizacion.jpg" alt="A new quote next to the document preview" width="68%">
</p>

</details>

## Features

| | |
|---|---|
| 🛒 **Store** | Catalog with search, variants and requests by quantity and days, no account needed |
| 🖥️ **Kiosk** | In-store screen with dark mode and an idle screensaver |
| 🔔 **Live requests** | Requests reach the inbox without reloading, with a chime and a phone notification |
| 📄 **Quotes and billing statements** | Built in the staff app and exported to PDF |
| 🚜 **Invoices and receivables** | Dispatches, returns, payments, deposits and overdue follow-up |
| 🧰 **Catalog and staff** | Equipment with lightweight photos and role-based user permissions |
| 🔐 **Security** | Two-step verification, server-side rules and App Check |

## Tech stack

React 18 · Vite 6 · MUI 5 · Redux Toolkit · React Router · Firebase (Auth, Firestore, Realtime Database, Storage, Functions, Hosting) · jsPDF · vite-plugin-pwa · Vitest

## How it works

1. The customer picks equipment and rental days and sends a request.
2. The request shows up in the staff inbox.
3. Staff quote, invoice and dispatch.
4. Each invoice status is computed from its dates, returns and balance; it is never picked by hand.
5. Equipment that is not returned keeps adding days and moves to receivables follow-up.

Two apps come from one codebase, each with its own address and installation:

| App | Address | Access |
|---|---|---|
| Store and kiosk | `www.ferrequiposdelacosta.com` | Public |
| Staff | `personal.ferrequiposdelacosta.com` | Employees only |

## Run locally

You need Node.js 22 and your own Firebase project.

```bash
git clone https://github.com/hrking31/FerrequiposDeLaCosta.git
cd FerrequiposDeLaCosta
npm install
npm run dev            # the store, at localhost:5173
npm run dev:personal   # the staff app, at localhost:5174
```

## Environment variables

No environment variables are used. To run it you must create `src/Components/Firebase/firebaseConfig.js`, which is not in the repository: it default-exports your Firebase project's web configuration object.

## Tests

Written with Vitest and React Testing Library; they mainly cover money calculations, permissions and forms. Details (in Spanish) in [TESTING.md](TESTING.md).

| Command | What it does |
|---|---|
| `npm run test:run` | Runs the tests once |
| `npm test` | Re-runs them on every change |
| `npm run test:coverage` | Coverage report |
| `npm run lint` | Lints the code |
| `npm run build` | Builds both apps |

## License

Private project, published for portfolio purposes.

---

<p align="center">
  <a href="https://hernandorey-31.web.app/en">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/firma-en-oscuro.svg">
      <img alt="Hernando Rey, Full Stack Developer and Electronics Engineer" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/firma-en-claro.svg" width="100%">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://hernandorey-31.web.app/en"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-portfolio-oscuro.svg"><img alt="Portfolio" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-portfolio-claro.svg" height="41"></picture></a>
  <a href="https://www.linkedin.com/in/hernandorey/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-linkedin-oscuro.svg"><img alt="LinkedIn" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-linkedin-claro.svg" height="41"></picture></a>
  <a href="https://github.com/hrking31"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-github-oscuro.svg"><img alt="GitHub" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-github-claro.svg" height="41"></picture></a>
  <a href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=hrking31@gmail.com"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-correo-oscuro.svg"><img alt="hrking31@gmail.com" src="https://raw.githubusercontent.com/hrking31/hrking31/main/firma/boton-correo-claro.svg" height="41"></picture></a>
</p>
