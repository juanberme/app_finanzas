"use client";

// Prototipo con componentes de Arc + el estilo del lienzo (K-Inicio): dither, arte generativo y costuras.
import { useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Eye, Home, List, Plus, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { motionTokens } from "@/components/arc/lib/motion-tokens";
import { BottomSheet } from "@/components/arc/bottom-sheet/bottom-sheet";
import { SwipeActions, SwipeActionsRow } from "@/components/arc/swipe-actions/swipe-actions";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { MoneyInput } from "@/components/arc/money-input/money-input";
import { ChipGroup } from "@/components/arc/chip-group/chip-group";
import { Button } from "@/components/arc/button/button";
import { categorias, cop, hora, nombreTarjeta, resumen, tarjetas, type Movimiento, type Tarjeta } from "@/lib/demo";
import s from "./prototipo.module.css";

// Colores de las tarjetas (los mismos del lienzo). Pintan el arte, la barra y la dona.
const ARTE = ["#FF5426", "#8C7FF0", "#3D5BDB", "#F7B6CF", "#FFE3C4", "#9AA6FF", "#79C1B5"];
const DONA = ["#FF5426", "#3D5BDB", "#8C7FF0", "#F49BB8", "#79C1B5", "#9AA6FF"];
const AVATAR = [["#FFE7DE", "#B23A12"], ["#E4E8FF", "#2F44B8"], ["#EEE9FF", "#5B3FD0"], ["#E3F4F0", "#1F6B5C"], ["#FDE7EF", "#A3305A"]];

// Matriz de Bayer 4×4: decide, celda por celda, qué color gana. Es lo que da el efecto dither.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const umbral = (cx: number, cy: number) => (BAYER[(cy % 4) * 4 + (cx % 4)] + 0.5) / 16;

/** Degradado horizontal entre `stops` hecho con cuadritos de `cell` px. Devuelve un <path> por color. */
function ditherH(x0: number, w: number, h: number, stops: string[], cell = 3) {
  const d: Record<string, string> = {};
  for (let y = 0; y < h; y += cell)
    for (let x = 0; x < w; x += cell) {
      const t = (x / w) * (stops.length - 1);
      const i = Math.min(Math.floor(t), stops.length - 2);
      const c = t - i > umbral(x / cell, y / cell) ? stops[i + 1] : stops[i];
      d[c] = (d[c] ?? "") + `M${x0 + x} ${y}h${cell}v${cell}h-${cell}z`;
    }
  return Object.entries(d).map(([c, path]) => <path key={c} fill={c} d={path} />);
}

/** Número pseudoaleatorio con semilla (mulberry32): mismo nombre + últimos 4 → mismo arte en servidor y navegador. */
function azar(semilla: string) {
  let a = [...semilla].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 2654435761), 1);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const CATS = ["Comida", "Mercado", "Transporte", "Suscripciones", "Salud", "Salidas", "Otros"].map((c) => ({ value: c, label: c }));

/* ---------- Inicio ---------- */

// Lo que de verdad puedes gastar: la plata del débito menos lo que toca pagar de las tarjetas.
// Los cupos de crédito no cuentan: son plata prestada.
// ponytail: asume que pagas el total del extracto; si difieres a cuotas, aPagar debe ser la cuota del mes.
const credito = tarjetas.filter((t) => t.tipo === "credito");
const aPagar = credito.reduce((a, t) => a + (t.aPagar ?? 0), 0);
const disponible = tarjetas.filter((t) => t.tipo === "debito").reduce((a, t) => a + t.disponible, 0) - aPagar;
const proximoPago = credito.toSorted((a, b) => parseInt(a.pagoDia ?? "") - parseInt(b.pagoDia ?? ""))[0];

export function Resumen() {
  const pct = Math.round((resumen.gastado / resumen.entro) * 100);
  return (
    <section className={s.pad} aria-label="Tu plata disponible">
      <p className={s.muted}>Disponible de verdad</p>
      <h1 className={s.total}>{cop(disponible)}</h1>
      <p className={s.nota}>Tu débito menos lo que pagas de tarjetas este mes</p>
      <p className={s.mes}>Este mes llevas el {pct}% de lo que te entró</p>
      <BarraDither pct={pct} />
    </section>
  );
}

