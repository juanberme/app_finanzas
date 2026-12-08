import { Dona, ListaMovimientos, Resumen, Tarjetero } from "@/components/prototipo";
import Link from "next/link";
import { movimientos } from "@/lib/demo";
import s from "@/components/prototipo.module.css";

export default function Inicio() {
  return (
    <main style={{ paddingTop: 24 }}>
      <Resumen />
      <Tarjetero />
      <Dona />
      <div className={s.sec}><h2>Últimos movimientos</h2><Link href="/movimientos" className={s.link}>Ver todos</Link></div>
      <ListaMovimientos grupos={[{ titulo: "Hoy", nota: "3 movimientos", items: movimientos.slice(0, 3) }]} />
    </main>
  );
}
