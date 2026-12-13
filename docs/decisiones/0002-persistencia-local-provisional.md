# 0002 · Persistencia local provisional

Fecha: 2026-12-13 · Estado: aceptada

## Contexto

El ADR 0001 elige Supabase como backend para que web y móvil compartan datos. Todavía no existe la cuenta de Supabase, y el primer incremento del MVP (registro de vehículos) debe poder usarse ya en web y en móvil.

## Decisión

- Mientras no exista Supabase, los repositorios se implementan con **AsyncStorage** (`@react-native-async-storage/async-storage`). En web usa `localStorage` y en móvil el almacenamiento del dispositivo; funciona en Expo Go sin configuración nativa.
- Los datos se guardan como JSON en claves versionadas (`motorsheet:vehicles:v1`, …).
- El acceso pasa siempre por los puertos de `src/application` (`VehicleRepository`, …). El adaptador Supabase sustituirá a este sin cambios en `domain` ni en `application`.
- **Los datos locales son desechables:** cuando llegue Supabase no se migran, así que no se construye exportación ni importación.
- Se descarta `expo-sqlite`: en web requiere WASM, cambios en Metro y cabeceras COOP/COEP, demasiado para pocos registros provisionales.

## Consecuencias

- **A favor:** la app es usable desde ya, sin cuentas ni servidores; el puerto queda probado antes de conectar el backend.
- **En contra:** web y móvil **no comparten datos** hasta Supabase, y los datos se pierden si se borran los datos del navegador o se desinstala la app.
- La placa única solo está garantizada dentro de un proceso (cola de registros en `registerVehicle`). Con Supabase pasará a ser una restricción `UNIQUE (user_id, plate)` en la base de datos, y el error `duplicatePlate` deberá derivarse de la violación de esa restricción.
- Este ADR queda **reemplazado** cuando se acepte el ADR que conecte Supabase.
