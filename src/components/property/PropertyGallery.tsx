"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { Swiper as SwiperCore, SwiperSlide } from "swiper/react";
import { Navigation, Thumbs, FreeMode, A11y, Keyboard } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import type { Swiper as SwiperType } from "swiper";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { Property } from "@/types";
import { cn } from "@/lib/utils";

function getImageAlt(src: string, propertyTitle: string, index: number, total: number) {
  const filename = src.split("/").pop()?.replace(/\.[^/.]+$/, "") ?? "";
  const cleaned = filename.replace(/^\d+[-_]?/, "").replace(/[-_]/g, " ").trim();
  if (cleaned && cleaned.length > 2) {
    const formatted = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    return `${propertyTitle} — ${formatted} (${index + 1} of ${total})`;
  }
  return `${propertyTitle} — image ${index + 1} of ${total}`;
}

function getImageCaption(src: string) {
  const filename = src.split("/").pop()?.replace(/\.[^/.]+$/, "") ?? "";
  const cleaned = filename.replace(/^\d+[-_]?/, "").replace(/[-_]/g, " ").trim();
  if (cleaned && cleaned.length > 2) {
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }
  return "Property photo";
}

/**
 * Property gallery — interactive uncropped viewer with ambient backdrop,
 * full-screen lightbox modal, keyboard navigation, and synced thumbnail rail.
 */
