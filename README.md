# FerroControl CRM

CRM web para controlar clientes, ventas de materiales reciclables, abonos y saldos pendientes.

## Funciones

- Registro de clientes con teléfono y documento.
- Ventas por material, peso, precio unitario y fecha.
- Abonos de clientes.
- Cálculo automático de ventas, pagos y deuda pendiente.
- Panel de cartera e historial de movimientos.
- Acceso protegido con usuario y contraseña.
- Base de datos PostgreSQL compatible con Neon y Vercel.

## Ejecutar localmente

Requiere Node.js 20.9 o posterior y una base de datos PostgreSQL.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Configura estas variables en `.env.local`:

```env
DATABASE_URL=postgresql://usuario:contrasena@servidor/base_de_datos?sslmode=require
CRM_USERNAME=administrador
CRM_PASSWORD=una-contrasena-larga-y-segura
```

Las tablas e índices se crean automáticamente al usar la aplicación por primera vez.

## Publicar con GitHub y Vercel

1. Sube el proyecto a un repositorio de GitHub.
2. En Vercel selecciona **Add New → Project** e importa ese repositorio.
3. Crea o conecta una base de datos PostgreSQL. Neon funciona directamente mediante HTTP.
4. En **Settings → Environment Variables**, agrega `DATABASE_URL`, `CRM_USERNAME` y `CRM_PASSWORD` para Production, Preview y Development.
5. Ejecuta **Deploy**. Vercel detectará automáticamente Next.js.

No subas `.env.local` ni contraseñas a GitHub. El archivo `.env.example` contiene solamente valores de ejemplo.
