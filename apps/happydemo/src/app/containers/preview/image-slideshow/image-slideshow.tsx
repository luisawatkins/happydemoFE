/* eslint-disable @typescript-eslint/ban-types */
import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useAuth } from '../../auth-scree/auth-provider/AuthProvider';
import {
  getBranding
} from '../../../store/customization/actions';
import { RxCross1 } from 'react-icons/rx';
import { FaAngleLeft } from 'react-icons/fa6';
import { FaAngleRight } from 'react-icons/fa6';
import { FetchDemoByStep } from '../../../store/demo/actions';

interface SlideData {
  stepNumber: number;
  elementHtml: string;
  element_content: string;
  screen_width: number;
  screen_height: number;
  mediaType: string;
  signedUrl: string;
  media_url: string;
  stepId: string;
  y_coordinate: number;
  x_coordinate: number;
  backgroundColor: any;
  textColor: any;
  textAlignment: any;
  buttonBackgroundColor: any;
  buttonTextColor: any;
  id?: string;
  position?: string;
  is_hotspot_enabled?: boolean;
}

/*interface TooltipPosition {
  x: number;
  y: number;
  placement: 'top' | 'bottom';
  hotspotPosition: {
    left: string;
    transform: string;
  };
}*/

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
  };
}

interface ImageSlideshowProps {
  initialIndex?: number;
  autoPlay?: boolean;
  autoPlayInterval?: number;
  slides?: SlideData[];
  onSlideChange?: (index: number) => void;
  currentSlideIndex?: number;
}

const TOOLTIP_MARGIN = 25; // Increased margin for better spacing
const TOOLTIP_HOTSPOT_SIZE = 18;
const EDGE_MARGIN = 0;
const ARROW_SIZE = 8;

