import {
  Button,
  Col,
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
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  TextInput,
  useToast,
} from '@hd/ui-components';
import * as Yup from 'yup';
import { Offcanvas, Form, Card } from 'react-bootstrap';
import styles from './preview.module.scss';
import { IoIosArrowRoundBack } from 'react-icons/io';
import { GrEdit } from 'react-icons/gr';

import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { DateUtils } from '@api-sdk';
// import { getDemoStep, getTokan } from '../../../store/demo/actions';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faExpand,
  faCompress,
  faArrowRight,
  faArrowLeft,
} from '@fortawesome/free-solid-svg-icons';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { useAuth } from '../auth-scree/auth-provider/AuthProvider';
import {
  FetchDemoByStep,
  FetchUpdateDemoReq,
  FetchDeleteDemo,
  FetchMoveDemoInFolder,
} from '../../store/demo/actions';
import ImageSlideshow from './image-slideshow/image-slideshow';
import { LuChevronDown, LuChevronUp } from 'react-icons/lu';
import { MdDriveFileRenameOutline } from 'react-icons/md';
import { FaRegCopy } from 'react-icons/fa6';
import { getBranding } from '../../store/customization/actions';
import { FetchWorkspacesDetails } from '../../store/account/actions';
import { FetchfolderList } from '../../store/folder/actions';
import { MdOutlineKeyboardArrowRight } from 'react-icons/md';
import { Formik } from 'formik';
import FeatureGate from '../featureGate/featureGate';
import DemoAnalytics from '../analytics/demo-analytics/demo-analytics';
import { faChartLine, faEye, faCopy } from '@fortawesome/free-solid-svg-icons';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { FiShare2 } from 'react-icons/fi';

/* eslint-disable-next-line */
export interface PreviewProps {}

