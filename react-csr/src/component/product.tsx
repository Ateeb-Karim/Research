import { MoveLeft } from "lucide-react";
import { useParams } from "react-router-dom";

export default function Product() {
  const { number, description } = useParams<{ number: string; description: string }>();
    return (
    <div className="text-white h-screen w-full bg-gray-900 p-5 flex flex-col">
        <div className="flex items-center gap-3 hover:cursor-pointer">
            <MoveLeft />
            <p>back to products</p>
        </div>
        <div></div>
    </div>
  );
}