/* eslint-disable react-hooks/exhaustive-deps */
import styles from './share-demo.module.scss';
import {
  Button,
  Col,
  Container,
  Div,
  H3,
  H4,
  H5,
  H6,
  Image,
  P,
  Row,
  SkeletonWrapper,
  TitleCard,
} from '@hd/ui-components';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { DateUtils } from '@api-sdk';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faExpand,
  faCompress,
  faArrowRight,
  faArrowLeft,
} from '@fortawesome/free-solid-svg-icons';
import ItemSwipe from './item-swipe/item-swipe';
import axios from 'axios';
import ImageSlideshow from './image-slideshow/image-slideshow';
import { useAuth } from '../auth-scree/auth-provider/AuthProvider';
import { ChevronLeft, ChevronRight, ArrowUpRight, X } from 'lucide-react';

/* eslint-disable-next-line */
export interface ShareDemoProps { }

export function ShareDemo(props: ShareDemoProps) {
  const { id } = useParams();
  const { session } = useAuth();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [copyText, setCopyText] = useState<string>('');
  const [copyTextShow, setCopyTextShow] = useState<boolean>(false);
  const [showVideo, setShowVideo] = useState(false);
  const [isSlideshowCompleted, setIsSlideshowCompleted] = useState(false);
  const [demoData, setDemoData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [customization, setCustomization] = useState<any>(null);

  // useEffect(() => {
  //   const fetchData = async () => {
  //     if (id && loading) {
  //       try {

  //         const demoResponse = await axios.get(`https://apidev.happydemo.io/${id}`);
  //         setDemoData(demoResponse.data);

  //         const workspaceId = demoResponse?.data?.demo?.workspace_id;
  //         if (workspaceId) {
  //           const customResponse = await axios.get(
  //             `https://apidev.happydemo.io/api/secure/user/public/custom/${workspaceId}`
  //           );
  //           setCustomization(customResponse.data.result);

  //           if (customResponse.data.result.favicon_logo_url) {
  //             const link = document.querySelector("link[rel*='icon']") as HTMLLinkElement || document.createElement('link');
  //             link.type = 'image/x-icon';
  //             link.rel = 'shortcut icon';
  //             link.href = customResponse.data.result.favicon_logo_url;
  //             document.getElementsByTagName('head')[0].appendChild(link);
  //           }

  //           if (customResponse.data.result.favicon_title) {
  //             document.title = customResponse.data.result.favicon_title;
  //           }
  //         }

  //         const analyticsResponse = await axios.post(
  //           'https://apidev.happydemo.io/api/secure/user/analytics',
  //           { demoId: id },
  //           {
  //             headers: {
  //               'Authorization': `Bearer ${session?.access_token}`
  //             }
  //           }
  //         );
  //         setAnalyticsData(analyticsResponse.data.data);

  //         setLoading(false);
  //       } catch (error) {
  //         console.error('Error fetching data:', error);
  //         setLoading(false);
  //       }
  //     }
  //   };

  //   fetchData();
  // }, [id, loading, session?.access_token]);

  const hasFetched = useRef(false);
  useEffect(() => {
  const fetchData = async () => {
    if (!id || !loading || hasFetched.current) return; // ✅ prevent multiple calls
    hasFetched.current = true;

    try {
      const demoResponse = await axios.get(`https://apidev.happydemo.io/${id}`);
      setDemoData(demoResponse.data);

      const workspaceId = demoResponse?.data?.demo?.workspace_id;
      if (workspaceId) {
        const customResponse = await axios.get(
          `https://apidev.happydemo.io/api/secure/user/public/custom/${workspaceId}`
        );
        setCustomization(customResponse.data.result);

        if (customResponse.data.result.favicon_logo_url) {
          const link =
            (document.querySelector("link[rel*='icon']") as HTMLLinkElement) ||
            document.createElement("link");
          link.type = "image/x-icon";
          link.rel = "shortcut icon";
          link.href = customResponse.data.result.favicon_logo_url;
          document.getElementsByTagName("head")[0].appendChild(link);
        }

        if (customResponse.data.result.favicon_title) {
          document.title = customResponse.data.result.favicon_title;
        }
      }

      const analyticsResponse = await axios.post(
        "https://apidev.happydemo.io/api/secure/user/analytics",
        { demoId: id },
        {
          headers: {
            Authorization: `Bearer ${session?.access_token}`,
          },
        }
      );
      setAnalyticsData(analyticsResponse.data.data);

      setLoading(false);
    } catch (error) {
      console.error("Error fetching data:", error);
      setLoading(false);
    }
  };

  fetchData();
}, [id, loading, session?.access_token]);

  useEffect(() => {
    if (id) {
      setCopyText(`${window.location.origin}/demo/shared-demo/${id}`);
    }
  }, [id]);

  const handleFullscreen = () => {
    const element = document.documentElement;
    if (!isFullscreen) {
      if (element.requestFullscreen) {
        element.requestFullscreen();
      }
    } else if (document.fullscreenElement) {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
    setIsFullscreen(!isFullscreen);
  };

  const handleNext = () => {
    if (demoData && demoData.demoStep) {
      setActiveIndex((prevIndex) =>
        Math.min(prevIndex + 1, demoData.demoStep.length - 1)
      );
    }
  };

  const handlePrev = () => {
    if (demoData && demoData.demoStep) {
      setActiveIndex((prevIndex) => Math.max(prevIndex - 1, 0));
    }
  };

  const handleCopy = () => {
    setCopyTextShow(true);
    navigator.clipboard.writeText(copyText);
    setTimeout(() => {
      setCopyTextShow(false);
    }, 2000);
  };

  const handleNavigateToHappydemo = () => {
    window.open(customization?.link || 'https://happydemo.io/', '_blank');
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  return (
    <Div className={`${styles['Previewcontainer']} ${isFullscreen ? 'fullscreenPreviewContainer' : ''}`}
    >

      {!isFullscreen && (
        <Div className="header">
          <Div className="leftside">
            {customization?.logo_url && (
              <Image
                src={customization.logo_url}
                alt="Logo"
                className="custom-logo"
              />
            )}
          </Div>
          <H6 className='font-semibold'>{demoData?.demo?.title}</H6>
          <Div className="rightside">
            <Button
              width="auto"
              onClick={handleNavigateToHappydemo}
              style={{
                backgroundColor: customization?.background_color
                  ? `rgba(${customization.background_color.r}, ${customization.background_color.g}, ${customization.background_color.b}, 1)`
                  : undefined,
                color: customization?.text_color
                  ? `rgba(${customization.text_color.r}, ${customization.text_color.g}, ${customization.text_color.b}, 1)`
                  : undefined,
                border: 'none'
              }}
            >
              {customization?.button_text || 'Visit Happydemo'}
            </Button>
          </Div>
        </Div>
      )}

      <Container>
        <Row className="justify-content-center overflow-hidden">
          <Col sm={isFullscreen ? '12' : '10'} className="imageView mb-4">
            <div className={`zoomed-div mb-3 ${isFullscreen ? 'fullscreen' : ''}`}>
              <Row className="headerNew">
                <Col className="d-flex align-items-center justify-content-between">
                  <div className='p-2 pe-2 px-3 align-items-center justify-content-between d-flex w-full'>
                    <div className="d-flex align-items-center gap-2 flex-row">
                      <div className="dot1"></div>
                      <div className="dot2"></div>
                      <div className="dot3"></div>
                      <FontAwesomeIcon icon={faArrowLeft} onClick={handlePrev} />
                      <FontAwesomeIcon icon={faArrowRight} onClick={handleNext} />
                    </div>
                    <div className="demoStepsDetailsTitle">
                      <H6>{demoData?.demo?.title}</H6>
                    </div>
                    <Button
                      variant="white"
                      className='!h-[30px] !w-[30px] !leading-[10px] !p-0'
                      onClick={handleFullscreen}
                    >
                      {isFullscreen ? (
                        <FontAwesomeIcon icon={faCompress} />
                      ) : (
                        <FontAwesomeIcon icon={faExpand} />
                      )}
                    </Button>
                  </div>
                </Col>
              </Row>
              <Row className="custom-container">
                {loading ? (
                  <SkeletonWrapper width={'100%'} height={'500px'} />
                ) : demoData &&
                  demoData.demoTitle &&
                  demoData.subTitle &&
                  demoData.buttonText &&
                  !showVideo ? (
                  <TitleCard
                    buttonText={demoData.buttonText}
                    subTitle={demoData.subTitle}
                    title={demoData.demoTitle}
                    backgroundColor={demoData.buttonBackgroundColor}
                    color={demoData.buttonTextColor}
                    onClick={() => setShowVideo(true)}
                  />
                ) : (
                  <ImageSlideshow
                    analyticsData={analyticsData}
                    onSlideshowComplete={() => setIsSlideshowCompleted(true)}
                  />
                )}
              </Row>
            </div>
          </Col>

        </Row>
      </Container>
    </Div>
  );
}

export default ShareDemo;
