'use client';

import { useState, useCallback } from 'react';
import { cn } from '@/lib/cn';
import { ChevronLeft, ChevronRight, X, Maximize } from 'lucide-react';

interface ImageGalleryProps {
  images: string[];
  initialIndex?: number;
  onClose?: () => void;
}

export function ImageGallery({ images, initialIndex = 0, onClose }: ImageGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  }, [images.length]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  }, [images.length]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goToPrevious();
      if (e.key === 'ArrowRight') goToNext();
      if (e.key === 'Escape') {
        if (isFullscreen) setIsFullscreen(false);
        else if (onClose) onClose();
      }
    },
    [goToPrevious, goToNext, isFullscreen, onClose]
  );

  if (images.length === 0) return null;

  return (
    <div
      className={cn('relative w-full', isFullscreen ? 'fixed inset-0 z-50 bg-black' : '')}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="dialog"
      aria-label="Image gallery"
      aria-modal={isFullscreen}
    >
      <div
        className={cn(
          'relative overflow-hidden rounded-2xl bg-gray-100 cursor-zoom-in',
          isFullscreen ? 'h-screen w-screen rounded-none cursor-default' : 'aspect-[4/3] max-h-[60vh]'
        )}
        onClick={() => !isFullscreen && setIsFullscreen(true)}
      >
        <img
          src={images[currentIndex]}
          alt={`Image ${currentIndex + 1} of ${images.length}`}
          className="w-full h-full object-cover"
          loading={currentIndex === 0 ? 'eager' : 'lazy'}
        />

        {images.length > 1 && (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); goToPrevious(); }}
              className={cn(
                'absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 text-gray-900 shadow-lg',
                'hover:bg-white transition-colors',
                'focus:outline-none focus:ring-2 focus:ring-primary-800',
                isFullscreen && 'left-6'
              )}
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" aria-hidden="true" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); goToNext(); }}
              className={cn(
                'absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 text-gray-900 shadow-lg',
                'hover:bg-white transition-colors',
                'focus:outline-none focus:ring-2 focus:ring-primary-800',
                isFullscreen && 'right-6'
              )}
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" aria-hidden="true" />
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5" aria-label="Image indicators">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIndex(i)}
                  className={cn(
                    'w-2 h-2 rounded-full transition-all',
                    i === currentIndex ? 'bg-white w-6' : 'bg-white/50 hover:bg-white/75'
                  )}
                  aria-label={`Go to image ${i + 1}`}
                  aria-current={i === currentIndex ? 'true' : 'false'}
                />
              ))}
            </div>
          </>
        )}

        {(onClose || isFullscreen) && (
          <button
            onClick={(e) => { e.stopPropagation(); isFullscreen ? setIsFullscreen(false) : onClose?.(); }}
            className={cn(
              'absolute top-3 right-3 p-2 rounded-full bg-white/90 text-gray-900 shadow-lg',
              'hover:bg-white transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-primary-800',
              isFullscreen && 'top-6 right-6'
            )}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Close gallery'}
          >
            {isFullscreen ? <X className="w-6 h-6" /> : <Maximize className="w-6 h-6" />}
          </button>
        )}
      </div>

      {isFullscreen && (
        <div
          className="fixed inset-0 z-40 bg-black/50"
          onClick={() => setIsFullscreen(false)}
          aria-hidden="true"
        />
      )}

      {images.length > 1 && !isFullscreen && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-2 snap-x" role="tablist" aria-label="Thumbnails">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={cn(
                'relative flex-shrink-0 w-20 h-16 rounded-xl overflow-hidden border-2 transition-all',
                'focus:outline-none focus:ring-2 focus:ring-primary-800 focus:ring-offset-2',
                i === currentIndex ? 'border-primary-800 ring-2 ring-primary-800' : 'border-transparent'
              )}
              role="tab"
              aria-selected={i === currentIndex}
              aria-label={`View image ${i + 1}`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" />
              {i === images.length - 1 && images.length > 4 && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-semibold">
                  +{images.length - 4}
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}