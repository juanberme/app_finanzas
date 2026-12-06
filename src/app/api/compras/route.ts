import { supabase } from "@/lib/supabase";

export async function POST(request: Request) { 
    const clave = process.env.ATAJO_CLAVE;
    const recibida = request.headers.get("Authorization");

    if (!clave || recibida !== `Bearer ${clave}`) {
        return new Response("Unauthorized", { status: 401 });
    } 

    const { monto, comercio, tarjeta } = await request.json();

    const { error } = await supabase
    .from("compras_prueba")
    .insert({ monto, comercio, tarjeta });

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ ok: true }, { status: 201 });
}