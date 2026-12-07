# Nexus LIMS — Laboratory Information Management

A laboratory information management interface with patient/profile entry flows. The source includes patient search, new-profile creation, forms and dashboard layout components.

## Features / current application areas

Create patient/profile records; search existing patients; structured patient forms; dashboard navigation and shared UI. Laboratory test, specimen and result workflows should be confirmed in the configured application before operational use.

## Technology stack

React, TypeScript, Vite, Supabase integration, Tailwind CSS, Radix UI.

## Getting started

### Prerequisites

- Node.js 20 or a compatible version required by the lockfile
- npm
- Git

### Install dependencies

```bash
git clone https://github.com/Dev-raj3868/Nexus-LIMS.git
cd Nexus-LIMS
npm install
```

### Start the development server

```bash
npm run dev
```

### Create a production build

```bash
npm run build
```

See the package manifest for exact scripts and version requirements.

## Configuration and data protection

- Store API URLs and credentials in local environment variables or secure deployment settings.
- Do not commit production secrets or real patient data.
- Use synthetic/test records during development.
- Enforce authentication, role-based authorization, auditability and appropriate privacy controls on the backend before using real clinical or laboratory records.
- This project documentation is not a statement of regulatory certification or clinical validation.

## License

All rights are reserved. See [LICENSE](./LICENSE) for viewing and evaluation restrictions.

## Author

**Dev Raj** · [GitHub](https://github.com/Dev-raj3868)
