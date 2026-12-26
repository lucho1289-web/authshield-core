# authshield-core — Estado real y plan de retoma

> Relevamiento hecho el 2026-12-09 leyendo todo `src/`, `package.json`, `docker-compose.yml`, `tsconfig.json`, `api.http` y el historial de Git. La base real y la API se verificaron el 2026-12-10 (ver "Estado real de la base" y la bitácora del roadmap). Estimado reajustado ese día.

## 1. Qué hay hoy

Seis commits entre el 2026-07-18 y el 2026-09-01 (el último, `e90412d`). Unas 600 líneas de TypeScript en `src/`.

| Módulo | Estado | Notas |
|---|---|---|
| Registro / login (JWT, bcrypt, zod) | Funciona | Token de 2 h. Todo usuario nuevo queda con rol `user`. |
| Middlewares `authenticateToken`, `checkRole`, `validateBody`, `errorMiddleware` | Funcionan, con huecos (ver §3) | |
| CRUD de servicios con baja lógica | Funciona, con huecos | `POST/PUT/DELETE` sin proteger; los "no encontrado" devuelven 500 en vez de 404. |
| Turnos (`appointments`) | No existe | Es lo que sigue. |
| Barberos y disponibilidad | No existe | La tabla `barber_services` está en `init-db.ts`, pero ningún código la usa. |

**Flujo de una request** (para recordarlo): `app.ts` → router (`routes/`) → middlewares (`authenticateToken` → `checkRole` → `validateBody`) → controller (recibe `req`, llama al service, responde) → service (reglas de negocio, lanza `Error`) → repository (SQL con `pool.query`) → PostgreSQL. Cualquier error llega con `next(error)` a `errorMiddleware`.

### Estado real de la base (verificado 2026-12-10)
Tablas existentes: `permissions`, `refresh_tokens`, `role_permissions`, `roles`, `services`, `users`. **No existe `barber_services`** (solo está en el script roto). Hay 6 servicios (1 activo) y 4 usuarios, todos con rol `user`.

### Prueba de la API (2026-12-10)
Confirmado en vivo: un usuario con rol `user` entra a `/admin/dashboard` y a `/inactive`; "no encontrado" y "registro repetido" devuelven 500; un token falso da 403; `POST/PUT/DELETE` de servicios no piden token. Detalle en la bitácora de [ROADMAP.md](ROADMAP.md).

## 2. Tablas definidas en `init-db.ts`

`roles`, `permissions`, `role_permissions`, `users`, `refresh_tokens`, `services`, `barber_services`. Se usan en código solo `roles`, `users` y `services`.

Columnas de `users` que existen y todavía no se usan: `email_verified`, `blocked_until`, `failed_login_attempts`. Tampoco se usan `refresh_tokens`, `permissions` ni `role_permissions`.

## 3. Problemas encontrados (ordenados por gravedad)

### Bloqueantes
1. ✅ *Resuelto (2026-12-11, probado en una base temporal):* **`init-db.ts` no compilaba.** (Texto original:) La plantilla SQL se cierra en la línea 61 y las secciones 7 y 8 (`services`, `barber_services`) quedaron *afuera* del string. `npx tsc` da errores de sintaxis ahí. Una base nueva no se puede crear desde cero con este script.
2. **`services` no coincide entre el script y el código.** ✅ *Verificado en la DB (2026-12-10):* la tabla real tiene PK `id`, `name VARCHAR(50) UNIQUE` y no tiene `created_at`; `init-db.ts` define `intern_id`, `VARCHAR(100)` y `created_at`. La tabla real se creó a mano y el script quedó desactualizado.
3. ✅ *Resuelto (2026-12-13):* las rutas usan `checkRole([ROLES.admin])`. Texto original: **El rol 1 es `user`, no admin, y el control de admin deja pasar a cualquiera.** ✅ *Verificado en la DB:* `roles` tiene solo `user` (1) y `admin` (2); no existe `barber`. Los 4 usuarios existentes tienen `role_id = 1`. El código usa `checkRole([1])` como "admin", así que **todo usuario registrado puede listar inactivos y reactivar servicios**, y el rol `admin` (2) no lo usa nadie. El documento de contexto original (rol 1 = admin, 2 = cliente) estaba al revés.
4. **No hay forma de crear un admin ni un barbero desde la API.** `registerUser` siempre asigna `user`. Hoy se hace a mano en la DB.

