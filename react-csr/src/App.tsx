import { useEffect, useState } from "react";
import Card from "./components/card";

interface Product {
  id: number;
  title: string;
  price: number;
  thumbnail: string;
}

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    fetch("https://dummyjson.com/products?limit=30")
      .then((res) => res.json())
      .then((data) => setProducts(data.products));
  }, []);

  if (!products) {
    return (
      <div className="card">
        <p>no items to show</p>
      </div>
    );
  }

  return (
    <div className="text-white h-screen w-full bg-gray-900 p-5 flex flex-col gap-3 overflow-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-medium">product store</h1>
        <h3 className="text-xl">{products.length} items</h3>
      </div>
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
    </div>
  );
}