/** Barra gastado/queda: lo gastado en los colores de las tarjetas, lo que queda en naranja. */
function BarraDither({ pct }: { pct: number }) {
  const id = useId();
  const W = 354, H = 48, gap = 4, wa = Math.round(((W - gap) * pct) / 100);
  return (
    <svg className={s.split} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" shapeRendering="crispEdges" role="img" aria-label={`Gastaste el ${pct}% de lo que te entró`}>
      <defs>
        <clipPath id={`${id}a`}><rect width={wa} height={H} rx="14" /></clipPath>
        <clipPath id={`${id}b`}><rect x={wa + gap} width={W - wa - gap} height={H} rx="14" /></clipPath>
      </defs>
      <g clipPath={`url(#${id}a)`}>{ditherH(0, wa, H, ["#3D5BDB", "#8C7FF0", "#F49BB8", "#FFE3C4"])}</g>
      <g clipPath={`url(#${id}b)`}>{ditherH(wa + gap, W - wa - gap, H, ["#FF5426", "#FF5426", "#FF8A5C"])}</g>
      <text x="14" y="29" fill="#fff" fontSize="14" fontWeight="500">Gastado {pct}%</text>
      <text x={W - 14} y="29" textAnchor="end" fill="#fff" fontSize="14" fontWeight="500">Queda {100 - pct}%</text>
    </svg>
  );
}

/** Arte de la tarjeta: manchas borrosas, ondulación y grano. Lo decide la semilla, nadie lo elige. */
function ArteTarjeta({ semilla }: { semilla: string }) {
  const id = useId(), r = azar(semilla);
  const color = () => ARTE[Math.floor(r() * ARTE.length)];
  const fondo = color();
  const manchas = Array.from({ length: 6 }, (_, i) => ({
    cx: i === 5 ? 190 : r() * 390, cy: i === 5 ? 510 : r() * 380,
    rx: i === 5 ? 500 : 140 + r() * 140, ry: i === 5 ? 115 : 35 + r() * 45,
    rot: -(i === 5 ? 5 : 18 + r() * 14), fill: color(),
  }));
  return (
    <svg className={s.arte} viewBox="0 0 390 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <filter id={`${id}b`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="26" /></filter>
        <filter id={`${id}t`} x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="turbulence" baseFrequency="0.012 0.04" numOctaves="2" seed="3" /><feDisplacementMap in="SourceGraphic" scale="46" /></filter>
        <filter id={`${id}g`}><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="14" stitchTiles="stitch" /><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1.4 -0.55" /></filter>
      </defs>
      <rect width="390" height="600" fill={fondo} />
      <g filter={`url(#${id}t)`}><g filter={`url(#${id}b)`}>
        {manchas.map((m, i) => <ellipse key={i} cx={m.cx} cy={m.cy} rx={m.rx} ry={m.ry} fill={m.fill} transform={`rotate(${m.rot} ${m.cx} ${m.cy})`} />)}
      </g></g>
      <rect width="390" height="600" filter={`url(#${id}g)`} opacity=".55" style={{ mixBlendMode: "soft-light" }} />
      <rect width="390" height="600" filter={`url(#${id}g)`} opacity=".18" />
    </svg>
  );
}

/** Bolsillo del tarjetero: muesca en semicírculo con esquinas redondeadas y una costura que la sigue a 10 px.
 *  Las piezas del centro van en un <svg x="50%"> para que la muesca no se deforme con el ancho. */
// Muesca r=40 con esquinas r=16; costura concéntrica r=50 con esquinas r=6 (cuentas: tangencias entre círculos).
const MUESCA = "M-54 0V12A16 16 0 0 1-38.33 23.43A40 40 0 0 0 38.33 23.43A16 16 0 0 1 54 12V0Z";
const COSTURA = "M-53.67 22A6 6 0 0 1-47.92 26.29A50 50 0 0 0 47.92 26.29A6 6 0 0 1 53.67 22";
function Bolsillo() {
  return (
    <div className={s.pocket}>
      <svg className={s.pocketArt} aria-hidden="true">
        <defs>
          <mask id="muesca"><rect width="100%" height="100%" fill="#fff" /><svg x="50%" overflow="visible"><path d={MUESCA} /></svg></mask>
          <mask id="costura"><rect width="100%" height="100%" fill="#fff" /><svg x="50%" overflow="visible"><rect x="-53.67" y="18" width="107.34" height="8" /></svg></mask>
        </defs>
        <rect y="12" width="100%" height="138" rx="24" fill="#161A3A" mask="url(#muesca)" />
        <g fill="none" stroke="#3A3F6B" strokeWidth="1.2" strokeDasharray="5 5">
          <rect x="10" y="22" height="118" rx="16" style={{ width: "calc(100% - 20px)" }} mask="url(#costura)" />
          <svg x="50%" overflow="visible"><path d={COSTURA} /></svg>
        </g>
      </svg>
      <div className={s.pocketText}>
        <span><span className={s.pocketMuted}>A pagar este mes</span><b className={s.num}>{cop(aPagar)}</b></span>
        <span className={s.pocketMuted}>{proximoPago.nombre.split(" ")[0]} el {proximoPago.pagoDia}</span>
      </div>
    </div>
  );
}

