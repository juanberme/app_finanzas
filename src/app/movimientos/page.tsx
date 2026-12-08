import { FiltrosMovimientos, ListaMovimientos } from "@/components/prototipo";
import { cop, movimientos } from "@/lib/demo";
import s from "@/components/prototipo.module.css";

const dia = (iso: string) => new Date(iso).toLocaleDateString("es-CO", { weekday: "long", day: "numeric", timeZone: "America/Bogota" });

export default function Movimientos() {
  // Agrupa por día, en el orden en que vienen.
  const dias = new Map<string, typeof movimientos>();
  for (const m of movimientos) dias.set(dia(m.fecha), [...(dias.get(dia(m.fecha)) ?? []), m]);
  return (
    <main style={{ paddingTop: 24 }}>
      <h1 className={s.pad} style={{ fontSize: 24, fontWeight: 500, margin: "0 0 16px" }}>Movimientos</h1>
      <FiltrosMovimientos />
      <ListaMovimientos grupos={[...dias].map(([d, items]) => ({ titulo: d[0].toUpperCase() + d.slice(1), nota: cop(items.reduce((a, m) => a + m.monto, 0)), items }))} />
    </main>
  );
}
