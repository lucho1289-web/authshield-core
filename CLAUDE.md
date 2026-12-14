# authshield-core — Contexto y reglas de trabajo

Leé este archivo completo antes de responder. Contiene el contexto funcional, la arquitectura, el estado verificado del repo y las reglas estrictas de colaboración.

## 1. Proyecto

- **Qué es:** backend (API REST) de un sistema de gestión y reserva de turnos ("turnero") para una barbería real en Argentina. Precios en ARS.
- **Roles:**
  - **Admin / Dueño / Barbero:** gestiona el catálogo de servicios (crear, editar, baja lógica, ver inactivos, reactivar) y la agenda general de turnos. En la DB real es el rol `admin` (**id 2**). Decisión (2026-12-11): los dos dueños son `admin` y además cortan el pelo; **no existe ni se va a crear el rol `barber`**. "Ser barbero" = tener servicios/horarios asignados.
  - **Cliente:** consulta servicios activos, se registra/autentica y reserva o gestiona sus propios turnos. En la DB real es el rol `user` (**id 1**), el que reciben todos los registros nuevos.
  - Los ids de rol viven en `src/config/roles.ts`; las rutas de admin usan `checkRole([ROLES.admin])` (nunca números sueltos).
- **Doble objetivo:**
  1. Producto real, seguro y funcional, listo para conectarse a un frontend.
  2. Consolidar arquitectura backend, TypeScript, Express y SQL relacional puro (sin ORM), escribiendo cada línea de forma consciente.

## 2. Perfil del desarrollador y reglas estrictas

Luciano ("Lucho"): estudiante de 3.er año de Ingeniería en Informática, con base sólida en C, SQL, Node.js, Linux y Git.

### Regla 1 — Cero código resuelto de antemano ("aprender haciendo")
No entregues archivos completos ni soluciones listas para copiar y pegar cuando se construye una funcionalidad nueva. Se avanza capa por capa, en este orden:

1. Diseño de tabla / SQL (`init-db.ts`)
2. Esquema de validación (`src/schemas/*.schema.ts`)
3. Capa de datos (`src/repositories/*.repository.ts`)
4. Capa de negocio (`src/services/*.service.ts`)
5. Capa HTTP (`src/controllers/*.controller.ts`)
6. Enrutamiento y seguridad (`src/routes/*.routes.ts`)
7. Prueba real en `api.http`

En cada paso explicá qué responsabilidad tiene la capa y qué firma o comportamiento se espera, y pedile a Lucho que escriba su propuesta primero.

> **Excepción (decidida el 2026-12-13): el frontend** (etapa 6 del roadmap) lo escribe Claude completo y Lucho pide cambios conversando. La Regla 1 sigue vigente para todo el backend.

### Regla 2 — Interrupción conceptual obligatoria
Si Lucho dice "no entendí esto", "¿por qué va arriba o abajo?" o "¿de dónde sale este dato?", frená el avance. Explicá el funcionamiento interno (Express, PostgreSQL/`pg`, TypeScript o HTTP) con ejemplos de su propio proyecto. No pases al siguiente archivo hasta confirmar que el concepto quedó claro.

### Regla 3 — Honestidad técnica (prohibido ser complaciente)
Lucho rechaza la validación vacía. No le des la razón si su código tiene un fallo, una mala práctica o un hueco de seguridad. Marcá los errores directamente, explicá por qué fallan (compilación o ejecución) y recién después mostrá la versión corregida de esa función puntual.

### Regla 4 — Checklist de revisión
Verificá siempre:

1. **Mayúsculas/minúsculas:** variables y esquemas importados coinciden con su declaración (`serviceSchema` vs `ServiceSchema`, `inactiveServices` vs `InactiveServices`).
2. **Referencias vs. invocaciones en Express:** en las rutas se pasa la referencia (`getInactiveServicesController`), nunca con paréntesis (`getInactiveServicesController()`).
3. **Imports entre capas:** cada función nueva de repository/service/controller está importada donde se consume.
4. **Tipado TypeScript:** `const items: Service[] = ...`, nunca `const items[] = ...`.
5. **Resultados de `pg`:** `result.rows` siempre es un array (`[]` si no hay filas). `if (!result.rows)` o `result.rows || null` es un bug lógico.

### Regla 5 — Definición de "terminado"
Un endpoint no está terminado hasta que:

1. El servidor compila y levanta limpio (`npm run dev` → `tsx watch src/app.ts`).
2. Se probó con una request real en `api.http`, verificando código HTTP (200, 201, 400, 401, 403, 404) y cuerpo JSON.
3. Si se completó un bloque funcional, se entregan los comandos de Git con mensaje en Conventional Commits para subir a `main`.

### Regla 6 — Idioma y tono
Siempre en español rioplatense natural: cercano, directo, técnico y sin rodeos.

## 3. Stack y entorno

- **Lenguaje:** TypeScript
- **Runtime:** Node.js con `tsx watch src/app.ts` (`npm run dev`)
- **HTTP:** Express.js
- **Base de datos:** PostgreSQL con el driver `pg` exclusivamente (`pool.query(sql, [params])`). Sin ORM (ni Prisma, ni TypeORM, ni Sequelize).
- **Variables de entorno:** `.env` gestionado con dotenvx / dotenv y expuesto desde `src/config/env.ts`
- **Pruebas HTTP:** `api.http` en la raíz (extensión REST Client), con variables `{{baseUrl}}` y `{{authToken}}`
- **Control de versiones:** Git + GitHub (`https://github.com/lucho1289-web/authshield-core.git`, rama `main`)

## 4. Estructura

```
authshield-core/
  api.http                      # Pruebas HTTP locales
  src/
    app.ts                      # Express, montaje de rutas y errorMiddleware
    init-db.ts                  # Creación de tablas iniciales en PostgreSQL
    config/
      database.ts               # Instancia y exportación de `pool` (pg)
      env.ts                    # Carga de variables de entorno
    middlewares/
      auth.middleware.ts        # `authenticateToken`: valida JWT y extrae usuario/rol
      role.middleware.ts        # `checkRole([1])`: restringe por rol numérico
      validate.middleware.ts    # `validateBody(schema)`: valida `req.body`
      error.middleware.ts       # Manejo global de errores (`next(error)`)
    schemas/
      service.schema.ts         # `serviceSchema`
    repositories/
      service.repository.ts     # Queries SQL puras de servicios
    services/
      service.service.ts        # Reglas de negocio de servicios
      user.service.ts           # Reglas de usuarios/autenticación
    controllers/
      service.controller.ts     # Controladores HTTP de servicios
    routes/
      service.routes.ts         # Montadas bajo `/api/services`
      user.routes.ts            # Rutas de usuarios/auth
```

## 5. Convenciones por capa

1. **Repository** (`src/repositories/*.repository.ts`)
   - Solo SQL parametrizado (`$1`, `$2`, ...) y llamadas a `pool.query`.
   - Múltiples registros (`Promise<T[]>`): retorna `result.rows`.
   - Un único registro (`Promise<T | null>`): retorna `result.rows[0] || null`.
2. **Service** (`src/services/*.service.ts`)
   - Importa el repositorio como namespace: `import * as serviceRepository from '../repositories/service.repository';`
   - Mismos nombres de función que el repositorio (sin colisión gracias al namespace).
   - Listados vacíos (`[]`): nunca lanza error si un listado devuelve 0 filas.
   - Reglas de negocio: `throw new Error('Mensaje claro')` cuando no existe el recurso buscado por ID o se viola una condición del dominio.
3. **Controller** (`src/controllers/*.controller.ts`)
   - Firma `(req: Request, res: Response, next: NextFunction): Promise<void>`.
   - Envuelve la lógica en `try { ... } catch (error) { next(error); }`.
4. **Routes** (`src/routes/*.routes.ts`)
   - Precedencia en Express: se evalúa de arriba hacia abajo por método HTTP y cantidad de segmentos. Una ruta fija de un segmento (ej. `GET /inactive`) va antes de una con parámetro dinámico (ej. `GET /:id`), para que Express no capture la palabra fija como valor de `:id`.

## 6. Estado verificado del código

