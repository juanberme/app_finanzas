import { supabase } from "@/lib/supabase";


export default async function Prueba({ searchParams }: PageProps<"/prueba">) {
    const { clave } = await searchParams;
    const claveReal = process.env.ATAJO_CLAVE;
  
    if (!claveReal || clave !== claveReal) {
      return <p className="p-6">No autorizado</p>;
    }
  
    const { data: compras, error } = await supabase
      .from("compras_prueba")
      .select("*")
      .order("recibido_en", { ascending: false });
  
    if (error) {
      return <p className="p-6">Error: {error.message}</p>;
    }
  
    return (
      <main className="p-6 flex flex-col gap-4">
        <h1 className="text-2xl font-bold">Compras recibidas ({compras.length})</h1>
        <ul className="flex flex-col gap-2">
          {compras.map((compra) => (
            <li key={compra.id} className="border rounded-lg p-3">
              <p className="font-semibold">{compra.monto} · {compra.comercio}</p>
              <p className="text-sm opacity-70">
                {compra.tarjeta} ·{" "}
                {new Date(compra.recibido_en).toLocaleString("es-CO", {
                  timeZone: "America/Bogota",
                })}
              </p>
            </li>
          ))}
        </ul>
      </main>
    );
  }