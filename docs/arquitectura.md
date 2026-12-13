# Arquitectura

Hexagonal ligera en un único paquete Expo (iOS, Android y web). Decisión y stack completos en [0001 · Stack tecnológico](decisiones/0001-stack-tecnologico.md); persistencia local provisional (AsyncStorage) hasta tener Supabase en [0002 · Persistencia local provisional](decisiones/0002-persistencia-local-provisional.md).

```
src/domain/          entidades, objetos de valor y reglas puras (sin React, Expo ni Supabase)
src/application/     casos de uso y puertos (interfaces de repositorios, reloj, recordatorios)
src/infrastructure/  adaptadores (AsyncStorage, más adelante Supabase y expo-notifications), reloj del sistema y composición de servicios
src/ui/              pantallas, componentes y contexto de servicios, con sus pruebas al lado; usan casos de uso vía useServices()
src/app/             rutas de Expo Router: solo re-exportan pantallas de src/ui; _layout.tsx es la raíz de composición
```

Regla de dependencias: `ui → application → domain` e `infrastructure → application → domain`. `domain` no importa nada externo. `src/app/_layout.tsx` es el único archivo que importa `infrastructure` (para crear los servicios). Las carpetas se crean cuando las usa la primera prueba o pantalla que las necesite.

## Convenciones propias

- Código en inglés; textos de la interfaz en español (Colombia).
- Las pruebas van junto al archivo que prueban: `nombre.test.ts(x)`.
- Fechas de calendario en el dominio como `IsoDate` (`AAAA-MM-DD`), sin hora ni zona horaria; "hoy" llega siempre como parámetro o mediante el puerto `Clock`, nunca con `new Date()` dentro del dominio.
- Dinero como entero en pesos colombianos (COP).
- Las reglas regulatorias (SOAT, revisión técnico-mecánica, impuesto) son datos configurables, no constantes fijas en el código.
