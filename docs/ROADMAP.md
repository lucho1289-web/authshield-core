# authshield-core — Roadmap

Tablero vivo del proyecto. Se actualiza al cerrar cada tarea (tildar, fecha, commit). El detalle y los fundamentos de cada punto están en [ESTADO-Y-PLAN.md](ESTADO-Y-PLAN.md).

**Leyenda:** `[ ]` pendiente · `[~]` en curso · `[x]` hecho · 👤 lo escribe Lucho · 🤖 mecánico, lo puede hacer Claude

**Ritmo de referencia:** 1 sesión ≈ 2–3 h. **MVP estimado:** 18–25 sesiones. **Completo:** 24–34 (reajustado el 2026-12-10, al cerrar la etapa 0).

| Etapa | Sesiones est. | Estado |
|---|---|---|
| 0. Re-arranque | 1–2 | `[x]` hecha (2026-12-10) |
| 1. Cimientos | 4–5 | `[ ]` |
| 2. Turnos (núcleo) | 6–8 | `[ ]` |
| 3. Barberos y disponibilidad | 4–6 | `[ ]` |
| 4. Endurecer auth | 3–5 | `[ ]` |
| 5. Entrega | 3–4 | `[ ]` |

---

## Etapa 0 — Re-arranque
- [x] 👤 Prender Docker Desktop y levantar la DB (`docker compose up -d`) — 2026-12-10
- [x] 👤 Mirar la base real — 2026-12-10: `services` usa `id`; roles = `user`(1), `admin`(2), sin `barber`; todos los usuarios son rol 1
- [x] 👤 Correr `api.http` y anotar qué responde cada request — 2026-12-10 (hecho con Claude; resultados en la bitácora)
- [x] 👤 Repasar el recorrido de una request — 2026-12-10 (mapa interactivo + explicación propia de `checkRole`)
- [x] 🤖 Actualizar `ESTADO-Y-PLAN.md` con lo verificado y reajustar el estimado — 2026-12-10

## Etapa 1 — Cimientos
- [x] 👤 Arreglar `init-db.ts` — 2026-12-11: template literal cerrado, `services` con `id` y `name` VARCHAR(50) UNIQUE, seed de roles con ids fijos + `setval`. Probado en una base temporal vacía (creó las 7 tablas, `user`=1 y `admin`=2, un rol nuevo sin id recibió el 3, segunda corrida sin errores). `created_at` queda en el script (la base real no lo tiene; se agrega con `ALTER TABLE` cuando haga falta)
- [x] 👤 Definir roles en constantes (solo `user` y `admin`; los dueños son admin y barberos a la vez) y alinear seed, `checkRole` y documentación — 2026-12-13: probado, un usuario común recibe 403 en las rutas de admin
- [ ] 👤 Forma de crear un admin/barbero (seed o endpoint)
- [ ] 👤 `AppError` con status HTTP; `errorMiddleware` lo respeta (404, 409, 401)
- [ ] 👤 Servicios: "no encontrado" → 404, "ya existe" → 409; validar `id` numérico
- [ ] 👤 Register: email/usuario duplicado → 409
- [x] 👤 Proteger `POST/PUT/DELETE` de servicios (`authenticateToken` + `checkRole`) — 2026-12-13: probado, 401 sin token; 201/200/200 como admin
- [ ] 👤 `authenticateToken`: token inválido/vencido → 401
- [ ] 👤 Sacar la contraseña de `docker-compose.yml` (variables de entorno); completar `.env.example` (`JWT_SECRET`, `PORT`)
- [ ] 👤 Migrar a zod 4 (`required_error` → `error`, `.errors` → `.issues`)
- [ ] 🤖 Dejar `tsc --noEmit` limpio (`import type` masivos, `@types/pg`, ajuste de `tsconfig`) y agregar script `typecheck`
- [ ] 🤖 Reordenar `api.http` y sacar tokens/contraseñas reales

## Etapa 2 — Turnos (núcleo)
- [ ] 👤 Cerrar decisiones de diseño (ver abajo): `barber_id`, `end_time`, estados, zona horaria
- [ ] 👤 Tabla `appointments` en `init-db.ts` (con restricción de no superposición por barbero)
- [ ] 👤 `appointment.schema.ts`
- [ ] 👤 `appointment.repository.ts`
- [ ] 👤 `appointment.service.ts` (servicio activo, no pasado, sin superposición, permisos por rol)
- [ ] 👤 `appointment.controller.ts`
- [ ] 👤 `appointment.routes.ts` (cliente: propios; admin/barbero: agenda)
- [ ] 👤 Pruebas en `api.http` (200/201/400/401/403/404/409)
- [ ] 🤖 Bloques repetidos de `api.http` y mensaje de commit

## Etapa 3 — Barberos y disponibilidad
- [ ] 👤 Alta/baja de barberos (admin)
- [ ] 👤 Asignar servicios a barberos (`barber_services`)
- [ ] 👤 Horarios de trabajo por barbero (tabla + CRUD)
- [ ] 👤 Endpoint de horarios libres por barbero, servicio y día
- [ ] 👤 Pruebas en `api.http`

## Etapa 4 — Endurecer auth
- [ ] 👤 Refresh tokens (`refresh_tokens`)
- [ ] 👤 Bloqueo por intentos fallidos (`failed_login_attempts`, `blocked_until`)
- [ ] 👤 Rate limiting, `helmet`, `cors`
- [ ] 👤 Decidir `public_id` vs `intern_id` en las URLs
- [ ] 👤 (Opcional) verificación de email

## Etapa 5 — Entrega
- [ ] 🤖 Andamiaje de tests de integración; 👤 escribir los casos críticos
- [ ] 👤 Scripts `build` / `start`
- [ ] 🤖 Dockerfile de la API y README
- [ ] 👤 Despliegue

---

## Decisiones abiertas
1. `end_time`: ¿guardado o calculado?
2. Horarios libres: ¿grilla fija (cada 30 min) o según duración del servicio?
3. ¿Anticipación máxima de reserva y plazo límite para cancelar?
4. Identificador público en la API: `intern_id` o `public_id`.
5. ¿Dónde se despliega?

## Decisiones tomadas
1. **Una sola barbería** (sin multi-tenant). Si aparece un segundo cliente, se migra agregando `barbershop_id`. — 2026-12-11
2. **Roles en el código mediante constantes** que traducen nombre → id (el token sigue llevando `role_id`). La constante tiene que coincidir con la tabla `roles`. — 2026-12-11
3. **Hay al menos 2 barberos: los dos dueños, que también administran.** Por lo tanto los turnos llevan `barber_id` y la etapa 3 es necesaria. "Ser barbero" se modela como tener servicios y horarios asignados, no como un rol aparte que excluya al de admin. — 2026-12-11
4. **Solo existen los roles `user` y `admin`.** Los dos dueños son `admin` y además cortan el pelo; no hay empleados que no sean dueños, así que **no se crea el rol `barber`** (se saca de `roles.ts` y del seed). `appointments.barber_id` y `barber_services` apuntan a usuarios con rol `admin`; el service de turnos tiene que validarlo. Si algún día entra un empleado, se agrega el rol entonces. — 2026-12-11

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