export function Preview(props: PreviewProps) {
  const role = localStorage.getItem('WSrole');
  const { id } = useParams();
  const { session } = useAuth();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [copyText, setCopyText] = useState<string>('');
  const [copyTextShow, setCopyTextShow] = useState<boolean>(false);
  const [showVideo, setShowVideo] = useState(false);
  const [copyEmbedText, setCopyEmbedText] = useState<string>('');
  const [copyEmbedTextShow, setCopyEmbedTextShow] = useState<boolean>(false);
  const [shareDemo, setShareDemo] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [initialValues, setInitialValues] = useState({
    photoUrl: '',
    file: null as File | null,
  });
  const [showMoveToWorkspace, setShowMoveToWorkspace] = useState(false);
  const [showMoveToFolder, setShowMoveToFolder] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [moveDemoInFolder, setMoveDemoInFolder] = useState({
    demoId: '',
    show: false,
  });
  const userProfile = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );
  const demoStepsDetails = useAppSelector(
    (state) => state.demoReducer.demoByStepResponse
  );
  const loading = useAppSelector(
    (state) => state.demoReducer.demoByStepLoading
  );
  const folderListResponse = useAppSelector(
    (state) => state.folderReducer.folderListResponse
  );
  const deleteDemoResponse = useAppSelector(
    (state) => state.demoReducer.deleteDemoResponse
  );
  const deleteDemoError = useAppSelector(
    (state) => state.demoReducer.deleteDemoError
  );
  const deleteDemoLoading = useAppSelector(
    (state) => state.demoReducer.deleteDemoLoading
  );
  const moveDemoInFolderResponse = useAppSelector(
    (state) => state.demoReducer.moveDemoInFolderResponse
  );
  const moveDemoInFolderError = useAppSelector(
    (state) => state.demoReducer.moveDemoInFolderError
  );
  const moveDemoInFolderLoading = useAppSelector(
    (state) => state.demoReducer.moveDemoInFolderLoading
  );
  const [showDetails, setShowDetails] = useState(false);
  const [showRename, setShowRename] = useState(false);
  const [newDemoName, setNewDemoName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const updateDemoNameCatagaryError = useAppSelector(
    (state: any) => state.demoReducer.updateDemoNameCatagaryError
  );
  const updateDemoNameCatagaryloading = useAppSelector(
    (state) => state.demoReducer.updateDemoNameCatagaryloading
  );
  const updateDemoNameCatagaryResponse = useAppSelector(
    (state) => state.demoReducer.updateDemoNameCatagaryResponse
  );

  const brandingDetails = useAppSelector(
    (state) => state.customizationReducer.getBrandingResponse
  );

  const [remainDemo, setRemainDemo] = useState({
    id: '',
    name: '',
    show: false,
  });

  const demospaceSchema = Yup.object().shape({
    folderName: Yup.string().required('Demo Name is required'),
  });

  const handleBack = () => {
    navigate('/dashboard');
  };
  const handleEdit = () => {
    navigate(`/edit/${id}`);
  };

  const [isOpen, setIsOpen] = useState(true);
  const [shareTab, setShareTab] = useState<'embed' | 'export' | 'personalized'>(
    'embed'
  );

  // const tokanResponse = useAppSelector(
  //   (state) => state.DemoReducer.tokanResponse
  // );
  if (
    (!demoStepsDetails || demoStepsDetails.demo.id !== id) &&
    !loading &&
    id
  ) {
    dispatch(FetchDemoByStep(id, session.access_token));
  }
  useEffect(() => {
    if (id) {
      setCopyText(`${window.location.origin}/demo/shared-demo/${id}`);
      setCopyEmbedText(
        `<div style="position: relative; padding-bottom: calc(49.020833333333336% + 42px); height: 0;"><iframe src=${window.location.origin}/demo/shared-demo/${id} title="Freepik Demo(Copy)" allow="clipboard-write" frameborder="0" webkitallowfullscreen="true" mozallowfullscreen="true" allowfullscreen style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"></iframe></div>`
      );
    }

    if (userProfile) {
      setInitialValues((prevValues) => ({
        ...prevValues,
        fullname: userProfile.full_name || '',
        photoUrl: userProfile.avatar_url || '',
        phoneNumber: userProfile.phone || '',
        email: userProfile.email || '',
      }));
      setAvatarUrl(userProfile.avatar_url || null);
    }
  }, [userProfile, demoStepsDetails]);

const hasFetched = useRef(false);

useEffect(() => {
  if (
    !hasFetched.current &&
    userProfile?.defaultWorkspace?.id &&
    session?.access_token
  ) {
    hasFetched.current = true; 
    dispatch(
      getBranding(session.access_token, userProfile.defaultWorkspace.id)
    );
  }
}, [userProfile, session]);
  const handleNext = () => {
    if (demoStepsDetails && demoStepsDetails.demoStep) {
      const nextIndex = Math.min(
        currentSlideIndex + 1,
        demoStepsDetails.demoStep.length - 1
      );
      setCurrentSlideIndex(nextIndex);
    }
  };

  const handlePrev = () => {
    if (demoStepsDetails && demoStepsDetails.demoStep) {
      const prevIndex = Math.max(currentSlideIndex - 1, 0);
      setCurrentSlideIndex(prevIndex);
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isFullscreen) {
        if (event.key === 'ArrowLeft') {
          handlePrev();
        } else if (event.key === 'ArrowRight') {
          handleNext();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen, currentSlideIndex]); // Add dependencies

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

  const closeModal = () => {
    setShowModal(false);
  };

  const handleShare = (name: any) => {
    // dispatch(getTokan(name,session.access_token));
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

  const handleStepClick = (index: number) => {
    setCurrentSlideIndex(index);

    setIsOpen(true);

    const stepElement = document.getElementById(`step-${index}`);
    if (stepElement) {
      stepElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleSlideChange = (index: number) => {
    setCurrentSlideIndex(index);
  };

  const formatTitle = (title: string | undefined) => {
    if (!title) return '';

    return title
      .replace('.com', '')
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  const getFormattedUrl = () => {
    if (!demoStepsDetails?.demo?.title) return '';
    const url = demoStepsDetails.demo.title.toLowerCase();
    return `https://${url}`;
  };

  useEffect(() => {
    if (
      (updateDemoNameCatagaryResponse || updateDemoNameCatagaryError) &&
      !updateDemoNameCatagaryloading
    ) {
      if (updateDemoNameCatagaryResponse && !updateDemoNameCatagaryError) {
        toast({
          variant: 'default',
          title: 'Demo renamed successfully!',
          duration: 2000
        });

        dispatch(FetchDemoByStep(id, session.access_token));
        setShowRename(false);
        setNewDemoName('');
      }
      if (updateDemoNameCatagaryError) {
        toast({
          variant: 'destructive',
          title: updateDemoNameCatagaryError,
          duration: 2000
        });
      }
    }
  }, [
    updateDemoNameCatagaryResponse,
    updateDemoNameCatagaryError,
    updateDemoNameCatagaryloading,
  ]);

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDemoName.trim() || updateDemoNameCatagaryloading) return;

    try {
      if (id && session?.access_token) {
        dispatch(
          FetchUpdateDemoReq(
            {
              title: newDemoName,
              category: demoStepsDetails?.demo?.category || '',
            },
            id,
            session.access_token
          )
        );
      }
    } catch (error) {
      console.error('Error renaming demo:', error);
      toast({
        variant: 'destructive',
        title: 'Failed to rename demo',
        duration: 2000
      });
    }
  };

  useEffect(() => {
    if ((deleteDemoResponse || deleteDemoError) && !deleteDemoLoading) {
      setShowDeleteConfirm(false);
      if (deleteDemoResponse && !deleteDemoError) {
        toast({
          variant: 'default',
          title: 'Demo deleted successfully!',
          duration: 2000
        });
        navigate('/dashboard');
      }
      if (deleteDemoError) {
        toast({
          variant: 'destructive',
          duration: 2000,
          title:
            typeof deleteDemoError === 'string'
              ? deleteDemoError
              : 'Failed to delete demo',
        });
      }
    }
  }, [deleteDemoResponse, deleteDemoError, deleteDemoLoading]);

  useEffect(() => {
    if (
      (moveDemoInFolderResponse || moveDemoInFolderError) &&
      !moveDemoInFolderLoading
    ) {
      setShowMoveToFolder(false);
      if (moveDemoInFolderResponse && !moveDemoInFolderError) {
        if (
          moveDemoInFolderResponse.message === 'Demo is already in this folder'
        ) {
          toast({
            variant: 'destructive',
            title: 'Demo is already in this folder',
            description:
              'This demo has already been moved to the selected folder.',
              duration: 2000
          });
        } else {
          toast({
            variant: 'default',
            title: 'Demo moved to folder successfully!',
            duration: 2000
          });
        }
      }
      if (moveDemoInFolderError) {
        toast({
          variant: 'destructive',
          duration: 2000,
          title:
            typeof moveDemoInFolderError === 'string'
              ? moveDemoInFolderError
              : 'Failed to move demo to folder',
        });
      }
    }
  }, [
    moveDemoInFolderResponse,
    moveDemoInFolderError,
    moveDemoInFolderLoading,
  ]);

  const handleDeleteDemo = () => {
    if (id && session?.access_token) {
      dispatch(FetchDeleteDemo({ id }, session.access_token));
    }
  };

  const handleMoveToFolder = () => {
    if (id && selectedFolder && session?.access_token) {
      dispatch(
        FetchMoveDemoInFolder(
          {
            demoId: id,
            folderId: selectedFolder,
          },
          session.access_token
        )
      );
    }
  };

  const getColorWithFullOpacity = (color: any) => {
    if (!color) return null;
    return {
      ...color,
      a: 1,
    };
  };

  const handleReplay = () => {
    setCurrentSlideIndex(0);
    setShowVideo(false);
    setShowModal(false);
  };

  const [showAnalytics, setShowAnalytics] = useState(false);
  const [analyticsModalTriggered, setAnalyticsModalTriggered] = useState(false);

  useEffect(() => {
    if (
      showAnalytics &&
      !userProfile &&
      session?.access_token &&
      !analyticsModalTriggered
    ) {
      setAnalyticsModalTriggered(true);
      dispatch(FetchWorkspacesDetails(session.access_token));
    }
    if (!showAnalytics) {
      setAnalyticsModalTriggered(false);
    }
  }, [showAnalytics, userProfile, session, dispatch, analyticsModalTriggered]);

  const [moveToFolderDialogOpened, setMoveToFolderDialogOpened] =
    useState(false);

  useEffect(() => {
    if (showMoveToFolder && !moveToFolderDialogOpened) {
      setMoveToFolderDialogOpened(true);
      if (userProfile?.defaultWorkspace?.id && session?.access_token) {
        dispatch(
          FetchfolderList(userProfile.defaultWorkspace.id, session.access_token)
        );
      }
    }
    if (!showMoveToFolder && moveToFolderDialogOpened) {
      setMoveToFolderDialogOpened(false);
    }
  }, [
    showMoveToFolder,
    userProfile,
    session,
    dispatch,
    moveToFolderDialogOpened,
  ]);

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
    <Div className={styles['Previewcontainer']}>
      {!isFullscreen ? (
        <Div className="header">
          <Div className="leftside gap-3">
            <span
              className={
                'relative border-none !bg-white shadow-none gap-1 d-flex justify-center items-center'
              }
              onClick={handleBack}
            >
              {/* <Image
                                 src="./assets/icons/left-arrow-svgrepo-com.svg"
                                 className="edit mt-1 w-4 h-4"
                                 style={{marginRight:'0px'}}
                                 alt="Back arrow"
                               /> */}
              <IoIosArrowRoundBack
                title="Back"
                className="!text-xl cursor-pointer"
              />
            </span>
            <a href="/" title="Home">
              <Image
                src="./assets/icons/logo.png"
                alt="Analytics"
                // className="w-6 h-6 me-2"
                className="h-6 me-2"
              />
            </a>
            {/* <Button
              variant="white"
              className={
                'relative d-flex justify-center items-center d-flex align-items-center gap-1'
              }
              onClick={() => setShowDetails(true)}
            >
              <IoEyeOutline />
              <span>View</span>
            </Button>
            <Button
              variant="white"
              className={
                'relative flex justify-center items-center d-flex align-items-center gap-1'
              }
              onClick={() => {
                setShowRename(true);
                setNewDemoName(demoStepsDetails?.demo?.title || '');
              }}
              title="Rename Demo"
            ><span
                style={{
                  display: 'flex',
                  justifyContent: 'left',
                  alignItems: 'left',
                }}
              >
                {demoStepsDetails?.demo?.title || 'Demo Name'}
              </span>
              <MdDriveFileRenameOutline className="text-gray-600 w-[15px]" />
            </Button>
            <Button
              variant="white"
              className={`analyticsIconBtn !w-[40px] !ms-0 !h-[40px] flex justify-center items-center p-0`}
              style={{ minWidth: '0' }}
              onClick={() => setShowAnalytics(true)}
              title="Show Analytics"
            >
              <Image
                src="./assets/icons/Analytics.svg"
                alt="Analytics"
                className="w-4 h-4"
              />
            </Button> */}
          </Div>

          <Div className="d-flex align-items-center gap-2">
            <span
              className={
                'relative flex justify-center items-center d-flex align-items-center gap-2'
              }
              onClick={() => {
                setShowRename(true);
                setNewDemoName(demoStepsDetails?.demo?.title || '');
              }}
              title="Rename"
            >
              <span
                style={{
                  display: 'flex',
                  justifyContent: 'left',
                  alignItems: 'left',
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#000',
                }}
              >
                {demoStepsDetails?.demo?.title || 'Demo Name'}
              </span>
              <MdDriveFileRenameOutline className="text-[#ff6f00] w-[15px] cursor-pointer" />
            </span>
            <span
              className={'text-[#ff6f00] w-[15px]'}
              onClick={() => setShowDetails(true)}
              title="Properties"
            >
              <FontAwesomeIcon
                icon={faEye}
                className="text-xs cursor-pointer"
              />
            </span>
          </Div>

          <Div className="rightside gap-2">
            {/* <div className="dropdown">
              <button
                className="btn btn-link p-0 border-0"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <Image
                  src="./assets/icons/Menu.svg"
                  alt="menu"
                  className="w-4 h-4"
                />
              </button>
              <ul className="dropdown-menu min-w-[220px] pt-0 pb-0 overflow-hidden">
                <li className="txt-sm">
                  <button
                    className="dropdown-item flex flex-row items-center gap-2 text-black p-[10px] text-sm"
                    type="button"
                    onClick={() => setShowMoveToWorkspace(true)}
                  >
                    <Image
                      className="w-[16px]"
                      src="./assets/icons/Frame (8).svg"
                      alt="move"
                    />
                    Move to workspace
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item flex flex-row items-center gap-2 text-black  p-[10px] text-sm"
                    type="button"
                    onClick={() => setShowMoveToFolder(true)}
                  >
                    <Image
                      src="./assets/icons/Frame (8).svg"
                      alt="move-to-folder"
                      className="w-[16px]"
                    />
                    Move to Folder
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item flex flex-row items-center gap-2 text-black  p-[10px] text-sm"
                    type="button"
                    onClick={() => setShowDeleteConfirm(true)}
                  >
                    <Image
                      className="w-[16px]"
                      src="./assets/icons/Frame (9).svg"
                      alt="delete"
                    />
                    Delete
                  </button>
                </li>
              </ul>
            </div> */}

            <span
              className={'text-[#ff6f00] me-2'}
              style={{ minWidth: '0' }}
              onClick={() => setShowAnalytics(true)}
              title="Analytics"
            >
              {/* <Image
                            src="./assets/icons/Analytics.svg"
                            alt="Analytics"
                            className="w-4 h-4"
                          /> */}
              <FontAwesomeIcon
                icon={faChartLine}
                className="text-[#ff6f00] text-xs cursor-pointer"
              />
            </span>

            <Button
              className={
                'd-flex align-items-center gap-2 flex-row bg-[#fff] text-black !border-[#ff6f00] text-[14px] flex flex-row items-center gap-2 hover:bg-[#ff6f00] hover:border-[#ff6f00] hover:!text-white btn btn-primary !border-[#ff6f00]'
              }
              style={{ border: '1px solid #ff6f00' }}
              onClick={() => setShareDemo(true)}
            >
              <FiShare2 className="text-xs cursor-pointer" /> Share
            </Button>
            <Button
              variant="primary"
              className={
                'd-flex align-items-center gap-2 flex-row opacity-1 !border-[#ff6f00] disabled:cursor-not-allowed disabled:opacity-50 !bg-[#ff6f00]'
              }
              onClick={handleEdit}
              disabled={role === 'Viewer'}
            >
              <GrEdit /> Edit
            </Button>

            {/* <Button
              variant="primary"
              className={'d-flex align-items-center gap-1 flex-row'}
              onClick={() => setShareDemo(true)}
            >
              <GoShareAndroid /> Share
            </Button> */}
          </Div>
        </Div>
      ) : (
        ''
      )}

      <Div className="container max-w-full xxl:max-w-[1400px] mx-auto">
        <Row className="justify-content-center mt-2 ms-0 me-0 d-flex align-items-stretch">
          <Col
            sm={isFullscreen ? '12' : '9'}
            className="imageView bg-white shadow-sm rounded border border-gray-200 ps-0 mt-2"
          >
            <div className={`zoomed-div ${isFullscreen ? 'fullscreen' : ''}`}>
              <Row
                className="headerNew"
                style={{
                  borderTopLeftRadius: '0.3125rem',
                  borderTopRightRadius: '0.3125rem',
                }}
              >
                <Col sm="12">
                  <div className="d-flex align-items-center justify-content-between pe-2 px-2 p-2">
                    <div className="d-flex align-items-center gap-2 flex-row">
                      <div className="dot1"></div>
                      <div className="dot2"></div>
                      <div className="dot3"></div>
                      <div className="ms-2 gap-2 d-flex align-items-center">
                        <FontAwesomeIcon
                          icon={faArrowLeft}
                          onClick={handlePrev}
                        />
                        <FontAwesomeIcon
                          icon={faArrowRight}
                          onClick={handleNext}
                        />
                      </div>
                    </div>
                    <div className="demoStepsDetailsTitle">
                      <H6>{demoStepsDetails?.demo?.title} Demo</H6>
                    </div>
                    <Button
                      variant="white"
                      width="auto"
                      className="!h-[30px] !w-[30px] !leading-[10px] !p-0"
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
                ) : demoStepsDetails &&
                  demoStepsDetails.demoTitle &&
                  demoStepsDetails.subTitle &&
                  demoStepsDetails.buttonText &&
                  !showVideo ? (
                  <TitleCard
                    buttonText={demoStepsDetails.buttonText}
                    subTitle={demoStepsDetails.subTitle}
                    title={demoStepsDetails.demoTitle}
                    backgroundColor={demoStepsDetails.buttonBackgroundColor}
                    color={demoStepsDetails.buttonTextColor}
                    onClick={() => setShowVideo(true)}
                  />
                ) : (
                  <ImageSlideshow
                    currentSlideIndex={currentSlideIndex}
                    onSlideChange={handleSlideChange}
                  />
                )}
              </Row>
            </div>
          </Col>
          {!isFullscreen && (
            <Col sm="3" className="mt-2 pe-0">
              <Div className="bg-white shadow-sm rounded border border-gray-200 p-4 ps-3 pe-2 pt-0 max-h-[93vh] min-h-[93vh] overflow-y-auto overflow-hidden">
                <Div className="d-flex pt-3 flex-row border-b border-b-[#e5e7eb] pb-3 align-items-start justify-content-between sticky top-0 bg-white z-10">
                  <Div className="min-w-0">
                    <Div className="d-flex  align-items-center gap-1">
                      <H3 className="mb-2 truncate me-2 text-lg leading-tight text-[#000000] font-semibold">
                        {demoStepsDetails?.demo?.title} Demo
                      </H3>
                      <span onClick={handleCopy}>
                        <OverlayTrigger
                          placement="top"
                          overlay={
                            <Tooltip className="text-[10px]" id="copy-tooltip">
                              {copyTextShow ? 'Copied' : 'Copy Link'}
                            </Tooltip>
                          }
                        >
                          <FontAwesomeIcon
                            icon={faCopy}
                            className={`text-sm mb-2 cursor-pointer transition-colors duration-300 ${
                              copyTextShow ? 'text-green-500' : 'text-[#ff6f00]'
                            }`}
                          />
                        </OverlayTrigger>
                      </span>
                    </Div>

                    <Div className="d-flex flex-row gap-2">
                      <Image
                        src={
                          avatarUrl ||
                          './assets/icons/user-circle-svgrepo-com.svg'
                        }
                        alt=""
                        className="w-[38px] h-[38px] uppercase text-white flex items-center justify-center !rounded-[50%]"
                      />
                      <Div>
                        <H6 className="text-sm font-semibold w-full text-[#4C5668] truncate">
                          {demoStepsDetails ? demoStepsDetails.demo?.name : '-'}
                        </H6>
                        <P className="!text-[10px] text-gray-400 font-normal flex flex-start text-[#828A91]">
                          Created on{' '}
                          {DateUtils.formatDate(
                            demoStepsDetails?.demo?.updated_at
                          )}
                        </P>
                      </Div>
                    </Div>
                  </Div>
                </Div>
                {/* <Button
                  variant="primary"
                  width="auto"
                  onClick={handleCopy}
                  className="d-flex flex-row align-items-center gap-4"
                >
                  {copyTextShow ? 'Copied' : 'Copy Link'}
                </Button> */}

                <Div className="mt-4 mb-4">
                  <H4 className="text-base font-semibold text-[#000000] mb-2">
                    Description
                  </H4>
                  <P className="text-xs font-normal text-[#4C5668]">
                    Click through a step-by-step, interactive demo walkthrough
                    of {demoStepsDetails?.demo?.title}, powered by Happydemo.
                  </P>
                </Div>

                <Div className="steps-container-area">
                  <div
                    className="flex justify-start items-center cursor-pointer mb-3 mt-3"
                    onClick={() => setIsOpen(!isOpen)}
                  >
                    <H4 className="!mb-0 me-1 text-base font-semibold text-[#000000] mb-2">
                      Steps
                    </H4>
                    {isOpen ? (
                      <LuChevronUp className="text-[#000000] w-5 h-5" />
                    ) : (
                      <LuChevronDown className="text-[#000000] w-5 h-5" />
                    )}
                  </div>

                  {isOpen && (
                    <ul className="list-none list-inside mb-4">
                      {demoStepsDetails?.demoStep?.map(
                        (item: any, index: number) => (
                          <li
                            id={`step-${index}`}
                            key={index}
                            className={`text-left ${
                              currentSlideIndex === index
                                ? 'text-black'
                                : 'text-[#828A91]'
                            } font-normal text-xs mb-2 flex items-center gap-2 cursor-pointer transition-all duration-200 hover:opacity-80 ${
                              currentSlideIndex === index
                                ? 'opacity-100'
                                : 'opacity-70'
                            }`}
                            onClick={() => handleStepClick(index)}
                          >
                            <span
                              className="w-[20px] h-[20px] text-center text-black text-[10px] rounded-[4px] flex items-center justify-center shrink-0"
                              style={{
                                background:
                                  currentSlideIndex === index
                                    ? 'linear-gradient(90deg, rgb(221 146 78 / 20%) 0%, rgb(227 108 26 / 40%) 100%)'
                                    : 'linear-gradient(175deg, rgba(255, 109, 0, 0.01) 7.85%, rgba(255, 109, 0, 0.1) 124.51%)',
                              }}
                            >
                              {index + 1}
                            </span>
                            Click on {item.element_content}
                          </li>
                        )
                      )}
                    </ul>
                  )}
                </Div>
              </Div>
            </Col>
          )}
        </Row>

        <style>
          {`
            .share-dialog-no-close {
  .lucide  {
    display: none !important;
  }
}
          `}
        </style>

        <Dialog open={shareDemo} onOpenChange={() => setShareDemo(false)}>
          <DialogContent className="share-dialog-no-close max-w-[600px]">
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
                    <FeatureGate id="demo_public_url">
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
                  className={`px-4 py-2 text-sm font-medium ${
                    shareTab === 'embed'
                      ? 'text-purple-600 border-b-2 border-purple-600'
                      : 'text-gray-500'
                  }`}
                  onClick={() => setShareTab('embed')}
                >
                  Embed
                </button>
                <button
                  className={`px-4 py-2 text-sm font-medium ${
                    shareTab === 'export'
                      ? 'text-purple-600 border-b-2 border-purple-600'
                      : 'text-gray-500'
                  }`}
                  onClick={() => setShareTab('export')}
                >
                  Export
                </button>
                <button
                  className={`px-4 py-2 text-sm font-medium ${
                    shareTab === 'personalized'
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
                    <FeatureGate id="demo_embaded_url">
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
                        <span className="text-sm font-medium">
                          Export as GIF
                        </span>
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
      </Div>

      {/* Details Offcanvas */}
      <Offcanvas
        show={showDetails}
        onHide={() => setShowDetails(false)}
        placement="end"
      >
        <Offcanvas.Header className="bg-[#7B2CBF] text-white p-0">
          <Offcanvas.Title>
            {/* <Div className="d-flex align-items-center gap-2">
              <Image
                src="./assets/icons/close.svg"
                className="cursor-pointer"
                onClick={() => setShowDetails(false)}
                alt="Close"
              />
              <span>Demo Details</span>
            </Div> */}
            <H4 className="text-base font-medium text-[#FFFFFF] !pl-4 p-2 w-full bg-[#7B2CBF] d-flex flex-row align-items-center gap-2 cursor-pointer">
              {/* <Image
                src="../assets/icons/arrow-right-svgrepo-com 1.svg"
                className="cursor-pointer rounded-full bg-orange-500"
                onClick={() => setShowDetails(false)}
              /> */}
              <span onClick={() => setShowDetails(false)}>
                <MdOutlineKeyboardArrowRight className="cursor-pointer rounded-full bg-orange-500" />
              </span>
              Demo Details
            </H4>
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <div className="w-full h-full">
            <Card className="mb-3 border-1 border-[#CCCBC8] rounded-[10px] p-3 d-flex flex-col align-items-start">
              <H5 className="text-base font-medium text-[#000000] mb-3">
                Demo Information
              </H5>

              <Div className="mb-3">
                <P className="text-gray-600 mb-1">Title</P>
                <P className="font-medium">
                  {demoStepsDetails?.demo?.title || 'N/A'}
                </P>
              </Div>

              <Div className="mb-3">
                <P className="text-gray-600 mb-1">Created On</P>
                <P className="font-medium">
                  {demoStepsDetails?.demo?.created_at
                    ? DateUtils.formatDate(demoStepsDetails.demo.created_at)
                    : 'N/A'}
                </P>
              </Div>

              <Div className="mb-3">
                <P className="text-gray-600 mb-1">Total Steps</P>
                <P className="font-medium">
                  {demoStepsDetails?.demoStep?.length || 0}
                </P>
              </Div>

              <Div className="">
                <P className="text-gray-600 mb-1">Category</P>
                <P className="font-medium">
                  {demoStepsDetails?.demo?.category || 'N/A'}
                </P>
              </Div>
            </Card>
            <Card className="border-1 border-[#CCCBC8] rounded-[10px] p-3 d-flex flex-col align-items-start">
              <H5 className="text-base font-medium text-[#000000] mb-3">
                Creator Information
              </H5>

              <Div className="mb-3">
                <P className="text-gray-600 mb-1">Created By</P>
                <P className="font-medium">
                  {demoStepsDetails?.demo?.name || 'N/A'}
                </P>
              </Div>

              <Div className="">
                <P className="text-gray-600 mb-1">Last Modified</P>
                <P className="font-medium">
                  {demoStepsDetails?.demo?.updated_at
                    ? DateUtils.formatDate(demoStepsDetails.demo.updated_at)
                    : 'N/A'}
                </P>
              </Div>
            </Card>
          </div>
        </Offcanvas.Body>
      </Offcanvas>

      {/* Rename Demo Offcanvas */}
      <Offcanvas
        show={showRename}
        onHide={() => setShowRename(false)}
        placement="end"
      >
        <Offcanvas.Header className="bg-[#7B2CBF] text-white p-0">
          <Offcanvas.Title>
            <Div className="d-flex align-items-center gap-2">
              {/* <Image
                src="./assets/icons/close.svg"
                className="cursor-pointer"
                onClick={() => setShowRename(false)}
                alt="Close"
              />
              <span>Rename Demo</span> */}
            </Div>
            <H4 className="text-base font-medium text-[#FFFFFF] !pl-4 p-2 w-full bg-[#7B2CBF] d-flex flex-row align-items-center gap-2 cursor-pointer">
              {/* <Image
                src="../assets/icons/arrow-right-svgrepo-com 1.svg"
                className="cursor-pointer rounded-full bg-orange-500"
                onClick={() => setShowRename(false)}
              /> */}
              <span onClick={() => setShowRename(false)}>
                <MdOutlineKeyboardArrowRight className="cursor-pointer rounded-full bg-orange-500" />
              </span>
              Rename Demo
            </H4>
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <div className="w-full h-full">
            <Card className="mb-3 border-1 border-[#CCCBC8] rounded-[10px] p-3 d-flex flex-col align-items-start">
              <Form onSubmit={handleRename} className="w-full">
                <Div>
                  <H4 className="mb-1 text-base font-medium text-[#000000] mb-1">
                    Demo Name
                  </H4>
                  <TextInput
                    placeholder="Demo name"
                    className="mb-2"
                    value={newDemoName}
                    onChange={(e) => setNewDemoName(e.target.value)}
                    required
                    maxLength={50}
                  />
                  <span className="text-danger !text-xs text-right d-block mb-3">
                    {newDemoName.length} /50
                  </span>
                </Div>
                {/* <Div>
  <H4 className="mb-1 text-base font-medium text-[#000000] mb-1">Demo Name</H4>
  <TextInput
    placeholder="Enter demo name"
    className='mb-3'
    value={newDemoName}
    onChange={(e) => setNewDemoName(e.target.value.trimStart())} // <--- Changed here: trimStart()
    required
    maxLength={50}
  />

  <span className='text-danger !text-xs text-right d-block mb-3'>{newDemoName.replace(/\s/g, '').length} out of 50</span>
</Div> */}

                <Div className="text-end gap-2">
                  <Button
                    variant="primary"
                    type="submit"
                    disabled={
                      !newDemoName.trim() || updateDemoNameCatagaryloading
                    }
                  >
                    {updateDemoNameCatagaryloading
                      ? 'Saving...'
                      : 'Save Changes'}
                  </Button>
                  <Button
                    variant="white"
                    type="button"
                    className="ms-2"
                    onClick={() => setShowRename(false)}
                  >
                    Cancel
                  </Button>
                </Div>
              </Form>
            </Card>
          </div>
        </Offcanvas.Body>
      </Offcanvas>

      {/* Move to Workspace Dialog */}
      {/* <Dialog open={showMoveToWorkspace} onOpenChange={setShowMoveToWorkspace}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-center d-flex flex-col justify-center align-items-center gap-2">
              <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 sm:mx-0 sm:h-10 sm:w-10">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  aria-hidden="true"
                  data-slot="icon"
                  className="h-6 w-6 text-blue-600"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                  />
                </svg>
              </div>
              Move to Workspace
            </DialogTitle>
            <DialogDescription className="text-center p-4">
              Are you sure you want to move this demo to shared workspace?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 !justify-center">
            <DialogClose asChild>
              <Button
                variant="white"
                className="!w-[120px]"
                type="button"
                onClick={() => setShowMoveToWorkspace(false)}
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              variant="primary"
              className="!w-[180px]"
              type="submit"
              loading={updateDemoNameCatagaryloading}
              onClick={() => {
                const newVal = {
                  title: demoStepsDetails?.demo?.title || '',
                  category: 'SHARED_WORKSPACE',
                };
                dispatch(FetchUpdateDemoReq(newVal, id, session.access_token));
              }}
            >
              Move Demo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog> */}

      <Dialog
        open={moveDemoInFolder.show}
        onOpenChange={() => {
          setMoveDemoInFolder({
            demoId: '',
            show: false,
          });

          setSelectedFolder(null);
        }}
      >
        <DialogContent>
          <Formik
            initialValues={{
              folderName: remainDemo.name || '',
            }}
            validationSchema={demospaceSchema}
            onSubmit={(values) => {
              //
            }}
          >
            {({
              values,
              errors,
              touched,
              dirty,
              isSubmitting,
              setFieldTouched,
              handleChange,
              handleSubmit,
            }) => {
              return (
                <Form onSubmit={handleSubmit}>
                  <DialogHeader>
                    <DialogTitle>Move Demo In Folder</DialogTitle>
                  </DialogHeader>
                  <div className="mt-4 mb-4 flex flex-row flex-wrap justify-between gap-3">
                    {folderListResponse &&
                      folderListResponse.folders &&
                      folderListResponse.folders.length > 0 &&
                      folderListResponse.folders
                        .filter(
                          (ele: any) => ele.category === 'SHARED_WORKSPACE'
                        )
                        .map((folder: any) => (
                          <div
                            className="flex flex-row gap-3 align-items-center flex-1 mb-3 cursor-pointer"
                            key={folder.id}
                            onClick={() => setSelectedFolder(folder.id)}
                          >
                            <span
                              className={`${
                                selectedFolder === folder.id
                                  ? 'bg-blue-100'
                                  : 'bg-[#ff6d001a]'
                              } p-3 rounded-xl`}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="24"
                                height="24"
                                viewBox="0 0 24 24"
                                fill="none"
                              >
                                <path
                                  d="M4 20C3.45 20 2.97933 19.8043 2.588 19.413C2.19667 19.0217 2.00067 18.5507 2 18V6C2 5.45 2.196 4.97933 2.588 4.588C2.98 4.19667 3.45067 4.00067 4 4H10L12 6H20C20.55 6 21.021 6.196 21.413 6.588C21.805 6.98 22.0007 7.45067 22 8V18C22 18.55 21.8043 19.021 21.413 19.413C21.0217 19.805 20.5507 20.0007 20 20H4ZM4 18H20V8H11.175L9.175 6H4V18Z"
                                  fill="#FF6D00"
                                />
                              </svg>
                            </span>
                            <H4
                              className={`${
                                selectedFolder === folder.id
                                  ? 'text-[#FF6D00]'
                                  : 'text-[#19212A]'
                              } font-medium text-base`}
                            >
                              {folder.folder_name}
                            </H4>
                          </div>
                        ))}
                  </div>
                  <DialogFooter className="flex gap-2 !justify-center">
                    <DialogClose asChild>
                      <Button
                        variant="white"
                        className="!w-[120px]"
                        type="button"
                        onClick={() => {
                          setMoveDemoInFolder({
                            demoId: '',
                            show: false,
                          });
                        }}
                      >
                        Cancel
                      </Button>
                    </DialogClose>
                    <Button
                      variant="primary"
                      className="!w-[180px]"
                      type="submit"
                      loading={moveDemoInFolderLoading}
                      disabled={!selectedFolder}
                      onClick={() => {
                        const newVal = {
                          demoId: moveDemoInFolder.demoId,
                          folderId: selectedFolder,
                        };
                        dispatch(
                          FetchMoveDemoInFolder(newVal, session.access_token)
                        );
                      }}
                    >
                      Move Demo
                    </Button>
                  </DialogFooter>
                </Form>
              );
            }}
          </Formik>
        </DialogContent>
      </Dialog>

      {/* Move to Folder Dialog */}
      <Dialog open={showMoveToFolder} onOpenChange={setShowMoveToFolder}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Move to Folder</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-gray-500 mb-4">
              Select a folder to move this demo to (
              {demoStepsDetails?.demo?.category === 'PERSONAL'
                ? 'Personal'
                : 'Shared'}{' '}
              workspace):
            </p>
            {demoStepsDetails?.demo?.category && (
              <p className="text-xs text-gray-400 mb-2">
                Demo category: {demoStepsDetails.demo.category}
              </p>
            )}
            <div className="space-y-2">
              {folderListResponse?.folders
                ?.filter(
                  (folder: any) =>
                    folder.category === demoStepsDetails?.demo?.category
                )
                ?.map((folder: any) => (
                  <div
                    key={folder.id}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedFolder === folder.id
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-200 hover:border-purple-300'
                    }`}
                    onClick={() => setSelectedFolder(folder.id)}
                  >
                    <div className="flex items-center gap-2">
                      <Image
                        src="./assets/icons/folder.svg"
                        alt="folder"
                        className="w-5 h-5"
                      />
                      <span className="text-sm font-medium">
                        {folder.folder_name}
                      </span>
                    </div>
                  </div>
                ))}
              {folderListResponse?.folders?.filter(
                (folder: any) =>
                  folder.category === demoStepsDetails?.demo?.category
              )?.length === 0 && (
                <div className="p-3 border border-gray-200 rounded-lg bg-gray-50">
                  <p className="text-sm text-gray-500 text-center">
                    No folders available in{' '}
                    {demoStepsDetails?.demo?.category === 'PERSONAL'
                      ? 'Personal'
                      : 'Shared'}{' '}
                    workspace
                  </p>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="white"
              onClick={() => {
                setShowMoveToFolder(false);
                setSelectedFolder(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (id && selectedFolder && session?.access_token) {
                  dispatch(
                    FetchMoveDemoInFolder(
                      {
                        demoId: id,
                        folderId: selectedFolder,
                      },
                      session.access_token
                    )
                  );
                }
              }}
              disabled={!selectedFolder || moveDemoInFolderLoading}
            >
              {moveDemoInFolderLoading ? 'Moving...' : 'Move'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-center">Delete Demo</DialogTitle>
            <DialogDescription className="text-center">
              Are you sure you want to delete this demo? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 !justify-center">
            <Button variant="white" onClick={() => setShowDeleteConfirm(false)}>
              Cancel
            </Button>
            <Button
              variant="denger"
              onClick={handleDeleteDemo}
              loading={deleteDemoLoading}
            >
              {deleteDemoLoading ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {showModal && (
        <div
          className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1050,
          }}
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-3 p-4 text-center"
            style={{
              maxWidth: '400px',
              width: '90%',
              boxShadow: '0 4px 24px rgba(0, 0, 0, 0.15)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src="/favicon.ico"
              alt="Supademo Logo"
              style={{ width: '64px', height: '64px', marginBottom: '1rem' }}
              className="m-auto mb-3"
            />
            <h3 className="mb-3 fw-bold">Get HappyDemo for free</h3>
            <p className="text-muted mb-4">
              Create engaging interactive product demos. No credit card
              required.
            </p>
            <div className="d-flex gap-3 justify-content-center">
              <button
                className="btn"
                style={{
                  backgroundColor: brandingDetails?.result?.background_color
                    ? `rgba(${Math.round(
                        brandingDetails.result.background_color.r
                      )}, ${Math.round(
                        brandingDetails.result.background_color.g
                      )}, ${Math.round(
                        brandingDetails.result.background_color.b
                      )}, 1)`
                    : '#7B2CBF',
                  color: brandingDetails?.result?.text_color
                    ? `rgba(${Math.round(
                        brandingDetails.result.text_color.r
                      )}, ${Math.round(
                        brandingDetails.result.text_color.g
                      )}, ${Math.round(
                        brandingDetails.result.text_color.b
                      )}, 1)`
                    : '#FFFFFF',
                  padding: '8px 16px',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: '500',
                  minWidth: '120px',
                  opacity: 1,
                }}
                onClick={() =>
                  window.open(
                    brandingDetails?.result?.link ||
                      'https://dev.happydemo.io/',
                    '_blank'
                  )
                }
              >
                {brandingDetails?.result?.button_text || 'Try Happydemo'}
              </button>
              <button
                className="btn btn-outline-secondary px-4 py-2"
                onClick={handleReplay}
              >
                Replay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Modal/Dialog */}
      <Dialog open={showAnalytics} onOpenChange={setShowAnalytics}>
        <DialogContent className="max-w-[900px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Analytics</DialogTitle>
            <DialogDescription>Demo analytics and statistics</DialogDescription>
          </DialogHeader>
          {!userProfile ? (
            <div
              style={{
                minHeight: 300,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span>Loading user/workspace details...</span>
            </div>
          ) : (
            <DemoAnalytics />
          )}
        </DialogContent>
      </Dialog>
    </Div>
  );
}

export default Preview;
