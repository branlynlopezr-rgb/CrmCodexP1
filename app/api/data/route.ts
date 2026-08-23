import { neon } from '@neondatabase/serverless';
import { isAuthorized, unauthorized } from '../../../lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL no está configurada');
  return neon(url);
}

async function init() {
  const sql = database();
  await sql`CREATE TABLE IF NOT EXISTS clients (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    document TEXT NOT NULL DEFAULT ''
  )`;
  await sql`CREATE TABLE IF NOT EXISTS sales (
    id BIGSERIAL PRIMARY KEY,
    client_id BIGINT NOT NULL REFERENCES clients(id),
    material TEXT NOT NULL,
    weight DOUBLE PRECISION NOT NULL CHECK (weight > 0),
    price_per_unit DOUBLE PRECISION NOT NULL CHECK (price_per_unit > 0),
    total DOUBLE PRECISION NOT NULL CHECK (total > 0),
    date DATE NOT NULL
  )`;
  await sql`CREATE TABLE IF NOT EXISTS payments (
    id BIGSERIAL PRIMARY KEY,
    client_id BIGINT NOT NULL REFERENCES clients(id),
    amount DOUBLE PRECISION NOT NULL CHECK (amount > 0),
    date DATE NOT NULL,
    note TEXT NOT NULL DEFAULT ''
  )`;
  await sql`CREATE INDEX IF NOT EXISTS idx_sales_client_date ON sales(client_id, date)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_payments_client_date ON payments(client_id, date)`;
  return sql;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) return unauthorized();
  try {
    const sql = await init();
    const [clients, sales, payments] = await Promise.all([
      sql`SELECT * FROM clients ORDER BY name`,
      sql`SELECT s.*, c.name AS client_name FROM sales s JOIN clients c ON c.id = s.client_id ORDER BY s.date DESC, s.id DESC`,
      sql`SELECT p.*, c.name AS client_name FROM payments p JOIN clients c ON c.id = p.client_id ORDER BY p.date DESC, p.id DESC`,
    ]);
    return Response.json({ clients, sales, payments });
  } catch (error) {
    console.error(error);
    return Response.json({ error: 'No se pudo conectar con la base de datos' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) return unauthorized();
  try {
    const sql = await init();
    const body = await request.json() as Record<string, string>;
    if (body.action === 'cliente') {
      if (!body.name?.trim()) throw new Error('El nombre es obligatorio');
      await sql`INSERT INTO clients (name, phone, document) VALUES (${body.name.trim()}, ${body.phone?.trim() || ''}, ${body.document?.trim() || ''})`;
    } else if (body.action === 'venta') {
      const clientId = Number(body.clientId), weight = Number(body.weight), price = Number(body.price);
      if (!clientId || !body.material?.trim() || weight <= 0 || price <= 0) throw new Error('Completa los datos válidos de la venta');
      await sql`INSERT INTO sales (client_id, material, weight, price_per_unit, total, date) VALUES (${clientId}, ${body.material.trim()}, ${weight}, ${price}, ${weight * price}, ${body.date})`;
    } else if (body.action === 'abono') {
      const clientId = Number(body.clientId), amount = Number(body.amount);
      if (!clientId || amount <= 0) throw new Error('Completa los datos válidos del abono');
      await sql`INSERT INTO payments (client_id, amount, date, note) VALUES (${clientId}, ${amount}, ${body.date}, ${body.note?.trim() || ''})`;
    } else {
      throw new Error('Acción inválida');
    }
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'No se pudo guardar' }, { status: 400 });
  }
}
