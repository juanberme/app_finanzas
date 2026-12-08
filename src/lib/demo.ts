// Datos de prueba del prototipo. ponytail: datos fijos; se cambian por Supabase cuando conectemos las pantallas.

export type Tarjeta = {
  id: string;
  nombre: string;
  ultimos: string;
  tipo: "credito" | "debito";
  disponible: number;
  cupo?: number;
  usado?: number;
  aPagar?: number;
  pagoDia?: string;
  corteDia?: number;
};

export type Movimiento = {
  id: string;
  comercio: string;
  categoria: string;
  tarjeta: string; // id de la tarjeta
  monto: number; // negativo = gasto, positivo = ingreso
  fecha: string; // ISO
  repetida?: boolean;
};

export const tarjetas: Tarjeta[] = [
  { id: "amex", nombre: "Amex Gold", ultimos: "1004", tipo: "credito", disponible: 6_760_000, cupo: 10_000_000, usado: 3_240_000, aPagar: 1_240_000, pagoDia: "2 dic", corteDia: 25 },
  { id: "nu", nombre: "Nu Platino", ultimos: "7731", tipo: "credito", disponible: 2_039_700, cupo: 6_000_000, usado: 3_960_300, aPagar: 612_000, pagoDia: "8 dic", corteDia: 1 },
  { id: "debito", nombre: "Débito Bancolombia", ultimos: "2290", tipo: "debito", disponible: 4_215_300 },
];

export const movimientos: Movimiento[] = [
  { id: "m1", comercio: "Rappi", categoria: "Comida", tarjeta: "amex", monto: -45_000, fecha: "2026-11-26T13:42:00-05:00" },
  { id: "m2", comercio: "Rappi", categoria: "Comida", tarjeta: "amex", monto: -45_000, fecha: "2026-11-26T13:43:00-05:00", repetida: true },
  { id: "m3", comercio: "Jumbo Valle de Lili", categoria: "Mercado", tarjeta: "amex", monto: -2_416, fecha: "2026-11-26T10:05:00-05:00" },
  { id: "m4", comercio: "Uber", categoria: "Transporte", tarjeta: "nu", monto: -49_000, fecha: "2026-11-26T07:50:00-05:00" },
  { id: "m5", comercio: "Farmatodo", categoria: "Salud", tarjeta: "debito", monto: -64_000, fecha: "2026-11-25T18:20:00-05:00" },
  { id: "m6", comercio: "Nómina", categoria: "Ingreso", tarjeta: "debito", monto: 5_400_000, fecha: "2026-11-15T08:00:00-05:00" },
];

export const resumen = { gastado: 3_823_150, entro: 5_400_000 };

export const categorias = [
  { nombre: "Comida", monto: 1_120_400 },
  { nombre: "Mercado", monto: 842_900 },
  { nombre: "Suscripciones", monto: 630_850 },
  { nombre: "Sin categoría", monto: 523_000 },
  { nombre: "Transporte", monto: 516_000 },
  { nombre: "Salud", monto: 190_000 },
];

export const cop = (n: number) =>
  (n < 0 ? "−" : "") + "$" + Math.abs(n).toLocaleString("es-CO", { maximumFractionDigits: 0 });

// A mano y no con toLocaleTimeString: Node y el navegador ponen espacios distintos y React marca error de hidratación.
// ponytail: Colombia es UTC−5 todo el año (sin horario de verano).
export const hora = (iso: string) => {
  const d = new Date(new Date(iso).getTime() - 5 * 3600_000);
  const h = d.getUTCHours(), m = String(d.getUTCMinutes()).padStart(2, "0");
  return `${h % 12 || 12}:${m} ${h < 12 ? "a. m." : "p. m."}`;
};

export const nombreTarjeta = (id: string) => tarjetas.find((t) => t.id === id)?.nombre ?? id;
