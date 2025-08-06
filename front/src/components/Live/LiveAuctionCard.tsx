// components/AuctionCard.tsx
import React from "react";
import { FaMapMarkerAlt } from "react-icons/fa";

interface AuctionCardProps {
  productName: string;
  weight: number;
  grade: string;
  origin: string;
  startPrice: number;
}

const LiveAuctionCard: React.FC<AuctionCardProps> = ({
  productName,
  weight,
  grade,
  origin,
  startPrice,
}) => {
  return (
    <div className="border rounded-xl p-4 shadow-sm bg-white w-full max-w-md">
      <div className="text-lg font-semibold">
        {productName} <span className="text-green-600 font-bold">{weight}KG</span>
        <span className="inline-block ml-2 bg-green-200 text-green-800 text-xs font-bold px-2 py-1 rounded">
          {grade}
        </span>
      </div>
      <div className="flex items-center text-sm text-gray-600 mt-2">
        <FaMapMarkerAlt className="mr-1 text-red-500" />
        <span>{origin}</span>
        <span className="mx-2">|</span>
        <span>시작가 {startPrice.toLocaleString()}원</span>
      </div>
    </div>
  );
};

export default LiveAuctionCard;
