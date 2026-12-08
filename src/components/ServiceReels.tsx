"use client";

import { useState } from "react";
import { Play } from "lucide-react";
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

function ReelCard({ reel }: { reel: any }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const parsed = parseReelSource(reel.videoUrl);

  return (
    <div className="w-[225px] sm:w-[235px] h-[400px] shrink-0 rounded-[32px] overflow-hidden bg-black relative shadow-xl border-4 border-neutral-900 transition-transform duration-300 hover:scale-[1.02]">
      {parsed.type === "youtube" && parsed.youtubeId ? (
        isPlaying ? (
          <iframe
            src={parsed.src}
            title={reel.title || "Service Reel"}
            className="w-full h-full object-cover"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setIsPlaying(true)}
            aria-label={`Play ${reel.title || "Service Reel"}`}
            className="w-full h-full relative block cursor-pointer group border-0 p-0 bg-neutral-900"
          >
            <img
              src={`https://i.ytimg.com/vi/${parsed.youtubeId}/hqdefault.jpg`}
              alt={reel.title || "Service Reel"}
              width={235}
              height={400}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
            />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="w-14 h-14 rounded-full bg-orange-500/95 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Play className="w-6 h-6 fill-white ml-0.5" />
              </span>
            </span>
          </button>
        )
      ) : (
        <video
          src={parsed.src}
          preload="none"
          poster="/heroimage.jpg"
          controls
          playsInline
          className="w-full h-full object-cover"
        />
      )}

      <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white font-semibold text-sm pointer-events-none drop-shadow-md z-10">
        {reel.title}
      </div>
    </div>
  );
}

export default function ServiceReels({ data }: { data?: any[] }) {
  if (!data || !Array.isArray(data) || data.length === 0) return null;
  const reelList = data;

  return (
    <section className="mx-auto sm:px-0 pt-0 sm:pt-2 pb-8 sm:pb-10 mb-6 sm:mb-10">
      <LayoutContainer className="relative">
        <h2 className="text-base sm:text-2xl font-bold text-gray-900">Service Reels</h2>
        <p className="text-xs sm:text-sm text-gray-500 mb-5">Watch our experts in action</p>

        <div className="flex gap-4 sm:gap-6 overflow-x-auto hide-scrollbar pb-2">
          {reelList.map((reel, index) => (
            <ReelCard key={reel.id || index} reel={reel} />
          ))}
        </div>

        <style jsx>{`
          .hide-scrollbar::-webkit-scrollbar {
            display: none;
          }
          .hide-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
        `}</style>
      </LayoutContainer>
    </section>
  );
}
