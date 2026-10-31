import { useEffect, useState } from "react";
import Card from "./components/card";

interface Product {
  id: number;
  title: string;
  price: number;
  thumbnail: string;
}

const API_URL = "https://dummyjson.com/products?limit=30";

async function fetchProducts(
  signal: AbortSignal,
  retries = 3,
): Promise<Product[]> {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const res = await fetch(API_URL, { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return data.products;
    } catch (err) {
      if (signal.aborted) throw err; // component unmounted, stop retrying
      if (attempt === retries - 1) throw err; // out of retries
      await new Promise((r) => setTimeout(r, 500 * 2 ** attempt)); // 0.5s, 1s, 2s
    }
  }
  return [];
}

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!loading && !error && products.length > 0) {
      performance.mark("products-visible");
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchProducts(controller.signal)
      .then((items) => setProducts(items))
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Something went wrong");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [reloadKey, loading, error, products]);

  return (
    <div className="text-white h-screen w-full bg-gray-900 p-5 flex flex-col gap-3 overflow-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-medium">product store</h1>
        {!loading && !error && (
          <h3 className="text-xl">{products.length} items</h3>
        )}
      </div>

      {loading && <p>Loading products...</p>}

      {error && (
        <div className="flex flex-col items-start gap-2">
          <p>Failed to load products ({error}).</p>
          <button
            className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-500"
            onClick={() => setReloadKey((k) => k + 1)}
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && <p>no items to show</p>}

      {!loading && !error && products.length > 0 && (
        <div className="grid grid-cols-5 gap-3">
          {products.map((product) => (
            <Card
              key={product.id}
              id={product.id}
              image={product.thumbnail}
              title={product.title}
              price={product.price}
            />
          ))}
        </div>
      )}
    </div>
  );
}
