# authshield-core — Guía del proyecto (qué es cada cosa)

Referencia para recordar **qué hay en cada carpeta, archivo, tabla y rol**, y para qué sirve. Describe el estado al 2026-12-10, verificado contra el código y contra la base real. Los problemas y el plan están en [ESTADO-Y-PLAN.md](ESTADO-Y-PLAN.md); el tablero de tareas, en [ROADMAP.md](ROADMAP.md).

## 1. La idea en una frase

Una API REST (un servidor que responde JSON por HTTP) para una barbería: los clientes se registran, inician sesión, ven los servicios y reservan turnos; el administrador gestiona los servicios y la agenda. Hoy funcionan **usuarios/login**, **servicios**, **reservar un turno** y **ver mis turnos**. Falta la agenda, cancelar y marcar turnos.

## 2. Archivos de la raíz

| Archivo | Para qué sirve |
|---|---|
| `package.json` | Lista de dependencias y scripts. `npm run dev` arranca el servidor y lo reinicia al guardar; `npm run db:init` crea las tablas (`src/init-db.ts`). |
| `package-lock.json` | Versiones exactas instaladas. No se edita a mano. |
| `node_modules/` | Las librerías descargadas. No se toca ni se commitea. |
| `tsconfig.json` | Reglas de TypeScript (estrictas). Hoy `tsc` no pasa con esta config; el proyecto corre porque `tsx` no verifica tipos. |
| `docker-compose.yml` | Define el contenedor de PostgreSQL 16: nombre `authshield_postgres_container`, base `authshield_db`, puerto de tu PC **5433** → 5432 del contenedor, y un volumen `postgres_backend_data` donde viven los datos. Usuario, contraseña, base y puerto salen de `.env`. Se levanta con `docker compose up -d`. |
| `.env` | Tus variables reales (host, puerto, usuario y clave de la DB, `JWT_SECRET`, `PORT`). **Secreto, no se commitea** (está en `.gitignore`). |
| `.env.example` | Plantilla de `.env`, sin valores secretos. Se copia como `.env` en cada computadora. |
| `.gitignore` | Le dice a Git que ignore `.env`, `node_modules/`, builds, logs y dumps de la base. |
| `README.md` | Instalación desde cero y cómo trabajar desde dos computadoras. |
| `sync.ps1` | Trae lo último de GitHub; con un mensaje, además commitea y sube. |
| `scripts/` | `db-backup.ps1` y `db-restore.ps1`: copian y restauran los datos de la base. |
| `api.http` | Tus pruebas manuales. Con la extensión REST Client de VS Code, cada bloque separado por `###` se ejecuta con un clic. Usa `{{baseUrl}}` y `{{authToken}}`, que sale solo de la respuesta del login. La contraseña de prueba se lee de `TEST_USER_PASSWORD` en `.env`. |
| `CLAUDE.md` | Instrucciones y contexto que lee Claude Code en cada sesión. |
| `docs/` | Esta documentación (ver §9). |

## 3. Las librerías (`dependencies`)

| Librería | Qué hace en el proyecto |
|---|---|
| `express` (v5) | El servidor HTTP: recibe requests, las enruta y responde. |
| `pg` | El driver de PostgreSQL. Se usa con `pool.query(sql, [parametros])`. |
| `zod` (v4) | Valida la forma de los datos que llegan (por ejemplo, que `email` sea un email). |
| `jsonwebtoken` | Crea (`sign`) y verifica (`verify`) los tokens JWT del login. |
| `bcrypt` | Convierte la contraseña en un hash irreversible y la compara al loguear. |
| `dotenv` | Lee `.env` y lo carga en `process.env`. |
| `uuid` | Genera el `public_id` de cada usuario (la base también podría hacerlo sola). |
| `tsx` / `typescript` (dev) | Ejecutan y chequean TypeScript. |

## 4. La carpeta `src/`, archivo por archivo

El servidor arranca en `app.ts`. Cada request atraviesa estas capas: **routes → middlewares → controller → service → repository → base de datos**.

### `src/app.ts` (arranque)
Crea la app de Express, activa `express.json()` (para leer el cuerpo JSON de las requests), monta las rutas (`/api/users`, `/api/services` y `/api/appointments`), pone el `errorMiddleware` al final y escucha en el puerto `env.PORT`.

