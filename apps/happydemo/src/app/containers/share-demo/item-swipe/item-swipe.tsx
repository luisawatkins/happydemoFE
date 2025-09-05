/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';
import styles from './item-swipe.module.scss';
import { Coordinate, DemoSteps } from '@api-sdk';
import { ButtonGroup, Carousel } from 'react-bootstrap';
import './item.css';
import { Button } from '@hd/ui-components';
import { useAppSelector } from '../../../store/hooks';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { cacheService } from '../../../services/cacheService';
import { Loading } from '../../../components/loading/loading';
/* eslint-disable-next-line */
export interface ItemSwipeProps { }

export function ItemSwipe(props: ItemSwipeProps) {
  const { id } = useParams();
  const [activeIndex, setActiveIndex] = useState(0);
  const [tooltipCordinates, setTooltipCordinates] = useState<Coordinate>({
    x: 0,
    y: 0,
  });
  // const [demoData, setDemoData] = useState<DemoSteps[]>([]);
  const [isHotSpotSet, setHotSpot] = useState<boolean>(false);
  const [isAfterArrow, setAfterArrow] = useState<boolean>(false);

  const [showBox, setShowBox] = useState(false);
  const [boxPosition, setBoxPosition] = useState({ x: 0, y: 0 });
  const [arrowPosition, setArrowPosition] = useState({ x: 0, y: 0 });

  const [hotspotTranslate, setHotspotTranslate] = useState({
    translateX: 0,
    translateY: 0,
  });

  const tooltipBoxDimension: { hight: number; width: number } = {
    hight: 100,
    width: 200,
  };
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });
  const [loading, setLoading] = useState(true);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState('Loading demo...');
  const [demoData, setDemoData] = useState<DemoSteps[]>([]);

  useEffect(() => {
    const fetchDemoData = async () => {
      if (id && loading) {
        try {
          // Check cache first
          const cachedData = cacheService.getCache<any>(`demo_${id}`);
          
          if (cachedData) {
            const firstStep = cachedData.demoStep?.[0];
            if (firstStep) {
              setDemoData([firstStep]);
              setInitialLoading(false);
              
              // Preload first image
              if (firstStep.media_url) {
                cacheService.preloadImage(firstStep.media_url).catch(() => {});
              }
            }

            // Load remaining steps
            const remainingSteps = cachedData.demoStep?.slice(1) || [];
            setLoadingProgress('Loading additional content...');
            
            // Load remaining steps in chunks
            const chunkSize = 3;
            for (let i = 0; i < remainingSteps.length; i += chunkSize) {
              const chunk = remainingSteps.slice(i, i + chunkSize);
              setLoadingProgress(`Loading steps ${i + 1} to ${Math.min(i + chunkSize, remainingSteps.length)}...`);
              setDemoData(prev => [...prev, ...chunk]);
              
              // Preload images for this chunk
              chunk.forEach((step: DemoSteps) => {
                if (step.media_url) {
                  cacheService.preloadImage(step.media_url).catch(() => {});
                }
              });
              
              await new Promise(resolve => setTimeout(resolve, 100));
            }
          } else {
            // Fetch from API if not in cache
            const response = await axios.get(`https://apidev.happydemo.io/${id}`);
            
            // Cache the response
            cacheService.setCache(`demo_${id}`, response.data);
            
            // Set first step immediately
            const firstStep = response.data.demoStep?.[0];
            if (firstStep) {
              setDemoData([firstStep]);
              setInitialLoading(false);
              
              if (firstStep.media_url) {
                cacheService.preloadImage(firstStep.media_url).catch(() => {});
              }
            }
            
            // Load remaining steps
            const remainingSteps = response.data.demoStep?.slice(1) || [];
            setLoadingProgress('Loading additional content...');
            
            // Load remaining steps in chunks
            const chunkSize = 3;
            for (let i = 0; i < remainingSteps.length; i += chunkSize) {
              const chunk = remainingSteps.slice(i, i + chunkSize);
              setLoadingProgress(`Loading steps ${i + 1} to ${Math.min(i + chunkSize, remainingSteps.length)}...`);
              setDemoData(prev => [...prev, ...chunk]);
              
              // Preload images for this chunk
              chunk.forEach((step: DemoSteps) => {
                if (step.media_url) {
                  cacheService.preloadImage(step.media_url).catch(() => {});
                }
              });
              
              await new Promise(resolve => setTimeout(resolve, 100));
            }
          }
          
          setLoading(false);
        } catch (error) {
          console.error('Error fetching demo data:', error);
          setLoading(false);
        }
      }
    };

    fetchDemoData();
  }, [id]);

  const setActiveHotSpotCoordinates = async () => {
    const imgElement = document.querySelector('.carousel-item.active img');
    if (imgElement) {
      console.log(JSON.stringify(imgElement.getBoundingClientRect()));
      const { width, height } = imgElement.getBoundingClientRect();
      console.log('active index>>' + activeIndex);
      try {
        const data: any = demoData[activeIndex];
        const tooltipX = data.x_coordinate * (width / data.screen_width);
        const tooltipY = data.y_coordinate * (height / data.screen_height);
        console.log('translateX>>>' + (tooltipX - tooltipCordinates.x));
        console.log('translateY>>>' + (tooltipY - tooltipCordinates.y));

        setHotspotTranslate({
          translateX: tooltipX - tooltipCordinates.x,
          translateY: tooltipY - tooltipCordinates.y,
        });

        setTooltipCordinates({ x: tooltipX, y: tooltipY });
        let y = 0;
        let arrowY = 0;
        if (tooltipY + (tooltipBoxDimension.hight + 40) < height) {
          y = tooltipY + 40;
          arrowY = tooltipY + 30;
          setAfterArrow(false);
        } else {
          y = tooltipY - (tooltipBoxDimension.hight + 20);
          arrowY = tooltipY - 20;
          setAfterArrow(true);
        }
        let x = tooltipX;
        if (tooltipX < tooltipBoxDimension.hight) {
          x = 0;
        } else if (tooltipX + tooltipBoxDimension.width < width) {
          x = tooltipX - tooltipBoxDimension.hight;
        } else {
          x = width - tooltipBoxDimension.width;
        }
        setShowBox(true);

        setBoxPosition({ x, y });
        setArrowPosition({ x: tooltipX, y: arrowY });
      } catch (err) {
        console.log(err);
      }
    }
  };

  const handleImageLoad = (
    index: number,
    event: React.SyntheticEvent<HTMLImageElement, Event>
  ) => {
    if (index == 0) {
      setActiveHotSpotCoordinates();
      setHotSpot(true);
    }
  };

  function debounce<T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): T {
    let timer: ReturnType<typeof setTimeout> | undefined;

    return function (
      this: ThisParameterType<T>,
      ...args: Parameters<T>
    ): ReturnType<T> {
      clearTimeout(timer);
      timer = setTimeout(() => {
        func.apply(this, args);
      }, delay) as ReturnType<typeof setTimeout>;
      return undefined as any;
    } as T;
  }

  useEffect(() => {
    const handleResize = debounce(async () => {
      console.log('window resize>>>');
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }, 600);

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    setActiveHotSpotCoordinates();
  }, [windowSize]);
  // if(demoStepsDetails?.step === undefined) return;

  const handlePrev = () => {
    setActiveIndex((prevIndex: any) => Math.max(prevIndex - 1, 0));
  };

  const handleNext = () => {
    setActiveIndex((prevIndex: any) =>
      Math.min(prevIndex + 1, demoData.length - 1)
    );
  };

  const handleSelect = (selectedIndex: number) => {
    setActiveIndex(selectedIndex);
  };

  const handleSlide = (index: number, event: any) => {
    setActiveHotSpotCoordinates();
  };

  const rgbaColor = (color: { r: number; g: number; b: number; a: number }) => {
    return `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a})`;
  };

  return (
    <Carousel
      onSlide={handleSlide}
      interval={null}
      controls={false}
      fade
      activeIndex={activeIndex}
      onSelect={handleSelect}
    >
      {initialLoading ? (
        <Loading type="skeleton" />
      ) : loading ? (
        <Loading type="progress" text={loadingProgress} progress={demoData.length > 0 ? (demoData.length / (demoData.length + 3)) * 100 : 0} />
      ) : demoData.length > 0 ? (
        demoData.map((data: DemoSteps, index: number) => (
          <Carousel.Item key={index}>
            <img
              id={'' + index}
              className="d-block w-100"
              src={data.media_url}
              alt={`Slide ${index + 1}`}
              style={{ height: '100%' }}
              onLoad={(event) => handleImageLoad(index, event)}
            />

            {isHotSpotSet && (
              <div
                className="hotspot"
                style={{
                  left: tooltipCordinates.x,
                  top: tooltipCordinates.y,
                  backgroundColor: data.backgroundColor
                    ? rgbaColor(data.backgroundColor)
                    : '#ff6d00',
                }}
              />
            )}
            {showBox && (
              <>
                {isAfterArrow && (
                  <div
                    className="arrowafter"
                    style={{ left: arrowPosition.x + 10, top: arrowPosition.y }}
                  ></div>
                )}
                {!isAfterArrow && (
                  <div
                    className="arrowbefore"
                    style={{ left: arrowPosition.x + 10, top: arrowPosition.y }}
                  ></div>
                )}
                <div
                  className="box"
                  style={{
                    left: boxPosition.x,
                    top: boxPosition.y,
                    backgroundColor: data.backgroundColor
                      ? rgbaColor(data.backgroundColor)
                      : '#ff6d00',
                  }}
                >
                  <div className="d-flex justify-content-left mt-2 mb-2">
                    <p className="badge">
                      {data.element_content
                        ? `click on ${data.element_content}`
                        : 'click here'}
                    </p>
                  </div>
                  <div className="d-flex">
                    <div className="d-flex justify-content-left">
                      <span className="badge">
                        {activeIndex + 1} of {demoData.length}
                      </span>
                    </div>
                    <div
                      className="d-flex justify-content-end"
                      style={{ marginRight: '5px' }}
                    >
                      <ButtonGroup className="gap-2">
                        {activeIndex > 0 && (
                          <Button
                            onClick={handlePrev}
                            className="border btn-sm"
                            width="auto"
                            variant="white"
                          >
                            Previous
                          </Button>
                        )}
                        {activeIndex < demoData.length - 1 && (
                          <Button
                            onClick={handleNext}
                            className="border btn-sm"
                            width="auto"
                            variant="white"
                          >
                            Next
                          </Button>
                        )}
                      </ButtonGroup>
                    </div>
                  </div>
                </div>
              </>
            )}
          </Carousel.Item>
        ))
      ) : (
        <div className={styles['noContent']}>
          <p>No content available</p>
        </div>
      )}
    </Carousel>
  );
}

export default ItemSwipe;
