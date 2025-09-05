import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, ArrowUpRight, X, Volume2, VolumeX } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '../../../store/hooks';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import styles from './image-slideshow.module.scss';
import { getBranding } from '../../../store/customization/actions';
import { useAuth } from '../../../containers/auth-scree/auth-provider/AuthProvider';
import { DemoLoader } from '../components/demo-loader';
import { cacheUtils } from '../utils/cache-utils';

interface SlideData {
  stepNumber: number;
  elementHtml: string;
  element_content: string;
  screen_width: number;
  screen_height: number;
  mediaType: string;
  signedUrl: string;
  media_url: string;
  id: string;
  y_coordinate: number;
  x_coordinate: number;
  backgroundColor: any;
  textColor: any;
  textAlignment: any;
  buttonBackgroundColor: any;
  buttonTextColor: any;
  stepId: string;
  position?: string;
  is_hotspot_enabled?: boolean;
}

interface BlurRegion {
  height: number;
  width: number;
  x_coordinate: number;
  y_coordinate: number;
  step_id: string;
}

interface AudioData {
  step_id: string;
  audio_url: string;
  audio_duration: string;
}

interface AudioPlayerState {
  [stepId: string]: {
    audio: HTMLAudioElement | null;
    isPlaying: boolean;
    isLoaded: boolean;
    duration: number;
  };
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
  initialIndex?: number;
  autoPlay?: boolean;
  autoPlayInterval?: number;
  slides?: SlideData[];
  analyticsData?: any;
  onSlideshowComplete?: () => void;
}

const TOOLTIP_MARGIN = 25;
const TOOLTIP_HOTSPOT_SIZE = 12;
const EDGE_MARGIN = 0;
const ARROW_SIZE = 12;

interface BrandingResponse {
  message: string;
  result: {
    id: string;
    workspace_id: string;
    watermark: boolean;
    logo: string;
    logo_url: string | null;
    button_text: string;
    link: string;
    background_color: {
      r: string;
      g: string;
      b: string;
      a: string;
    };
    text_color: {
      r: string;
      g: string;
      b: string;
      a: string;
    };
    watermark_logo: string;
    watermark_logo_url: string;
    watermark_text: string;
    watermark_link: string;
    favicon_logo: string;
    favicon_logo_url: string;
    favicon_title: string;
    cta_title: string;
    cta_description: string;
    cta_logo: string;
    cta_logo_url: string;
    cta_button_text: string;
    cta_button_link: string;
    cta_button_background_colour: string;
    cta_button_text_color: string;
    created_by: string;
    created_at: string;
    updated_by: string;
    updated_at: string;
  };
}

