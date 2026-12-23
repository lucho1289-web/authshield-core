# authshield-core

API REST de un sistema de turnos para una barbería. Node.js, TypeScript, Express y PostgreSQL (con `pg`, sin ORM).

Qué es cada archivo: [docs/GUIA-DEL-PROYECTO.md](docs/GUIA-DEL-PROYECTO.md). Tareas: [docs/ROADMAP.md](docs/ROADMAP.md).

## Requisitos

- [Git](https://git-scm.com)
- [Node.js 24](https://nodejs.org)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/), abierto antes de levantar la base
- [VS Code](https://code.visualstudio.com) con la extensión REST Client, para usar `api.http`

## Instalación en una computadora nueva

Cloná fuera de OneDrive, Drive o Dropbox: sincronizan `.git` y `node_modules` por su cuenta y pueden romper el repo. Los comandos son para PowerShell.

```powershell
git clone https://github.com/lucho1289-web/authshield-core.git C:\dev\authshield-core
cd C:\dev\authshield-core
Copy-Item .env.example .env
```

Abrí `.env` y completá los tres valores vacíos (ver [Variables de entorno](#variables-de-entorno)). Hacelo **antes** de levantar la base: Postgres toma la contraseña solo la primera vez. Después:

```powershell
npm.cmd ci
docker compose up -d
npm.cmd run db:init
npm.cmd run dev
```

Si `db:init` no conecta, esperá unos segundos a que Postgres termine de arrancar y repetilo. El servidor queda en `http://localhost:3000`.

> Se usa `npm.cmd` porque Windows puede bloquear `npm` a secas en PowerShell.

### Crear el primer admin

1. En `api.http`, ejecutá "1. Registrar usuario nuevo".
2. Dale el rol admin (id 2):

   ```powershell
   docker compose exec authshield-db psql -U authshield_admin -d authshield_db -c "UPDATE users SET role_id = 2 WHERE user_name = 'lucianoooo_dev'"
   ```

   Tiene que responder `UPDATE 1`.
3. Ejecutá "3. Iniciar sesión". Las demás requests toman el token de ahí. Vence a las 2 horas: volvé a ejecutar el login.

La base nueva no tiene servicios. Los ids que aparecen en `api.http` (9, 12, 13) son de otra base: cambialos por los que te devuelva la API.

## Variables de entorno

| Variable | Para qué | Valor |
|---|---|---|
| `NODE_ENV` | Entorno | `development` |
| `PORT` | Puerto de la API | `3000` |
| `DB_HOST`, `DB_PORT` | Dónde está Postgres | `localhost`, `5433` |
| `DB_USER`, `DB_NAME` | Usuario y base | Los de `.env.example` |
| `DB_PASSWORD` | Contraseña de Postgres | **La elegís vos** (solo letras y números) |
| `JWT_SECRET` | Firma los tokens | **La generás vos** (mínimo 10 caracteres) |
| `TEST_USER_PASSWORD` | Usuario de prueba de `api.http` | **La elegís vos** (mínimo 8 caracteres) |

Para generar `JWT_SECRET`:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Cada computadora tiene su propio `.env` y su propia base, así que los valores no tienen que coincidir.

## Trabajar desde dos computadoras

**Regla: traer al empezar, subir al terminar.**

```powershell
.\sync.ps1
```

```powershell
.\sync.ps1 "feat(appointments): agregar tabla de turnos"
```

El primero trae lo último de GitHub. El segundo te muestra qué va a commitear, pide confirmación, commitea, trae lo último y sube. Si Windows bloquea el script, habilitá los scripts locales para tu usuario (una sola vez):

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

Si cambió `package-lock.json`, corré `npm.cmd ci`. Si cambió `src/init-db.ts`, corré `npm.cmd run db:init`: crea las tablas que falten, pero no modifica las que ya existen.

**No viajan por Git:** `.env`, `node_modules/`, los datos de la base y `backups/`.

## Copiar los datos de la base (opcional)

En la computadora de origen, con la base levantada:

```powershell
.\scripts\db-backup.ps1
```

Copiá a mano el archivo de `backups/` a la otra computadora y restauralo. **Pisa los datos que haya ahí:**

```powershell
.\scripts\db-restore.ps1 backups\archivo.dump
```

El backup tiene emails y hashes de contraseñas: no lo subas a Git.

## Cambiar la contraseña de una base que ya existe

Cambiar solo el `.env` no alcanza. Primero cambiala en Postgres (la pide dos veces y no la muestra) y después poné la misma en `DB_PASSWORD`:

```powershell
docker compose exec authshield-db psql -U authshield_admin -d authshield_db -c "\password"
```