### `src/config/` (configuración)
- **`env.ts`**: carga `.env` y lo valida con zod. Si falta una variable obligatoria (`DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET` de 10+ caracteres), el programa se corta al arrancar con un mensaje. Exporta `env` ya tipado.
- **`database.ts`**: crea el `pool` de conexiones a PostgreSQL y lo exporta. Todos los repositories lo importan para hacer consultas. Si el pool tiene un error inesperado, apaga el programa.

### `src/init-db.ts` (creación de tablas)
Script que se corre una sola vez a mano para crear las tablas y sembrar los roles. Desde 2026-12-11 **funciona** (probado en una base vacía): crea las 7 tablas, siembra `user`=1 y `admin`=2 con ids fijos y deja el contador de `SERIAL` al día. Sigue habiendo una diferencia con tu base real: `services.created_at` existe en el script y no en la base. Ver ESTADO-Y-PLAN §3.

### `src/routes/` (qué URL va a qué función)
Cada archivo define un `Router` y asocia **método + ruta → cadena de middlewares → controller**. El orden importa: Express lee de arriba hacia abajo.
- **`user.routes.ts`** (montado en `/api/users`):
  - `POST /register` y `POST /login`: públicas, validan el cuerpo con zod.
  - `GET /me`: requiere token; devuelve los datos del token.
  - `GET /admin/dashboard`: requiere token y `checkRole([ROLES.admin])`; es una ruta de prueba.
- **`service.routes.ts`** (montado en `/api/services`):
  - `GET /` (servicios activos) y `GET /:id`: públicas.
  - `POST /`, `PUT /:id`, `DELETE /:id` (baja lógica): con token y `checkRole([ROLES.admin])`.
  - `GET /inactive` y `PATCH /:id/reactivate`: con token y `checkRole([ROLES.admin])`.
  - `/inactive` va **antes** de `/:id` para que Express no tome la palabra "inactive" como un id.
- **`appointment.routes.ts`** (montado en `/api/appointments`):
  - `POST /`: reservar un turno; requiere token y valida el cuerpo. No lleva `checkRole` porque reservan los clientes.
  - `GET /mine`: los turnos del usuario logueado; requiere token.

### `src/middlewares/` (filtros que corren antes del controller)
- **`auth.middleware.ts` → `authenticateToken`**: lee el header `Authorization: Bearer <token>`, verifica la firma con `JWT_SECRET` y guarda el contenido del token en `req.user`. Sin header responde 401; token inválido o vencido responde 401.
- **`role.middleware.ts` → `checkRole([ids])`**: toma `req.user.role_id` y deja pasar solo si está en la lista; si no, 403. Hay que usarlo *después* de `authenticateToken`.
- **`validate.middleware.ts` → `validateBody(schema)`**: valida `req.body` contra un esquema de zod; si falla, responde 400 con el detalle.
- **`validate.middleware.ts` → `validateParams(schema)`**: lo mismo, pero con los parámetros de la URL (`req.params`).
- **`error.middleware.ts` → `errorMiddleware`**: el "atrapa todo" final. Recibe lo que los controllers mandan con `next(error)`. Si es un error de zod responde 400; **cualquier otro error responde 500** (por eso hoy "no encontrado" da 500 en vez de 404).

### `src/schemas/` (la forma esperada de los datos de entrada, con zod)
- **`user.schema.ts`**: `registerSchema` (`user_name` de 3+ caracteres, `email` válido, `password` de 8+) y `loginSchema` (`email`, `password`).
- **`service.schema.ts`**: `serviceSchema` (`name` 3+ caracteres, `description` opcional, `price` positivo, `duration_minutes` entero positivo, `is_active` opcional).
- **`params.schema.ts`**: `paramsschema` (`id` de la URL: entero positivo, hasta el máximo de un `INTEGER`).
- **`appointment.schema.ts`**: `appointmentSchema`, lo que manda el cliente al reservar (`barber_id`, `service_id` y `start_time` con zona horaria).

