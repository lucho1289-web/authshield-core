# authshield-core — Roadmap

Tablero vivo del proyecto. Se actualiza al cerrar cada tarea (tildar, fecha, commit). El detalle y los fundamentos de cada punto están en [ESTADO-Y-PLAN.md](ESTADO-Y-PLAN.md).

**Leyenda:** `[ ]` pendiente · `[~]` en curso · `[x]` hecho · 👤 lo escribe Lucho · 🤖 mecánico, lo puede hacer Claude · `⚖N` peso por complejidad (1 muy chica, 2 chica, 3 mediana, 5 grande, 8 muy grande). El avance se calcula sobre la suma de pesos, no sobre la cantidad de tareas. Los pesos son una estimación: se corrigen si una tarea resulta más fácil o más difícil

**Ritmo de referencia:** 1 sesión ≈ 2–3 h. **MVP estimado:** 18–25 sesiones. **Completo:** 24–34 de backend (reajustado el 2026-12-10, al cerrar la etapa 0) más 4–7 de frontend: 28–41 en total.

| Etapa | Sesiones est. | Estado |
|---|---|---|
| 0. Re-arranque | 1–2 | `[x]` hecha (2026-12-10) |
| 1. Cimientos | 4–5 | `[x]` hecha (2026-12-26) |
| 2. Turnos (núcleo) | 6–8 | `[~]` en curso |
| 3. Barberos y disponibilidad | 4–6 | `[ ]` |
| 4. Endurecer auth | 3–5 | `[ ]` |
| 5. Entrega | 3–4 | `[ ]` |
| 6. Frontend | 4–7 | `[ ]` |

---

## Etapa 0 — Re-arranque
- [x] 👤 ⚖1 Prender Docker Desktop y levantar la DB (`docker compose up -d`) — 2026-12-10
- [x] 👤 ⚖1 Mirar la base real — 2026-12-10: `services` usa `id`; roles = `user`(1), `admin`(2), sin `barber`; todos los usuarios son rol 1
- [x] 👤 ⚖1 Correr `api.http` y anotar qué responde cada request — 2026-12-10 (hecho con Claude; resultados en la bitácora)
- [x] 👤 ⚖2 Repasar el recorrido de una request — 2026-12-10 (mapa interactivo + explicación propia de `checkRole`)
- [x] 🤖 ⚖1 Actualizar `ESTADO-Y-PLAN.md` con lo verificado y reajustar el estimado — 2026-12-10

## Etapa 1 — Cimientos
- [x] 👤 ⚖3 Arreglar `init-db.ts` — 2026-12-11: template literal cerrado, `services` con `id` y `name` VARCHAR(50) UNIQUE, seed de roles con ids fijos + `setval`. Probado en una base temporal vacía (creó las 7 tablas, `user`=1 y `admin`=2, un rol nuevo sin id recibió el 3, segunda corrida sin errores). `created_at` queda en el script (la base real no lo tiene; se agrega con `ALTER TABLE` cuando haga falta)
- [x] 👤 ⚖3 Definir roles en constantes (solo `user` y `admin`; los dueños son admin y barberos a la vez) y alinear seed, `checkRole` y documentación — 2026-12-13: probado, un usuario común recibe 403 en las rutas de admin
- [x] 👤 ⚖1 Forma de crear un admin/barbero (seed o endpoint) — 2026-12-26: script `npm run make-admin -- email` (lo escribió Lucho con guía; Claude completó el final a pedido). Probado
- [x] 👤 ⚖3 `AppError` con status HTTP; `errorMiddleware` lo respeta (404, 409, 401) — 2026-12-21: clase `AppError` (src/errors/app.error.ts) y `errorMiddleware` que la respeta
- [x] 👤 ⚖2 Servicios: "no encontrado" → 404, "ya existe" → 409; validar `id` numérico — 2026-12-21: 404 y 409 probados. 2026-12-26: `validateParams` + `paramsschema` en las 4 rutas con `:id`; `abc`, `0` y `2.5` → 400; sin permiso → 403
- [x] 👤 ⚖1 Register: email/usuario duplicado → 409 — 2026-12-26: `getUserByName` + chequeos en `registerUser`; `register` pasa los errores con `next`. Probado: repetidos 409, registro nuevo 201
- [x] 👤 ⚖2 Proteger `POST/PUT/DELETE` de servicios (`authenticateToken` + `checkRole`) — 2026-12-13: probado, 401 sin token; 201/200/200 como admin
- [x] 👤 ⚖1 `authenticateToken`: token inválido/vencido → 401 — 2026-12-13: probado, token roto da 401 y el válido 200
- [x] 🤖 ⚖1 Sacar la contraseña de `docker-compose.yml` (variables de entorno); completar `.env.example` (`JWT_SECRET`, `PORT`) — 2026-12-23: lo hizo Claude, con OK de Lucho, al preparar la notebook
- [x] 👤 ⚖2 Migrar a zod 4 (`required_error` → `error`, `.errors` → `.issues`) — 2026-12-26: probado; los mensajes de "es requerido" vuelven a mostrarse
- [x] 🤖 ⚖1 Dejar `tsc --noEmit` limpio (`import type` masivos, `@types/pg`, ajuste de `tsconfig`) y agregar script `typecheck` — 2026-12-26: `tsconfig` ajustado, tipos corregidos y script `typecheck`; instalado `@types/pg`, `tsc` sin errores
- [x] 🤖 ⚖1 Reordenar `api.http` y sacar tokens/contraseñas reales — 2026-12-23: secretos afuera. 2026-12-26: reordenado, sin ids fijos; las 20 requests responden lo esperado