### Seguridad
5. ✅ *Resuelto (2026-12-13).* Texto original: `POST /`, `PUT /:id` y `DELETE /:id` de servicios sin `authenticateToken` ni `checkRole`. `api.http` los comenta como "Protegido por Token Admin", pero la ruta no lo está.
6. ✅ *Resuelto (2026-12-23); la clave vieja sigue en el historial del repo, que es público.* Texto original: `docker-compose.yml` tiene la contraseña de la DB escrita en el archivo y está commiteada. Pasarla a variables de entorno. Si ese valor se usa en otro lado, cambiarlo.
7. ✅ *Resuelto (2026-12-23).* Texto original: `api.http` guarda un JWT real y contraseñas de prueba. El token ya venció, pero conviene no commitear tokens.
8. `authenticateToken` responde 403 cuando el token es inválido o vencido; lo correcto es 401. Los 403 son para "autenticado pero sin permiso".
9. ✅ *Resuelto (2026-12-23).* Texto original: `.env.example` no incluye `JWT_SECRET` ni `PORT`, y `env.ts` exige `JWT_SECRET`. Un clon nuevo no arranca sin adivinarlo.

### Calidad y robustez
10. **Los errores de negocio siempre dan 500.** `errorMiddleware` solo distingue `ZodError`; todo lo demás es 500. Entonces "Servicio no encontrado" devuelve 500 (no 404) y "ya existe un servicio activo" también (debería ser 409). La definición de terminado exige 404/409, así que Servicios no está realmente cerrado. Falta una clase de error con código HTTP.
11. `register` devuelve 500 genérico si el email o el usuario ya existen (debería ser 409).
12. **zod 4:** `required_error` ya no se usa (ahora es `error`) y `ZodError.errors` pasó a `.issues`. `error.middleware.ts` usa `err.errors`, que ya no existe en zod 4 (hoy no se dispara porque `validateBody` atrapa los errores de zod antes).
13. **`tsc` falla (156 errores sin contar `init-db.ts`).** El proyecto corre solo porque `tsx` no verifica tipos. La mayoría viene de la configuración: `verbatimModuleSyntax` con `"type": "commonjs"` es incompatible con los `import ... from` normales. Además faltan `@types/pg` y hay un par de errores reales de tipos (`JWT_SECRET`, retornos). "Compila" de la definición de terminado hoy no se está chequeando.
14. `updateService` no valida que el nombre nuevo no choque con otro servicio. `reactivateService` no verifica que el servicio exista antes de reactivar (devuelve null y se traduce en 500).
15. `getServiceById` con `id` no numérico (`/api/services/abc`) hace `Number('abc')` = `NaN` y llega a la DB. **Resuelto el 2026-12-26:** `validateParams(paramsschema)` responde 400 antes de llegar al controller.
16. Sin tests, sin script `start`/`build`. (README: hecho el 2026-12-23.)

### Diferencias con el documento de contexto
- El documento habla de 2 roles; el código y el esquema tienen 3 (`user`, `admin`, `barber`) y una tabla de barberos-servicios. **Los turnos tienen que ser por barbero** (`barber_id`), porque la superposición se valida por barbero, no global. El documento omitía este campo.
- El documento dice `dotenvx`; `package.json` solo tiene `dotenv`.
- `uuid` está instalado pero la DB ya genera `public_id` con `gen_random_uuid()`. No hace falta.
- Falta decidir qué identificador se expone en las URLs: `intern_id` (consecutivo, adivinable) o `public_id` (UUID).

