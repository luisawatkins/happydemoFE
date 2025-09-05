/* eslint-disable react-hooks/exhaustive-deps */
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
import styles from './create-showcase.module.scss';
import { Dropdown, Modal } from 'react-bootstrap';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../auth-scree/auth-provider/AuthProvider';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  addDemoToShowcase,
  deleteShowcaseDemo,
  fetchGetAllDemoDetails,
  fetchGetShowcaseDetails,
} from '../../../store/showcase/actions';
import {
  saveAddDemoToShowcase,
  saveDeleteShowcaseDemo,
  setAddDemoToShowcaseError,
  setDeleteShowcaseDemoError,
} from '../../../store/showcase/reducer';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faArrowRight,
  faCompress,
  faExpand,
} from '@fortawesome/free-solid-svg-icons';
import {
  FetchDemoByStep,
  FetchSharedDemoByStep,
} from '../../../store/demo/actions';
import ImageSlideshow from '../../preview/image-slideshow/image-slideshow';
import FeatureGate from '../../featureGate/featureGate';
import { FaRegCopy } from 'react-icons/fa';

/* eslint-disable-next-line */
export interface CreateShowcaseProps { }

export function CreateShowcase(props: CreateShowcaseProps) {
  const role = localStorage.getItem('WSrole');
  const { session } = useAuth();
  const { toast } = useToast();
  const { id } = useParams();
  const navigation = useNavigate();
  const dispatch = useAppDispatch();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [copyText, setCopyText] = useState<string>('');
  const [copyTextShow, setCopyTextShow] = useState<boolean>(false);
  const [copyEmbedText, setCopyEmbedText] = useState<string>('');
  const [copyEmbedTextShow, setCopyEmbedTextShow] = useState<boolean>(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showcaseName, setShowcaseName] = useState();
  const [deleteDemo, setDeleteDemo] = useState<any>({
    id: '',
    index: null,
    prevId: null,
    nextId: null,
    showDeleteModal: false,
  });

  const getShowcaseDetailsError = useAppSelector(
    (state) => state.showcaseReducer.getShowcaseDetailsError
  );
  const getShowcaseDetailsLoading = useAppSelector(
    (state) => state.showcaseReducer.getShowcaseDetailsLoading
  );
  const getShowcaseDetailsResponse = useAppSelector(
    (state) => state.showcaseReducer.getShowcaseDetailsResponse
  );
  const [shareTab, setShareTab] = useState<'embed' | 'export' | 'personalized'>(
    'embed'
  );
  const [getNextDemoId, setGetNextDemoId] = useState<string>('');
  const getAccessToken = (): string => {
    if (session?.access_token) {
      return session.access_token;
    }

    // Try to get from localStorage as fallback
    const localToken = localStorage.getItem('access_token');
    if (localToken) {
      return localToken;
    }

    return '';
  };

  useEffect(() => {
    if (getShowcaseDetailsResponse && !demoStepsDetails) {
      if (
        getShowcaseDetailsResponse &&
        getShowcaseDetailsResponse.demos &&
        getShowcaseDetailsResponse.demos.length > 0
      ) {
        try {
          const accessToken = getAccessToken();

          dispatch(
            FetchDemoByStep(
              getShowcaseDetailsResponse?.demos[0]?.id,
              accessToken
            )
          );
        } catch (error) {
          console.log(error);
        }
      }
    }
  }, [getShowcaseDetailsResponse]);

  const getAllDemoDetailsError = useAppSelector(
    (state) => state.showcaseReducer.getAllDemoDetailsError
  );
  const getAllDemoDetailsLoading = useAppSelector(
    (state) => state.showcaseReducer.getAllDemoDetailsLoading
  );
  const getAllDemoDetailsResponse = useAppSelector(
    (state) => state.showcaseReducer.getAllDemoDetailsResponse
  );
  const getUserDetailsResponse = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );
  const addDemoToShowcaseError = useAppSelector(
    (state: any) => state.showcaseReducer.addDemoToShowcaseError
  );
  const addDemoToShowcaseLoading = useAppSelector(
    (state) => state.showcaseReducer.addDemoToShowcaseLoading
  );
  const addDemoToShowcaseResponse = useAppSelector(
    (state) => state.showcaseReducer.addDemoToShowcaseResponse
  );
  const demoStepsDetails = useAppSelector(
    (state) => state.demoReducer.demoByStepResponse
  );
  const loading = useAppSelector(
    (state) => state.demoReducer.demoByStepLoading
  );
  const deleteShowcaseDemoError = useAppSelector(
    (state: any) => state.showcaseReducer.deleteShowcaseDemoError
  );
  const deleteShowcaseDemoLoading = useAppSelector(
    (state) => state.showcaseReducer.deleteShowcaseDemoLoading
  );
  const deleteShowcaseDemoResponse = useAppSelector(
    (state) => state.showcaseReducer.deleteShowcaseDemoResponse
  );
  const allShowCaseResponse = useAppSelector(
    (state: any) => state.showcaseReducer.allShowCaseResponse
  );

  if (
    (!getShowcaseDetailsResponse || getShowcaseDetailsResponse.id !== id) &&
    !getShowcaseDetailsLoading &&
    id
  ) {
    dispatch(fetchGetShowcaseDetails(id, session.access_token));
  }
  useEffect(() => {
    if (
      !getAllDemoDetailsLoading &&
      !getAllDemoDetailsError &&
      !getAllDemoDetailsResponse &&
      session &&
      getUserDetailsResponse.defaultWorkspace &&
      getUserDetailsResponse.defaultWorkspace.id
    ) {
      dispatch(
        fetchGetAllDemoDetails(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token
        )
      );
    }

    if (
      (addDemoToShowcaseResponse || addDemoToShowcaseError) &&
      !addDemoToShowcaseLoading &&
      id
    ) {
      setShowSearch(false);
      if (addDemoToShowcaseResponse && !addDemoToShowcaseError) {
        dispatch(fetchGetShowcaseDetails(id, session.access_token));
        toast({
          variant: 'default',
          title: 'Demo has been added to showcase successfully!',
          duration: 2000
        });
        dispatch(saveAddDemoToShowcase(null as any));
      }
      if (addDemoToShowcaseError) {
        dispatch(setAddDemoToShowcaseError(null as any));
        toast({
          variant: 'destructive',
          title: addDemoToShowcaseError,
          duration: 2000
        });
      }
    }

    if (
      (deleteShowcaseDemoResponse || deleteShowcaseDemoError) &&
      !deleteShowcaseDemoLoading &&
      id
    ) {
      setDeleteDemo({
        id: '',
        showDeleteModal: false,
      });
      if (deleteShowcaseDemoResponse && !deleteShowcaseDemoError) {
        dispatch(fetchGetShowcaseDetails(id, session.access_token));
        toast({
          variant: 'default',
          title: 'Demo has been removed from showcase successfully!',
          duration: 2000
        });
        dispatch(saveDeleteShowcaseDemo(null as any));
      }
      if (deleteShowcaseDemoError) {
        dispatch(setDeleteShowcaseDemoError(null as any));
        toast({
          variant: 'destructive',
          title: deleteShowcaseDemoError,
          duration: 2000
        });
      }
    }
  }, [
    id,
    session,
    dispatch,
    getShowcaseDetailsLoading,
    getShowcaseDetailsError,
    getShowcaseDetailsResponse,
    getAllDemoDetailsLoading,
    getAllDemoDetailsError,
    getAllDemoDetailsResponse,
    getUserDetailsResponse,
    addDemoToShowcaseError,
    addDemoToShowcaseLoading,
    addDemoToShowcaseResponse,
    demoStepsDetails,
    deleteShowcaseDemoError,
    deleteShowcaseDemoLoading,
    deleteShowcaseDemoResponse,
  ]);

  const handleShowSearch = () => {
    setShowSearch(!showSearch);
  };

  const handleBack = () => {
    navigation('/showcases');
  };
  const handleEdit = () => {
    navigation(`/preview`);
  };
  const ids = useParams();
  // useEffect(() => {
  //   if (tokanResponse) {
  //     setCopyText(`${window.location.origin}/share-demo/${tokanResponse}`);
  //     setCopyEmbedText(`<div style="position: relative; padding-bottom: calc(49.020833333333336% + 42px); height: 0;"><iframe src=https://${window.location.origin}/share-demo/${tokanResponse} title="Freepik Demo(Copy)" allow="clipboard-write" frameborder="0" webkitallowfullscreen="true" mozallowfullscreen="true" allowfullscreen style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"></iframe></div>`)
  //   }
  // }, [userProfile, demoStepsDetails, tokanResponse]);

  // useEffect(() => {

  //   setCopyText(`${window.location.origin}/share-demo/${ids}`);
  //   setCopyEmbedText(`<div style="position: relative; padding-bottom: calc(49.020833333333336% + 42px); height: 0;"><iframe src=https://${window.location.origin}/share-demo/ title="Freepik Demo(Copy)" allow="clipboard-write" frameborder="0" webkitallowfullscreen="true" mozallowfullscreen="true" allowfullscreen style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"></iframe></div>`)

  // }, [demoStepsDetails]);

  useEffect(() => {
    if (id) {
      setCopyText(`${window.location.origin}/showcase/shared-showcase/${id}`);
      setCopyEmbedText(
        `<div style="position: relative; padding-bottom: calc(49.020833333333336% + 42px); height: 0;"><iframe src=${window.location.origin}/demo/shared-showcase/${id} title="Freepik Demo(Copy)" allow="clipboard-write" frameborder="0" webkitallowfullscreen="true" mozallowfullscreen="true" allowfullscreen style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"></iframe></div>`
      );
    }
  }, [demoStepsDetails]);

  useEffect(() => {
    if (id && getShowcaseDetailsResponse && getShowcaseDetailsResponse.id === id) {
      if (getShowcaseDetailsResponse.demos && getShowcaseDetailsResponse.demos.length > 0) {
        const accessToken = getAccessToken();
        dispatch(
          FetchDemoByStep(
            getShowcaseDetailsResponse.demos[0].id,
            accessToken
          )
        );
      } else {
        dispatch(FetchDemoByStep('', session.access_token));
      }
    }
  }, [id, getShowcaseDetailsResponse, dispatch, session.access_token]);

  // useEffect(() => {
  //   const handleKeyPress = (event: any) => {
  //     console.log('exit event occured>>>>>>>');
  //     if (event.key === 'Escape') {
  //       if (document.exitFullscreen) {
  //         document.exitFullscreen();
  //       }
  //     }
  //     setIsFullscreen(!isFullscreen);
  //   };
  //   document.addEventListener('keydown', handleKeyPress);

  //   return () => {
  //     document.removeEventListener('keydown', handleKeyPress);
  //   };
  // }, []);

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
    // if (demoStepsDetails && demoStepsDetails.steps) {
    //   setActiveIndex((prevIndex: any) => Math.min(prevIndex + 1, demoStepsDetails.steps.length - 1));
    // }
  };

  const handlePrev = () => {
    // if (demoStepsDetails && demoStepsDetails.steps) {
    //   setActiveIndex((prevIndex: any) => Math.max(prevIndex - 1, 0));
    // }
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const handleShare = () => {
    // dispatch(getTokan(name, session.access_token));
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
  // useEffect(() => {
  //   if (id) {
  //     setCopyText(`${window.location.origin}/share-demo/${id}`);
  //   }
  // }, [demoData]);

  const handleCopy = () => {
    setCopyTextShow(true);
    navigator.clipboard.writeText(copyText);
    setTimeout(() => {
      setShowModal(false);
      setCopyTextShow(false);
    }, 2000);
  };

  const handleAddDemo = (demoId: string) => {
    const newVal = {
      demo_ids: [demoId],
    };
    dispatch(addDemoToShowcase(newVal, id, session.access_token));
  };

  const getDemoDetails = (id: any) => {
    if (id) {
      dispatch(FetchDemoByStep(id, session.access_token));
    }
  };

  const getPreviousDemoDetails = (id: any) => {
    if (id) {
      dispatch(FetchDemoByStep(id, session.access_token));
    }
  };

  const handleRemoveDemo = (demoId: any, showcaseId: any) => {
    if (demoId && showcaseId) {
      dispatch(deleteShowcaseDemo(demoId, showcaseId, session.access_token));
    }
  };

  const params = useParams();
  const showcaseId = params['id'];

  useEffect(() => {
    if (
      allShowCaseResponse &&
      allShowCaseResponse.data &&
      Array.isArray(allShowCaseResponse.data)
    ) {
      const matchingShowcase = allShowCaseResponse.data.find(
        (showcase: any) => showcase.id === showcaseId
      );
      if (matchingShowcase) {
        setShowcaseName(matchingShowcase.name);
      }
    }
  }, [allShowCaseResponse, showcaseId]);

  return (
    <div className={styles['container']}>
      {!isFullscreen && (
        <Div className="header">
          <Div className="leftside">
            <Button variant="primary" width="auto" onClick={handleBack}>
              <Image src="./assets/icons/back.svg" className="edit" /> Back
            </Button>
            {showcaseName ? (
              <Button variant="secondary" width="auto">
                {showcaseName}
              </Button>
            ) : (
              <Button variant="secondary" width="auto">
                showcase
              </Button>
            )}
          </Div>
          <Div className="rightside">
            {/* <Dropdown>
              <Dropdown.Toggle variant="success" id="dropdown-basic">
                <Image src="../assets/icons/Menu.svg" />
              </Dropdown.Toggle>

              <Dropdown.Menu>
                <Dropdown.Item>
                  <Image src="../assets/icons/Frame (7).svg" />
                  Duplicate
                </Dropdown.Item>
                <Dropdown.Item>
                  <Image src="../assets/icons/Frame (8).svg" />
                  Move to
                </Dropdown.Item>
                <Dropdown.Item>
                  <Image src="../assets/icons/Frame (9).svg" />
                  Delete
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown> */}
            {/* <Button variant="secondary" width="auto" onClick={handleEdit}>
              <Image
                src="./assets/icons/preview-svgrepo-com 1.svg"
                className="edit"
              />
              Preview
            </Button> */}

            <FeatureGate id="showcase_share">
              {(isEnabled: boolean) => (
                <Button
                  variant="primary"
                  width="auto"
                  onClick={handleShare}
                  disabled={!isEnabled}
                >
                  <Image src="./assets/icons/share icon.svg" className="edit" />{' '}
                  Share
                </Button>
              )}
            </FeatureGate>
          </Div>
          {/* <Button
            variant="primary"
            width="auto"
            onClick={handleCopy}
            className="d-flex flex-row align-items-center gap-2"
          >
            {copyTextShow ? 'Copied' : 'Copy Link'}
          </Button> */}
        </Div>
      )}
      <Div className="mainDiv">
        {!isFullscreen && (
          <Div className="leftSide">
            <div className="d-flex flex-column gap-2 mb-3">
              {getShowcaseDetailsResponse &&
                getShowcaseDetailsResponse.demos &&
                getShowcaseDetailsResponse.demos.length > 0 &&
                getShowcaseDetailsResponse.demos.map(
                  (demo: any, index: number) => (
                    <div
                      className={`d-flex cursor-pointer flex-row justify-content-between align-items-center rounded p-2 ${demoStepsDetails?.demo?.id === demo.id
                        ? styles['activeDemo']
                        : styles['defaultDemo']
                        }`}
                    >
                      <div
                        className="d-flex flex-row gap-2 align-items-center"
                        onClick={() => getDemoDetails(demo.id)}
                      >
                        <Image src="../assets/icons/Frame123.svg" />
                        <H5 className="text-[#FF6D00] text-medium">
                          {demo.title}
                        </H5>
                      </div>
                      {role !== 'Viewer' && (
                        <Image
                          src="../assets/icons/Frame (16).svg"
                          className="cursor-pointer"
                          onClick={() => {
                            const nextDemo = getShowcaseDetailsResponse.demos[index + 1];
                            const prevDemo = getShowcaseDetailsResponse.demos[index - 1];

                            setGetNextDemoId(nextDemo ? nextDemo.id : null);
                            setDeleteDemo({
                              id: demo.id,
                              index,
                              prevId: prevDemo?.id ?? null,
                              nextId: nextDemo?.id ?? null,
                              showDeleteModal: true,
                            });
                          }}
                        />
                      )}
                    </div>
                  )
                )}
            </div>
            {role !== 'Viewer' && (
              <FeatureGate id="showcase_add_demo">
                {(isEnabled: boolean) => (
                  <div
                    className={`add ${!isEnabled
                      ? 'pointer-events-none opacity-50 cursor-not-allowed'
                      : ''
                      }`}
                    onClick={isEnabled ? handleShowSearch : undefined}
                  >
                    <Image
                      className="cursor-not-allowed !important"
                      src="../assets/icons/Frame (17).svg"
                    />
                    Add Demo
                  </div>
                )}
              </FeatureGate>
            )}
          </Div>
        )}
        <Div className={isFullscreen ? 'rightSide !w-full' : 'rightSide'}>
          <Container>
            <Row>
              {getShowcaseDetailsResponse?.demos?.length > 0 && demoStepsDetails ? (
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
                          <H6>{demoStepsDetails?.demo?.title}</H6>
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
                      {loading ? (
                        <SkeletonWrapper width={'100%'} height={'500px'} />
                      ) : (
                        <ImageSlideshow />
                      )}
                    </Row>
                  </div>
                </Col>
              ) : (
                <FeatureGate id="showcase_add_demo">
                  {(isEnabled: boolean) => (
                    <Col sm="10">
                      <Card className="doData">
                        <H2>
                          {getShowcaseDetailsResponse?.demos?.length === 0 ?
                            "This showcase has no demos yet. Add some demos to get started." :
                            "To make a showcase of multiple demos, Search and Add demos."
                          }
                        </H2>
                        {role !== 'Viewer' && (<Button
                          className={`add  
                      disabled:bg-orange-500 disabled:text-white disabled:cursor-not-allowed
                      ${!isEnabled
                              ? 'pointer-events-none opacity-50'
                              : ''
                            }
                    `}
                          variant="purpule"
                          width="auto"
                          onClick={handleShowSearch}
                          disabled={!isEnabled}
                        >
                          <Image src="../assets/icons/Frame (18).svg" />
                          {getShowcaseDetailsResponse?.demos?.length === 0 ? "Add Demo" : "Create Showcase"}
                        </Button>)}
                      </Card>
                    </Col>
                  )}
                </FeatureGate>
              )}
            </Row>
          </Container>
        </Div>
      </Div>

      <Modal
        show={showSearch}
        onClose={handleShowSearch}
        centered
        className={styles['ValidateModal']}
        size="lg"
      >
        <Modal.Header className="d-flex justify-content-between align-items-center">
          <H3>Search demos</H3>
        </Modal.Header>
        <Modal.Body>
          <Container>
            <Row>
              <Col sm="12" className="mb-3">
                <TextInput placeholder="Search here..." />
              </Col>
              {getAllDemoDetailsResponse &&
                getAllDemoDetailsResponse.result &&
                getAllDemoDetailsResponse.result.demos &&
                getAllDemoDetailsResponse.result.demos.length > 0 ? (
                getAllDemoDetailsResponse.result.demos.map((ele: any) => {
                  return (
                    <Col sm="12" className="mb-3" key={ele.id}>
                      <Card>
                        <div className="data">
                          <span className="capitalize">
                            {ele.title.slice(0, 1)}
                          </span>
                          <div className="dataTwo">
                            <H5>{ele.title}</H5>
                            <ul>
                              <li>{ele.step || 0} steps</li>
                              <li>{ele.category}</li>
                            </ul>
                          </div>
                        </div>
                        {getShowcaseDetailsResponse?.demos?.some(
                          (showcaseDemo: any) => showcaseDemo.id === ele.id
                        ) ? (
                          <Button
                            className={'w-auto'}
                            variant="secondary"
                            // TODO: Add onClick handler for removing demo
                            onClick={() => {
                              if (ele.id && id) {
                                dispatch(
                                  deleteShowcaseDemo(
                                    ele.id,
                                    id,
                                    session.access_token
                                  )
                                );
                                setShowSearch(false);
                              }
                            }}
                          >
                            Remove
                          </Button>
                        ) : (
                          <Button
                            className={'w-auto'}
                            variant="secondary"
                            // TODO: Add onClick handler for adding demo
                            onClick={() => {
                              handleAddDemo(ele.id);
                              getDemoDetails(ele.id);
                            }}


                          >
                            Add
                          </Button>
                        )}
                      </Card>
                    </Col>
                  );
                })
              ) : (
                <H5>No Demo Found</H5>
              )}
            </Row>
          </Container>
        </Modal.Body>
        <Modal.Footer>
          <Button width="auto" variant="primary" onClick={handleShowSearch}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* <Modal
        show={showModal}
        onClose={closeModal}
        centered
        className={styles['ValidateModal']}
      >
        <Modal.Header className="d-flex justify-content-between align-items-center">
          <H3>Share</H3>
          <FeatureGate id="showcase_public_url">
            {(isEnabled: boolean) => (
              <Button
                variant="purpule"
                className={'d-flex flex-row gap-2 align-items-center'}
                width="auto"
                onClick={handleCopy}
                disabled={!isEnabled}
              >
                <Image
                  src="./assets/icons/link-svgrepo-com 1.svg"
                  className="mx-2"
                />
                {copyTextShow ? 'Copied' : 'Copy Link'}
              </Button>
            )}
          </FeatureGate>
        </Modal.Header>
        <Modal.Body>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <H3>Embed</H3>
            <FeatureGate id="showcase_embeded_url">
              {(isEnabled: boolean) => (
                <Button
                  variant="purpule"
                  className={'d-flex flex-row gap-2 align-items-center'}
                  width="auto"
                  onClick={handleCopyEmbedText}
                  disabled={!isEnabled}
                >
                  <Image src="./assets/icons/copyCode.svg" className="mx-2" />
                  {copyEmbedTextShow ? 'Copied' : 'Copy Code'}
                </Button>
              )}
            </FeatureGate>
          </div>
          <H4>Export Type</H4>
          <Div className="d-flex flex-row justify-content-between align-items-center mt-3">
            <H5
              className={
                'd-flex flex-row justify-content-between align-items-center'
              }
            >
              <Image
                src="./assets/icons/video-file-3-svgrepo-com 1.svg"
                className="mx-2"
              />{' '}
              Export as Video
            </H5>
            <Button variant="purpuleNone" width="auto">
              Download
            </Button>
          </Div>
          <Div className="d-flex justify-content-between align-items-center mt-3">
            <H5
              className={
                'd-flex flex-row justify-content-between align-items-center'
              }
            >
              <Image
                src="./assets/icons/gif-svgrepo-com 1.svg"
                className="mx-2"
              />{' '}
              Export as GIF
            </H5>
            <Button variant="purpuleNone" width="auto">
              Download
            </Button>
          </Div>
        </Modal.Body>
        <Modal.Footer>
          <Button
            width="auto"
            onClick={closeModal}
            style={{
              background: '#7b2cbf',
              border: 'none',
              width: '100%',
            }}
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal> */}

      <Dialog open={showModal} onOpenChange={closeModal}>
        <DialogContent className="share-dialog-no-close max-w-[600px] showModel">
          <DialogHeader className="border-b border-[#E0E0E0] pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 w-full justify-between">
                <div>
                  <div className="d-flex align-items-center gap-2">
                    <DialogTitle className="text-xl font-semibold">
                      Share
                    </DialogTitle>
                    <Image
                      src="./assets/icons/eye.svg"
                      alt="Share icon"
                      className="w-4 h-4"
                    />
                  </div>
                  <div className="flex items-center gap-2 cursor-pointer">
                    <span className="text-sm text-gray-600">
                      Anyone with the link
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <FeatureGate id="showcase_public_url">
                    {(isEnabled: boolean) => (
                      <Button
                        variant="primary"
                        className="d-flex items-center gap-2 px-4"
                        onClick={handleCopy}
                        disabled={!isEnabled}
                      >
                        <Image
                          src="./assets/icons/link-svgrepo-com 11.svg"
                          alt="Copy"
                          className="w-4 h-4"
                        />
                        {copyTextShow ? 'Copied!' : 'Copy Link'}
                      </Button>
                    )}
                  </FeatureGate>
                </div>
              </div>
            </div>
          </DialogHeader>

          <div className="py-4 pt-0">
            <div className="flex border-b border-[#E0E0E0] mb-4">
              <button
                className={`px-4 py-2 text-sm font-medium ${shareTab === 'embed'
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-500'
                  }`}
                onClick={() => setShareTab('embed')}
              >
                Embed
              </button>
              <button
                className={`px-4 py-2 text-sm font-medium ${shareTab === 'export'
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-500'
                  }`}
                onClick={() => setShareTab('export')}
              >
                Export
              </button>
              <button
                className={`px-4 py-2 text-sm font-medium ${shareTab === 'personalized'
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-500'
                  }`}
                onClick={() => setShareTab('personalized')}
              >
                Personalized Link
              </button>
            </div>

            {shareTab === 'embed' && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-base font-medium">Embed Code</h3>
                  <FeatureGate id="showcase_embeded_url">
                    {(isEnabled: boolean) => (
                      <Button
                        variant="purpuleNone"
                        className="d-flex items-center gap-2"
                        onClick={handleCopyEmbedText}
                        disabled={!isEnabled}
                      >
                        <FaRegCopy />
                        {copyEmbedTextShow ? 'Copied!' : 'Copy Code'}
                      </Button>
                    )}
                  </FeatureGate>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Embed your HappyDemo into 100s of platforms!
                </p>
                <div className="flex items-center gap-3">
                  <a
                    href="#"
                    className="w-8 h-8 rounded-lg bg-[#4353FF] flex items-center justify-center"
                  >
                    <Image
                      src="./assets/icons/Group 2024.svg"
                      alt="Webflow"
                      className="w-5 h-5"
                    />
                  </a>
                  <a
                    href="#"
                    className="w-8 h-8 rounded-lg bg-[#000000] flex items-center justify-center"
                  >
                    <Image
                      src="./assets/icons/Group 2021.svg"
                      alt="Notion"
                      className="w-5 h-5"
                    />
                  </a>
                  <a
                    href="#"
                    className="w-8 h-8 rounded-lg bg-[#7B68EE] flex items-center justify-center"
                  >
                    <Image
                      src="./assets/icons/Group 2003.svg"
                      alt="Clickup"
                      className="w-5 h-5"
                    />
                  </a>
                  <a
                    href="#"
                    className="w-8 h-8 rounded-lg bg-[#FF6B6B] flex items-center justify-center"
                  >
                    <Image
                      src="./assets/icons/Group 1971.svg"
                      alt="Canny"
                      className="w-5 h-5"
                    />
                  </a>
                  <a
                    href="#"
                    className="w-8 h-8 rounded-lg bg-[#00B2FF] flex items-center justify-center"
                  >
                    <Image
                      src="./assets/icons/Group 1749.svg"
                      alt="Messenger"
                      className="w-5 h-5"
                    />
                  </a>
                  <a
                    href="#"
                    className="w-8 h-8 rounded-lg bg-[#0ACF83] flex items-center justify-center"
                  >
                    <Image
                      src="./assets/icons/Group 403.svg"
                      alt="Figma"
                      className="w-5 h-5"
                    />
                  </a>
                  <a
                    href="#"
                    className="w-8 h-8 rounded-lg bg-[#E34F26] flex items-center justify-center"
                  >
                    <Image
                      src="./assets/icons/Group 400.svg"
                      alt="HTML5"
                      className="w-5 h-5"
                    />
                  </a>
                  <button className="w-20 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-sm text-gray-600 hover:bg-gray-50 d-flex">
                    + more
                  </button>
                </div>
              </div>
            )}

            {shareTab === 'export' && (
              <div className="mb-6">
                <h3 className="text-base font-medium mb-4">Export Options</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Image
                        src="./assets/icons/video-file-3-svgrepo-com 1.svg"
                        alt="Video"
                        className="w-5 h-5"
                      />
                      <span className="text-sm font-medium">
                        Export as Video
                      </span>
                    </div>
                    <Button variant="purpuleNone" className="text-sm">
                      Download
                    </Button>
                  </div>
                  <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Image
                        src="./assets/icons/gif-svgrepo-com 1.svg"
                        alt="GIF"
                        className="w-5 h-5"
                      />
                      <span className="text-sm font-medium">Export as GIF</span>
                    </div>
                    <Button variant="purpuleNone" className="text-sm">
                      Download
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {shareTab === 'personalized' && (
              <div className="mb-6">
                <h3 className="text-base font-medium mb-4">
                  Personalized Link Settings
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Create a custom link with your branding and settings.
                </p>
              </div>
            )}

            <div className="border-t border-[#E0E0E0] pt-4">
              <h3 className="text-sm font-medium mb-3">Social</h3>
              <div className="flex items-center gap-2">
                {/* <button className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200">
                          <Image
                            src="./assets/icons/twitter.svg"
                            alt="Twitter"
                            className="w-4 h-4"
                          />
                        </button> */}
                <button className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200">
                  <Image
                    src="./assets/icons/linkden.svg"
                    alt="LinkedIn"
                    className="w-4 h-4"
                  />
                </button>
                {/* <button className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200">
                          <Image
                            src="./assets/icons/facebook.svg"
                            alt="Facebook"
                            className="w-4 h-4"
                          />
                        </button> */}
                <button className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200">
                  <Image
                    src="./assets/icons/gmial.svg"
                    alt="Email"
                    className="w-4 h-4"
                  />
                </button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={deleteDemo.showDeleteModal}
        onOpenChange={() =>
          setDeleteDemo({
            id: '',
            index: null,     // NEW
            prevId: null,    // NEW
            nextId: null,    // NEW
            showDeleteModal: false,
          })
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-center d-flex flex-col justify-center align-items-center gap-2">
              <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke-width="1.5"
                  stroke="currentColor"
                  aria-hidden="true"
                  data-slot="icon"
                  className="h-6 w-6 text-red-600"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
                  ></path>
                </svg>
              </div>
              Confirmation
            </DialogTitle>
            <DialogDescription className="text-center p-4">
              Are you sure you want to delete this demo? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex gap-2 !justify-center">
            <DialogClose asChild>
              <Button
                variant="white"
                className="!w-[120px]"
                type="button"
                onClick={() =>
                  setDeleteDemo({
                    id: '',
                    showDeleteModal: false,
                  })
                }
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              variant="denger"
              className="!w-[170px]"
              type="submit"
              onClick={() => {
                if (deleteDemo.id && id) {
                  dispatch(deleteShowcaseDemo(deleteDemo.id, id, session.access_token));
                }
                if (deleteDemo.index === 0) {
                  if (deleteDemo.nextId) {
                    getDemoDetails(deleteDemo.nextId);
                  }
                } else {
                  if (deleteDemo.prevId) {
                    getPreviousDemoDetails(deleteDemo.prevId);
                  }
                }
                setDeleteDemo({
                  id: '',
                  index: null,
                  prevId: null,
                  nextId: null,
                  showDeleteModal: false,
                });
              }}
              loading={deleteShowcaseDemoLoading}
            >
              Delete Demo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default CreateShowcase;