## Etapa 2 — Turnos (núcleo)
- [x] 👤 ⚖3 Cerrar decisiones de diseño (ver abajo): `barber_id`, `end_time`, estados, zona horaria — 2026-12-26
- [x] 👤 ⚖4 Tabla `appointments` en `init-db.ts` (con restricción de no superposición por barbero) — 2026-12-26: tabla creada y probada (claves foráneas y `CHECK`); restricción `no_superposicion` por barbero probada
- [x] 👤 ⚖2 `appointment.schema.ts` — 2026-12-31: `barber_id`, `service_id` y `start_time` (con zona horaria); lo escribió Lucho y Claude completó los `.max` a pedido. Probado el schema con 12 casos
- [x] 👤 ⚖5 `appointment.repository.ts` — 2026-12-31: `createAppointment`, `getAppointmentsByUser`, `getAppointments`, `getAppointmentById` (Lucho, con guía) y `updateAppointmentStatus` (Claude, a pedido). Probadas contra la base en transacciones que se deshacen
- [~] 👤 ⚖8 `appointment.service.ts` (servicio activo, no pasado, sin superposición, permisos por rol) — 2027-01-01: `createAppointment` terminada y probada; 2027-01-02: `getMyAppointments` (Lucho). Falta agenda, cancelar y marcar estados, con permisos por rol
- [~] 👤 ⚖3 `appointment.controller.ts` — 2027-01-02: `createAppointmentController` (Lucho) y `getMyAppointmentsController` (Claude, a pedido). Falta agenda, cancelar y marcar estados
- [~] 👤 ⚖2 `appointment.routes.ts` (cliente: propios; admin/barbero: agenda) — 2027-01-02: `POST /api/appointments` y `GET /api/appointments/mine` (Claude, a pedido). Faltan las demás rutas
- [~] 👤 ⚖3 Pruebas en `api.http` (200/201/400/401/403/404/409) — 2027-01-02: pedidos para reservar y ver mis turnos agregados. Los dos se probaron por HTTP con un script (200/201/400/401/404/409); falta correrlos desde `api.http` y probar el resto
- [ ] 🤖 ⚖1 Bloques repetidos de `api.http` y mensaje de commit

## Etapa 3 — Barberos y disponibilidad
- [ ] 👤 ⚖2 Alta/baja de barberos (admin)
- [ ] 👤 ⚖3 Asignar servicios a barberos (`barber_services`)
- [ ] 👤 ⚖5 Horarios de trabajo por barbero (tabla + CRUD)
- [ ] 👤 ⚖8 Endpoint de horarios libres por barbero, servicio y día
- [ ] 👤 ⚖2 Pruebas en `api.http`

## Etapa 4 — Endurecer auth
- [ ] 👤 ⚖5 Refresh tokens (`refresh_tokens`)
- [ ] 👤 ⚖3 Bloqueo por intentos fallidos (`failed_login_attempts`, `blocked_until`)
- [ ] 👤 ⚖2 Rate limiting, `helmet`, `cors`
- [ ] 👤 ⚖2 Decidir `public_id` vs `intern_id` en las URLs
- [ ] 👤 ⚖3 (Opcional) verificación de email

## Etapa 5 — Entrega
- [ ] 🤖 ⚖5 Andamiaje de tests de integración; 👤 escribir los casos críticos
- [ ] 👤 ⚖2 Scripts `build` / `start`
- [~] 🤖 ⚖2 Dockerfile de la API y README — 2026-12-23: README hecho; falta el Dockerfile
- [ ] 👤 ⚖5 Despliegue

## Etapa 6 — Frontend (se hace después de la etapa 3)
- [ ] 👤 ⚖2 Definir pantallas y estilo (primero celular)
- [ ] 🤖 ⚖2 Proyecto base del frontend y conexión con la API (CORS, token, 401 → login)
- [ ] 🤖 ⚖3 Registro, login y catálogo de servicios
- [ ] 🤖 ⚖5 Cliente: reservar turno, ver y cancelar los propios
- [ ] 🤖 ⚖5 Dueños: agenda y cambio de estados
- [ ] 🤖 ⚖3 Dueños: gestión de servicios y horarios
- [ ] 👤 ⚖3 Probar en el teléfono y pedir ajustes
- [ ] 🤖 ⚖2 Publicar el frontend

---

## Decisiones abiertas
1. Horarios libres: ¿grilla fija (cada 30 min) o según duración del servicio?
2. ¿Anticipación máxima de reserva y plazo límite para cancelar?
3. Identificador público en la API: `intern_id` o `public_id`.
4. ¿Dónde se despliega?

## Decisiones tomadas
1. **Una sola barbería** (sin multi-tenant). Si aparece un segundo cliente, se migra agregando `barbershop_id`. — 2026-12-11
2. **Roles en el código mediante constantes** que traducen nombre → id (el token sigue llevando `role_id`). La constante tiene que coincidir con la tabla `roles`. — 2026-12-11
3. **Hay al menos 2 barberos: los dos dueños, que también administran.** Por lo tanto los turnos llevan `barber_id` y la etapa 3 es necesaria. "Ser barbero" se modela como tener servicios y horarios asignados, no como un rol aparte que excluya al de admin. — 2026-12-11
4. **Solo existen los roles `user` y `admin`.** Los dos dueños son `admin` y además cortan el pelo; no hay empleados que no sean dueños, así que **no se crea el rol `barber`** (se saca de `roles.ts` y del seed). `appointments.barber_id` y `barber_services` apuntan a usuarios con rol `admin`; el service de turnos tiene que validarlo. Si algún día entra un empleado, se agrega el rol entonces. — 2026-12-11
5. **El proyecto incluye frontend y lo escribe Claude**, ajustándolo según lo que pida Lucho. El backend lo sigue escribiendo Lucho. Se hace después de la etapa 3. — 2026-12-13
6. **Turnos:** el cliente elige el barbero. `end_time` se guarda, calculado con `services.duration_minutes` (hoy 60 para todos). Fechas en `TIMESTAMPTZ`; la API recibe la hora con zona (`-03:00`). — 2026-12-26
7. **Estados del turno:** `reserved`, `completed`, `cancelled` (libera el horario), `no_show`. "Libre" no se guarda: es la ausencia de turno. El barbero marca `completed`/`no_show`. — 2026-12-26
8. **Reserva:** se puede reservar hasta 10 minutos antes del horario. — 2026-12-26

## Bitácora
| Fecha | Qué se hizo |
|---|---|
| 2026-12-09 | Retoma del proyecto: relevamiento del código, `CLAUDE.md`, `ESTADO-Y-PLAN.md` y este roadmap. |
| 2026-12-10 | Docker arriba y base verificada: `services` con `id`, solo roles `user`/`admin`, ningún admin creado, `barber_services` no existe. |
| 2026-12-10 | Prueba real de la API (ver resultados abajo). Se creó el usuario de prueba `claude_prueba` en la DB local. |
| 2026-12-10 | Etapa 0 cerrada. Estimado reajustado: etapa 1 pasa a 4–5 sesiones (roles, creación de admin y manejo de errores pesan más de lo previsto). Lucho explicó bien el hueco de `checkRole([1])`. |
| 2026-12-11 | Tres decisiones tomadas (ver "Decisiones tomadas"): una sola barbería, roles por constantes, y los dos dueños también son barberos. |
| 2026-12-11 | Cuarta decisión: solo roles `user` y `admin` (los dos dueños son admin y cortan el pelo); no se crea el rol `barber`. Lucho escribió el objeto `ROLES` en `src/config/roles.ts` (`user`:1, `admin`:2). |
| 2026-12-11 | Lucho arregló el seed de `init-db.ts` (ids fijos + `setval`) y cerró el template literal; se decidió alinear el script al código (`services.id`) y Claude hizo ese cambio (PK y FK de `barber_services`). Falta probar el script en una base temporal. |
| 2026-12-11 | `init-db.ts` probado en una base temporal (`authshield_scratch`, ya borrada): crea las 7 tablas, `roles` = `user`(1)/`admin`(2), el contador sigue bien (un rol sin id recibió el 3) y el script se puede correr dos veces. `services.name` ahora VARCHAR(50) UNIQUE. La base real no se tocó. |
| 2026-12-13 | Lucho reemplazó `checkRole([1])` por `checkRole([ROLES.admin])` en las 3 rutas. Probado con usuario común: dashboard e inactivos dan 403. Todavía no hay ningún admin creado. |
| 2026-12-13 | Primer admin creado por SQL (`UPDATE users SET role_id=2 WHERE user_name=...`) sobre `lucianoooo_dev`. Probado con su token: dashboard e inactivos dan 200. Pendiente dejar este paso escrito en el README. |
| 2026-12-13 | Lucho protegió `POST`, `PUT` y `DELETE` de servicios. Probado: sin token 401 en las tres; como admin crear 201, actualizar 200, borrar 200 (servicio de prueba id 13, quedó inactivo). |
| 2026-12-13 | Token inválido o vencido pasa de 403 a 401 en `authenticateToken`. Probado. |
| 2026-12-13 | Se suma la etapa 6 (frontend) al roadmap; el total de puntos sube, así que el porcentaje global baja sin que se haya perdido avance. |
| 2026-12-21 | Lucho escribió `AppError` y el `errorMiddleware` que la lee; Claude reemplazó los 6 `throw new Error` de `service.service.ts` por `AppError` (404 y 409). Probado con la API real: no existe → 404 (GET, PUT, DELETE, PATCH), nombre repetido activo e inactivo → 409. `GET /services/abc` sigue dando 500. |
| 2026-12-23 | Proyecto preparado para trabajar desde la notebook (Claude): README, `sync.ps1`, scripts de backup/restore, `.env.example` completo y secretos fuera de `docker-compose.yml` y `api.http`. Las claves viejas siguen en el historial del repo, que es público: no reutilizarlas. |
| 2026-12-26 | Lucho escribió `validateParams` y el schema del `id` y los puso en las rutas (Claude acomodó el orden en `put`). Probado: id inválido → 400, inexistente → 404, usuario común → 403. |
| 2026-12-26 | Lucho resolvió el registro duplicado (email y usuario → 409). Quedó en la base local un usuario de prueba `prueba_registro`. |
| 2026-12-26 | Creado `updateUserRoleByEmail` y el script `make-admin`: ya no hace falta SQL a mano para crear un admin. |
| 2026-12-26 | Lucho migró schemas y `errorMiddleware` a zod 4. De la etapa 1 quedan solo las tareas de Claude (`tsc` y `api.http`). |
| 2026-12-26 | Claude reordenó `api.http` y bajó los errores de `tsc` de 171 a 2. |
| 2026-12-26 | Etapa 1 cerrada: `tsc` limpio. `npm audit` marca 5 vulnerabilidades en dependencias, arregladas el mismo día con `npm audit fix` (quedan 0; requests y `tsc` probados). |
| 2026-12-26 | Diseño de turnos cerrado por Lucho (decisiones 6 a 8). |
| 2026-12-26 | Lucho escribió la tabla `appointments`; `db:init` la creó junto con `barber_services`. |
| 2026-12-26 | Restricción `EXCLUDE` (extensión `btree_gist`): mismo barbero no puede tener turnos superpuestos; `cancelled` libera el horario. |
| 2026-12-31 | Notebook al día con GitHub: `npm ci` sin vulnerabilidades, `tsc` limpio y tabla `appointments` creada con `db:init`. Todo probado con Node 26. |
| 2026-12-31 | Lucho escribió `appointmentSchema` y los tipos `Appointment` y `CreateAppointmentDTO` (Claude completó los `.max` y dos estados a pedido). |
| 2026-12-31 | Los ids tienen máximo 2147483647 (límite de `INTEGER`): `GET /api/services/99999999999` pasa de 500 a 400. Probado con la API. |
| 2026-12-31 | Definido para el service de turnos: el token trae `public_id`, así que hay que buscar el `intern_id` en `users`; `end_time` = `start_time` + `duration_minutes` del servicio. |
| 2026-12-31 | Repository de turnos completo: 5 funciones probadas. Postgres rechaza turnos superpuestos (23P01), barbero inexistente (23503) y estado inválido (23514): el service tiene que traducirlos para que no salgan como 500. |
| 2026-12-31 | Próximo paso: `appointment.service.ts`. Lucho empieza listando qué revisar, y en qué orden, antes de llamar a `createAppointment`. |
| 2027-01-01 | Lucho escribió `createAppointment` del service, con guía: 10 minutos de anticipación (400), servicio, barbero `admin` y usuario (404), `end_time` según la duración y horario ocupado (409). También `getUserById` y `getUserByPublicId`. Probado contra la base en transacciones que se deshacen. |
| 2027-01-01 | Próximo paso: `appointment.controller.ts` y la ruta `POST /api/appointments`, para reservar desde `api.http`. Después, el resto del service. |
| 2027-01-02 | Reservar un turno funciona de punta a punta: `POST /api/appointments`. Controller de Lucho; ruta, enganche en `app.ts` y pedidos de `api.http` de Claude, a pedido. Probado por HTTP en una base temporal: 201, 400, 401, 404 y 409, y se ignora un `user_id` ajeno en el body. |
| 2027-01-02 | Ver mis turnos terminado: `GET /api/appointments/mine`. Service de Lucho; controller, ruta y pedidos de `api.http` de Claude, a pedido. Probado por HTTP en una base temporal: cada cliente ve solo los suyos, lista vacía si no tiene, 401 sin token o con uno modificado. |
| 2027-01-02 | Próximo paso: agenda de los dueños (`GET /api/appointments` con `checkRole([ROLES.admin])`): service, controller y ruta. Después: cancelar y marcar estados. Claude pregunta primero dónde va cada cosa y Lucho responde. |

### Resultados de la prueba del 2026-12-10
| Request | Esperado | Real |
|---|---|---|
| `GET /api/services` | 200 | 200 (1 servicio activo) |
| `GET /api/services/9999` | 404 | **500** |
| `POST /api/users/register` válido | 201 | 201 |
| `POST /api/users/register` repetido | 409 | **500** |
| `POST /api/users/register` inválido | 400 | 400 |
| `POST /api/users/login` ok / clave mala | 200 / 401 | 200 / 401 |
| `GET /api/users/me` sin token / con token / token falso | 401 / 200 / 401 | 401 / 200 / **403** |
| `GET /api/users/admin/dashboard` con usuario rol `user` | 403 | **200** (hueco de roles) |
| `GET /api/services/inactive` con usuario rol `user` | 403 | **200** (hueco de roles) |
| `POST/PUT/DELETE /api/services` sin token | 401 | 400 / **500** / **500** (nunca piden token) |
| `PATCH /api/services/:id/reactivate` sin token | 401 | 401 |