const ImageSlideshow: React.FC<ImageSlideshowProps> = ({
  initialIndex = 0,
  autoPlay = false,
  autoPlayInterval = 5000,
  analyticsData,
  onSlideshowComplete
}) => {
  const { id } = useParams<{ id: string }>();
  const { session } = useAuth();
  const [slides, setSlides] = useState<SlideData[]>([]);
  const [blurRegions, setBlurRegions] = useState<BlurRegion[]>([]);
  const [backgroundColor, setBackgroundColor] = useState<string>();
  const [textColor, setTextColor] = useState<string>();
  const dispatch = useAppDispatch();
  const brandingDetails = useAppSelector((state) => state.customizationReducer.getBrandingResponse);
  const userDetails = useAppSelector((state) => state.accountReducer.getUserDetailsResponse);
  const [showWatermark, setShowWatermark] = useState(true);
  const [currentIndex, setCurrentIndex] = useState<number>(initialIndex);
  const [isTooltipVisible, setIsTooltipVisible] = useState<boolean>(true);
  const [showCTAModal, setShowCTAModal] = useState<boolean>(false);
  const [audioData, setAudioData] = useState<AudioData[]>([]);
  const [audioPlayers, setAudioPlayers] = useState<AudioPlayerState>({});
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState<boolean>(true);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  const [tooltipPosition, setTooltipPosition] = useState<AdjustedTooltipPosition>({
    x: 0,
    y: 0,
    hotspotPosition: {
      left: '50%',
      transform: 'translate(-50%, -50%)'
    },
  });
  const [loading, setLoading] = useState(true);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState('Loading demo...');
  const [brandingData, setBrandingData] = useState<BrandingResponse | null>(null);

  useEffect(() => {
    const fetchDemoData = async () => {
      if (id && loading) {
        try {
          const cachedDemo = cacheUtils.getCache<any>(`demo_${id}`);
          const cachedBranding = cacheUtils.getCache<any>(`branding_${id}`);

          let demoResponse, workspaceId;

          if (cachedDemo) {
            demoResponse = { data: cachedDemo };
          } else {
            [demoResponse] = await Promise.all([
              axios.get(`https://apidev.happydemo.io/${id}`)
            ]);
            cacheUtils.setCache(`demo_${id}`, demoResponse.data);
          }

          const firstStep = demoResponse?.data?.demoStep?.[0];
          if (firstStep) {
            setSlides([firstStep]);
            setBackgroundColor(firstStep.background_color);
            setTextColor(firstStep.text_color);
            setInitialLoading(false);

            if (firstStep.media_url) {
              cacheUtils.preloadImage(firstStep.media_url).catch(() => {});
            }
          }

          workspaceId = demoResponse?.data?.demo?.workspace_id;
          let brandingResponse;

          if (cachedBranding) {
            brandingResponse = { data: cachedBranding };
          } else {
            brandingResponse = await axios.get(
              `https://apidev.happydemo.io/api/secure/user/public/custom/${workspaceId}`
            );
            cacheUtils.setCache(`branding_${id}`, brandingResponse.data);
          }

          setLoadingProgress('Loading additional content...');
          
          setBlurRegions(demoResponse?.data?.blur || []);
          setAudioData(demoResponse?.data?.aiVoice || []);

          const remainingSlides = demoResponse?.data?.demoStep?.slice(1) || [];
          const chunkSize = 3;
          
          for (let i = 0; i < remainingSlides.length; i += chunkSize) {
            const chunk = remainingSlides.slice(i, i + chunkSize);
            setLoadingProgress(`Loading slides ${i + 1} to ${Math.min(i + chunkSize, remainingSlides.length)}...`);
            setSlides(prev => [...prev, ...chunk]);

            chunk.forEach((slide: SlideData) => {
              if (slide.media_url) {
                cacheUtils.preloadImage(slide.media_url).catch(() => {});
              }
            });

            await new Promise(resolve => setTimeout(resolve, 100));
          }

          setLoadingProgress('Loading branding...');
          setBrandingData(brandingResponse?.data);

          setLoading(false);
        } catch (error) {
          console.error('Error fetching data:', error);
          setLoading(false);
        }
      }
    };

    fetchDemoData();
  }, [id, loading, session?.access_token]);

  useEffect(() => {
    if (audioData.length > 0) {
      initializeAudioPlayers();
    }
  }, [audioData]);

  useEffect(() => {
    if (slides.length > 0 && audioData.length > 0) {
      handleSlideAudio();
    }

    const nextIndex = currentIndex + 1;
    if (nextIndex < slides.length) {
      const nextSlide = slides[nextIndex];
      if (nextSlide?.media_url) {
        cacheUtils.preloadImage(nextSlide.media_url).catch(() => {});
      }
    }
  }, [currentIndex, slides, audioData, isAudioEnabled, isMuted]);

  const initializeAudioPlayers = () => {
    const players: AudioPlayerState = {};

    audioData.forEach((audio) => {
      if (audio.audio_url) {
        const audioElement = new Audio(audio.audio_url);
        audioElement.preload = 'metadata';

        audioElement.addEventListener('loadedmetadata', () => {
          setAudioPlayers(prev => ({
            ...prev,
            [audio.step_id]: {
              ...prev[audio.step_id],
              isLoaded: true,
              duration: audioElement.duration
            }
          }));
        });

        audioElement.addEventListener('ended', () => {
          setAudioPlayers(prev => ({
            ...prev,
            [audio.step_id]: {
              ...prev[audio.step_id],
              isPlaying: false
            }
          }));
        });

        audioElement.addEventListener('error', (e) => {
          console.error('Audio loading error for step:', audio.step_id, e);
        });

        players[audio.step_id] = {
          audio: audioElement,
          isPlaying: false,
          isLoaded: false,
          duration: parseInt(audio.audio_duration) || 0
        };
      }
    });

    setAudioPlayers(players);
  };

  const handleSlideAudio = async () => {
    if (!isAudioEnabled) return;

    const currentSlideId = slides[currentIndex]?.id;
    if (!currentSlideId) return;

    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.currentTime = 0;
    }

    setAudioPlayers(prev => {
      const updated = { ...prev };
      Object.keys(updated).forEach(stepId => {
        if (updated[stepId]) {
          updated[stepId] = { ...updated[stepId], isPlaying: false };
        }
      });
      return updated;
    });

    const currentAudioPlayer = audioPlayers[currentSlideId];
    if (currentAudioPlayer?.audio && currentAudioPlayer.isLoaded) {
      try {
        currentAudioPlayer.audio.muted = isMuted;
        currentAudioRef.current = currentAudioPlayer.audio;

        await currentAudioPlayer.audio.play();

        setAudioPlayers(prev => ({
          ...prev,
          [currentSlideId]: {
            ...prev[currentSlideId],
            isPlaying: true
          }
        }));
      } catch (error) {
        console.error('Error playing audio for slide:', currentSlideId, error);
      }
    }
  };

  const toggleMute = () => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);

    if (currentAudioRef.current) {
      currentAudioRef.current.muted = newMutedState;
    }
  };

  const toggleAudio = () => {
    const newAudioState = !isAudioEnabled;
    setIsAudioEnabled(newAudioState);

    if (!newAudioState && currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.currentTime = 0;
    }
  };

  useEffect(() => {
    if (session && userDetails?.defaultWorkspace?.id && !brandingDetails) {
      dispatch(getBranding(session.access_token, userDetails.defaultWorkspace.id));
    }
  }, [session, userDetails, brandingDetails, dispatch]);

  const renderBlurRegions = () => {
    if (!blurRegions || blurRegions.length === 0 || !slides || !slides[currentIndex]) return null;

    const currentSlideId = slides[currentIndex].id || slides[currentIndex].stepId;
    const relevantBlurRegions = blurRegions.filter(region => region.step_id === currentSlideId);

    if (relevantBlurRegions.length === 0) return null;
    return relevantBlurRegions.map((region, index) => {
      const scale = calculateScale();

      return (
        <div
          key={`blur-region-${index}`}
          className="position-absolute fade show backdrop-blur-sm bg-transparent animate-border-dance"
          style={{
            height: `${region.height * scale}px`,
            width: `${region.width * scale}px`,
            backgroundColor: 'red',
            left: `${region.x_coordinate * scale}px`,
            top: `${region.y_coordinate * scale}px`,
          }}
        />
      );
    });
  };

  const handlePlayPause = () => {
    const currentSlideId = slides[currentIndex]?.id;
    const currentAudioPlayer = audioPlayers[currentSlideId];

    if (!currentAudioPlayer?.audio || !isAudioEnabled) return;
    if (currentAudioPlayer.isPlaying) {
      currentAudioPlayer.audio.pause();
      setAudioPlayers(prev => ({
        ...prev,
        [currentSlideId]: {
          ...prev[currentSlideId],
          isPlaying: false
        }
      }));
    } else {
      currentAudioPlayer.audio.currentTime = 0;
      currentAudioPlayer.audio.muted = isMuted;
      currentAudioPlayer.audio.play().then(() => {
        setAudioPlayers(prev => ({
          ...prev,
          [currentSlideId]: {
            ...prev[currentSlideId],
            isPlaying: true
          }
        }));
      }).catch(error => {
        console.error('Error playing audio:', error);
      });
    }
  };

  const renderAudioControls = () => {
    const currentSlideId = slides[currentIndex]?.id;
    const hasAudio = currentSlideId && audioPlayers[currentSlideId]?.audio;

    if (!hasAudio) return null;

    const isCurrentlyPlaying = audioPlayers[currentSlideId]?.isPlaying;

    return (
      <div
        className="position-absolute d-flex align-items-center gap-2 py-1 px-2"
        style={{
          top: '0px',
          right: '0px',
          background: 'rgba(0, 0, 0, 0.5)',
          borderRadius: '20px',
          zIndex: 1000
        }}
      >
        {isAudioEnabled && (
          <button
            onClick={handlePlayPause}
            className="btn p-0 d-flex align-items-center justify-content-center"
            style={{
              width: '28px',
              height: '28px',
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '50%',
              color: '#fff',
              transition: 'all 0.2s ease'
            }}
            title={isCurrentlyPlaying ? 'Pause Audio' : 'Play Audio'}
          >
            {isCurrentlyPlaying ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" />
                <rect x="14" y="4" width="4" height="16" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5,3 19,12 5,21" />
              </svg>
            )}
          </button>
        )}

        <button
          onClick={toggleAudio}
          className="btn p-0 d-flex align-items-center justify-content-center"
          style={{
            width: '28px',
            height: '28px',
            backgroundColor: 'transparent',
            border: 'none',
            borderRadius: '50%',
            color: isAudioEnabled ? '#fff' : '#6c757d',
            transition: 'all 0.2s ease'
          }}
          title={isAudioEnabled ? 'Disable Audio' : 'Enable Audio'}
        >
          <Volume2 size={16} />
        </button>

        {isAudioEnabled && (
          <button
            onClick={toggleMute}
            className="btn p-0 d-flex align-items-center justify-content-center"
            style={{
              width: '28px',
              height: '28px',
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '50%',
              color: isMuted ? '#6c757d' : '#fff',
              transition: 'all 0.2s ease'
            }}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        )}

        {isAudioEnabled && isCurrentlyPlaying && (
          <div
            className="d-flex align-items-center"
            style={{
              color: '#fff',
              fontSize: '12px',
              gap: '4px'
            }}
          >
            <div
              style={{
                width: '3px',
                height: '12px',
                backgroundColor: '#fff',
                borderRadius: '1px',
                animation: 'audioWave 1s ease-in-out infinite'
              }}
            />
            <div
              style={{
                width: '3px',
                height: '8px',
                backgroundColor: '#fff',
                borderRadius: '1px',
                animation: 'audioWave 1s ease-in-out infinite 0.2s'
              }}
            />
            <div
              style={{
                width: '3px',
                height: '10px',
                backgroundColor: '#fff',
                borderRadius: '1px',
                animation: 'audioWave 1s ease-in-out infinite 0.4s'
              }}
            />
          </div>
        )}
      </div>
    );
  };

  const containerRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const updateTimeoutRef = useRef<number | null>(null);

  const tooltipStyles = {
    tooltip: {
      backgroundColor: backgroundColor,
      color: textColor || '#ffffff',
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
        backgroundColor: backgroundColor || '#ff6d00',
        transform: 'rotate(45deg)',
        zIndex: -1
      }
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
      '&::before': {
        content: '""',
        position: 'absolute',
        width: '100%',
        height: '100%',
        borderRadius: '50%',
        animation: 'pulseInner 2s infinite'
      },
      '&::after': {
        content: '""',
        position: 'absolute',
        width: '100%',
        height: '100%',
        borderRadius: '50%',
        animation: 'pulseOuter 2s infinite 0.3s'
      }
    },
    tooltipButton: {
      padding: '4px 12px',
      fontSize: '13px',
      lineHeight: '1.5',
      border: `1px solid ${textColor || '#ffffff'}`,
      borderRadius: '4px',
      backgroundColor: 'transparent',
      color: textColor || '#ffffff',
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
        borderColor: 'rgba(255, 255, 255, 0.3)'
      }
    },
    slideCounter: {
      color: 'rgba(255, 255, 255, 0.8)',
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
      borderTop: '1px solid rgba(255, 255, 255, 0.2)'
    }
  };

  const calculateScale = (): number => {
    const container = containerRef.current;
    if (!container || !slides || !slides[currentIndex]) return 1;
    return container.clientWidth / slides[currentIndex].screen_width;
  };

  const getArrowStyle = (position: string | undefined, tooltipY: number, hotspotY: number) => {
    const currentSlide = slides[currentIndex];
    const pos = position || currentSlide?.position;

    if (pos === 'Left' || pos === 'left') {
      return {
        right: '-12px',
        top: '50%',
        transform: 'translateY(-50%)',
        borderTop: `${ARROW_SIZE}px solid transparent`,
        borderBottom: `${ARROW_SIZE}px solid transparent`,
        borderLeft: `${ARROW_SIZE}px solid ${backgroundColor || '#ff6d00'}`,
      };
    } else if (pos === 'Right' || pos === 'right') {
      return {
        left: '-12px',
        top: '50%',
        transform: 'translateY(-50%)',
        borderTop: `${ARROW_SIZE}px solid transparent`,
        borderBottom: `${ARROW_SIZE}px solid transparent`,
        borderRight: `${ARROW_SIZE}px solid ${backgroundColor || '#ff6d00'}`,
      };
    } else {

      const isAbove = tooltipY < hotspotY;
      console.log('Arrow direction - isAbove:', isAbove, 'tooltipY:', tooltipY, 'hotspotY:', hotspotY);
      return {
        left: tooltipPosition.hotspotPosition.left,
        transform: 'translateX(-50%)',
        ...(isAbove
          ? {
            bottom: `-12px`,
            borderLeft: `${ARROW_SIZE}px solid transparent`,
            borderRight: `${ARROW_SIZE}px solid transparent`,
            borderTop: `${ARROW_SIZE}px solid ${backgroundColor || '#FF6D00'}`,
          }
          : {
            top: `-12px`,
            borderLeft: `${ARROW_SIZE}px solid transparent`,
            borderRight: `${ARROW_SIZE}px solid transparent`,
            borderBottom: `${ARROW_SIZE}px solid ${backgroundColor || '#FF6D00'}`,
          }
        ),
      };
    }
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
    const tooltipHeight = tooltipRect.height;
    const currentSlide = slides[currentIndex];
    const position = currentSlide?.position;


    console.log('Current slide position:', position, 'for slide:', currentIndex);

    const boundedX = Math.max(
      EDGE_MARGIN,
      Math.min(rawX, containerRect.width - EDGE_MARGIN)
    );
    const boundedY = Math.max(0, Math.min(rawY, containerRect.height));


    const spaceAbove = boundedY;
    const spaceBelow = containerRect.height - boundedY;
    const spaceLeft = boundedX;
    const spaceRight = containerRect.width - boundedX;

    let shouldBeAbove = false;
    let shouldBeLeft = false;

    if (position === 'Top' || position === 'top' || position === 'Above' || position === 'above') {
      shouldBeAbove = false;
      console.log('Positioning tooltip BELOW hotspot (Top position)');
    } else if (position === 'Bottom' || position === 'bottom' || position === 'Below' || position === 'below') {
      shouldBeAbove = true;
      console.log('Positioning tooltip ABOVE hotspot (Bottom position)');
    } else if (position === 'Left' || position === 'left') {
      shouldBeLeft = true;
      console.log('Positioning tooltip to the LEFT of hotspot (Left position)');
    } else if (position === 'Right' || position === 'right') {
      shouldBeLeft = false;
      console.log('Positioning tooltip to the RIGHT of hotspot (Right position)');
    } else {
      shouldBeAbove = spaceAbove > spaceBelow;
      shouldBeLeft = spaceLeft > spaceRight;
    }

    if (position === 'Left' || position === 'left' || position === 'Right' || position === 'right' || shouldBeLeft) {
      const isLeft = position === 'Left' || position === 'left' || shouldBeLeft;
      const tooltipX = isLeft
        ? boundedX - TOOLTIP_MARGIN - TOOLTIP_HOTSPOT_SIZE - tooltipWidth - 30
        : boundedX + TOOLTIP_MARGIN + TOOLTIP_HOTSPOT_SIZE + 30;
      const tooltipY = boundedY;

      return {
        x: Math.max(EDGE_MARGIN, Math.min(tooltipX, containerRect.width - tooltipWidth - EDGE_MARGIN)),
        y: Math.max(EDGE_MARGIN, Math.min(tooltipY, containerRect.height - tooltipHeight - EDGE_MARGIN)),
        hotspotPosition: {
          left: isLeft ? '100%' : '0%',
          transform: 'translate(-50%, -50%)'
        }
      };
    }


    const minSpacing = TOOLTIP_MARGIN + TOOLTIP_HOTSPOT_SIZE + 30;

    let tooltipY = shouldBeAbove
      ? boundedY - minSpacing - tooltipHeight
      : boundedY + minSpacing;

    console.log('Final positioning - shouldBeAbove:', shouldBeAbove, 'tooltipY:', tooltipY, 'minSpacing:', minSpacing);

    if (shouldBeAbove && tooltipY < EDGE_MARGIN) {
      tooltipY = boundedY + minSpacing;
      shouldBeAbove = false;
      console.log('Adjusted to BELOW due to insufficient space above');
    } else if (!shouldBeAbove && tooltipY + tooltipHeight > containerRect.height - EDGE_MARGIN) {

      tooltipY = boundedY - minSpacing - tooltipHeight;
      shouldBeAbove = true;
      console.log('Adjusted to ABOVE due to insufficient space below');
    }


    tooltipY = Math.max(EDGE_MARGIN, Math.min(tooltipY, containerRect.height - tooltipHeight - EDGE_MARGIN));

    let tooltipX = boundedX;
    let arrowLeftPosition = '50%';

    if (boundedX < tooltipWidth / 2 + EDGE_MARGIN) {
      tooltipX = tooltipWidth / 2 + EDGE_MARGIN;
      const arrowOffset = ((boundedX - EDGE_MARGIN) / tooltipWidth) * 100;
      arrowLeftPosition = `${Math.max(5, Math.min(95, arrowOffset))}%`;
    }
    else if (boundedX > containerRect.width - tooltipWidth / 2) {
      tooltipX = containerRect.width - tooltipWidth / 2;
      const hotspotOffset = boundedX - (tooltipX - tooltipWidth / 2);
      const arrowOffset = (hotspotOffset / tooltipWidth) * 100;
      arrowLeftPosition = `${Math.max(5, Math.min(95, arrowOffset))}%`;
    }

    tooltipX = Math.max(
      tooltipWidth / 2 + EDGE_MARGIN,
      Math.min(containerRect.width - tooltipWidth / 2, tooltipX)
    );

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

  const handlePrev = async (stepId: any): Promise<void> => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
    setIsTooltipVisible(true);
    try {
      await axios.put('https://apidev.happydemo.io/api/secure/analytics/demo/step', {
        demoId: id,
        stepId: stepId,
        viewerId: analyticsData?.id
      });
    } catch (error) {
      console.error('Error updating analytics:', error);
    }
  };

  const handleNext = async (stepId: any): Promise<void> => {
    if (currentIndex === slides.length - 1) {
      setShowCTAModal(true);
      onSlideshowComplete?.();
    } else {
      const nextStepId = slides[currentIndex + 1].id;
      setCurrentIndex((prev) => prev + 1);
      setIsTooltipVisible(true);
      try {
        await axios.put('https://apidev.happydemo.io/api/secure/analytics/demo/step', {
          demoId: id,
          stepId: nextStepId,
          viewerId: analyticsData?.id
        });
      } catch (error) {
        console.error('Error updating analytics:', error);
      }
    }
  };

  useEffect(() => {
    if (slides.length > 0 && analyticsData?.id) {
      // Make API call for the first step when slides are loaded
      const firstStepId = slides[0].id;
      axios.put('https://apidev.happydemo.io/api/secure/analytics/demo/step', {
        demoId: id,
        stepId: firstStepId,
        viewerId: analyticsData.id
      }).catch(error => {
        console.error('Error updating analytics for first step:', error);
      });
    }
  }, [slides, analyticsData?.id, id]);

  const handleKeyDown = (event: React.KeyboardEvent, stepId: any): void => {
    switch (event.key) {
      case 'ArrowLeft':
        handlePrev(stepId);
        break;
      case 'ArrowRight':
        handleNext(stepId);
        break;
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (autoPlay) {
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
      
      @keyframes audioWave {
        0%, 100% {
          transform: scaleY(1);
        }
        50% {
          transform: scaleY(1.5);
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

  // Cleanup audio on component unmount
  useEffect(() => {
    return () => {
      Object.values(audioPlayers).forEach(player => {
        if (player.audio) {
          player.audio.pause();
          player.audio = null;
        }
      });
    };
  }, []);

  if (initialLoading) {
    return <DemoLoader isInitialLoad={true} />;
  }

  if (loading && !initialLoading) {
    return <DemoLoader isInitialLoad={false} loadingText={loadingProgress} />;
  }

  if (!slides || slides.length === 0) {
    return <DemoLoader isInitialLoad={true} loadingText="No slides available" />;
  }

  return (
    <div className="container-fluid p-4">
      <div className="row justify-content-center">
        <div className="col-12 position-relative">
          <div
            className="position-relative"
            ref={containerRef}
            onKeyDown={(e) => handleKeyDown(e, slides[currentIndex].id)}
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

            {/* Audio Controls */}
            {renderAudioControls()}

            {brandingData?.result?.watermark && (
              <div
                className="position-absolute d-flex align-items-center justify-content-center gap-2 py-1 px-2"
                onClick={() => window.open(brandingData.result.watermark_link || 'https://dev.happydemo.io/', '_blank')}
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
                  WebkitBackdropFilter: 'blur(4px)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.05) translateY(-1px)';
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.95)';
                  e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.12)';
                  e.currentTarget.style.color = '#000000';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1) translateY(0)';
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.85)';
                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.08)';
                  e.currentTarget.style.color = '#4C5668';
                }}
              >
                {brandingData.result.watermark_logo_url ? (
                  <img
                    src={brandingData.result.watermark_logo_url}
                    alt="Watermark Logo"
                    style={{
                      height: '14px',
                      width: '14px',
                      display: 'inline-block',
                      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                      marginRight: '0px',
                      transform: 'scale(1)',
                      opacity: 0.9,
                      objectFit: 'contain'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.1) rotate(5deg)';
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
                      marginRight: '0px',
                      transform: 'scale(1)',
                      opacity: 0.9
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.1) rotate(5deg)';
                      e.currentTarget.style.opacity = '1';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1) rotate(0deg)';
                      e.currentTarget.style.opacity = '0.9';
                    }}
                  />
                )}
                <span>{brandingData.result.watermark_text || 'Made with Happydemo'}</span>
                <ArrowUpRight
                  size={14}
                  style={{
                    marginLeft: '0px',
                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                    opacity: 0.7,
                    transform: 'translateY(0px)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-1px) translateX(1px)';
                    e.currentTarget.style.opacity = '1';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0px)';
                    e.currentTarget.style.opacity = '0.7';
                  }}
                />
              </div>
            )}
            {renderBlurRegions()}

            {showCTAModal && (
              <div
                className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
                style={{
                  backgroundColor: 'rgba(0, 0, 0, 0.75)',
                  zIndex: 9999,
                  backdropFilter: 'blur(4px)',
                  WebkitBackdropFilter: 'blur(4px)',
                  borderRadius: '0.375rem'
                }}
                onClick={() => setShowCTAModal(false)}
                tabIndex={0}
                role="dialog"
                aria-modal="true"
                aria-labelledBy="cta-modal-title"
              >
                <div
                  className="bg-white rounded-4 shadow-lg p-4 mx-3"
                  style={{
                    maxWidth: '500px',
                    width: '100%',
                    transform: 'scale(0.9)',
                    animation: 'modalSlideIn 0.3s ease-out forwards'
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => setShowCTAModal(false)}
                    className="btn position-absolute top-0 end-0 p-2 m-2"
                    style={{
                      zIndex: 1,
                      color: '#6c757d',
                      background: 'transparent',
                      border: 'none',
                      borderRadius: '50%',
                      width: '32px',
                      height: '32px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#f8f9fa';
                      e.currentTarget.style.color = '#000';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = '#6c757d';
                    }}
                  >
                    <X size={16} />
                  </button>

                  <div className="text-center">
                    {brandingData?.result?.cta_logo_url ? (
                      <div className="mb-4">
                        <img
                          src={brandingData.result.cta_logo_url}
                          alt="CTA Logo"
                          style={{
                            maxHeight: '60px',
                            maxWidth: '200px',
                            objectFit: 'contain',
                            margin: '0 auto'
                          }}
                        />
                      </div>
                    ) : (
                      <img
                        src="/favicon.ico"
                        alt="Happydemo Logo"
                        style={{
                          maxHeight: '60px',
                          maxWidth: '200px',
                          objectFit: 'contain',
                          margin: '0 auto',
                          // display: 'inline-block',
                          // transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                          // marginRight: '0px',
                          // transform: 'scale(1)',
                          // opacity: 0.9
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.1) rotate(5deg)';
                          e.currentTarget.style.opacity = '1';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1) rotate(0deg)';
                          e.currentTarget.style.opacity = '0.9';
                        }}
                      />
                    )}

                    <h3

                      id="cta-modal-title"
                      className="mb-3 fw-bold"
                      style={{
                        fontSize: '18px',
                        color: "#000000"
                      }}
                    >
                      {brandingData?.result?.cta_title || 'Thanks for watching!'}
                    </h3>

                    <p
                      className="mb-4 text-muted !text-center"
                      style={{
                        fontSize: '14px',
                        lineHeight: '1.6',
                        textAlign: 'center'
                      }}
                    >
                      {brandingData?.result?.cta_description || 'Create elegant interactive product demos in minutes. No Credit card required.'}
                    </p>

                    <div className="d-flex gap-3 justify-content-center flex-wrap">
                      <button
                        onClick={() => {
                          setShowCTAModal(false);
                          setCurrentIndex(0);
                          setIsTooltipVisible(true);
                        }}
                        className="btn btn-sm text-sm px-4 py-2 fw-semibold w-[200px] justify-content-center"
                        style={{
                          backgroundColor: '#f8f9fa',
                          color: '#6c757d',
                          border: '2px solid #dee2e6',
                          borderRadius: '8px',
                          transition: 'all 0.3s ease',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          minWidth: '120px'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.15)';
                          e.currentTarget.style.backgroundColor = '#e9ecef';
                          e.currentTarget.style.borderColor = '#adb5bd';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
                          e.currentTarget.style.backgroundColor = '#f8f9fa';
                          e.currentTarget.style.borderColor = '#dee2e6';
                        }}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                          <path d="M21 3v5h-5" />
                          <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                          <path d="M3 21v-5h5" />
                        </svg>
                        Replay
                      </button>

                      {brandingData?.result?.cta_button_link && brandingData?.result?.cta_button_text && (
                        <a
                          href={brandingData.result.cta_button_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm px-4 py-2 text-sm fw-semibold text-decoration-none w-[200px] justify-content-center"
                          style={{
                            backgroundColor: brandingData?.result?.cta_button_background_colour || '#FF6D00',
                            color: brandingData?.result?.cta_button_text_color || '#fff',
                            border: 'none',
                            borderRadius: '8px',
                            transition: 'all 0.3s ease',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            minWidth: '120px'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.25)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
                          }}
                        >
                          <ArrowUpRight size={18} />
                          {brandingData.result.cta_button_text}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {isTooltipVisible && slides[currentIndex]?.is_hotspot_enabled !== false && (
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
                    zIndex: 1001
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
                    transform: slides[currentIndex]?.position === 'Left' || slides[currentIndex]?.position === 'Right'
                      ? 'translate(0, -50%)'
                      : 'translate(-50%, 0)',
                    zIndex: 1000,
                    pointerEvents: 'auto',
                    padding: '1.25rem 1rem',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    transition: 'all 0.7s cubic-bezier(0.4, 0, 0.2, 1)',
                    transformOrigin: 'center center',
                    cursor: 'pointer',
                    wordWrap: 'break-word',
                    overflowWrap: 'break-word',
                    width: 'fit-content'
                  }}
                  role="tooltip"
                  onMouseEnter={(e) => {
                    const baseTransform = slides[currentIndex]?.position === 'Left' || slides[currentIndex]?.position === 'Right'
                      ? 'translate(0, -50%)'
                      : 'translate(-50%, 0)';
                    e.currentTarget.style.transform = `${baseTransform} scale(1.05)`;
                    e.currentTarget.style.boxShadow = '0 12px 24px rgba(13, 110, 253, 0.3)';
                    e.currentTarget.style.backgroundColor = backgroundColor || '#FF6D00';
                  }}
                  onMouseLeave={(e) => {
                    const baseTransform = slides[currentIndex]?.position === 'Left' || slides[currentIndex]?.position === 'Right'
                      ? 'translate(0, -50%)'
                      : 'translate(-50%, 0)';
                    e.currentTarget.style.transform = `${baseTransform} scale(1)`;
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
                    e.currentTarget.style.backgroundColor = backgroundColor || '#FF6D00';
                  }}
                >
                  {/* Arrow pointing to hotspot */}
                  <div
                    style={{
                      position: 'absolute',
                      width: '0',
                      height: '0',
                      zIndex: 1,
                      transition: 'all 0.3s ease',
                      ...getArrowStyle(
                        slides[currentIndex]?.position,
                        tooltipPosition.y,
                        slides[currentIndex].y_coordinate * calculateScale()
                      )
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
                          if (!isFirstSlide) handlePrev(slides[currentIndex].id);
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
                            Object.assign(e.currentTarget.style, {
                              ...tooltipStyles.tooltipButton,
                              backgroundColor: backgroundColor || '#FF6D00',
                              border: `1px solid ${textColor}`
                            });
                          }
                        }}
                        onMouseLeave={(e) => {
                          Object.assign(e.currentTarget.style, {
                            ...tooltipStyles.tooltipButton,
                            opacity: isFirstSlide ? 0.5 : 1,
                            cursor: isFirstSlide ? 'not-allowed' : 'pointer',
                            borderColor: isFirstSlide ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.5)'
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
                          handleNext(slides[currentIndex].id);
                        }}
                        className="btn p-0"
                        style={{
                          ...tooltipStyles.tooltipButton,
                          opacity: 1,
                          cursor: 'pointer',
                          borderColor: 'rgba(255, 255, 255, 0.5)'
                        }}
                        onMouseEnter={(e) => {
                          Object.assign(e.currentTarget.style, {
                            ...tooltipStyles.tooltipButton,
                            backgroundColor: backgroundColor,
                            border: `1px solid ${textColor}`
                          });
                        }}
                        onMouseLeave={(e) => {
                          Object.assign(e.currentTarget.style, {
                            ...tooltipStyles.tooltipButton,
                            opacity: 1,
                            cursor: 'pointer',
                            borderColor: 'rgba(255, 255, 255, 0.5)'
                          });
                        }}
                        aria-label={isLastSlide ? "Show CTA modal" : "Next slide"}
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
                  width: index === currentIndex ? '8px' : '8px',
                  height: index === currentIndex ? '8px' : '8px',
                  backgroundColor: index === currentIndex ? '#ff6d00' : '#6c757d',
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

      <style>{`
        @keyframes modalSlideIn {
          from {
            opacity: 0;
            transform: scale(0.9) translateY(20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default ImageSlideshow;