### `src/controllers/` (capa HTTP)
Reciben `req`/`res`, sacan los datos (`req.body`, `req.params`), llaman al service y devuelven la respuesta con su código de estado. **No tienen lógica de negocio ni SQL.**
- **`user.controller.ts`**: `register` (201 si sale bien), `login` (200 con el token; 401 si "Credenciales inválidas"; 500 para el resto) y `getProfile`. Maneja sus errores con `try/catch` propio, a diferencia de los de servicios.
- **`service.controller.ts`**: un controller por operación (crear, listar, por id, actualizar, dar de baja, reactivar, listar inactivos). Todos usan `try { ... } catch (error) { next(error); }` y convierten `req.params.id` a número.
- **`appointment.controller.ts`**: `createAppointmentController` toma el `public_id` del token y el resto del cuerpo, convierte `start_time` a `Date` y responde 201 con el turno. `getMyAppointmentsController` responde 200 con los turnos del usuario del token.

### `src/services/` (capa de negocio: las reglas)
- **`user.service.ts`**:
  - `registerUser`: hashea la contraseña con bcrypt (10 rondas), crea el `public_id` (UUID), busca el id del rol `user` y guarda el usuario. **Todo usuario nuevo queda como `user`.**
  - `loginUser`: busca por email, compara la contraseña con el hash y, si coincide, firma un JWT de **2 horas** con `public_id`, `user_name` y `role_id`. Si el email o la clave fallan lanza el mismo mensaje, "Credenciales inválidas", para no revelar cuál de los dos falló.
- **`service.service.ts`**: reglas de servicios. Al crear, revisa si ya existe ese nombre (activo o inactivo) y lanza error con un mensaje distinto en cada caso. Al pedir, actualizar, dar de baja o reactivar un id inexistente, lanza "Servicio no encontrado".
- **`appointment.service.ts`**: `createAppointment` revisa las reglas de la reserva (anticipación, servicio activo, barbero `admin`, usuario), calcula `end_time` y responde 409 si el horario está ocupado. `getMyAppointments` busca al usuario por su `public_id` y devuelve solo sus turnos.

### `src/repositories/` (capa de datos: solo SQL)
Cada función hace una consulta parametrizada (`$1`, `$2`) con `pool.query`. Si busca un registro devuelve `rows[0] || null`; si busca varios, `rows`.
- **`user.repository.ts`**: `createUser` (inserta) y `getUserByEmail`.
  - Además: `getUserByName`, `getUserById` (por `intern_id`), `getUserByPublicId` (el id que viaja en el token) y `updateUserRoleByEmail`.
- **`role.repository.ts`**: `getRoleIdByName` (por ejemplo, de `'user'` a `1`); lanza error si el rol no existe.
- **`service.repository.ts`**: `createService`, `getServices` (activos), `getServiceById` (solo activos), `updateService` (solo activos), `deleteService` (pone `is_active = false`), `reactivateService`, `getInactiveServices`, `searchService` (por nombre exacto, activos o no).
- **`appointment.repository.ts`**: `createAppointment`, `getAppointmentsByUser` (los de un cliente), `getAppointments` (toda la agenda), `getAppointmentById`, `updateAppointmentStatus`. No controla permisos: eso va en el service.

### `src/types/service.types.ts`
Los tipos de TypeScript `Service` (lo que devuelve la base) y `CreateServiceDTO` (lo que llega para crear uno). Ayudan al editor y al compilador; no existen en tiempo de ejecución.

### `src/types/appointment.types.ts`
`Appointment` (un turno completo, como lo devuelve la base) y `CreateAppointmentDTO` (los cinco valores que se necesitan para guardarlo).

## 5. Base de datos real (PostgreSQL, base `authshield_db`)

Verificada el 2026-12-10. Solo estas tablas existen hoy.

### `roles` — qué tipos de usuario hay
| Columna | Significado |
|---|---|
| `intern_id` | Número de rol (PK). |
| `name` | Nombre único (`user`, `admin`). |
| `description` | Texto descriptivo. |

Contenido real: **1 = `user`**, **2 = `admin`**. No hay `barber`.