const ImageSlideshow: React.FC<ImageSlideshowProps> = ({
  initialIndex = 0,
  autoPlay = false,
  autoPlayInterval = 5000,
  onSlideChange,
  currentSlideIndex,
}) => {
  const [slides, setSlides] = useState<SlideData[]>([]);
  const demoStepsDetails = useAppSelector(
    (state) => state.demoReducer.demoByStepResponse
  );
  const brandingDetails = useAppSelector(
    (state) => state.customizationReducer.getBrandingResponse
  );
  const userDetails = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );
  const getShowcaseDetailsResponse = useAppSelector(
    (state) => state.showcaseReducer.getShowcaseDetailsResponse
  );
  const { session } = useAuth();
  const dispatch = useAppDispatch();
  const [currentIndex, setCurrentIndex] = useState<number>(initialIndex);
  const [isTooltipVisible, setIsTooltipVisible] = useState<boolean>(true);
  const [blurRegions, setBlurRegions] = useState<BlurRegion[]>([]);
  const [isSlideshowCompleted, setIsSlideshowCompleted] =
    useState<boolean>(false);

  const [tooltipPosition, setTooltipPosition] =
    useState<AdjustedTooltipPosition>({
      x: 0,
      y: 0,
      hotspotPosition: {
        left: '50%',
        transform: 'translate(-50%, -50%)',
      },
    });

  const getDefaultHotspotColor = (
    colorKey: 'background_color' | 'text_color',
    defaultColor: string
  ): string => {
    if (!demoStepsDetails?.demoStep[0]?.[colorKey]) return defaultColor;

    const color = demoStepsDetails.demoStep[0]?.[colorKey];

    // If it's already a string, return as is
    if (typeof color === 'string') {
      return color;
    }

    // If it's an object with r, g, b, a properties
    if (typeof color === 'object' && color.r !== undefined) {
      return `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a || 1})`;
    }

    return defaultColor;
  };

  useEffect(() => {
    if (demoStepsDetails) {
      setSlides(demoStepsDetails?.demoStep);
    }
  }, [demoStepsDetails]);

  const userProfile = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );

  // useEffect(() => {
  //   if (!defaultHospotResponse && session) {
  //     dispatch(
  //       defaultHospot(session.access_token, userProfile.defaultWorkspace.id)
  //     );
  //   }
  // }, [defaultHospotResponse, session, dispatch]);

  const hasFetched = useRef(false);

  useEffect(() => {
    if (
      !hasFetched.current &&
      session &&
      userDetails?.defaultWorkspace?.id &&
      !brandingDetails
    ) {

      hasFetched.current = true;
      dispatch(
        getBranding(session.access_token, userDetails.defaultWorkspace.id)
      );
    }
  }, [session, userDetails, brandingDetails]);


  const DOTS_TO_SHOW = 10;
  const start = Math.max(0, currentIndex - Math.floor(DOTS_TO_SHOW / 2));
  const end = Math.min(slides.length, start + DOTS_TO_SHOW);
  const visibleSlides = slides.slice(start, end);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  //const resizeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const updateTimeoutRef = useRef<number | null>(null);
  //const imageRef = useRef<HTMLImageElement | null>(null);
  //const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const tooltipStyles = {
    tooltip: {
      backgroundColor: getDefaultHotspotColor(
        'background_color',
        'rgba(255, 109,0,1)'
      ),
      color: getDefaultHotspotColor('text_color', 'white'),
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
      '&::before': {
        content: '""',
        position: 'absolute',
        width: '14px',
        height: '14px',
        backgroundColor: getDefaultHotspotColor(
          'background_color',
          'rgba(255, 109,0,1)'
        ),
        transform: 'rotate(45deg)',
        // zIndex: -1
      },
    },

    hotspot: {
      position: 'absolute' as const,
      backgroundColor: getDefaultHotspotColor(
        'background_color',
        'rgba(255, 109,0,1)'
      ),
      width: `${TOOLTIP_HOTSPOT_SIZE}px`,
      height: `${TOOLTIP_HOTSPOT_SIZE}px`,
      borderRadius: '50%',
      boxShadow: '0 0 0 2px white',
      transform: 'translate(-50%, -50%)',
      animation: 'pulse 2s infinite',
      zIndex: 1001,
      pointerEvents: 'none',
      // Add inner pulse
      '&::before': {
        content: '""',
        position: 'absolute',
        width: '100%',
        height: '100%',
        borderRadius: '50%',
        animation: 'pulseInner 2s infinite',
      },
      // Add outer pulse
      '&::after': {
        content: '""',
        position: 'absolute',
        width: '100%',
        height: '100%',
        borderRadius: '50%',
        animation: 'pulseOuter 2s infinite 0.3s',
      },
    },
    tooltipButton: {
      padding: '4px 12px',
      fontSize: '13px',
      lineHeight: '1.5',
      border: '1px solid rgba(255, 255, 255, 0.5)',
      borderRadius: '4px',
      backgroundColor: 'transparent',
      color: getDefaultHotspotColor('text_color', 'white'),
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      margin: '0 0 0 8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: '32px',
      height: '28px',
      '&:disabled': {
        opacity: 0.5,
        cursor: 'not-allowed',
        borderColor: 'rgba(255, 255, 255, 0.3)',
      },
    },
    slideCounter: {
      color: getDefaultHotspotColor('text_color', 'white'),
      fontSize: '13px',
      marginRight: 'auto',
      fontWeight: '500',
    },

    buttonContainer: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: '12px',
      paddingTop: '8px',
      borderTop: '1px solid rgba(255, 255, 255, 0.2)',
    },
  };

  const calculateScale = (): number => {
    const container = containerRef.current;
    if (!container || !slides || !slides[currentIndex]) return 1;
    return container.clientWidth / slides[currentIndex].screen_width;
  };

  const adjustTooltipPosition = (
    rawX: number,
    rawY: number
  ): AdjustedTooltipPosition => {
    const container = containerRef.current;
    const tooltip = tooltipRef.current;

    if (!container || !tooltip || !slides[currentIndex]) {
      return {
        x: rawX,
        y: rawY,
        hotspotPosition: {
          left: '50%',
          transform: 'translate(-50%, -50%)',
        },
      };
    }

    const containerRect = container.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    const tooltipWidth = tooltipRect.width;
    const tooltipHeight = tooltipRect.height;
    const position = slides[currentIndex].position?.toLowerCase() || 'bottom';

    let tooltipX = Math.max(
      EDGE_MARGIN,
      Math.min(
        rawX - tooltipWidth / 2,
        containerRect.width - tooltipWidth - EDGE_MARGIN
      )
    );

    let tooltipY = rawY;
    switch (position) {
      case 'bottom':
        tooltipY = rawY + TOOLTIP_MARGIN + TOOLTIP_HOTSPOT_SIZE;
        break;
      case 'top':
        tooltipY =
          rawY - tooltipHeight - TOOLTIP_MARGIN - TOOLTIP_HOTSPOT_SIZE / 2;
        break;
      case 'left':
        tooltipX =
          rawX - tooltipWidth - TOOLTIP_MARGIN - TOOLTIP_HOTSPOT_SIZE / 2;
        tooltipY = rawY - tooltipHeight / 2;
        break;
      case 'right':
        tooltipX = rawX + TOOLTIP_MARGIN + TOOLTIP_HOTSPOT_SIZE;
        tooltipY = rawY - tooltipHeight / 2;
        break;
    }

    tooltipY = Math.max(
      EDGE_MARGIN,
      Math.min(tooltipY, containerRect.height - tooltipHeight - EDGE_MARGIN)
    );

    const arrowPosition = ((rawX - tooltipX) / tooltipWidth) * 100;
    const clampedArrowPosition = Math.max(10, Math.min(90, arrowPosition));

    return {
      x: tooltipX,
      y: tooltipY,
      hotspotPosition: {
        left: `${clampedArrowPosition}%`,
        transform: 'translate(-50%, -50%)',
      },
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

  const handleNext = (): void => {
    if (currentIndex === slides.length - 1) {
      setIsSlideshowCompleted(true);
    } else {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setIsTooltipVisible(true);
      onSlideChange?.(nextIndex);
    }
  };

  const handleReplay = (): void => {
    setCurrentIndex(0);
    setIsTooltipVisible(true);
    onSlideChange?.(0);
    setIsSlideshowCompleted(false);
  };

  const handlePrev = (): void => {
    const prevIndex = currentIndex === 0 ? slides.length - 1 : currentIndex - 1;
    setCurrentIndex(prevIndex);
    setIsTooltipVisible(true);
    onSlideChange?.(prevIndex);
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

    if (autoPlay) {
      interval = setInterval(() => {
        setCurrentIndex((prev) => {
          if (prev === slides.length - 1) {
            setIsSlideshowCompleted(true);
            return 0;
          } else {
            return prev + 1;
          }
        });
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

  const ensureAlphaOne = (
    color: string | undefined,
    defaultColor: string
  ): string => {
    if (!color) return defaultColor;

    if (color.startsWith('#')) return color;

    const rgbaMatch = color.match(
      /rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d*\.?\d+))?\)/
    );
    if (rgbaMatch) {
      return `rgba(${rgbaMatch[1]}, ${rgbaMatch[2]}, ${rgbaMatch[3]}, 1)`;
    }

    return color;
  };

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
    if (demoStepsDetails?.demoStep?.length > 0) {
      setSlides(demoStepsDetails.demoStep);
      // Ensure blur regions are properly set
      if (Array.isArray(demoStepsDetails.blur)) {
        setBlurRegions(demoStepsDetails.blur);
      }
    }
  }, [demoStepsDetails]);

  const renderBlurRegions = () => {
    if (
      !blurRegions ||
      blurRegions.length === 0 ||
      !slides ||
      !slides[currentIndex]
    )
      return null;

    // Filter blur regions to only show those matching the current slide's step_id/id
    const currentSlideId =
      slides[currentIndex].id || slides[currentIndex].stepId;
    const relevantBlurRegions = blurRegions.filter(
      (region) => region.step_id === currentSlideId
    );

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
            backgroundColor: 'red', // Or any styling you prefer for blur regions
            left: `${region.x_coordinate * scale}px`,
            top: `${region.y_coordinate * scale}px`,
            // zIndex: 1000,
          }}
        />
      );
    });
  };

  useEffect(() => {
    updateTooltipPosition();

    try {
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
      }

      resizeObserverRef.current = new ResizeObserver(() => {
        handleResize();
      });

      if (containerRef.current) {
        resizeObserverRef.current.observe(containerRef.current);
      }
    } catch (error) {
      window.addEventListener('resize', handleResize);
    }

    return () => {
      handleResize.cancel();
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
      }
      window.removeEventListener('resize', handleResize);
    };
  }, [currentIndex]);

  useEffect(() => {
    if (currentSlideIndex !== undefined && currentSlideIndex !== currentIndex) {
      setCurrentIndex(currentSlideIndex);
      setIsTooltipVisible(true);
    }
  }, [currentSlideIndex]);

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
    <div className="container-fluid p-4 image-slideshow-container">
      <div className="row justify-content-center">
        <div className="col-12 position-relative ">
          <div
            className={`position-relative${isSlideshowCompleted && brandingDetails?.result?.cta_title
              ? ' cta-area'
              : ''
              }`}
            ref={containerRef}
            role="region"
            aria-label="Image slideshow"
          >
            <img
              src={slides[currentIndex].media_url}
              alt={`Slide ${currentIndex + 1}`}
              className="w-100 h-auto bg-light rounded shadow-sm"
              onLoad={() => updateTooltipPosition()}
            />

            {/* Add watermark inside the image */}
            {brandingDetails?.result?.watermark && (
              <div
                className="position-absolute d-flex align-items-center justify-content-center gap-2 py-1 px-2"
                onClick={() =>
                  window.open(
                    brandingDetails?.result?.watermark_link ||
                    'https://dev.happydemo.io/',
                    '_blank'
                  )
                }
                style={{
                  bottom: '12px',
                  right: '12px',
                  fontSize: '12px',
                  color: '#4C5668',
                  cursor: 'pointer',
                  background: 'rgba(255, 255, 255, 0.85)',
                  borderRadius: '4px',
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  zIndex: 1000,
                  transform: 'scale(1) translateY(0)',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.08)',
                  backdropFilter: 'blur(4px)',
                  WebkitBackdropFilter: 'blur(4px)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform =
                    'scale(1.05) translateY(-1px)';
                  e.currentTarget.style.background =
                    'rgba(255, 255, 255, 0.95)';
                  e.currentTarget.style.boxShadow =
                    '0 4px 8px rgba(0,0,0,0.12)';
                  e.currentTarget.style.color = '#000000';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1) translateY(0)';
                  e.currentTarget.style.background =
                    'rgba(255, 255, 255, 0.85)';
                  e.currentTarget.style.boxShadow =
                    '0 2px 4px rgba(0,0,0,0.08)';
                  e.currentTarget.style.color = '#4C5668';
                }}
              >
                {brandingDetails?.result?.watermark_logo_url ? (
                  <img
                    src={brandingDetails.result.watermark_logo_url}
                    alt="Watermark Logo"
                    style={{
                      height: '14px',
                      width: '14px',
                      display: 'inline-block',
                      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                      marginRight: '4px',
                      transform: 'scale(1)',
                      opacity: 0.9,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform =
                        'scale(1.1) rotate(5deg)';
                      e.currentTarget.style.opacity = '1';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1) rotate(0deg)';
                      e.currentTarget.style.opacity = '0.9';
                    }}
                  />
                ) : (
                  <img
                    src="/favicon.ico"
                    alt="Happydemo Logo"
                    style={{
                      height: '14px',
                      width: '14px',
                      display: 'inline-block',
                      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                      marginRight: '4px',
                      transform: 'scale(1)',
                      opacity: 0.9,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform =
                        'scale(1.1) rotate(5deg)';
                      e.currentTarget.style.opacity = '1';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1) rotate(0deg)';
                      e.currentTarget.style.opacity = '0.9';
                    }}
                  />
                )}
                <span>
                  {brandingDetails?.result?.watermark_text ||
                    'Made with Happydemo'}
                </span>
                <ArrowUpRight
                  size={14}
                  style={{
                    marginLeft: '0px',
                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                    opacity: 0.7,
                    transform: 'translateY(0px)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform =
                      'translateY(-1px) translateX(1px)';
                    e.currentTarget.style.opacity = '1';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0px)';
                    e.currentTarget.style.opacity = '0.7';
                  }}
                />
              </div>
            )}

            {isSlideshowCompleted && brandingDetails?.result?.cta_title && (
              <div
                className="position-absolute d-flex flex-column align-items-center justify-content-center p-4"
                style={{
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  background: 'rgba(255, 255, 255, 0.95)',
                  borderRadius: '12px',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                  backdropFilter: 'blur(8px)',
                  WebkitBackdropFilter: 'blur(8px)',
                  zIndex: 1000,
                  maxWidth: '400px',
                  width: '90%',
                  textAlign: 'center',
                }}
              >
                <span
                  onClick={() => setIsSlideshowCompleted(false)}
                  className="absolute top-2 right-2 cursor-pointer text-[#444] text-xs hover:bg-gray-200 opacity-70 hover:opacity-100 text-[12px] w-[30px] h-[30px] text-center leading-[30px] flex justify-center items-center rounded-full"
                  aria-label="Close CTA"
                >
                  <RxCross1 />
                </span>
                {brandingDetails?.result?.cta_logo_url && (
                  <img
                    src={brandingDetails.result.cta_logo_url}
                    alt="CTA Logo"
                    style={{
                      height: '48px',
                      width: 'auto',
                      marginBottom: '12px',
                      borderRadius: '4px',
                    }}
                  />
                )}
                <h4
                  style={{
                    fontSize: '18px',
                    fontWeight: '600',
                    color: '#000000',
                    marginBottom: '8px',
                    margin: '0 0 8px 0',
                  }}
                >
                  {brandingDetails.result.cta_title}
                </h4>
                {brandingDetails?.result?.cta_description && (
                  <p
                    style={{
                      fontSize: '14px',
                      color: '#666',
                      marginBottom: '16px',
                      margin: '0 0 16px 0',
                      lineHeight: '1.4',
                      textAlign: 'center',
                    }}
                  >
                    {brandingDetails.result.cta_description}
                  </p>
                )}
                <div
                  style={{
                    display: 'flex',
                    gap: '12px',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                  }}
                >
                  <button
                    onClick={() => {
                      setIsSlideshowCompleted(false);
                      setCurrentIndex(0);
                      setIsTooltipVisible(true);
                    }}
                    style={{
                      backgroundColor: '#f8f9fa',
                      color: '#6c757d',
                      padding: '10px 20px',
                      border: '2px solid #dee2e6',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: '500',
                      fontSize: '14px',
                      transition: 'all 0.3s ease',
                      minWidth: '120px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow =
                        '0 4px 12px rgba(0,0,0,0.15)';
                      e.currentTarget.style.backgroundColor = '#e9ecef';
                      e.currentTarget.style.borderColor = '#adb5bd';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                      e.currentTarget.style.backgroundColor = '#f8f9fa';
                      e.currentTarget.style.borderColor = '#dee2e6';
                    }}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                      <path d="M21 3v5h-5" />
                      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                      <path d="M3 21v-5h5" />
                    </svg>
                    Replay
                  </button>

                  <button
                    onClick={() =>
                      window.open(
                        brandingDetails?.result?.cta_button_link ||
                        'https://dev.happydemo.io/',
                        '_blank'
                      )
                    }
                    style={{
                      backgroundColor: ensureAlphaOne(
                        brandingDetails?.result?.cta_button_background_colour,
                        '#7B2CBF'
                      ),
                      color: ensureAlphaOne(
                        brandingDetails?.result?.cta_button_text_color,
                        'white'
                      ),
                      padding: '10px 20px',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: '500',
                      fontSize: '14px',
                      transition: 'all 0.3s ease',
                      minWidth: '120px',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow =
                        '0 4px 12px rgba(0,0,0,0.15)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    {brandingDetails?.result?.cta_button_text || 'Get Started'}
                  </button>
                </div>
              </div>
            )}
            {renderBlurRegions()}

            {isTooltipVisible &&
              slides[currentIndex].is_hotspot_enabled !== false && (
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
                        containerRef.current?.clientWidth ??
                        0 - TOOLTIP_HOTSPOT_SIZE / 2
                      ),
                      top: Math.min(
                        Math.max(
                          TOOLTIP_HOTSPOT_SIZE / 2,
                          slides[currentIndex].y_coordinate * calculateScale()
                        ),
                        containerRef.current?.clientHeight ??
                        0 - TOOLTIP_HOTSPOT_SIZE / 2
                      ),
                      transition: 'all 0.7s cubic-bezier(0.4, 0, 0.2, 1)',
                      pointerEvents: 'none',
                      zIndex: 1,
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
                      transform: 'none',
                      pointerEvents: 'auto',
                      padding: '1.25rem 1rem',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                      transition: 'all 0.7s cubic-bezier(0.4, 0, 0.2, 1)',
                      transformOrigin: 'center center',
                      cursor: 'pointer',
                      wordWrap: 'break-word',
                      overflowWrap: 'break-word',
                      width: 'fit-content',
                      backgroundColor: getDefaultHotspotColor(
                        'background_color',
                        'rgba(255, 109,0,1)'
                      ), // Use defaultHospotResponse backgroundColor
                      color: getDefaultHotspotColor('text_color', 'white'), // Use defaultHospotResponse textColor
                      position: 'relative',
                    }}
                    role="tooltip"
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.05)';
                      e.currentTarget.style.boxShadow =
                        '0 12px 24px rgba(13, 110, 253, 0.3)';
                      e.currentTarget.style.backgroundColor =
                        getDefaultHotspotColor(
                          'background_color',
                          'rgba(255, 109,0,1)'
                        );
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'none';
                      e.currentTarget.style.boxShadow =
                        '0 2px 8px rgba(0,0,0,0.15)';
                      e.currentTarget.style.backgroundColor =
                        getDefaultHotspotColor(
                          'background_color',
                          'rgba(255, 109,0,1)'
                        ); // Use defaultHospotResponse backgroundColor
                    }}
                  >
                    <div className="small fw-medium">
                      {slides[currentIndex].element_content}
                    </div>

                    <div
                      style={{
                        position: 'absolute',
                        width: '0',
                        height: '0',
                        ...(() => {
                          const position =
                            slides[currentIndex]?.position?.toLowerCase() ||
                            'bottom';
                          const color = getDefaultHotspotColor(
                            'background_color',
                            'rgba(255, 109,0,1)'
                          );
                          const arrowSize = '8px';

                          switch (position) {
                            case 'top':
                              return {
                                bottom: '-8px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                borderLeft: `${arrowSize} solid transparent`,
                                borderRight: `${arrowSize} solid transparent`,
                                borderTop: `${ARROW_SIZE}px solid ${getDefaultHotspotColor(
                                  'background_color',
                                  'rgba(255, 109,0,1)'
                                )}`, // Use defaultHospotResponse backgroundColor
                              };
                            case 'bottom':
                              return {
                                top: '-8px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                borderLeft: `${arrowSize} solid transparent`,
                                borderRight: `${arrowSize} solid transparent`,
                                borderBottom: `${arrowSize}px solid ${getDefaultHotspotColor(
                                  'background_color',
                                  'rgba(255, 109,0,1)'
                                )}`, // Use defaultHospotResponse backgroundColor
                              };
                            case 'left':
                              return {
                                right: '-8px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                borderTop: `${arrowSize} solid transparent`,
                                borderBottom: `${arrowSize} solid transparent`,
                                borderLeft: `${arrowSize} solid ${color}`,
                              };
                            case 'right':
                              return {
                                left: '-8px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                borderTop: `${arrowSize} solid transparent`,
                                borderBottom: `${arrowSize} solid transparent`,
                                borderRight: `${arrowSize} solid ${color}`,
                              };
                            default:
                              return {
                                top: '-8px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                borderLeft: `${arrowSize} solid transparent`,
                                borderRight: `${arrowSize} solid transparent`,
                                borderBottom: `${arrowSize} solid ${color}`,
                              };
                          }
                        })(),
                      }}
                    />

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
                            borderColor: isFirstSlide
                              ? 'rgba(255, 255, 255, 0.3)'
                              : 'rgba(255, 255, 255, 0.5)',
                          }}
                          onMouseEnter={(e) => {
                            if (!isFirstSlide) {
                              Object.assign(e.currentTarget.style, {
                                ...tooltipStyles.tooltipButton,
                                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                border: '1px solid rgba(255, 255, 255, 0.8)',
                              });
                            }
                          }}
                          onMouseLeave={(e) => {
                            Object.assign(e.currentTarget.style, {
                              ...tooltipStyles.tooltipButton,
                              opacity: isFirstSlide ? 0.5 : 1,
                              cursor: isFirstSlide ? 'not-allowed' : 'pointer',
                              borderColor: isFirstSlide
                                ? 'rgba(255, 255, 255, 0.3)'
                                : 'rgba(255, 255, 255, 0.5)',
                            });
                          }}
                          aria-label="Previous slide"
                          disabled={isFirstSlide}
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleNext();
                          }}
                          className="btn p-0"
                          style={{
                            ...tooltipStyles.tooltipButton,
                            opacity: 1,
                            cursor: 'pointer',
                            borderColor: 'rgba(255, 255, 255, 0.5)',
                          }}
                          onMouseEnter={(e) => {
                            Object.assign(e.currentTarget.style, {
                              ...tooltipStyles.tooltipButton,
                              backgroundColor: 'rgba(255, 255, 255, 0.1)',
                              border: '1px solid rgba(255, 255, 255, 0.8)',
                            });
                          }}
                          onMouseLeave={(e) => {
                            Object.assign(e.currentTarget.style, {
                              ...tooltipStyles.tooltipButton,
                              opacity: 1,
                              cursor: 'pointer',
                              borderColor: 'rgba(255, 255, 255, 0.5)',
                            });
                          }}
                          aria-label="Next slide"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
          </div>
        </div>

        {/* <div className="d-flex justify-content-center mt-3 gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentIndex(index);
                setIsTooltipVisible(true);
              }}
              className={`btn rounded-circle p-0 border-0`}
              style={{
                width: index === currentIndex ? '8px' : '8px',
                height: index === currentIndex ? '8px' : '8px',
                borderRadius: index === currentIndex ? '50%' : '50%',
                backgroundColor: index === currentIndex ? '#ff6d00' : '#6c757d',
                opacity: index === currentIndex ? 1 : 0.5,
                transition: 'all 0.3s ease',
                transform: index === currentIndex ? 'scale(1.2)' : 'scale(1)',
              }}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === currentIndex}
            />
          ))}
        </div> */}
        <div className="d-flex justify-content-center align-items-center mt-3 gap-2">
          {/* Left Arrow */}
          <button
            className="btn btn-white !h-[auto]"
            onClick={() =>
              setCurrentIndex((prev) =>
                prev === 0 ? slides.length - 1 : prev - 1
              )
            }
          >
            <span>
              <FaAngleLeft />
            </span>
          </button>

          {/* Dots (only 10 visible) */}
          <div className="d-flex gap-2">
            {visibleSlides.map((_, index) => {
              const realIndex = start + index;
              return (
                <button
                  key={realIndex}
                  onClick={() => setCurrentIndex(realIndex)}
                  className="btn rounded-circle p-0 border-0"
                  style={{
                    width: '8px',
                    height: '8px',
                    backgroundColor:
                      realIndex === currentIndex ? '#ff6d00' : '#6c757d',
                    opacity: realIndex === currentIndex ? 1 : 0.5,
                    transform:
                      realIndex === currentIndex ? 'scale(1.2)' : 'scale(1)',
                    transition: 'all 0.3s ease',
                  }}
                  aria-label={`Go to slide ${realIndex + 1}`}
                  aria-current={realIndex === currentIndex}
                />
              );
            })}
          </div>

          {/* Counter */}
          <div className="px-2 bg-white text-secondary text-[10px] fw-medium">
            {currentIndex + 1} of {slides.length}
          </div>

          {/* Right Arrow */}
          <button
            className="btn btn-white !h-[auto]"
            onClick={() =>
              setCurrentIndex((prev) =>
                prev === slides.length - 1 ? 0 : prev + 1
              )
            }
          >
            <span>
              <FaAngleRight />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
export default ImageSlideshow;
