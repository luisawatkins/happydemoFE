import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import styles from './share-showcase.module.scss';
import {
  Button,
  Card,
  Col,
  Container,
  Div,
  H2,
  H3,
  H4,
  H5,
  H6,
  Image,
  Row,
  SkeletonWrapper,
  TextInput,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  useToast,
} from '@hd/ui-components';
import { Dropdown, Modal } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faArrowRight,
  faCompress,
  faExpand,
} from '@fortawesome/free-solid-svg-icons';
import ImageSlideshow from '../share-showcase/image-slideshow/image-slideshow'

export interface ShowcaseData {
  id: string;
  name: string;
  category: string;
  created_at: string;
  updated_at: string;
  demos: any[];
}

export function ShareShowcase() {
  const { toast } = useToast();
  const { id } = useParams();
  const navigation = useNavigate();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [copyText, setCopyText] = useState<string>('');
  const [copyTextShow, setCopyTextShow] = useState<boolean>(false);
  const [copyEmbedText, setCopyEmbedText] = useState<string>('');
  const [copyEmbedTextShow, setCopyEmbedTextShow] = useState<boolean>(false);
  const [showSearch, setShowSearch] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showcaseData, setShowcaseData] = useState<ShowcaseData | null>(null);
  const [selectedDemoId, setSelectedDemoId] = useState<string | null>(null);
  const [selectedDemoData, setSelectedDemoData] = useState<any>(null);
  const [deleteDemo, setDeleteDemo] = useState<any>({
    id: '',
    showDeleteModal: false,
  });

  // Fetch showcase data
  useEffect(() => {
    const fetchShowcaseData = async () => {
      if (!id) return;

      try {
        setIsLoading(true);
        // Use the provided API endpoint
        const response = await axios.get(`https://apidev.happydemo.io/showcase/demos/${id}`);
        setShowcaseData(response.data.showcase);

        // Select the first demo by default if one exists
        if (response.data.showcase.demos && response.data.showcase.demos.length > 0) {
          setSelectedDemoId(response.data.showcase.demos[0].demo.id);
          setSelectedDemoData(response.data.showcase.demos[0]);
        }

        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching showcase data:', error);
        toast({
          variant: 'destructive',
          title: 'Failed to load showcase data',
          duration: 2000
        });
        setIsLoading(false);
      }
    };

    fetchShowcaseData();
  }, [id, toast]);

  // Set up copying URLs for the share modal
  useEffect(() => {
    if (id) {
      setCopyText(`${window.location.origin}/showcase/shared-showcase/${id}`);
      setCopyEmbedText(`<div style="position: relative; padding-bottom: calc(49.020833333333336% + 42px); height: 0;"><iframe src=${window.location.origin}/demo/shared-showcase/${id} title="Demo Showcase" allow="clipboard-write" frameborder="0" webkitallowfullscreen="true" mozallowfullscreen="true" allowfullscreen style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"></iframe></div>`);
    }
  }, [id]);

  const handleShowSearch = () => {
    setShowSearch(!showSearch);
  };

  const handleBack = () => {
    navigation('/showcases');
  };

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
    // Not implemented - would be handled by ImageSlideshow
  };

  const handlePrev = () => {
    // Not implemented - would be handled by ImageSlideshow
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const handleShare = () => {
    setShowModal(true);
  };

  const handleCopyEmbedText = () => {
    setCopyEmbedTextShow(true);
    navigator.clipboard.writeText(copyEmbedText);
    setTimeout(() => {
      setShowModal(false);
      setCopyEmbedTextShow(false);
    }, 2000);
  };

  const handleCopy = () => {
    setCopyTextShow(true);
    navigator.clipboard.writeText(copyText);
    setTimeout(() => {
      setShowModal(false);
      setCopyTextShow(false);
    }, 2000);
  };

  const handleDemoSelection = (demoId: string) => {
    if (!showcaseData) return;

    setSelectedDemoId(demoId);

    // Find the selected demo data
    const selectedDemo = showcaseData.demos.find(demo => demo.demo.id === demoId);
    if (selectedDemo) {
      setSelectedDemoData(selectedDemo);
    }
  };

  return (
    <div className={styles['container']}>
      {!isFullscreen && (
        <Div className="header">
          {/* <Div className="leftside">
            <Button variant="primary" width="auto" onClick={handleBack}>
              <Image src="./assets/icons/back.svg" className="edit" /> Back
            </Button>
          </Div> */}
          <Button
            variant="primary"
            width="auto"
            onClick={handleCopy}
            className="d-flex flex-row align-items-center gap-2"
          >
            {copyTextShow ? 'Copied' : 'Copy Link'}
          </Button>
        </Div>
      )}
      <Div className="mainDiv">
        {!isFullscreen && (
          <Div className="leftSide">
            <div className="d-flex flex-column gap-2 mb-3">
              {showcaseData?.demos && showcaseData.demos.length > 0 ? (
                showcaseData.demos.map((demo) => (
                  <div
                    className={`d-flex cursor-pointer flex-row justify-content-between align-items-center bg-[#F5F4F1] rounded p-2 border ${selectedDemoId === demo.demo.id ? 'border-[#FF6D00]' : 'border-[#CCCBC8]'}`}
                    key={demo.demo.id}
                    onClick={() => handleDemoSelection(demo.demo.id)}
                  >
                    <div className="d-flex flex-row gap-2 align-items-center">
                      <Image src="../assets/icons/Frame123.svg" />
                      <H5 className={`${selectedDemoId === demo.demo.id ? 'text-[#FF6D00]' : ''} text-medium`}>
                        {demo.demo.title}
                      </H5>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center p-3">
                  <H5>No demos available</H5>
                </div>
              )}
            </div>
          </Div>
        )}
        <Div className={isFullscreen ? "rightSide !w-full" : "rightSide"}>
          <Container>
            <Row>
              {selectedDemoData ? (
                <Col sm={12} className="imageView">
                  <div className={`zoomed-div`}>
                    <Row className="headerNew">
                      <Col className="d-flex align-items-center justify-content-between px-2">
                        <div className="d-flex align-items-center gap-3 flex-row">
                          <div className="dot1"></div>
                          <div className="dot2"></div>
                          <div className="dot3"></div>
                          <FontAwesomeIcon
                            icon={faArrowLeft}
                            onClick={handlePrev}
                          />
                          <FontAwesomeIcon
                            icon={faArrowRight}
                            onClick={handleNext}
                          />
                        </div>
                        <div className="demoStepsDetailsTitle">
                          <H6>{selectedDemoData.demo.title}</H6>
                        </div>
                        <Button
                          variant="white"
                          width="auto"
                          onClick={handleFullscreen}
                        >
                          {isFullscreen ? (
                            <FontAwesomeIcon icon={faCompress} />
                          ) : (
                            <FontAwesomeIcon icon={faExpand} />
                          )}
                        </Button>
                      </Col>
                    </Row>
                    <Row className="custom-container">
                      {isLoading ? (
                        <SkeletonWrapper width={'100%'} height={'500px'} />
                      ) : (
                        <ImageSlideshow
                          key={selectedDemoId}
                          slides={selectedDemoData.demoStep}
                          blurRegions={selectedDemoData.blur || []}
                        />
                      )}
                    </Row>
                  </div>
                </Col>
              ) : (
                <Col sm="10">
                  <Card className="doData">
                    <H2>
                      {isLoading ? (
                        "Loading showcase data..."
                      ) : (
                        "Please select a demo to view from the list."
                      )}
                    </H2>
                  </Card>
                </Col>
              )}
            </Row>
          </Container>
        </Div>
      </Div>

      <Modal
        show={showModal}
        onHide={closeModal}
        centered
        className={styles['ValidateModal']}
        size="lg"
      >
        <Modal.Header className="d-flex justify-content-between align-items-center">
          <H3>Share Showcase</H3>
        </Modal.Header>
        <Modal.Body>
          <Container>
            <Row>
              <Col sm="12" className="mb-3">
                <H5>Share Link</H5>
                <div className="d-flex justify-content-between align-items-center border p-2 rounded">
                  <p className="m-0 text-truncate">{copyText}</p>
                  <Button variant="primary" width="auto" onClick={handleCopy}>
                    {copyTextShow ? 'Copied!' : 'Copy Link'}
                  </Button>
                </div>
              </Col>
              <Col sm="12">
                <H5>Embed Code</H5>
                <div className="d-flex justify-content-between align-items-center border p-2 rounded">
                  <p className="m-0 text-truncate">{copyEmbedText.substring(0, 50)}...</p>
                  <Button variant="primary" width="auto" onClick={handleCopyEmbedText}>
                    {copyEmbedTextShow ? 'Copied!' : 'Copy Code'}
                  </Button>
                </div>
              </Col>
            </Row>
          </Container>
        </Modal.Body>
        <Modal.Footer>
          <Button width="auto" variant="secondary" onClick={closeModal}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default ShareShowcase;
