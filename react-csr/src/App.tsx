import { useEffect, useState } from "react";
import Card from "./components/card";

interface Product {
  id: number;
  title: string;
  price: number;
  thumbnail: string;
}

const API_URL = "https://dummyjson.com/products?limit=30";

async function fetchProducts(retries = 3): Promise<Product[]> {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return data.products;
    } catch (err) {
      if (attempt === retries - 1) throw err;
      console.warn("retry", attempt + 1);
      await new Promise((r) => setTimeout(r, 500 * 2 ** attempt));
    }
  }
  return [];
}

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchProducts()
      .then((items) => {
        if (!active) return;
        setProducts(items);
        setLoading(false);
        performance.mark("products-visible");
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Something went wrong");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="text-white h-screen w-full bg-gray-900 p-5 flex flex-col gap-3 overflow-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-medium">product store</h1>
        {!loading && !error && (
          <h3 className="text-xl">{products.length} items</h3>
        )}
      </div>

      {loading && <p>Loading products...</p>}
      {error && <p>Failed to load products ({error}). Reload the page.</p>}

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
