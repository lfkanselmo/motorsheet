# Desarrollo

## Comandos

- Comando de pruebas: `npm test`
- Comando de lint: `npm run lint`
- Comando de formato: `npm run format`
- Comando de verificación: `npm run verify`

`npm run lint` ejecuta ESLint (config de Expo), `tsc --noEmit` y `prettier --check`. `npm test` mide la cobertura y falla por debajo del umbral. `npm run verify` ejecuta lint, pruebas con cobertura y la compilación web (`expo export`). Node.js se gestiona con `fnm` (versión LTS por defecto). Los paquetes se instalan con `npx expo install <paquete>`, que resuelve versiones compatibles con el SDK.

## Trabajo con Expo

- `ios/` y `android/` se generan (Continuous Native Generation) y no se versionan ni se editan a mano: la configuración nativa va en `app.json` y en config plugins.
- Expo Go solo incluye sus módulos nativos; tras añadir una librería con código nativo hace falta un development build (`npx expo run:ios|android` o `npx eas-cli@latest build --profile development`).
- Se prefieren los módulos recomendados de Expo a librerías de terceros.
- Antes de escribir código que use APIs de Expo, EAS o React Native, se consulta la documentación de la versión del SDK en uso (`https://docs.expo.dev/versions/v<mayor>.0.0/`) y, para lo demás, el índice `https://docs.expo.dev/llms.txt`.
- Diagnóstico de dependencias: `npx expo-doctor`; versiones incompatibles: `npx expo install --fix`.
- Compilación, firma y actualizaciones OTA con EAS (`npx eas-cli@latest build|submit|update`).

## Cobertura

- Umbral: 100 % global (líneas, ramas, funciones, sentencias), configurado en `package.json` (`jest.coverageThreshold`).
- Exclusiones:
  - `src/app/**`: solo re-exportaciones de rutas y la raíz de composición, sin lógica (Expo Router convierte en ruta cualquier archivo de esa carpeta, así que las pantallas y sus pruebas viven en `src/ui/`).
  - `**/*.test.{ts,tsx}`: las propias pruebas.

## Ramas y entornos

Gitflow simplificado: `main` (producción), `develop` (desarrollo) y ramas `feature/*`, `fix/*`, `chore/*` y `hotfix/*` integradas con `git merge --no-ff`.

- `main` → **producción**: pendiente de configurar (proyecto Supabase de producción, canal `production` de EAS Update y hosting web de producción).
- `develop` → **desarrollo**: pendiente de configurar (proyecto Supabase de desarrollo, canal `preview` de EAS Update y hosting web de pruebas).
- Variables de entorno: cuando exista la primera, se versiona `.env.example` y los valores reales van en `.env.development.local` / `.env.production.local` (ignorados por git).
