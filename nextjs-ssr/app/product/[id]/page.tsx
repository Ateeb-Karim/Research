import { MoveLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function Product({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const res = await fetch(`https://dummyjson.com/products/${id}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Failed to load product ${id}: HTTP ${res.status}`);
  }
  const product = await res.json();

  return (
    <div className="text-white h-screen w-full bg-gray-900 p-5 flex flex-col gap-3">
      <div className="flex w-full">
        <Link href="/" className="flex items-center gap-2">
          <MoveLeft />
          <p>back to products</p>
        </Link>
      </div>
      <div className="h-full flex flex-col gap-2 overflow-hidden">
        <div className="flex items-center justify-center bg-blue-800 w-full rounded-3xl h-1/2">
          <Image
            src={product.thumbnail}
            alt={product.title}
            width={240}
            height={240}
          />
        </div>
        <div className="w-full flex flex-row gap-2 justify-center items-center">
          <span className="w-5 h-5 rounded-full bg-red-500"></span>
          <span className="w-5 h-5 rounded-full bg-white"></span>
          <span className="w-5 h-5 rounded-full bg-white"></span>
        </div>
        <div className="flex items-center justify-between w-full">
          <h3 className="capitalize font-medium text-lg">{product.title}</h3>
          <h3 className="text-red-300 text-lg">${product.price}</h3>
        </div>
        <div className="border-t border-b border-white py-3 px-5 rounded-2xl">
          <p className="text-sm font-light text-justify">
            {product.description}
          </p>
        </div>
      </div>

      <script
        dangerouslySetInnerHTML={{
          __html: 'performance.mark("products-visible")',
        }}
      />
    </div>
  );
}
