"use client";

import { useState } from "react";
import { Play, ArrowRight, X } from "lucide-react";
import LayoutContainer from "./LayoutContainer";

const parseReelSource = (url: string | null | undefined) => {
  if (!url || typeof url !== "string" || url.trim() === "" || url === "null") {
    return { type: "mp4" as const, src: "/video1.mp4", youtubeId: null };
  }

  const shortsMatch = url.match(/shorts\/([^?&#/]+)/);
  const watchMatch = url.match(/[?&]v=([^&#]+)/);
  const shortLinkMatch = url.match(/youtu\.be\/([^?&#/]+)/);
  const videoId = shortsMatch?.[1] || watchMatch?.[1] || shortLinkMatch?.[1] || null;

  if (videoId) {
    return {
      type: "youtube" as const,
      src: `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`,
      youtubeId: videoId,
    };
  }

  return { type: "mp4" as const, src: url, youtubeId: null };
};

const DEFAULT_REEL_POSTERS = [
  "/reels/ac-repair.webp",
  "/reels/chimney-cleaning.webp",
  "/reels/washing-machine.webp",
  "/reels/ro-service.webp",
  "/reels/home-cleaning.webp",
];

const resolveReelPoster = (reel: any, index: number, youtubeId: string | null): string => {
  if (reel.poster) return reel.poster;
  if (youtubeId) return `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;

  const title = String(reel.title || "").toLowerCase();
  if (title.includes("ac")) return "/reels/ac-repair.webp";
  if (title.includes("chimney") || title.includes("kitchen")) return "/reels/chimney-cleaning.webp";
  if (title.includes("washing")) return "/reels/washing-machine.webp";
  if (title.includes("ro") || title.includes("purifier") || title.includes("water")) {
    return "/reels/ro-service.webp";
  }
  if (title.includes("clean")) return "/reels/home-cleaning.webp";

  return DEFAULT_REEL_POSTERS[index % DEFAULT_REEL_POSTERS.length];
};

const DEFAULT_SEEDED_REELS = [
  {
    id: "seed-1",
    title: "AC Repair & Servicing",
    videoUrl: "/video1.mp4",
    poster: "/reels/ac-repair.webp",
  },
  {
    id: "seed-2",
    title: "Kitchen Chimney Cleaning",
    videoUrl: "/video2.mp4",
    poster: "/reels/chimney-cleaning.webp",
  },
  {
    id: "seed-3",
    title: "Washing Machine Repair",
    videoUrl: "/video1.mp4",
    poster: "/reels/washing-machine.webp",
  },
  {
    id: "seed-4",
    title: "RO Service & Repair",
    videoUrl: "/video2.mp4",
    poster: "/reels/ro-service.webp",
  },
  {
    id: "seed-5",
    title: "Home Deep Cleaning",
    videoUrl: "/video1.mp4",
    poster: "/reels/home-cleaning.webp",
  },
];

function ReelCard({ reel, index }: { reel: any; index: number }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const parsed = parseReelSource(reel.videoUrl || reel.video_url);
  const posterSrc = resolveReelPoster(reel, index, parsed.youtubeId);

  return (
    <div className="relative h-[310px] sm:h-[340px] rounded-2xl overflow-hidden bg-neutral-900 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 group">
      {isPlaying ? (
        parsed.type === "youtube" && parsed.youtubeId ? (
          <iframe
            src={parsed.src}
            title={reel.title || "Service Reel"}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <video
            src={parsed.src}
            poster={posterSrc}
            autoPlay
            controls
            playsInline
            className="w-full h-full object-cover bg-black"
          />
        )
      ) : (
        <button
          type="button"
          onClick={() => setIsPlaying(true)}
          aria-label={`Play ${reel.title || "TASPro Reel"}`}
          className="w-full h-full relative block cursor-pointer border-0 p-0 text-left bg-neutral-900"
        >
          <img
            src={posterSrc}
            alt={reel.title || "TASPro Service Reel"}
            width={480}
            height={640}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />

          {/* Bottom dark gradient & label */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent pointer-events-none" />

          {/* Centered White Play Circle with Orange Triangle */}
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-white/95 text-[#FF6A00] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200">
              <Play className="w-5 h-5 fill-[#FF6A00] text-[#FF6A00] ml-0.5" />
            </span>
          </span>

          {/* Title + Orange Bar */}
          <div className="absolute bottom-0 inset-x-0 p-4 z-10 pointer-events-none">
            <h3 className="text-white font-bold text-sm sm:text-[15px] leading-snug drop-shadow-xs line-clamp-2">
              {reel.title}
            </h3>
            <span className="block w-8 h-[3px] bg-[#FF6A00] rounded-full mt-2" />
          </div>
        </button>
      )}
    </div>
  );
}

export default function ServiceReels({ data }: { data?: any[] }) {
  const [showAllModal, setShowAllModal] = useState(false);
  const reelList = Array.isArray(data) && data.length > 0 ? data : DEFAULT_SEEDED_REELS;
  const visibleReels = reelList.slice(0, 5);

  return (
    <section className="mx-auto sm:px-0 pt-2 sm:pt-4 pb-8 sm:pb-12 mb-4 sm:mb-8">
      <LayoutContainer className="relative">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 sm:mb-6">
          <div>
            <h2 className="text-xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              TASPro in Action
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Watch our experts deliver quality service.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAllModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#FF6A00] text-[#FF6A00] hover:bg-[#FF6A00] hover:text-white px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer shrink-0"
          >
            <span>View All Reels</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 5-Column Desktop Grid / Horizontal Mobile Strip */}
        <div className="grid grid-flow-col auto-cols-[205px] sm:auto-cols-[225px] lg:grid-flow-row lg:grid-cols-5 gap-4 overflow-x-auto lg:overflow-visible hide-scrollbar pb-2">
          {visibleReels.map((reel, index) => (
            <ReelCard key={reel.id || index} reel={reel} index={index} />
          ))}
        </div>
      </LayoutContainer>

      {/* All Reels Modal */}
      {showAllModal && (
        <div
          onClick={() => setShowAllModal(false)}
          className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-y-auto p-5 sm:p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-gray-100">
              <div>
                <h3 className="text-lg sm:text-2xl font-extrabold text-gray-900">
                  TASPro in Action
                </h3>
                <p className="text-xs sm:text-sm text-gray-500">
                  Watch our experts deliver quality service.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllModal(false)}
                aria-label="Close Reels Modal"
                className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {reelList.map((reel, index) => (
                <ReelCard key={`modal-${reel.id || index}`} reel={reel} index={index} />
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
