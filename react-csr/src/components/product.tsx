import { MoveLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

export default function Product() {
  const navigate = useNavigate();

  const { number, image, description, price } = useParams<{
    number: string;
    image: string;
    description: string;
    price: string;
  }>();

  return (
    <div className="text-white h-screen w-full bg-gray-900 p-5 flex flex-col gap-3">
      <div className="flex w-full">
        <div className="flex items-center gap-2" onClick={() => navigate("/")}>
          <MoveLeft />
          <p>back to products</p>
        </div>
      </div>
      <div className="h-full flex flex-col gap-2 overflow-hidden">
        <div className="flex items-center justify-center bg-blue-800 w-full rounded-3xl h-1/2">
          <img
            src={decodeURIComponent(image)}
            alt={number}
            className="w-full h-full object-contain"
          />
        </div>
        <div className="w-full flex flex-row gap-2 justify-center items-center">
          <span className="w-5 h-5 rounded-full bg-red-500"></span>
          <span className="w-5 h-5 rounded-full bg-white"></span>
          <span className="w-5 h-5 rounded-full bg-white"></span>
        </div>
        <div className="flex items-center justify-between w-full">
          <h3 className="capitalize font-medium text-lg">product {number}</h3>
          <h3 className="text-red-300 text-lg">${price}</h3>
        </div>
        <div className="border-t border-b border-white py-3 px-5 rounded-2xl">
          <p className="text-sm font-light text-justify">
            {decodeURIComponent(description)}
          </p>
        </div>
      </div>
    </div>
  );
}
