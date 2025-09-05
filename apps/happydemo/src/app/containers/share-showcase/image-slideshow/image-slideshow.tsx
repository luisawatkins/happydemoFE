/* eslint-disable @typescript-eslint/ban-types */
import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface SlideData {
  id: string;
  stepId?: string;
  demo_id?: string;
  step_number: number;
  element_html: string;
  element_content: string;
  screen_width: number;
  screen_height: number;
  media_type: string;
  media_url: string;
  x_coordinate: number;
  y_coordinate: number;
  background_color?: string;
  text_color?: string;
  text_alignment?: string;
}

interface BlurRegion {
  height: number;
  width: number;
  x_coordinate: number;
  y_coordinate: number;
  step_id: string;
}

interface AdjustedTooltipPosition {
  x: number;
  y: number;
  hotspotPosition: {
    left: string;
    transform: string;
  }
}

interface ImageSlideshowProps {
  slides?: SlideData[];
  blurRegions?: BlurRegion[];
  initialIndex?: number;
  autoPlay?: boolean;
  autoPlayInterval?: number;
  analyticsData?: any;
}

const TOOLTIP_MARGIN = 10;
const TOOLTIP_HOTSPOT_SIZE = 18;
const EDGE_MARGIN = 0;
const ARROW_SIZE = 12;

