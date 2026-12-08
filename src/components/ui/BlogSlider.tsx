"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import BlogCard from "@/components/BlogCards";

type BlogSliderProps = {
  title?: string;
  subtitle?: string;
};

export default function BlogSlider({
  title = "Related Blogs",
  subtitle = "Insights, expert maintenance tips, and latest updates from TASpro",
}: BlogSliderProps) {
  const sliderRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    sliderRef.current?.scrollBy({
      left: -500,
      behavior: "smooth",
    });
  };

  const scrollRight = () => {
    sliderRef.current?.scrollBy({
      left: 500,
      behavior: "smooth",
    });
  };

  const blogData = [
    {
      category: "AC Maintenance",
      title: "How Often Should You Service Your AC?",
      description:
        "Regular servicing enhances cooling performance, reduces electricity consumption, and extends lifespan.",
      date: "27, Oct, 2024",
      image: "/img/officeview.png",
    },
    {
      category: "Home Care",
      title: "Essential Electrical Safety Tips for Home",
      description:
        "Protect your appliances from power surges and keep your family safe with these proven electrical tips.",
      date: "27, Oct, 2024",
      image: "/img/officeview.png",
    },
    {
      category: "Appliances",
      title: "Signs Your Washing Machine Needs Repair",
      description:
        "Learn how to recognize unusual noises, drainage problems, and drum issues before they cause costly breakdowns.",
      date: "27, Oct, 2024",
      image: "/img/officeview.png",
    },
  ];

  return (
    <div className="relative w-full max-w-7xl mx-auto px-4 mb-10 mx-4">
      {/* SLIDER */}
      <h2 className="text-base sm:text-2xl dark:text-white font-bold text-black py-6">
        {title}
      </h2>
      <p className="text-sm sm:text-base text-gray-600 pb-4">{subtitle}</p>
      <div
        ref={sliderRef}
        className="flex overflow-x-auto gap-6 scroll-smooth px-1 [&::-webkit-scrollbar]:hidden"
      >
        {blogData.map((blog, index) => (
          <div
            key={index}
            className="flex-shrink-0 w-[90%] sm:w-[70%] md:w-[48%]"
          >
            <BlogCard {...blog} />
          </div>
        ))}
      </div>

      {/* LEFT BUTTON */}
      <button
        onClick={scrollLeft}
        className="hidden md:block absolute left-0 md:-left-5 top-[60%] -translate-y-1/2 bg-white border border-orange-500 rounded-full text-orange-500 w-10 h-10 flex items-center justify-center z-10"
      >
        <ChevronLeft />
      </button>

      {/* RIGHT BUTTON */}
      <button
        onClick={scrollRight}
        className="hidden md:block absolute right-0 md:-right-5 top-[60%] -translate-y-1/2 bg-white border border-orange-500 rounded-full text-orange-500 w-10 h-10 flex items-center justify-center z-10"
      >
        <ChevronRight />
      </button>
    </div>
  );
}
