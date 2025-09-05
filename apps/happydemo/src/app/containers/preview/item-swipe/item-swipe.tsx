import { useEffect, useState } from 'react';
import styles from './item-swipe.module.scss';
import { Coordinate, DemoSteps } from '@api-sdk';
import { ButtonGroup, Carousel } from 'react-bootstrap';
import './item.css';
import { Button } from '@hd/ui-components';
import { useAppSelector } from '../../../store/hooks';
/* eslint-disable-next-line */
export interface ItemSwipeProps { }

export function ItemSwipe(props: ItemSwipeProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [tooltipCordinates, setTooltipCordinates] = useState<Coordinate>({
    x: 0,
    y: 0,
  });
  const [demoData, setDemoData] = useState<DemoSteps[]>([]);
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
  const demoStepsDetails = useAppSelector(
    (state) => state.demoReducer.demoByStepResponse
  );
  useEffect(() => {
    if (demoStepsDetails) {
      setDemoData(demoStepsDetails?.demoStep);
    }
    console.log('props.newData', demoStepsDetails);
  }, [demoStepsDetails]);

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
      {demoData ? (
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
        <div style={{ height: '100px' }}>No any image</div>
      )}
    </Carousel>
  );
}

export default ItemSwipe;
