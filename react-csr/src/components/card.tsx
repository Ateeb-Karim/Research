import { Link } from "react-router-dom";

export default function Card({
  id,
  image,
  title,
  price,
}: {
  id: number;
  image: string;
  title: string;
  price: number;
}) {
  return (
    <Link
      to={`/products/${id}`}
      className="block w-30 h-fit bg-gray-900 rounded-2xl overflow-hidden border border-gray-700 shadow-2xl hover:scale-105 transition-all duration-300"
    >
      <div className="h-[80%] bg-blue-900 flex items-center justify-center p-8">
        <img src={image} alt={title} className="w-full h-full object-contain" />
      </div>
      <div className="h-[20%] px-3 flex flex-col items-start capitalize">
        <h1>{title}</h1>
        <h2>${price}</h2>
      </div>
    </Link>
  );
}