const ImageSlideshow: React.FC<ImageSlideshowProps> = ({
  slides = [],
  blurRegions = [],
  initialIndex = 0,
  autoPlay = false,
  autoPlayInterval = 5000,
  analyticsData
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(initialIndex);
  const [isTooltipVisible, setIsTooltipVisible] = useState<boolean>(true);
  const [backgroundColor, setBackgroundColor] = useState<string>('rgba(255, 109, 0, 1)');
  const [textColor, setTextColor] = useState<string>('rgb(255, 255, 255)');
  const [tooltipPosition, setTooltipPosition] = useState<AdjustedTooltipPosition>({
    x: 0,
    y: 0,
    hotspotPosition: {
      left: '50%',
      transform: 'translate(-50%, -50%)'
    },
  });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const updateTimeoutRef = useRef<number | null>(null);

  // Update background and text colors based on current slide
  useEffect(() => {
    if (slides && slides.length > 0 && currentIndex < slides.length) {
      const slide = slides[currentIndex];
      if (slide.background_color) {
        setBackgroundColor(slide.background_color);
      }
      if (slide.text_color) {
        setTextColor(slide.text_color);
      }
    }
  }, [slides, currentIndex]);

  const renderBlurRegions = () => {
    if (!blurRegions || blurRegions.length === 0 || !slides || !slides[currentIndex]) return null;

    // Filter blur regions to only show those matching the current slide's step_id/id
    const currentSlideId = slides[currentIndex].id || slides[currentIndex].stepId;
    const relevantBlurRegions = blurRegions.filter(region => region.step_id === currentSlideId);

    if (relevantBlurRegions.length === 0) return null;

    return relevantBlurRegions.map((region, index) => {
      // Calculate scale to adjust coordinates based on image size
      const scale = calculateScale();

      return (
        <div
          key={`blur-region-${index}`}
          className="position-absolute fade show backdrop-blur-sm bg-transparent animate-border-dance"
          style={{
            height: `${region.height * scale}px`,
            width: `${region.width * scale}px`,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            left: `${region.x_coordinate * scale}px`,
            top: `${region.y_coordinate * scale}px`,
            zIndex: 999,
          }}
        />
      );
    });
  };

  const tooltipStyles = {
    tooltip: {
      backgroundColor: backgroundColor,
      color: textColor || '#000000',
      borderRadius: '0.375rem',
      padding: '1rem',
      boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
      maxWidth: '280px',
      minWidth: '200px',
      minHeight: '50px',
      transition: 'all 0.3s ease',
      display: 'flex',
      flexDirection: 'column' as const,
      justifyContent: 'space-between',
      position: 'relative' as const,
    },
    hotspot: {
      position: 'absolute' as const,
      backgroundColor: backgroundColor,
      width: `${TOOLTIP_HOTSPOT_SIZE}px`,
      height: `${TOOLTIP_HOTSPOT_SIZE}px`,
      borderRadius: '50%',
      boxShadow: '0 0 0 2px white',
      transform: 'translate(-50%, -50%)',
      animation: 'pulse 2s infinite',
      zIndex: 1001,
      pointerEvents: 'none',
    },
    tooltipButton: {
      padding: '4px 12px',
      fontSize: '13px',
      lineHeight: '1.5',
      border: `1px solid ${textColor || '#000000'}`,
      borderRadius: '4px',
      backgroundColor: 'transparent',
      color: textColor || '#000000',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      margin: '0 0 0 8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: '32px',
      height: '28px',
    },
    slideCounter: {
      color: textColor || 'rgba(255, 255, 255, 0.8)',
      fontSize: '13px',
      marginRight: 'auto',
      fontWeight: '500'
    },
    buttonContainer: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: '12px',
      paddingTop: '8px',
      borderTop: `1px solid ${textColor ? textColor + '33' : 'rgba(255, 255, 255, 0.2)'}`
    }
  };

  const calculateScale = (): number => {
    const container = containerRef.current;
    if (!container || !slides || !slides[currentIndex]) return 1;
    return container.clientWidth / slides[currentIndex].screen_width;
  };

  const adjustTooltipPosition = (rawX: number, rawY: number): AdjustedTooltipPosition => {
    const container = containerRef.current;
    const tooltip = tooltipRef.current;

    if (!container || !tooltip) {
      return {
        x: rawX,
        y: rawY,
        hotspotPosition: {
          left: '50%',
          transform: 'translate(-50%, -50%)'
        }
      };
    }

    const containerRect = container.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    const tooltipWidth = tooltipRect.width;

    // Ensure coordinates are within container bounds
    const boundedX = Math.max(
      EDGE_MARGIN,
      Math.min(rawX, containerRect.width - EDGE_MARGIN)
    );
    const boundedY = Math.max(0, Math.min(rawY, containerRect.height));

    // Calculate if tooltip should be above or below hotspot
    const shouldBeAbove = boundedY > containerRect.height / 2;

    // Calculate initial tooltip Y position
    let tooltipY = shouldBeAbove
      ? boundedY - TOOLTIP_MARGIN - TOOLTIP_HOTSPOT_SIZE - tooltipRect.height
      : boundedY + TOOLTIP_MARGIN + TOOLTIP_HOTSPOT_SIZE;

    // Ensure tooltip Y stays within container bounds
    if (tooltipY < 0) {
      tooltipY = TOOLTIP_MARGIN;
    } else if (tooltipY + tooltipRect.height > containerRect.height) {
      tooltipY = containerRect.height - tooltipRect.height - TOOLTIP_MARGIN;
    }

    // Initialize tooltip position and arrow position
    let tooltipX = boundedX;
    let arrowLeftPosition = '50%';

    // Left edge case - maintain EDGE_MARGIN
    if (boundedX < tooltipWidth / 2 + EDGE_MARGIN) {
      tooltipX = tooltipWidth / 2 + EDGE_MARGIN;
      // Calculate arrow position relative to the hotspot
      const arrowOffset = ((boundedX - EDGE_MARGIN) / tooltipWidth) * 100;
      arrowLeftPosition = `${Math.max(5, Math.min(95, arrowOffset))}%`;
    }
    // Right edge case - adjust position without forcing width
    else if (boundedX > containerRect.width - tooltipWidth / 2) {
      tooltipX = containerRect.width - tooltipWidth / 2;
      // Calculate arrow position relative to the hotspot
      const hotspotOffset = boundedX - (tooltipX - tooltipWidth / 2);
      const arrowOffset = (hotspotOffset / tooltipWidth) * 100;
      arrowLeftPosition = `${Math.max(5, Math.min(95, arrowOffset))}%`;
    }

    // Final position adjustments to ensure tooltip stays within bounds
    tooltipX = Math.max(
      tooltipWidth / 2 + EDGE_MARGIN,
      Math.min(containerRect.width - tooltipWidth / 2, tooltipX)
    );

    // If tooltip position was adjusted, recalculate arrow position
    const finalHotspotOffset = boundedX - (tooltipX - tooltipWidth / 2);
    const finalArrowOffset = (finalHotspotOffset / tooltipWidth) * 100;
    arrowLeftPosition = `${Math.max(5, Math.min(95, finalArrowOffset))}%`;

    return {
      x: tooltipX,
      y: tooltipY,
      hotspotPosition: {
        left: arrowLeftPosition,
        transform: 'translate(-50%, -50%)'
      }
    };
  };

  const updateTooltipPosition = (): void => {
    if (!slides || !slides[currentIndex]) return;

    if (updateTimeoutRef.current) {
      cancelAnimationFrame(updateTimeoutRef.current);
    }

    updateTimeoutRef.current = requestAnimationFrame(() => {
      const scale = calculateScale();
      const rawX = slides[currentIndex].x_coordinate * scale;
      const rawY = slides[currentIndex].y_coordinate * scale;
      const adjustedPosition = adjustTooltipPosition(rawX, rawY);
      setTooltipPosition(adjustedPosition);
    });
  };

  const handlePrev = (): void => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
    setIsTooltipVisible(true);
  };

  const handleNext = (): void => {
    setCurrentIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    setIsTooltipVisible(true);
  };

  const handleKeyDown = (event: React.KeyboardEvent): void => {
    switch (event.key) {
      case 'ArrowLeft':
        handlePrev();
        break;
      case 'ArrowRight':
        handleNext();
        break;
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (autoPlay && slides.length > 1) {
      interval = setInterval(() => {
        setCurrentIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
        setIsTooltipVisible(true);
      }, autoPlayInterval);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [autoPlay, autoPlayInterval, slides.length]);

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes pulse {
        0% {
          box-shadow: 0 0 0 0 rgba(13, 110, 253, 0.4), 0 0 0 2px white;
        }
        70% {
          box-shadow: 0 0 0 10px rgba(13, 110, 253, 0), 0 0 0 2px white;
        }
        100% {
          box-shadow: 0 0 0 0 rgba(13, 110, 253, 0), 0 0 0 2px white;
        }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const isFirstSlide = currentIndex === 0;
  const isLastSlide = currentIndex === slides.length - 1;

  const handleResize = debounce(() => {
    updateTooltipPosition();
  }, 100);

  function debounce(func: Function, wait: number) {
    let timeoutId: NodeJS.Timeout | null = null;

    const debounced = function (this: any, ...args: any[]) {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      timeoutId = setTimeout(() => {
        func.apply(this, args);
        timeoutId = null;
      }, wait);
    };

    debounced.cancel = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    return debounced;
  }

  useEffect(() => {
    updateTooltipPosition();

    try {
      const resizeObserver = new ResizeObserver(() => {
        handleResize();
      });

      if (containerRef.current) {
        resizeObserver.observe(containerRef.current);
      }

      return () => {
        handleResize.cancel();
        resizeObserver.disconnect();
      };
    } catch (error) {
      window.addEventListener('resize', handleResize);

      return () => {
        handleResize.cancel();
        window.removeEventListener('resize', handleResize);
      };
    }
  }, [currentIndex, slides]);

  if (!slides || slides.length === 0) {
    return (
      <div className="container-fluid p-4 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid p-4">
      <div className="row justify-content-center">
        <div className="col-12 position-relative">
          <div
            className="position-relative"
            ref={containerRef}
            onKeyDown={handleKeyDown}
            tabIndex={0}
            role="region"
            aria-label="Image slideshow"
          >
            <img
              src={slides[currentIndex].media_url}
              alt={`Slide ${currentIndex + 1}`}
              className="w-100 h-auto bg-light rounded shadow-sm"
              onLoad={() => updateTooltipPosition()}
            />
            {renderBlurRegions()}
            {isTooltipVisible && (
              <>
                {/* Hotspot at exact coordinates */}
                <div
                  className="position-absolute"
                  style={{
                    ...tooltipStyles.hotspot,
                    left: Math.min(
                      Math.max(
                        TOOLTIP_HOTSPOT_SIZE / 2,
                        slides[currentIndex].x_coordinate * calculateScale()
                      ),
                      containerRef.current?.clientWidth ?? 0 - TOOLTIP_HOTSPOT_SIZE / 2
                    ),
                    top: Math.min(
                      Math.max(
                        TOOLTIP_HOTSPOT_SIZE / 2,
                        slides[currentIndex].y_coordinate * calculateScale()
                      ),
                      containerRef.current?.clientHeight ?? 0 - TOOLTIP_HOTSPOT_SIZE / 2
                    ),
                    transition: 'all 0.7s cubic-bezier(0.4, 0, 0.2, 1)',
                    pointerEvents: 'none',
                    zIndex: 1001,
                    backgroundColor: backgroundColor
                  }}
                />

                {/* Tooltip with arrow */}
                <div
                  ref={tooltipRef}
                  className="position-absolute fade show"
                  style={{
                    ...tooltipStyles.tooltip,
                    left: tooltipPosition.x,
                    top: tooltipPosition.y,
                    transform: 'translate(-50%, 0)',
                    zIndex: 1000,
                    pointerEvents: 'auto',
                    padding: '1.25rem 1rem',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    transition: 'all 0.7s cubic-bezier(0.4, 0, 0.2, 1)',
                    transformOrigin: 'center center',
                    cursor: 'pointer',
                    wordWrap: 'break-word',
                    overflowWrap: 'break-word',
                    width: 'fit-content',
                    backgroundColor: backgroundColor,
                    color: textColor
                  }}
                  role="tooltip"
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translate(-50%, 0) scale(1.05)';
                    e.currentTarget.style.boxShadow = '0 12px 24px rgba(13, 110, 253, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translate(-50%, 0) scale(1)';
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
                  }}
                >
                  {/* Arrow pointing to hotspot */}
                  <div
                    style={{
                      position: 'absolute',
                      width: '0',
                      height: '0',
                      left: tooltipPosition.hotspotPosition.left,
                      transform: 'translateX(-50%)',
                      ...(tooltipPosition.y > slides[currentIndex].y_coordinate * calculateScale()
                        ? {
                          top: `-8px`,
                          borderLeft: `${ARROW_SIZE}px solid transparent`,
                          borderRight: `${ARROW_SIZE}px solid transparent`,
                          borderBottom: `${ARROW_SIZE}px solid ${backgroundColor || '#FF6D00'}`,
                        }
                        : {
                          bottom: `-8px`,
                          borderLeft: `${ARROW_SIZE}px solid transparent`,
                          borderRight: `${ARROW_SIZE}px solid transparent`,
                          borderTop: `${ARROW_SIZE}px solid ${backgroundColor || '#FF6D00'}`,
                        }
                      ),
                      zIndex: 1,
                      transition: 'all 0.3s ease'
                    }}
                  />
                  {/* Tooltip content */}
                  <div className="small fw-medium">
                    {slides[currentIndex].element_content}
                  </div>
                  {/* Button container with slide counter */}
                  <div style={tooltipStyles.buttonContainer}>
                    <span style={tooltipStyles.slideCounter}>
                      {currentIndex + 1} of {slides.length}
                    </span>
                    <div className="d-flex gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!isFirstSlide) handlePrev();
                        }}
                        className="btn p-0"
                        style={{
                          ...tooltipStyles.tooltipButton,
                          opacity: isFirstSlide ? 0.5 : 1,
                          cursor: isFirstSlide ? 'not-allowed' : 'pointer',
                          borderColor: isFirstSlide ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.5)'
                        }}
                        onMouseEnter={(e) => {
                          if (!isFirstSlide) {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                        aria-label="Previous slide"
                        disabled={isFirstSlide}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!isLastSlide) handleNext();
                        }}
                        className="btn p-0"
                        style={{
                          ...tooltipStyles.tooltipButton,
                          opacity: isLastSlide ? 0.5 : 1,
                          cursor: isLastSlide ? 'not-allowed' : 'pointer',
                          borderColor: isLastSlide ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.5)'
                        }}
                        onMouseEnter={(e) => {
                          if (!isLastSlide) {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                        aria-label="Next slide"
                        disabled={isLastSlide}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="d-flex justify-content-center mt-3 gap-2">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setCurrentIndex(index);
                  setIsTooltipVisible(true);
                }}
                className={`btn rounded-circle p-0 border-0`}
                style={{
                  width: index === currentIndex ? '12px' : '8px',
                  height: index === currentIndex ? '12px' : '8px',
                  backgroundColor: index === currentIndex ? backgroundColor : '#6c757d',
                  opacity: index === currentIndex ? 1 : 0.5,
                  transition: 'all 0.3s ease',
                  transform: index === currentIndex ? 'scale(1.2)' : 'scale(1)'
                }}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={index === currentIndex}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
export default ImageSlideshow;