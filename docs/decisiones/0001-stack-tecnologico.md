# 0001 · Stack tecnológico de motorsheet

Fecha: 2026-12-13 · Estado: aceptada

## Contexto

motorsheet sirve para llevar el control de uno o varios vehículos en Colombia: vencimientos regulados (SOAT, revisión técnico-mecánica, seguros, impuesto vehicular, licencia), mantenimientos por kilometraje o por tiempo, y gastos (combustible, mantenimiento, lavado, accesorios, parqueadero, peajes, multas). Debe funcionar como **app web y como app móvil (iOS y Android)** con los mismos datos. Es un proyecto personal de un solo desarrollador, así que el criterio principal es **una sola base de código y poca operación**.

Restricciones del entorno: Mac Intel sin Xcode completo ni Homebrew. Se instaló Node.js 26 LTS con `fnm`. Para compilar iOS sin Xcode se usan Expo Go y las compilaciones en la nube de EAS.

## Decisión

Las versiones se verificaron en npm el 2026-12-13.

| Área                      | Elección                                                                                                                                            | Versión                          | Por qué                                                                                                                                                                                                                          | Alternativas descartadas                                                                                                                      |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Plataforma                | **Expo** + React Native                                                                                                                             | SDK 58 (RN 0.88)                 | Un único código para iOS, Android y web. En desarrollo se prueba en el móvil con Expo Go, sin Xcode.                                                                                                                             | Flutter: su versión web va peor y obliga a aprender Dart. Web y móvil por separado: dos apps que mantener.                                    |
| Navegación                | **Expo Router**                                                                                                                                     | 58.x                             | Rutas basadas en archivos y URLs reales en la web. Viene incluido con el SDK.                                                                                                                                                    | React Navigation sin Router: hay que configurar los enlaces a mano.                                                                           |
| Lenguaje                  | **TypeScript** estricto                                                                                                                             | la que fije la plantilla de Expo | Los tipos protegen el dominio: dinero, fechas, kilometraje.                                                                                                                                                                      | —                                                                                                                                             |
| Backend                   | **Supabase** (Postgres, Auth, Row Level Security, Storage)                                                                                          | supabase-js 2.120                | Los gastos y los reportes son relacionales y se agregan con SQL. RLS aísla los datos de cada usuario sin escribir una API propia. Storage guarda las fotos de facturas y de pólizas. El plan gratuito alcanza para uso personal. | Firebase: NoSQL, y los reportes por categoría y mes son incómodos. API propia (Fastify + Postgres): más código y más servidores que mantener. |
| Acceso a datos            | **Puertos (interfaces) en `application/`, adaptador Supabase en `infrastructure/`**                                                                 | —                                | El dominio no depende de Supabase, y se podría cambiar de backend o añadir modo offline sin tocar las reglas.                                                                                                                    | —                                                                                                                                             |
| Estado del servidor       | **TanStack Query**                                                                                                                                  | 5.108                            | Caché, reintentos y actualización de datos con muy poco código.                                                                                                                                                                  | Redux o Zustand para todo: reimplementa la caché a mano.                                                                                      |
| Estado local de UI        | Estado de React y Context                                                                                                                           | —                                | Por ahora no hay estado global complejo (YAGNI). Si aparece, se evalúa Zustand.                                                                                                                                                  | Zustand desde el inicio: aún no hace falta.                                                                                                   |
| Offline                   | **Fase 1: solo con conexión**, con la caché de TanStack Query                                                                                       | —                                | Registrar un tanqueo o un gasto casi siempre se hace con conexión. El puerto de repositorios deja el modo offline como un adaptador nuevo.                                                                                       | PowerSync (2.4) o Legend-State: sincronización completa offline a cambio de bastante complejidad. Se reevalúa con un ADR si hace falta.       |
| Formularios               | **react-hook-form + zod**                                                                                                                           | 7.93 / 4.6                       | Formularios fluidos en web y móvil. Zod valida la entrada **en el borde** (UI y respuestas de la API); el dominio valida con sus propios objetos de valor, sin depender de zod.                                                  | Formik: más lento y menos mantenido.                                                                                                          |
| Estilos                   | **NativeWind** (Tailwind)                                                                                                                           | 4.2                              | Es la opción que señala la documentación de Expo para estilos universales y la más adoptada. Las mismas clases sirven en web y en móvil.                                                                                         | Tamagui: más configuración. Unistyles 3: muy bueno, pero aporta menos para una app de formularios y listas.                                   |
| Fechas                    | **date-fns**                                                                                                                                        | 4.4                              | Aritmética de calendario fiable (vencimientos anuales, fin de mes, días restantes). Se importa solo lo que se usa. El dominio trabaja con fechas de calendario (`AAAA-MM-DD`) para evitar errores de zona horaria.               | Escribir la aritmética de fechas a mano: produce errores. `Temporal`: aún no está garantizado en el motor de React Native (Hermes).           |
| Dinero                    | **Enteros en pesos colombianos** dentro de un objeto de valor `Money`                                                                               | —                                | El peso no usa decimales en la práctica, así que se evitan los errores de redondeo sin añadir una librería.                                                                                                                      | dinero.js: no hace falta con una sola moneda.                                                                                                 |
| Recordatorios             | **expo-notifications** (notificaciones locales programadas en el móvil). En web, **correo** con una Edge Function de Supabase y `pg_cron` (fase 2). | 58.1                             | Los vencimientos se conocen con antelación, así que las notificaciones locales funcionan sin servidor de push.                                                                                                                   | Push remoto desde el día uno: más infraestructura.                                                                                            |
| Pruebas                   | **Jest 30 + jest-expo** para todo. **React Native Testing Library 14** para componentes.                                                            | 30.5 / 58.0 / 14.1               | Es la ruta documentada y soportada por Expo. **Un solo ejecutor de pruebas** para dominio y UI (KISS).                                                                                                                           | Vitest (5.1): más rápido, pero Expo no lo soporta oficialmente, y combinarlo con Jest obliga a mantener dos configuraciones.                  |
| Pruebas end-to-end        | **Maestro** (fase 2, pocos flujos críticos)                                                                                                         | —                                | Flujos escritos en YAML, funciona con Expo y no necesita código nativo.                                                                                                                                                          | Detox: requiere más configuración nativa.                                                                                                     |
| Lint y formato            | **eslint-config-expo** (configuración plana) + **Prettier**. Además, `tsc --noEmit` como parte del lint.                                            | 58.0 / 3.10                      | Es la configuración oficial de Expo. Prettier evita discusiones de formato.                                                                                                                                                      | Biome: rápido, pero sin las reglas específicas de Expo y React Native.                                                                        |
| Compilación y publicación | **EAS Build / Submit** para las tiendas. **`expo export -p web`** para la web estática (EAS Hosting u otro hosting estático).                       | —                                | Compila iOS en la nube sin Xcode local. El plan gratuito alcanza para uso personal.                                                                                                                                              | Compilar en local: requiere Xcode y Android Studio.                                                                                           |

