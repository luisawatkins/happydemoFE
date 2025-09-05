import styles from './share-demo.module.scss';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { DateUtils } from '@api-sdk';
// import { getDemoStep, getDemoStepByToken } from '../../../../store/demo/actions';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faExpand, faCompress, faArrowRight, faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { Button, Col, Container, Div, H3, H6, Image, P, Row, SkeletonWrapper } from '@hd/ui-components';
import ItemSwipe from '../item-swipe/item-swipe';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useAuth } from '../../auth-scree/auth-provider/AuthProvider';
/* eslint-disable-next-line */
export interface ShareDemoProps { }

export function ShareDemo(props: ShareDemoProps) {
  const { name } = useParams();
  const { session } = useAuth();
  const dispatch = useAppDispatch();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const userProfile = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );
  const demoStepsDetails = useAppSelector(
    (state) => state.demoReducer.demoByStepResponse
  );
  const loading = useAppSelector(
    (state) => state.demoReducer.demoByStepLoading
  );

  // if ( (!demoStepsDetails ) &&
  // !loading &&
  // name) {
  //   dispatch(getDemoStepByToken(name,session.access_token));
  // }
  useEffect(() => {
    console.log('demoStepsDetails', demoStepsDetails)
  }, [userProfile, demoStepsDetails]);


  useEffect(() => {
    const handleKeyPress = (event: any) => {
      if (event.key === 'Escape') {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        }
      }
      setIsFullscreen(!isFullscreen);
    };
    document.addEventListener('keydown', handleKeyPress);

    return () => {
      document.removeEventListener('keydown', handleKeyPress);
    };
  }, []);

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
    if (demoStepsDetails && demoStepsDetails.steps) {
      setActiveIndex((prevIndex: any) => Math.min(prevIndex + 1, demoStepsDetails.steps.length - 1));
    }
  };


  const handlePrev = () => {
    if (demoStepsDetails && demoStepsDetails.steps) {
      setActiveIndex((prevIndex: any) => Math.max(prevIndex - 1, 0));
    }
  };


  return (
    <Div className={styles['Previewcontainer']}>
      <Container>
        <Row className='justify-content-center'>
          <Col sm={isFullscreen ? '12' : '10'} className='imageView'>
            <div className={`zoomed-div ${isFullscreen ? 'fullscreen' : ''}`}>
              <Row className="headerNew">
                <Col className="d-flex align-items-center justify-content-between px-2">
                  <div className='d-flex align-items-center gap-3 flex-row'>
                    <div className='dot1'></div>
                    <div className='dot2'></div>
                    <div className='dot3'></div>
                    <FontAwesomeIcon icon={faArrowLeft} onClick={handlePrev} />
                    <FontAwesomeIcon icon={faArrowRight} onClick={handleNext} />
                  </div>
                  <div className='demoStepsDetailsTitle'>
                    <H6>{demoStepsDetails?.demo?.title}</H6>
                  </div>
                  <Button variant="none" width='auto' onClick={handleFullscreen}>
                    {isFullscreen ? <FontAwesomeIcon icon={faCompress} /> : <FontAwesomeIcon icon={faExpand} />}
                  </Button>
                </Col>
              </Row>
              <Row className="custom-container">
                {loading ? <SkeletonWrapper width={'100%'} height={'500px'} /> : <ItemSwipe />}
              </Row>
            </div>
          </Col>
        </Row>
      </Container>
    </Div>
  );
}

export default ShareDemo;
