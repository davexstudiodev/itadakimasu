import type { Metadata } from "next";
import Link from "next/link";
import { Search, Plus, Package } from "lucide-react";
import { getProvider } from "@/lib/data";
import { TablaProductos } from "@/components/admin/tabla-productos";
import { EstadoVacio } from "@/components/ui/empty-state";
import { Paginacion } from "@/components/ui/pagination";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = { title: "Productos" };

interface Props {
  searchParams: Promise<{ q?: string; pagina?: string; estado?: string }>;
}

const FILTROS_ESTADO = [
  { id: "todos", texto: "Todos" },
  { id: "activo", texto: "Activos" },
  { id: "inactivo", texto: "Inactivos" },
] as const;

function uno(v: string | string[] | undefined): string | undefined {
  const valor = Array.isArray(v) ? v[0] : v;
  return valor && valor.trim() !== "" ? valor.trim() : undefined;
}

export default async function PaginaProductosAdmin({ searchParams }: Props) {
  const sp = await searchParams;
  const q = uno(sp.q);
  const paginaRaw = Number(uno(sp.pagina) ?? "1");
  const pagina = Number.isFinite(paginaRaw) && paginaRaw >= 1 ? Math.floor(paginaRaw) : 1;

  const estadoRaw = uno(sp.estado);
  const estado: "activo" | "inactivo" | undefined =
    estadoRaw === "activo" || estadoRaw === "inactivo" ? estadoRaw : undefined;

  const resultado = await getProvider().listarProductosAdmin({
    q,
    estado,
    pagina,
    porPagina: 15,
  });

  const url = (pag?: number, nuevoEstado?: "activo" | "inactivo"): string => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    const est = nuevoEstado ?? estado;
    if (est) params.set("estado", est);
    if (pag && pag > 1) params.set("pagina", String(pag));
    const qs = params.toString();
    return qs ? `/admin/productos?${qs}` : "/admin/productos";
  };

  return (
    <div className="space-y-5">
      {/* Encabezado */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="texto-jp text-sm text-tomate">商品管理</p>
          <h1 className="mt-1 font-display text-2xl font-black tracking-tight text-marron sm:text-3xl">
            Productos
          </h1>
          <p className="mt-1 text-sm text-marron/60">
            {resultado.total} producto{resultado.total === 1 ? "" : "s"}{" "}
            {estado === "inactivo"
              ? "inactivo" + (resultado.total === 1 ? "" : "s")
              : estado === "activo"
                ? "activo" + (resultado.total === 1 ? "" : "s")
                : "en el catálogo"}
          </p>
        </div>
        <Link href="/admin/productos/nuevo" className="btn-primary px-5 py-2.5 text-sm">
          <Plus className="h-4 w-4" aria-hidden /> Nuevo producto
        </Link>
      </div>

      {/* Filtros de estado */}
      <div className="flex flex-wrap items-center gap-2">
        {FILTROS_ESTADO.map((f) => (
          <Link
            key={f.id}
            href={url(1, f.id === "todos" ? undefined : f.id)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
              (estadoRaw ?? "todos") === f.id
                ? "border-tomate bg-tomate text-crema"
                : "border-beige-dark bg-white text-marron hover:border-tomate hover:text-tomate"
            )}
          >
            {f.texto}
          </Link>
        ))}
      </div>

      {/* Búsqueda */}
      <form method="get" action="/admin/productos" className="flex max-w-md gap-2">
        {estado && <input type="hidden" name="estado" value={estado} />}
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-marron/40"
            aria-hidden
          />
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder="Buscar por nombre, slug o marca…"
            aria-label="Buscar productos"
            className="campo pl-9"
          />
        </div>
        <button type="submit" className="btn-outline px-5 py-2.5 text-sm">
          Buscar
        </button>
      </form>

      {/* Tabla */}
      {resultado.items.length === 0 ? (
        <EstadoVacio
          icono={Package}
          titulo={
            q
              ? "Sin resultados"
              : estado === "inactivo"
                ? "No hay productos inactivos"
                : estado === "activo"
                  ? "No hay productos activos"
                  : "Aún no hay productos"
          }
          descripcion={
            q
              ? `Ningún producto coincide con «${q}».`
              : estado === "inactivo"
                ? "Todos los productos del catálogo están activos."
                : estado === "activo"
                  ? "Activa un producto desde su ficha para verlo aquí."
                  : "Crea tu primer producto para empezar a vender."
          }
          accion={
            q || estado
              ? { texto: "Ver todos", href: "/admin/productos" }
              : { texto: "Crear producto", href: "/admin/productos/nuevo" }
          }
        />
      ) : (
        <>
          <TablaProductos productos={resultado.items} />
          <Paginacion
            pagina={resultado.pagina}
            paginas={resultado.paginas}
            hrefBuilder={(n) => url(n)}
          />
        </>
      )}
    </div>
  );
}
