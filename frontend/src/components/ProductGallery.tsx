import { useEffect, useState } from 'react';

interface ProductGalleryProps {
  productName: string;
  images: string[];
  activeImage: string;
  onSelectImage: (imageUrl: string) => void;
}

export function ProductGallery({
  productName,
  images,
  activeImage,
  onSelectImage,
}: ProductGalleryProps) {
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setFailedSrcs({});
  }, [productName]);

  const uniqueImages = Array.from(new Set(images));
  const currentSrc = activeImage || uniqueImages[0] || '';

  return (
    <div className="pdp-gallery" aria-label={`${productName} image gallery`}>
      <div className="pdp-main-image-wrap">
        {currentSrc && !failedSrcs[currentSrc] ? (
          <img
            src={currentSrc}
            alt={`${productName} main view`}
            className="pdp-main-image"
            onError={() => setFailedSrcs((prev) => ({ ...prev, [currentSrc]: true }))}
          />
        ) : (
          <div className="pdp-image-fallback" role="img" aria-label={productName}>
            <span>{productName}</span>
          </div>
        )}
      </div>

      {uniqueImages.length > 1 && (
        <div className="pdp-thumbnails" role="list" aria-label="Product thumbnails">
          {uniqueImages.map((img, index) => {
            const isSelected = img === currentSrc;
            return (
              <button
                key={`${img}-${index}`}
                type="button"
                className={`pdp-thumb-btn${isSelected ? ' is-active' : ''}`}
                onClick={() => onSelectImage(img)}
                aria-label={`View image ${index + 1} of ${uniqueImages.length}`}
                aria-pressed={isSelected}
              >
                <img src={img} alt={`${productName} thumbnail ${index + 1}`} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