export function PropertyGallery({ property }: { property: Property }) {
  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperType | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [fitMode, setFitMode] = useState<"contain" | "cover">("cover");
  const mainRef = useRef<SwiperType | null>(null);

  // Keyboard navigation for full screen lightbox
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!lightboxOpen) return;
      if (e.key === "Escape") {
        setLightboxOpen(false);
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((prev) => {
          const next = prev > 0 ? prev - 1 : property.images.length - 1;
          mainRef.current?.slideTo(next);
          return next;
        });
      } else if (e.key === "ArrowRight") {
        setActiveIndex((prev) => {
          const next = prev < property.images.length - 1 ? prev + 1 : 0;
          mainRef.current?.slideTo(next);
          return next;
        });
      }
    },
    [lightboxOpen, property.images.length]
  );

  useEffect(() => {
    if (lightboxOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxOpen, handleKeyDown]);

  const nextImage = () => {
    const next = activeIndex < property.images.length - 1 ? activeIndex + 1 : 0;
    setActiveIndex(next);
    mainRef.current?.slideTo(next);
  };

  const prevImage = () => {
    const prev = activeIndex > 0 ? activeIndex - 1 : property.images.length - 1;
    setActiveIndex(prev);
    mainRef.current?.slideTo(prev);
  };

  return (
    <div className="group/gallery relative">
      {/* Main Gallery Frame */}
      <div className="relative overflow-hidden rounded-xl bg-charcoal shadow-lg">
        <SwiperCore
          modules={[Navigation, Thumbs, FreeMode, A11y, Keyboard]}
          onSwiper={(s) => (mainRef.current = s)}
          thumbs={{
            swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null,
          }}
          spaceBetween={0}
          keyboard={{ enabled: true }}
          a11y={{
            prevSlideMessage: "Previous image",
            nextSlideMessage: "Next image",
          }}
          onSlideChange={(s) => setActiveIndex(s.activeIndex)}
          className="h-[460px] w-full sm:h-[540px] lg:h-[580px]"
        >
          {property.images.map((src, i) => (
            <SwiperSlide key={src + i} className="relative h-full w-full">
              {/* Ambient blurred backdrop so portrait photos fill the container seamlessly */}
              <div className="absolute inset-0 overflow-hidden">
                <Image
                  src={src}
                  alt=""
                  fill
                  aria-hidden
                  className="object-cover blur-2xl scale-125 opacity-35"
                />
                <div className="absolute inset-0 bg-charcoal/50" />
              </div>

              {/* Foreground image */}
              <div
                className={cn(
                  "relative flex h-full w-full cursor-zoom-in items-center justify-center",
                  fitMode === "contain" && "p-2 sm:p-4"
                )}
                onClick={() => setLightboxOpen(true)}
              >
                <Image
                  src={src}
                  alt={getImageAlt(src, property.title, i, property.images.length)}
                  fill
                  priority={i === 0}
                  quality={95}
                  sizes="(min-width: 1024px) 66vw, 100vw"
                  className={cn(
                    "transition-all duration-300",
                    fitMode === "contain" ? "object-contain drop-shadow-2xl" : "object-cover"
                  )}
                />
              </div>
            </SwiperSlide>
          ))}
        </SwiperCore>

        {/* Top bar controls */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
          {/* Fit mode toggle */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setFitMode((prev) => (prev === "contain" ? "cover" : "contain"));
            }}
            className="flex items-center gap-1.5 rounded-full bg-charcoal/80 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-ivory/90 backdrop-blur-md transition-colors hover:bg-gold hover:text-charcoal shadow-md"
            title={fitMode === "cover" ? "Switch to Full Photo (Uncropped)" : "Switch to Fill Frame"}
          >
            {fitMode === "cover" ? "Fit to View" : "Fill Frame"}
          </button>

          {/* Full Screen Lightbox button */}
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Open full screen image viewer"
            className="flex items-center gap-1.5 rounded-full bg-charcoal/80 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-ivory backdrop-blur-md transition-colors hover:bg-gold hover:text-charcoal shadow-md"
          >
            <Maximize2 className="size-3.5" />
            <span className="hidden sm:inline">Expand</span>
          </button>
        </div>

        {/* Custom navigation arrows */}
        <div className="pointer-events-none absolute inset-x-4 top-1/2 z-10 hidden -translate-y-1/2 sm:block">
          <div className="flex justify-between opacity-0 transition-opacity duration-300 group-hover/gallery:opacity-100">
            <button
              type="button"
              aria-label="Previous image"
              onClick={() => mainRef.current?.slidePrev()}
              className="pointer-events-auto flex size-11 items-center justify-center rounded-full bg-charcoal/80 text-ivory shadow-lg backdrop-blur-sm transition-all hover:scale-105 hover:bg-gold hover:text-charcoal"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={() => mainRef.current?.slideNext()}
              className="pointer-events-auto flex size-11 items-center justify-center rounded-full bg-charcoal/80 text-ivory shadow-lg backdrop-blur-sm transition-all hover:scale-105 hover:bg-gold hover:text-charcoal"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>

        {/* Bottom bar with caption & counter */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-center justify-between bg-gradient-to-t from-charcoal/90 via-charcoal/40 to-transparent p-4 sm:p-5">
          <p className="truncate text-xs font-medium tracking-wide text-ivory/90 sm:text-sm">
            {getImageCaption(property.images[activeIndex])}
          </p>
          <div className="rounded-full bg-charcoal/80 px-3 py-1 text-[11px] font-medium tracking-[0.2em] text-ivory backdrop-blur-sm border border-ivory/10">
            {String(activeIndex + 1).padStart(2, "0")} / {String(property.images.length).padStart(2, "0")}
          </div>
        </div>
      </div>

      {/* Thumbnails rail */}
      <SwiperCore
        modules={[Thumbs, FreeMode, A11y]}
        onSwiper={setThumbsSwiper}
        slidesPerView={4}
        spaceBetween={8}
        freeMode
        watchSlidesProgress
        breakpoints={{ 640: { slidesPerView: 6 }, 1024: { slidesPerView: 7 } }}
        className="mt-3 w-full"
      >
        {property.images.map((src, i) => (
          <SwiperSlide key={src + i} className="!w-auto">
            <button
              type="button"
              aria-label={`View ${getImageAlt(src, property.title, i, property.images.length)}`}
              className={cn(
                "relative block aspect-[3/4] w-16 sm:w-20 cursor-pointer overflow-hidden rounded-lg border-2 transition-all",
                i === activeIndex
                  ? "border-gold shadow-md scale-105 ring-2 ring-gold/30"
                  : "border-transparent opacity-60 hover:opacity-100"
              )}
              onClick={() => {
                setActiveIndex(i);
                mainRef.current?.slideTo(i);
              }}
            >
              <Image
                src={src}
                alt={getImageAlt(src, property.title, i, property.images.length)}
                fill
                quality={85}
                sizes="96px"
                className="object-cover"
              />
            </button>
          </SwiperSlide>
        ))}
      </SwiperCore>

      {/* Interactive Full Screen Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full screen image viewer"
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-black/95 backdrop-blur-xl animate-in fade-in duration-200"
        >
          {/* Lightbox Header */}
          <div className="flex items-center justify-between border-b border-ivory/10 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-gold/20 px-3 py-1 text-xs font-semibold text-gold-soft border border-gold/30">
                {String(activeIndex + 1).padStart(2, "0")} / {String(property.images.length).padStart(2, "0")}
              </span>
              <h2 className="text-sm font-medium text-ivory truncate max-w-[280px] sm:max-w-md">
                {property.title} — {getImageCaption(property.images[activeIndex])}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="flex size-10 items-center justify-center rounded-full bg-ivory/10 text-ivory transition-colors hover:bg-gold hover:text-charcoal"
                aria-label="Close full screen view"
              >
                <X className="size-5" />
              </button>
            </div>
          </div>

          {/* Lightbox Center Image View */}
          <div className="relative flex flex-1 items-center justify-center p-4 sm:p-8">
            <button
              type="button"
              onClick={prevImage}
              aria-label="Previous photo"
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 flex size-12 items-center justify-center rounded-full bg-charcoal/70 text-ivory backdrop-blur-md transition-all hover:bg-gold hover:text-charcoal sm:left-8"
            >
              <ChevronLeft className="size-6" />
            </button>

            <div className="relative h-full w-full max-h-[82vh] max-w-[92vw] flex items-center justify-center">
              <Image
                src={property.images[activeIndex]}
                alt={getImageAlt(property.images[activeIndex], property.title, activeIndex, property.images.length)}
                fill
                quality={100}
                sizes="100vw"
                className="object-contain drop-shadow-2xl"
                priority
              />
            </div>

            <button
              type="button"
              onClick={nextImage}
              aria-label="Next photo"
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 flex size-12 items-center justify-center rounded-full bg-charcoal/70 text-ivory backdrop-blur-md transition-all hover:bg-gold hover:text-charcoal sm:right-8"
            >
              <ChevronRight className="size-6" />
            </button>
          </div>

          {/* Lightbox Thumbnail Rail */}
          <div className="border-t border-ivory/10 bg-black/60 px-4 py-3 sm:px-6">
            <div className="flex items-center justify-center gap-2 overflow-x-auto py-1">
              {property.images.map((src, i) => (
                <button
                  key={src + i}
                  type="button"
                  onClick={() => {
                    setActiveIndex(i);
                    mainRef.current?.slideTo(i);
                  }}
                  className={cn(
                    "relative block aspect-[3/4] h-14 sm:h-16 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 transition-all",
                    i === activeIndex
                      ? "border-gold scale-105 ring-2 ring-gold/40"
                      : "border-transparent opacity-50 hover:opacity-90"
                  )}
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