### Arquitectura: hexagonal ligera en un solo paquete

```
motorsheet/
├── src/domain/             entidades y objetos de valor (Vehicle, Obligation, MaintenancePlan, Expense, Money, Odometer); reglas puras
├── src/application/        casos de uso y puertos (VehicleRepository, ExpenseRepository, Clock, ReminderScheduler)
├── src/infrastructure/     adaptadores: Supabase, expo-notifications, reloj del sistema
├── src/app/                pantallas (Expo Router); solo llaman a los casos de uso
└── supabase/migrations/    esquema SQL y políticas RLS (cuando se conecte Supabase)
```

Regla de dependencias: `app → application → domain`, e `infrastructure → application → domain`. Las carpetas van en inglés, como el resto de identificadores de código. El dominio no importa nada de React, Expo ni Supabase. Se descarta un monorepo con varios paquetes porque solo hay una aplicación; se reevaluaría si se añade, por ejemplo, un backend propio.

### Reglas de dominio previstas (Colombia)

Hay que verificar con la normativa vigente antes de implementarlas. Se modelan como datos configurables, no como constantes fijas en el código.

- **SOAT:** vigencia anual desde la fecha de expedición.
- **Revisión técnico-mecánica:** en vehículos particulares nuevos, la primera a los 5 años de la matrícula y luego cada año; en motos, la primera a los 2 años.
- **Impuesto vehicular:** las fechas dependen del departamento, así que el usuario las configura.
- **Mantenimientos:** vencen al cumplirse el kilometraje **o** el tiempo, lo que ocurra primero.
- **Rendimiento:** km/galón entre dos tanqueos a tanque lleno.
- **Estados de un vencimiento:** `al día`, `por vencer` (30 días o menos) y `vencido`.

### Alcance por fases

1. **MVP:** vehículos, vencimientos con estados y avisos locales, gastos y tanqueos con rendimiento, resumen mensual por categoría.
2. Planes de mantenimiento por kilómetros, fotos de facturas y pólizas (Storage), recordatorios por correo en web, exportar a CSV.
3. Modo offline (ADR propio), pruebas end-to-end con Maestro y publicación en tiendas.

## Consecuencias

- **A favor:** un solo código y un solo lenguaje; casi nada que operar; el dominio se puede probar al 100 % sin simuladores; se puede cambiar de backend o añadir offline sin reescribir.
- **En contra:** algunas APIs nativas no existen en la web (las notificaciones locales, por ejemplo), lo que exige adaptadores por plataforma. Además, se depende de servicios gestionados (Supabase y EAS).
- **Riesgos a vigilar:**
  - Los proyectos gratuitos de Supabase se pausan tras un tiempo sin actividad; hay que confirmarlo en sus condiciones actuales.
  - Las actualizaciones de Expo SDK son aproximadamente trimestrales; hay que ejecutar `npx expo-doctor` antes de cada una.

## Fuentes

- Expo SDK 58: https://expo.dev/changelog/sdk-58
- Pruebas unitarias en Expo (jest-expo, Jest 30): https://docs.expo.dev/develop/unit-testing/
- Tailwind y NativeWind en Expo: https://docs.expo.dev/guides/tailwind/
- Expo Router v55 (web): https://expo.dev/blog/expo-router-v55-more-native-navigation-more-powerful-web
- Local-first en Expo: https://docs.expo.dev/guides/local-first/
- Comparativa de estilos 2026 (blog de terceros): https://reactnativerelay.com/article/react-native-styling-2026-nativewind-unistyles-tamagui-compared
- Versiones consultadas con `npm view` el 2026-12-13.
