# 🚀 TaskFlow — Mini Backend API

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)

**Mini proyecto backend con API REST completa y dashboard integrado.**

[Características](#-características) · [Instalación](#-instalación-local) · [API Endpoints](#-api-endpoints) · [Deploy en Render](#-deploy-en-render)

</div>

---

## 📋 Características

- ✅ **API REST completa** — CRUD para Usuarios y Tareas
- ✅ **Base de datos PostgreSQL** — Con Prisma ORM y migraciones
- ✅ **Dashboard web integrado** — Interfaz moderna con tema oscuro y glassmorphism
- ✅ **Relación 1:N** — Un usuario puede tener muchas tareas (cascade delete)
- ✅ **Filtros** — Filtrar tareas por usuario
- ✅ **Toggle de tareas** — Marcar tareas como completadas/pendientes
- ✅ **Notificaciones toast** — Feedback visual en cada acción
- ✅ **Responsive** — Diseño adaptable a móviles y escritorio
- ✅ **Listo para deploy** — Configurado para Render

---

## 🗂️ Estructura del Proyecto

```
mini_py/
├── prisma/
│   ├── migrations/          # Migraciones de la base de datos
│   └── schema.prisma        # Modelos User y Task
├── public/                  # Frontend estático
│   ├── css/
│   │   └── styles.css       # Sistema de diseño completo
│   ├── js/
│   │   └── app.js           # Lógica del dashboard (vanilla JS)
│   └── index.html           # SPA del dashboard
├── src/
│   ├── config/
│   │   └── db.js            # Instancia de Prisma Client
│   ├── controllers/
│   │   ├── healthController.js
│   │   ├── userController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   └── errorHandler.js  # Manejo centralizado de errores
│   ├── routes/
│   │   ├── healthRoutes.js
│   │   ├── userRoutes.js
│   │   └── taskRoutes.js
│   └── index.js             # Servidor Express principal
├── .env                     # Variables de entorno (no versionado)
├── .gitignore
├── package.json
└── README.md
```

---

## 🛠️ Instalación Local

### Prerrequisitos

- [Node.js](https://nodejs.org/) v18+
- [PostgreSQL](https://www.postgresql.org/) instalado y corriendo
- [Git](https://git-scm.com/)

### Pasos

**1. Clonar el repositorio**

```bash
git clone https://github.com/Zoragod/Mini_py_bd.git
cd Mini_py_bd
```

**2. Instalar dependencias**

```bash
npm install
```

**3. Configurar variables de entorno**

Crea un archivo `.env` en la raíz del proyecto:

```env
DATABASE_URL="postgresql://TU_USUARIO:TU_CONTRASEÑA@localhost:5432/mini_backend_db?schema=public"
PORT=3000
```

**4. Crear la base de datos y ejecutar migraciones**

```bash
npx prisma migrate dev --name init
```

> Esto crea la base de datos automáticamente si no existe, aplica las migraciones y genera el Prisma Client.

**5. Iniciar el servidor**

```bash
# Desarrollo (con auto-reload)
npm run dev

# Producción
npm start
```

**6. Abrir en el navegador**

```
🌐 Dashboard:   http://localhost:3000
📡 API Health:   http://localhost:3000/api/health
```

---

## 📡 API Endpoints

### Health Check

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/health` | Estado del servidor |

### Usuarios

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/users` | Listar todos los usuarios (con sus tareas) |
| `GET` | `/api/users/:id` | Obtener un usuario por ID |
| `POST` | `/api/users` | Crear un usuario |
| `PUT` | `/api/users/:id` | Actualizar un usuario |
| `DELETE` | `/api/users/:id` | Eliminar un usuario (y sus tareas) |

**Body para crear/editar usuario:**
```json
{
  "name": "Juan Pérez",
  "email": "juan@email.com"
}
```

### Tareas

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/tasks` | Listar todas las tareas |
| `GET` | `/api/tasks?userId=1` | Filtrar tareas por usuario |
| `GET` | `/api/tasks/:id` | Obtener una tarea por ID |
| `POST` | `/api/tasks` | Crear una tarea |
| `PUT` | `/api/tasks/:id` | Actualizar una tarea |
| `PATCH` | `/api/tasks/:id/toggle` | Alternar completada/pendiente |
| `DELETE` | `/api/tasks/:id` | Eliminar una tarea |

**Body para crear/editar tarea:**
```json
{
  "title": "Diseñar landing page",
  "description": "Crear el mockup en Figma",
  "userId": 1
}
```

---

## 🗄️ Modelos de Base de Datos

```
┌──────────────┐       ┌──────────────────┐
│    users     │       │      tasks       │
├──────────────┤       ├──────────────────┤
│ id (PK)      │──┐    │ id (PK)          │
│ email (UQ)   │  │    │ title            │
│ name         │  │    │ description      │
│ created_at   │  └───>│ user_id (FK)     │
│ updated_at   │       │ completed        │
└──────────────┘       │ created_at       │
                       │ updated_at       │
                       └──────────────────┘
```

**Relación:** Un usuario tiene muchas tareas (1:N). Al eliminar un usuario, se eliminan automáticamente todas sus tareas (cascade delete).

---

## ☁️ Deploy en Render

### Paso 1 — Crear la Base de Datos PostgreSQL

1. Ve a [render.com](https://render.com) e inicia sesión (o crea una cuenta gratis)
2. En el Dashboard, haz clic en **"New +"** → **"PostgreSQL"**
3. Configura:
   - **Name:** `taskflow-db`
   - **Region:** La más cercana a ti (ej: Oregon)
   - **PostgreSQL Version:** 16
   - **Plan:** Free
4. Haz clic en **"Create Database"**
5. Espera a que se cree. Luego ve a la sección **"Info"** y copia la **Internal Database URL** (la que empieza con `postgresql://...`). La necesitarás en el siguiente paso.

### Paso 2 — Crear el Web Service

1. En el Dashboard de Render, haz clic en **"New +"** → **"Web Service"**
2. Conecta tu repositorio de GitHub: **Zoragod/Mini_py_bd**
3. Configura:

   | Campo | Valor |
   |-------|-------|
   | **Name** | `taskflow-api` |
   | **Region** | La misma que la base de datos |
   | **Branch** | `main` |
   | **Runtime** | `Node` |
   | **Build Command** | `npm install && npx prisma generate && npx prisma migrate deploy` |
   | **Start Command** | `npm start` |
   | **Plan** | Free |

4. En la sección **"Environment Variables"**, agrega:

   | Key | Value |
   |-----|-------|
   | `DATABASE_URL` | *(pega aquí la Internal Database URL del paso anterior)* |
   | `NODE_ENV` | `production` |

5. Haz clic en **"Create Web Service"**

### Paso 3 — Verificar el Deploy

1. Espera a que Render termine el build (toma ~2-3 minutos)
2. Una vez que el status sea **"Live"**, haz clic en la URL que Render te asigna (algo como `https://taskflow-api.onrender.com`)
3. Deberías ver el dashboard de TaskFlow funcionando 🎉

### ⚠️ Notas Importantes sobre el Plan Gratuito

- El servidor se **"duerme"** después de 15 minutos de inactividad. La primera petición tras dormir tarda ~30 segundos
- La base de datos gratuita **expira en 90 días**. Render te avisa antes para que hagas backup
- Para evitar que el servidor duerma, puedes usar un servicio como [UptimeRobot](https://uptimerobot.com/) que haga ping a tu `/api/health` cada 14 minutos

---

## 🧰 Scripts Disponibles

```bash
npm start              # Inicia el servidor en producción
npm run dev            # Inicia con nodemon (auto-reload)
npm run prisma:generate  # Regenera el Prisma Client
npm run prisma:migrate   # Ejecuta migraciones pendientes
npm run prisma:studio    # Abre Prisma Studio (GUI para la BD)
```

---

## 🛡️ Tech Stack

| Tecnología | Uso |
|-----------|-----|
| **Node.js** | Runtime del servidor |
| **Express** | Framework HTTP |
| **PostgreSQL** | Base de datos relacional |
| **Prisma ORM** | ORM + migraciones |
| **HTML/CSS/JS** | Frontend vanilla (dashboard) |

---

<div align="center">

Hecho con 💜 por [Zoragod](https://github.com/Zoragod)

</div>