export function Tarjetero() {
  const [abierta, setAbierta] = useState<Tarjeta | null>(null);
  return (
    <>
      <div className={s.sec}>
        <h2>Tus tarjetas</h2>
        <NuevaTarjeta />
      </div>
      <div className={s.pad}>
        <div className={s.holder}>
          {tarjetas.map((t, i) => (
            <button key={t.id} type="button" className={s.card} style={{ top: i * 52, left: 14 - i * 2, right: 14 - i * 2 }} onClick={() => setAbierta(t)}>
              <ArteTarjeta semilla={t.nombre + t.ultimos} />
              <span className={s.cardHead}><span>{t.nombre}</span><b className={s.num}>{cop(t.disponible)}</b></span>
            </button>
          ))}
          <Bolsillo />
        </div>
      </div>
      <BottomSheet open={!!abierta} onOpenChange={(o) => !o && setAbierta(null)} closeLabel="Cerrar" title={abierta?.nombre ?? ""} description={abierta ? `•• ${abierta.ultimos}` : undefined} detents={[0.6, 0.92]}>
        {abierta && <DetalleTarjeta t={abierta} />}
      </BottomSheet>
    </>
  );
}

function DetalleTarjeta({ t }: { t: Tarjeta }) {
  return (
    <div className={s.stack}>
      <p className={s.big}>{cop(t.disponible)} <span className={s.muted}>{t.tipo === "credito" ? "disponible" : "en la cuenta"}</span></p>
      {t.cupo && t.usado !== undefined && (
        <>
          <div className={s.bar}><div style={{ width: `${(t.usado / t.cupo) * 100}%` }} /></div>
          <p className={s.muted}>Usaste {cop(t.usado)} de {cop(t.cupo)}</p>
          <dl className={s.rows}>
            <div><dt>A pagar el {t.pagoDia}</dt><dd>{cop(t.aPagar ?? 0)}</dd></div>
            <div><dt>Corte</dt><dd>{t.corteDia} de cada mes</dd></div>
          </dl>
          <Button variant="primary" size="lg">Pagar tarjeta</Button>
        </>
      )}
    </div>
  );
}

function NuevaTarjeta() {
  const [tipo, setTipo] = useState("credito");
  return (
    <BottomSheet trigger={<button type="button" className={s.link}>Agregar</button>} closeLabel="Cerrar" title="Agregar tarjeta" detents={[0.92]}>
      <form className={s.stack} onSubmit={(e) => e.preventDefault()}>
        <SegmentedControl label="Tipo de tarjeta" fullWidth value={tipo} onValueChange={setTipo} options={[{ value: "credito", label: "Crédito" }, { value: "debito", label: "Débito" }]} />
        <label className={s.field}>Nombre<input placeholder="Ej. Visa Davivienda" /></label>
        <label className={s.field}>Últimos 4 números<input inputMode="numeric" maxLength={4} /></label>
        {tipo === "credito" ? (
          <>
            <MoneyInput label="Cupo total" currency="COP" currencies={["COP"]} quickAdd={[]} locale="es-CO" />
            <MoneyInput label="Cuánto has usado hoy" currency="COP" currencies={["COP"]} quickAdd={[]} locale="es-CO" />
            <div className={s.two}>
              <label className={s.field}>Día de corte<input inputMode="numeric" /></label>
              <label className={s.field}>Día de pago<input inputMode="numeric" /></label>
            </div>
          </>
        ) : (
          <MoneyInput label="Saldo de la cuenta" currency="COP" currencies={["COP"]} quickAdd={[]} locale="es-CO" />
        )}
        <Button variant="primary" size="lg" type="submit">Agregar tarjeta</Button>
      </form>
    </BottomSheet>
  );
}

/** Trama de 8×8 px: mientras más grande la categoría, más puntos encendidos (densidad del dither). */
function Trama({ id, color, n }: { id: string; color: string; n: number }) {
  return (
    <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse" fill={color}>
      {BAYER.map((b, k) => b < n && <rect key={k} x={(k % 4) * 2} y={Math.floor(k / 4) * 2} width="2" height="2" />)}
    </pattern>
  );
}
const DENSIDAD = [16, 12, 9, 7, 5, 4];

