# Hoja de ruta

Avance del proyecto por versión (R-015). Casillas: `[ ]` pendiente, `[~]` en curso, `[!]` bloqueada y `[x]` hecha, es decir, integrada en `develop`; una versión con su etiqueta en `main` está publicada. `## Historial` solo crece: una entrada fechada por cada integración, tarea nueva, bloqueo o publicación.

## v0.1.0 · MVP de vehículos y vencimientos

- [x] Cobertura del 100 % y comando de verificación · `chore/cobertura-y-verificacion`
- [x] Registro de vehículos · `feature/registro-vehiculos`
- [x] Configuración local fuera del repositorio y documentación · `chore/gitignore-y-docs-expo`
- [ ] Fechas de obligaciones con años de cuatro cifras · `fix/fechas-obligaciones`
- [ ] Estilos con NativeWind y botón primario común · `chore/estilos-nativewind`
- [ ] Versión 0.x durante el MVP · `chore/version-0x`
- [!] Registro de vencimientos (SOAT, seguros y obligaciones del vehículo) · `feature/registro-vencimientos` · bloqueada: decidir si la licencia de conducción es del propietario o del vehículo
- [ ] Observabilidad, manejo de errores y nivel de auditoría
- [ ] Integración continua y licencia

## v0.2.0 · Renovaciones y gastos

- [ ] Renovación de vencimientos con historial de periodos · `feature/renovacion-vencimientos`
- [ ] Registro de gastos: mantenimiento, limpieza, combustible y accesorios
- [!] Persistencia en Supabase en lugar del almacenamiento local · bloqueada: crear las cuentas de los entornos

## Más adelante

- [ ] Fechas regulatorias sugeridas
- [ ] Versión web

## Historial

- 2026-12-13 · Integrada `chore/cobertura-y-verificacion`: cobertura del 100 % y comando de verificación
- 2026-12-13 · Integrada `feature/registro-vehiculos`: registro de vehículos
- 2026-12-13 · Integrada `chore/gitignore-y-docs-expo`: configuración local fuera del repositorio y documentación
- 2026-12-26 · Bloqueada: registro de vencimientos (SOAT, seguros y obligaciones del vehículo)
- 2026-12-26 · Bloqueada: persistencia en Supabase en lugar del almacenamiento local
- 2026-12-26 · Hoja de ruta integrada en `develop`, con estados e historial (R-015)
