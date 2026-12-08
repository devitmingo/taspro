"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { getImageUrl } from "@/config/api";

type SafeImageProps = {
  src?: string | null;
  alt?: string | null;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
  quality?: number;
  style?: React.CSSProperties;
  fallbackSrc?: string;
};

const DEFAULT_LOGO = "/tas.logo.png";
const ALLOWED_IMAGE_HOSTS = new Set([
  "app.tasprocompany.in",
  "taskpro.itmingo.com",
  "tasprocompany.in",
  "images.unsplash.com",
]);

function canOptimizeWithNextImage(url: string): boolean {
  if (!url || url.startsWith("data:") || url.startsWith("blob:")) return false;
  if (url.toLowerCase().split("?")[0].endsWith(".svg")) return false;
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  try {
    const parsed = new URL(url);
    return ALLOWED_IMAGE_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

export default function SafeImage({
  src,
  alt,
  fill,
  width,
  height,
  className,
  sizes,
  priority = false,
  quality,
  style,
  fallbackSrc = DEFAULT_LOGO,
}: SafeImageProps) {
  const initialSrc = getImageUrl(src, fallbackSrc);

  const [imgSrc, setImgSrc] = useState<string>(initialSrc);
  const [hasError, setHasError] = useState<boolean>(
    typeof src !== "string" || src.trim() === ""
  );

  useEffect(() => {
    const validSrc = getImageUrl(src, fallbackSrc);
    setImgSrc(validSrc);
    setHasError(typeof src !== "string" || src.trim() === "");
  }, [src, fallbackSrc]);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      setImgSrc(fallbackSrc);
    }
  };

  const resolveObjectFit = (): React.CSSProperties["objectFit"] => {
    if (hasError) return "contain";
    if (style?.objectFit) return style.objectFit;
    if (className?.includes("object-fill")) return "fill";
    if (className?.includes("object-contain")) return "contain";
    if (className?.includes("object-none")) return "none";
    if (className?.includes("object-scale-down")) return "scale-down";
    if (className?.includes("object-cover")) return "cover";
    return "cover";
  };

  const objectFitStyle: React.CSSProperties = hasError
    ? { objectFit: "contain", padding: "6px", backgroundColor: "#f9fafb" }
    : {};

  const useNextImage = !hasError && canOptimizeWithNextImage(imgSrc);

  if (fill) {
    if (useNextImage) {
      return (
        <Image
          src={imgSrc}
          alt={alt || "TASpro Service"}
          fill
          sizes={sizes || "(max-width: 768px) 100vw, 60vw"}
          priority={priority}
          fetchPriority={priority ? "high" : undefined}
          loading={priority ? "eager" : undefined}
          quality={quality}
          onError={handleError}
          className={className}
          style={{
            objectFit: resolveObjectFit(),
            ...objectFitStyle,
            ...style,
          }}
        />
      );
    }

    return (
      <img
        src={imgSrc}
        alt={alt || "TASpro Service"}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding={priority ? "sync" : "async"}
        onError={handleError}
        className={className}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: resolveObjectFit(),
          ...objectFitStyle,
          ...style,
        }}
      />
    );
  }

  if (useNextImage) {
    return (
      <Image
        src={imgSrc}
        alt={alt || "TASpro Service"}
        width={width || 160}
        height={height || 160}
        sizes={sizes || "(max-width: 640px) 45vw, 240px"}
        priority={priority}
        fetchPriority={priority ? "high" : undefined}
        loading={priority ? "eager" : undefined}
        quality={quality}
        onError={handleError}
        className={className}
        style={{
          objectFit: resolveObjectFit(),
          ...objectFitStyle,
          ...style,
        }}
      />
    );
  }

  return (
    <img
      src={imgSrc}
      alt={alt || "TASpro Service"}
      width={width || 80}
      height={height || 80}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding={priority ? "sync" : "async"}
      onError={handleError}
      className={className}
      style={{
        objectFit: resolveObjectFit(),
        ...objectFitStyle,
        ...style,
      }}
    />
  );
}
