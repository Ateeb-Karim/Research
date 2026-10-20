import { ImageDown } from "lucide-react";
import Link from "next/link";

export default function Card({
  id,
  number,
  description,
  price,
}: {
  id: number;
  number: number;
  description: string;
  price: string;
}) {
  return (
    <Link
      href={{
        pathname: `/product/${id}`,
        query: {
          number,
          description,
          price,
        },
      }}
      className="w-fit min-w-fit min-h-fit h-fit bg-gray-900 rounded-2xl overflow-hidden border border-gray-700 shadow-2xl hover:cursor-pointer hover:scale-105 transition-all duration-300"
    >
      <div className="h-[80%] bg-blue-900 flex items-center justify-center p-8">
        <ImageDown size={140} />
      </div>
      <div className="h-[20%] p-3 flex flex-col items-start capitalize">
        <h1>product {number}</h1>
        <h2>${price}</h2>
      </div>
    </Link>
  );
}
