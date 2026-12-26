# Hoja de ruta

Avance del proyecto por versión. Cada tarea marcada `[x]` está integrada en `develop`; una versión con su etiqueta en `main` está publicada. Formato: `- [ ] Tarea · \`rama\` · bloqueada: motivo` (la rama y el bloqueo son opcionales).

## v0.1.0 · MVP de vehículos y vencimientos

- [x] Cobertura del 100 % y comando de verificación · `chore/cobertura-y-verificacion`
- [x] Registro de vehículos · `feature/registro-vehiculos`
- [x] Configuración local fuera del repositorio y documentación · `chore/gitignore-y-docs-expo`
- [ ] Fechas de obligaciones con años de cuatro cifras · `fix/fechas-obligaciones`
- [ ] Estilos con NativeWind y botón primario común · `chore/estilos-nativewind`
- [ ] Versión 0.x durante el MVP · `chore/version-0x`
- [ ] Registro de vencimientos (SOAT, seguros y obligaciones del vehículo) · `feature/registro-vencimientos` · bloqueada: decidir si la licencia de conducción es del propietario o del vehículo
- [ ] Observabilidad, manejo de errores y nivel de auditoría
- [ ] Integración continua y licencia

## v0.2.0 · Renovaciones y gastos

- [ ] Renovación de vencimientos con historial de periodos · `feature/renovacion-vencimientos`
- [ ] Registro de gastos: mantenimiento, limpieza, combustible y accesorios
- [ ] Persistencia en Supabase en lugar del almacenamiento local · bloqueada: crear las cuentas de los entornos

## Más adelante

- [ ] Fechas regulatorias sugeridas
- [ ] Versión web
