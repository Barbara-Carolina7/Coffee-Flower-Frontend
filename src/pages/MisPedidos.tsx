
import { useEffect, useState } from "react";

type PedidoItem = {
  productoId: number | string | null;
  nombre: string;
  cantidad: number;
  precio: number;
};

type Pedido = {
  id: number;
  cliente: string;
  items: PedidoItem[];
  total: number;
  estado: string;
  creadoEn: string | null;
};

type Props = {
  apiUrl: string;
  authHeaders: () => HeadersInit;
};

export default function MisPedidos({
  apiUrl,
  authHeaders,
}: Props) {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const money = (amount: number) =>
    Number(amount).toLocaleString("es-CL", {
      style: "currency",
      currency: "CLP",
      maximumFractionDigits: 0,
    });

  useEffect(() => {
    let cancelled = false;

    async function cargarPedidos() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${apiUrl}/api/pedidos/mis-pedidos`,
          {
            headers: authHeaders(),
          }
        );

        if (!response.ok) {
          throw new Error(`Error HTTP ${response.status}`);
        }

        const data: Pedido[] = await response.json();

        if (!cancelled) {
          setPedidos(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron cargar tus pedidos"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void cargarPedidos();

    return () => {
      cancelled = true;
    };
  }, [apiUrl, authHeaders]);

  return (
    <main
      style={{
        maxWidth: 1000,
        margin: "40px auto",
        padding: 20,
      }}
    >
      <h1>Mis pedidos ☕</h1>

      <p>Revisa tus compras realizadas en Coffee Flower</p>

      {loading && <p>Cargando tus pedidos...</p>}

      {error && (
        <p role="alert" style={{ color: "red" }}>
          {error}
        </p>
      )}

      {!loading && !error && pedidos.length === 0 && (
        <p>Aún no tienes pedidos registrados.</p>
      )}

      {!loading &&
        !error &&
        pedidos.map((pedido) => (
          <article
            key={pedido.id}
            style={{
              border: "1px solid #e5d8d2",
              borderRadius: 12,
              padding: 20,
              marginTop: 18,
            }}
          >
            <h2>Pedido #{pedido.id}</h2>

            <p>
              Fecha:{" "}
              {pedido.creadoEn
                ? new Date(pedido.creadoEn).toLocaleString("es-CL")
                : "No disponible"}
            </p>

            <p>
              Estado: <strong>{pedido.estado}</strong>
            </p>

            <h3>Productos</h3>

            <ul>
              {pedido.items.map((item, index) => (
                <li key={`${pedido.id}-${index}`}>
                  {item.nombre} × {item.cantidad} —{" "}
                  {money(item.precio * item.cantidad)}
                </li>
              ))}
            </ul>

            <h3>Total: {money(pedido.total)}</h3>
          </article>
        ))}
    </main>
  );
}