export function Dona() {
  const id = useId();
  const total = categorias.reduce((a, c) => a + c.monto, 0);
  const r = 52, L = 2 * Math.PI * r, R = 63, LR = 2 * Math.PI * R;
  // Dónde empieza cada porción: suma de las anteriores.
  const starts = categorias.map((_, i) => categorias.slice(0, i).reduce((a, c) => a + (L * c.monto) / total, 0));
  return (
    <>
      <div className={s.sec}><h2>En qué se fue</h2><Link href="/movimientos" className={s.link}>Ver todo</Link></div>
      <div className={s.pad}>
        <div className={s.box} style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div className={s.dona}>
            <svg width="150" height="150" viewBox="0 0 140 140" shapeRendering="crispEdges" aria-hidden="true">
              <defs>{categorias.map((c, i) => <Trama key={c.nombre} id={`${id}${i}`} color={DONA[i]} n={DENSIDAD[i]} />)}</defs>
              {categorias.map((c, i) => {
                const f = c.monto / total, d = L * f;
                return (
                  <g key={c.nombre} transform="rotate(-90 70 70)" fill="none">
                    <circle cx="70" cy="70" r={r} stroke={`url(#${id}${i})`} strokeWidth="22" strokeDasharray={`${Math.max(d - 3, 1)} ${L}`} strokeDashoffset={-starts[i]} />
                    <circle cx="70" cy="70" r={R} stroke={DONA[i]} strokeOpacity=".6" strokeDasharray={`${Math.max(LR * f - 3, 1)} ${LR}`} strokeDashoffset={(-starts[i] * R) / r} />
                  </g>
                );
              })}
            </svg>
            <span className={s.donaCentro}><span className={s.muted}>{categorias[0].nombre}</span><b>{Math.round((categorias[0].monto / total) * 100)}%</b></span>
          </div>
          <ul className={s.legend}>
            {categorias.slice(0, 5).map((c, i) => (
              <li key={c.nombre}>
                <svg width="16" height="16" shapeRendering="crispEdges" aria-hidden="true"><defs><Trama id={`${id}l${i}`} color={DONA[i]} n={DENSIDAD[i]} /></defs><rect x=".5" y=".5" width="15" height="15" rx="4" fill={`url(#${id}l${i})`} stroke={DONA[i]} strokeOpacity=".5" /></svg>
                {c.nombre}<span>{Math.round((c.monto / total) * 100)}%</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

/* ---------- Movimientos ---------- */

/** Mismo comercio, mismo color de círculo. */
const tinte = (nombre: string) => AVATAR[[...nombre].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR.length];

export type Grupo = { titulo: string; nota: string; items: Movimiento[] };

/** Una sola lista: los días son encabezados dentro del mismo contenedor, no tarjetas aparte. */
export function ListaMovimientos({ grupos }: { grupos: Grupo[] }) {
  const [borrados, setBorrados] = useState<string[]>([]);
  const [abierto, setAbierto] = useState<Movimiento | null>(null);
  return (
    <>
      <div className={s.inbox}>
        {grupos.map((g) => (
          <section key={g.titulo} aria-label={g.titulo}>
            <header className={s.inboxHead}><h3>{g.titulo}</h3><span>{g.nota}</span></header>
            <SwipeActions label={g.titulo} className={s.flat}>
              {g.items.filter((m) => !borrados.includes(m.id)).map((m) => (
                <SwipeActionsRow
                  key={m.id}
                  label={m.comercio}
                  leading={[{ label: "Ver", icon: <Eye size={18} />, tone: "accent", keepRow: true, onSelect: () => setAbierto(m) }]}
                  trailing={[{ label: "Borrar", icon: <Trash2 size={18} />, tone: "danger", onSelect: () => setBorrados((b) => [...b, m.id]) }]}
                >
                  <button type="button" className={s.msg} onClick={() => setAbierto(m)}>
                    <span className={s.avatar} style={{ background: tinte(m.comercio)[0], color: tinte(m.comercio)[1] }} aria-hidden="true">{m.comercio[0]}</span>
                    <span className={s.copy}>
                      <span className={s.topline}><span className={s.sender}>{m.comercio}</span><span className={`${s.amount} ${m.monto > 0 ? s.in : ""}`}>{m.monto > 0 ? "+" : ""}{cop(m.monto)}</span></span>
                      <span className={s.topline}><span className={s.preview}>{m.repetida ? "¿Repetida? Igual a la anterior" : `${m.categoria}, ${nombreTarjeta(m.tarjeta)}`}</span><span className={s.time}>{hora(m.fecha)}</span></span>
                    </span>
                  </button>
                </SwipeActionsRow>
              ))}
            </SwipeActions>
          </section>
        ))}
      </div>
      <BottomSheet open={!!abierto} onOpenChange={(o) => !o && setAbierto(null)} closeLabel="Cerrar" title={abierto?.comercio ?? ""} description={abierto ? hora(abierto.fecha) : undefined} detents={[0.6]}>
        {abierto && (
          <div className={s.stack}>
            <p className={s.big}>{cop(abierto.monto)}</p>
            {abierto.repetida && (
              <div className={s.box}>
                <p>Un minuto antes entró otra igual. ¿Es repetida?</p>
                <div className={s.two}><Button variant="danger">Borrar la repetida</Button><Button variant="secondary">Son dos compras</Button></div>
              </div>
            )}
            <dl className={s.rows}>
              <div><dt>Tarjeta</dt><dd>{nombreTarjeta(abierto.tarjeta)}</dd></div>
              <div><dt>Categoría</dt><dd>{abierto.categoria}</dd></div>
              <div><dt>Cómo llegó</dt><dd>Atajo de iPhone</dd></div>
            </dl>
          </div>
        )}
      </BottomSheet>
    </>
  );
}

export function FiltrosMovimientos() {
  const [tipo, setTipo] = useState("todo");
  const [tarj, setTarj] = useState<string[]>([]);
  return (
    <div className={s.stack} style={{ padding: "0 18px" }}>
      <SegmentedControl label="Tipo" fullWidth value={tipo} onValueChange={setTipo} options={[{ value: "todo", label: "Todo" }, { value: "gastos", label: "Gastos" }, { value: "ingresos", label: "Ingresos" }]} />
      <ChipGroup label="Tarjetas" value={tarj} onValueChange={setTarj} options={tarjetas.map((t) => ({ value: t.id, label: t.nombre }))} />
    </div>
  );
}

/* ---------- Barra inferior + agregar movimiento ---------- */

export function TabBar() {
  const path = usePathname();
  const [tipo, setTipo] = useState("gasto");
  const [tarjeta, setTarjeta] = useState(["amex"]);
  const [cat, setCat] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  return (
    <nav className={s.tabs} aria-label="Principal">
      <div className={s.navGroup}>
        <Tab href="/" activo={path === "/"} icon={<Home size={20} />}>Inicio</Tab>
        <Tab href="/movimientos" activo={path === "/movimientos"} icon={<List size={20} />}>Movimientos</Tab>
      </div>
      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        trigger={
          <motion.button type="button" className={s.plus} aria-label="Agregar movimiento" whileTap={{ scale: 0.9 }} transition={motionTokens.spring.snappy}>
            <Plus size={24} strokeWidth={2.4} />
          </motion.button>
        }
        closeLabel="Cerrar"
        title="Agregar movimiento"
        detents={[0.92]}
      >
        <form className={s.stack} onSubmit={(e) => { e.preventDefault(); setOpen(false); }}>
          <SegmentedControl label="Tipo" fullWidth value={tipo} onValueChange={setTipo} options={[{ value: "gasto", label: "Gasto" }, { value: "ingreso", label: "Ingreso" }]} />
          <MoneyInput label="Valor" currency="COP" currencies={["COP", "USD"]} quickAdd={[10_000, 50_000, 100_000]} locale="es-CO" />
          <label className={s.field}>¿Dónde?<input placeholder="Ej. Tostao" /></label>
          <ChipGroup label="Tarjeta" multiple={false} value={tarjeta} onValueChange={setTarjeta} options={tarjetas.map((t) => ({ value: t.id, label: t.nombre }))} />
          <ChipGroup label="Categoría" multiple={false} maxVisible={5} value={cat} onValueChange={setCat} options={CATS} />
          <Button variant="primary" size="lg" type="submit">Guardar {tipo}</Button>
        </form>
      </BottomSheet>
    </nav>
  );
}

/** Pestaña de la barra: la pastilla del activo se desliza de una pestaña a otra (layoutId). */
function Tab({ href, activo, icon, children }: { href: string; activo: boolean; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link href={href} className={s.tab} aria-current={activo ? "page" : undefined}>
      {activo && <motion.span layoutId="tab-activa" className={s.tabPill} transition={motionTokens.spring.snappy} />}
      <span className={s.tabInner}>{icon}{children}</span>
    </Link>
  );
}