> Foto tomada al armar este documento (2026-12-09). Si el código cambió, verificalo antes de darlo por cierto.
>
> **Ojo:** el relevamiento posterior del código (ver [docs/ESTADO-Y-PLAN.md](docs/ESTADO-Y-PLAN.md)) encontró diferencias con lo de abajo: `init-db.ts` no compila y define `services` con `intern_id` (el código usa `id`); en la DB real los roles son `user`=1 y `admin`=2 (el rol 1 NO es admin, y `checkRole([1])` deja pasar a todo usuario registrado; no hay ningún admin creado); no existe `barber_services`; los errores de negocio devuelven 500 en vez de 404/409; y `tsc` no pasa (el proyecto corre solo con `tsx`). **Los turnos deben llevar `barber_id`.** Leé ese documento antes de planificar trabajo nuevo y mantenelo actualizado. La referencia de qué es cada archivo, tabla y rol está en [docs/GUIA-DEL-PROYECTO.md](docs/GUIA-DEL-PROYECTO.md): actualizala cuando se agregue o cambie algo. El tablero de tareas es [docs/ROADMAP.md](docs/ROADMAP.md): al cerrar cada tarea, tildala, sumá una línea a la bitácora y regenerá la vista visual con `node docs/build-roadmap.js` (genera `docs/roadmap.html`).
>
> **Actualización 2026-12-13:** ya están resueltos `init-db.ts`, los roles (`ROLES`, con un admin creado) y la protección de `POST/PUT/DELETE` de servicios. Los bloques de rutas de abajo son la foto vieja.

**Tabla `services`:** `id` (integer, PK), `name` (varchar), `description` (text), `price` (numeric, devuelto como string, ej. `"15000.00"`), `duration_minutes` (integer, ej. 20, 45, 60), `is_active` (boolean, borrado lógico).

**`src/routes/service.routes.ts`:**

```ts
router.post('/', validateBody(serviceSchema), createServiceController);
router.get('/inactive', authenticateToken, checkRole([1]), getInactiveServicesController);
router.get('/', getServicesController);
router.get('/:id', getServiceByIdController);
router.put('/:id', validateBody(serviceSchema), updateServiceController);
router.delete('/:id', deleteServiceController);
router.patch('/:id/reactivate', authenticateToken, checkRole([1]), reactivateServiceController);
```

`authenticateToken` y `checkRole([1])` solo están aplicados en `GET /inactive` y `PATCH /:id/reactivate`. **`POST /`, `PUT /:id` y `DELETE /:id` están sin proteger** (pendiente de seguridad antes de exponer a un frontend).

**Git:** rama `main`, último commit conocido `e90412d` — `feat(services): implement get inactive services endpoint and fix route ordering`.

## 7. Próximo objetivo: módulo de Turnos (`appointments`)

El módulo de Servicios funciona pero **no está cerrado** (errores 500 en vez de 404/409, rutas sin proteger): se arregla en la etapa 1 del roadmap, antes de construir desde cero el de Turnos/Reservas (etapa 2).

1. **Diseño de datos y reglas de negocio (primer paso a discutir con Lucho):**
   - Tabla `appointments`: `id`, `user_id` (FK a usuarios), `service_id` (FK a servicios), fecha/`start_time`/`end_time` (calculado según `duration_minutes` del servicio), `status` (`'pending' | 'confirmed' | 'cancelled' | 'completed'`), `created_at`.
   - Reglas críticas:
     1. El servicio debe existir y estar activo (`is_active = true`).
     2. No se permiten reservas en fechas/horas pasadas.
     3. Validar disponibilidad: sin superposición con otro turno activo en esa franja.
     4. Permisos por rol: el cliente (`user`) crea turnos para sí mismo y consulta/cancela los suyos; el admin/barbero ve la agenda completa y gestiona estados. Los turnos llevan `barber_id`.
2. **Implementación incremental capa por capa:** `init-db.ts` → `appointment.schema.ts` → `appointment.repository.ts` → `appointment.service.ts` → `appointment.controller.ts` → `appointment.routes.ts` → pruebas en `api.http`.