## 4. Plan por etapas

Una "sesión" = unas 2 a 3 horas de trabajo. Quién hace qué:
- **Vos** escribís el código de cada capa nueva y de las correcciones que tienen decisión (Regla 1).
- **Yo** hago solo lo extremadamente repetitivo: cambios mecánicos masivos (por ejemplo, `import type` en todos los archivos), bloques repetidos de `api.http`, README, andamiaje de tests, mensajes de commit.

| Etapa | Qué incluye | Sesiones |
|---|---|---|
| **0. Re-arranque** | Levantar Docker, mirar la DB real (`\d services`, `SELECT * FROM roles`), correr todo `api.http`, repasar el flujo de una request con código tuyo. Cerrar los puntos "a verificar" (2, 3). | 1–2 |
| **1. Cimientos** | Arreglar `init-db.ts` y alinear `id`/`intern_id`. Fijar qué rol es admin/barber/cliente y dejarlo en constantes. `AppError` con status (404/409/401). Proteger `POST/PUT/DELETE` de servicios. Sacar la contraseña del compose. `.env.example` completo. Migrar a zod 4. Dejar `tsc` limpio. Cómo crear un admin (seed). | 4–5 |
| **2. Turnos (núcleo)** | Diseño (`barber_id`, `start_time`/`end_time`, estados, zona horaria) → tabla → schema → repository → service → controller → routes → pruebas. Reglas: servicio activo, no pasado, sin superposición por barbero, permisos por rol. | 6–8 |
| **3. Barberos y disponibilidad** | Usar `barber_services`, horarios de trabajo por barbero y un endpoint de horarios libres (el frontend lo necesita para ofrecer turnos). Alta de barberos por el admin. | 4–6 |
| **4. Endurecer auth** | Refresh tokens, bloqueo por intentos fallidos, rate limiting, `helmet`, `cors`, decidir `public_id` en URLs. Verificación de email: opcional, se puede dejar para después. | 3–5 |
| **5. Entrega** | Tests de integración de los flujos críticos, scripts `build`/`start`, Dockerfile de la API, README, despliegue. | 3–4 |

### Estimado

- **MVP usable** (etapas 0 a 3, más lo mínimo de la 4 y el README): **unas 18 a 25 sesiones**.
- **Completo** (todas las etapas): **unas 24 a 34 sesiones**.
- Con 2 sesiones por semana: MVP en **9 a 13 semanas**; con 4 por semana, en **5 a 7**.

Supuestos y riesgos: no sé cuántas horas por semana tenés. Tomé como referencia tu ritmo anterior (un bloque funcional cada 1 o 2 semanas, de julio a septiembre). Las etapas 2 y 3 son las que más pueden moverse: dependen de cuántas reglas de agenda decidamos (horarios por barbero, feriados, turnos de varios servicios). La estimación se reajusta después de la etapa 0, cuando tengamos el estado real de la DB.

## 5. Decisiones abiertas (a definir con Lucho)

1. ~~¿Un solo barbero o varios?~~ **Resuelto (2026-12-11):** hay al menos 2 barberos (los dos dueños, que también administran), así que `barber_id` es obligatorio y la etapa 3 es necesaria. Una sola barbería, sin multi-tenant. Ver decisiones en [ROADMAP.md](ROADMAP.md). También resuelto (2026-12-11): no hay empleados que no sean dueños, así que **solo existen los roles `user` y `admin`** y no se crea `barber`.
2. ¿`end_time` guardado en la tabla o calculado? (Pensarlo junto con la regla de no superposición.)
3. ¿Los horarios libres salen de una grilla fija (cada 30 min) o de la duración de cada servicio?
4. ¿Se puede reservar con anticipación máxima? ¿Y cancelar hasta cuándo?
5. ¿Qué identificador se expone en la API: `intern_id` o `public_id`?
6. ¿Dónde se va a desplegar? (Condiciona el Dockerfile y las variables de entorno.)
