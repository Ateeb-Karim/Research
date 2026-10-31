import Card from "./components/card";

interface Product {
  id: number;
  title: string;
  price: number;
  thumbnail: string;
}

export const dynamic = "force-dynamic";

export default async function Home() {
  const res = await fetch("https://dummyjson.com/products?limit=30", {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Failed to load products: HTTP ${res.status}`);
  }
  const data: { products: Product[] } = await res.json();

  return (
    <div className="text-white h-screen w-full bg-gray-900 p-5 flex flex-col gap-3 overflow-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-medium">product store</h1>
        <h3 className="text-xl">{data.products.length} items</h3>
      </div>
      <div className="grid grid-cols-5 gap-3">
        {data.products.map((product) => (
          <Card
            key={product.id}
            id={product.id}
            image={product.thumbnail}
            title={product.title}
            price={product.price}
          />
        ))}
      </div>

      <script
        dangerouslySetInnerHTML={{
          __html: 'performance.mark("products-visible")',
        }}
      />
    </div>
  );
}
