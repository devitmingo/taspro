"use client";

import * as React from "react";
import { Star } from "lucide-react";
import SafeImage from "@/components/SafeImage";

interface ServiceCardProps {
  title: string;
  description?: string;
  rating: number;
  reviews?: number;
  reviewCount?: number;
  duration: string;
  price: number;
  originalPrice?: number;
  discount?: string | number;
  image: string;
  onAdd: () => void;
}
const ServiceCard = ({
  title,
  image,
  rating,
  reviewCount,
  price,
  originalPrice,
  duration,
  onAdd,
}: ServiceCardProps) => {
  return (
    <div
      className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
      style={{
        width: "287px",
        height: "270px",
        borderRadius: "12px",
        background: "#fff",
      }}
    >
      <div
        className="relative w-full"
        style={{
          width: "287px",
          height: "150px",
          borderRadius: "12px 12px 0 0",
        }}
      >
        <SafeImage
          src={image}
          width={287}
          height={150}
          sizes="287px"
          alt={title}
          fill
          className="object-cover"
          style={{
            borderRadius: "12px 12px 0 0",
          }}
        />
      </div>

      <div
        className="flex flex-col justify-between"
        style={{
          padding: "10px 12px",
          height: "calc(232px - 120px)",
        }}
      >
        <div>
          <h3
            className="text-gray-900 text-sm sm:text-base font-semibold truncate mb-1.5 leading-tight"
            title={title}
          >
            {title}
          </h3>

          <div className="flex items-center gap-1 mb-1">
            <Star className="w-3 h-3 fill-orange-500 text-orange-500" />
            <span className="text-gray-700 text-xs font-semibold">
              {Number(rating || 0).toFixed(1)}
            </span>
            <span className="text-gray-500 text-xs">
              ({Math.round((reviewCount ?? 0) / 1000)}m Review)
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-gray-900 text-xs sm:text-sm font-bold">
              ₹{price}
            </span>
            {typeof originalPrice === "number" && originalPrice > price ? (
              <span className="text-gray-400 line-through text-xs font-semibold">
                ₹{originalPrice}
              </span>
            ) : null}
            <span className="text-gray-500 text-xs">
              {duration}
            </span>
          </div>

          <button
            onClick={onAdd}
            className="text-white font-semibold rounded-sm hover:opacity-95 transition-opacity text-xs leading-none whitespace-nowrap"
            style={{
              background: "#FF6A00",
              padding: "7px 10px 7px 10px",
              width: "100px",
            }}
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServiceCard;