'use client';

import { useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/cn';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';

interface ImageGalleryProps {
  images: string[];
  initialIndex?: number;
  onClose: () => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

export function ImageGallery({ images, initialIndex = 0, onClose }: ImageGalleryProps) {
  const total = images.length;
  const [currentIndex, setCurrentIndex] = useState(() =>
    Math.min(Math.max(initialIndex, 0), Math.max(total - 1, 0))
  );
  const [zoom, setZoom] = useState(1);

  const goToPrevious = useCallback(() => {
    setZoom(1);
    setCurrentIndex((prev) => (prev === 0 ? total - 1 : prev - 1));
  }, [total]);

  const goToNext = useCallback(() => {
    setZoom(1);
    setCurrentIndex((prev) => (prev === total - 1 ? 0 : prev + 1));
  }, [total]);

  const zoomIn = useCallback(() => setZoom((z) => Math.min(MAX_ZOOM, +(z + 0.5).toFixed(2))), []);
  const zoomOut = useCallback(() => setZoom((z) => Math.max(MIN_ZOOM, +(z - 0.5).toFixed(2))), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') goToPrevious();
      else if (e.key === 'ArrowRight') goToNext();
      else if (e.key === '+' || e.key === '=') zoomIn();
      else if (e.key === '-') zoomOut();
    };
    window.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, goToPrevious, goToNext, zoomIn, zoomOut]);

  if (total === 0) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col bg-black/95 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Image gallery"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 text-white">
        <span className="text-body-sm font-medium text-white/80">
          {currentIndex + 1} / {total}
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={zoomOut}
            disabled={zoom <= MIN_ZOOM}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-white"
            aria-label="Zoom out"
          >
            <ZoomOut className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            onClick={zoomIn}
            disabled={zoom >= MAX_ZOOM}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-white"
            aria-label="Zoom in"
          >
            <ZoomIn className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors focus:outline-none focus:ring-2 focus:ring-white"
            aria-label="Close gallery"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="relative flex-1 min-h-0">
        {/* m-auto (not justify/items-center) keeps the image reachable when it
            overflows at higher zoom levels. */}
        <div className="absolute inset-0 flex overflow-auto p-4">
          <img
            src={images[currentIndex]}
            alt={`Image ${currentIndex + 1} of ${total}`}
            onClick={() => setZoom((z) => (z === 1 ? 2 : 1))}
            draggable={false}
            className={cn(
              'm-auto select-none rounded-lg object-contain shadow-2xl',
              zoom === 1 ? 'max-h-full max-w-full cursor-zoom-in' : 'max-h-none max-w-none cursor-zoom-out'
            )}
            style={zoom !== 1 ? { width: `${zoom * 100}%`, height: 'auto' } : undefined}
          />
        </div>

        {total > 1 && (
          <>
            <button
              onClick={goToPrevious}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/90 text-gray-900 shadow-lg hover:bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-white"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" aria-hidden="true" />
            </button>
            <button
              onClick={goToNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/90 text-gray-900 shadow-lg hover:bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-white"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="flex gap-2 overflow-x-auto px-4 py-3" role="tablist" aria-label="Thumbnails">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => {
                setZoom(1);
                setCurrentIndex(i);
              }}
              className={cn(
                'relative flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all focus:outline-none',
                i === currentIndex ? 'border-white' : 'border-transparent opacity-60 hover:opacity-100'
              )}
              role="tab"
              aria-selected={i === currentIndex}
              aria-label={`View image ${i + 1}`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