### `users` — las cuentas
| Columna | Significado |
|---|---|
| `intern_id` | Id interno consecutivo (PK). Se usa en las claves foráneas. |
| `public_id` | UUID que se puede mostrar hacia afuera (va dentro del JWT). |
| `user_name`, `email` | Únicos. |
| `password_hash` | Hash bcrypt; nunca la contraseña real. |
| `role_id` | FK a `roles.intern_id`. |
| `created_at`, `updated_at` | Fechas. |
| `email_verified`, `blocked_until`, `failed_login_attempts` | Existen para verificación de email y bloqueo por intentos, pero **ningún código los usa todavía**. |

Hay 4 usuarios (`luciano_dev`, `luciano_dev2`, `luciano`, `luciano_devv`), todos con `role_id = 1` (`user`).

### `services` — el catálogo de la barbería
| Columna | Significado |
|---|---|
| `id` | PK. |
| `name` | Hasta 50 caracteres, **único**. |
| `description` | Hasta 255, opcional. |
| `price` | `numeric(10,2)`; `pg` lo devuelve como texto (`"15000.00"`). |
| `duration_minutes` | Duración en minutos (la usará el cálculo de turnos). |
| `is_active` | `true`/`false`: baja lógica (el registro no se borra, se oculta). |

Hay 6 servicios; 1 activo.

### Tablas creadas pero sin uso
- **`permissions`** y **`role_permissions`**: pensadas para permisos finos por rol. Hoy no se usan; el control es solo por `role_id`.
- **`refresh_tokens`**: pensada para renovar sesiones sin volver a loguear. Hoy no se usa; el login solo da un token de 2 horas.

### Tabla que falta
- **`barber_services`** (qué barbero hace qué servicio): está en `init-db.ts` pero no se creó en la base.

## 6. Roles: cómo funcionan hoy

1. Al registrarse, todo usuario recibe el rol `user` (id 1).
2. Al loguear, el JWT lleva `role_id`.
3. `checkRole([ROLES.admin])` deja pasar solo a quien tenga `role_id = 2` (los ids están en `src/config/roles.ts`).
4. **Estado (2026-12-13):** resuelto el hueco; un usuario común recibe 403 en las rutas de admin. El primer admin (`lucianoooo_dev`) se creó con un `UPDATE` de `role_id` en la base; no hay forma de crear admins desde la API. Tras cambiar un rol hay que volver a loguearse para que el token lo tome.

## 7. Qué pasa en un login (de punta a punta)

`POST /api/users/login` con `{ "email", "password" }`:

1. `app.ts` lo manda a `user.routes.ts` (prefijo `/api/users`).
2. `validateBody(loginSchema)` revisa el cuerpo (400 si es inválido).
3. `login` (controller) toma `email` y `password` y llama a `loginUser`.
4. `loginUser` (service) pide el usuario a `getUserByEmail` (repository → `SELECT ... FROM users WHERE email = $1`).
5. Compara la contraseña con bcrypt y firma el JWT.
6. El controller responde `200` con `{ token, user }`.
7. Para usar el token, el cliente manda `Authorization: Bearer <token>`; `authenticateToken` lo verifica y habilita las rutas protegidas.

## 8. Cómo levantar todo desde cero

1. Abrir **Docker Desktop**.
2. En la carpeta del proyecto: `docker compose up -d` (levanta Postgres).
3. Tener un `.env` con las variables (ver `.env.example`). El puerto de la DB es **5433**.
4. `npm run dev` (arranca el servidor en `http://localhost:3000`).
5. Probar con `api.http`.

## 9. Qué es cada documento de `docs/`

| Archivo | Para qué |
|---|---|
| `GUIA-DEL-PROYECTO.md` | Esta guía: qué es cada cosa. |
| `mapa-interactivo.html` | Versión visual y animada de esta guía: recorrido paso a paso de 4 escenarios (arranque, login, ruta protegida, error), detalle de cada archivo al pasar el mouse o hacer clic, y una caja de "Otras dudas". Se abre con doble clic. |
| `ESTADO-Y-PLAN.md` | Problemas encontrados, plan por etapas y estimado. |
| `ROADMAP.md` | Tablero de tareas con checklist y bitácora. |
| `roadmap.html` | Vista visual del roadmap (se regenera con `node docs/build-roadmap.js`). |
| `build-roadmap.js` | Script que genera `roadmap.html`. |
