import {
  Button,
  Col,
  Container,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Image,
  Row,
  Table,
  TextInput,
  useToast,
  ViewContainer,
  WrapperContainer,
} from '@hd/ui-components';
import styles from './showcases.module.scss';
import { useNavigate, useNavigation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { useEffect, useRef, useState } from 'react';
import {
  allShowCase,
  createShowCase,
  fetchDeleteShowcase,
  fetchmoveShowcase,
  renameShowCase,
} from '../../store/showcase/actions';
import * as Yup from 'yup';
import { Field, FieldProps, Form, Formik } from 'formik';
import { useAuth } from '../auth-scree/auth-provider/AuthProvider';
import {
  saveCreateShowCase,
  saveDeleteShowCase,
  saveMoveShowcase,
  saveRenameShowCase,
  setCreateShowCaseError,
  setDeleteShowCaseError,
  setMoveShowcaseError,
  setRenameShowCaseError,
} from '../../store/showcase/reducer';
import {
  faChevronLeft,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Badge, OverlayTrigger, Tooltip } from 'react-bootstrap';
import {
  faUsers,
  faBullhorn,
  faPenToSquare,
  faPlay,
} from '@fortawesome/free-solid-svg-icons';
import { MdWorkspacesOutline } from 'react-icons/md';
import { BiSolidCategory } from 'react-icons/bi';
import { MdPublish } from 'react-icons/md';
import { FaShare } from 'react-icons/fa';
import { PiSlideshowDuotone } from 'react-icons/pi';
import { MdDriveFileRenameOutline } from 'react-icons/md';
import { LuFolderInput } from 'react-icons/lu';
import { MdDelete } from 'react-icons/md';
import { RiDeleteBin5Line } from 'react-icons/ri';
import { FaRocket } from 'react-icons/fa';
import { RiEarthFill } from 'react-icons/ri';
import { IoExtensionPuzzle } from 'react-icons/io5';
import { GiArrowCursor } from 'react-icons/gi';
import { FaRecordVinyl } from 'react-icons/fa';
import { FaCircleStop } from 'react-icons/fa6';
import { FaCheck } from 'react-icons/fa6';
import { LuCircleDashed } from 'react-icons/lu';
import FeatureGate from '../featureGate/featureGate';

export interface ShowcasesProps {}
const sharedWorkspaceSchema = Yup.object().shape({
  // folderName: Yup.string().required('Showcase Name is required'),
  folderName: Yup.string()
    .trim() // removes leading/trailing whitespace for validation
    .matches(/^[^\s]/, 'Folder name cannot start with a space')
    .required('Folder name is required')
    .max(20, 'Showcase name cannot be more than 20 characters long'),
});

interface PaginationData {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function Showcases(props: ShowcasesProps) {
  const role = localStorage.getItem('WSrole');
  const renameShowcaseTooltip = (props: any) => (
    <Tooltip id="button-tooltip" {...props}>
      Rename Showcase
    </Tooltip>
  );

  const moveShowcaseTooltip = (props: any) => (
    <Tooltip id="button-tooltip" {...props}>
      Move Showcase
    </Tooltip>
  );

  const deleteShowcaseTooltip = (props: any) => (
    <Tooltip id="button-tooltip" {...props}>
      Delete Showcase
    </Tooltip>
  );

  const { session } = useAuth();
  const { toast } = useToast();
  const navigation = useNavigate();
  const dispatch = useAppDispatch();
  const [showModal, setShowModal] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [localShowcases, setLocalShowcases] = useState<any[]>([]);
  const [renameFolder, setRenameFolder] = useState({
    id: '',
    name: '',
    show: false,
  });
  const [moveShowcase, setMoveShowcase] = useState({
    id: '',
    name: '',
    currentCategory: '',
    show: false,
  });
  const [deleteDemo, setDeleteDemo] = useState({
    id: '',
    showDeleteModal: false,
  });
  const [pagination, setPagination] = useState<PaginationData>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  const sharedWorkspaceSchema = Yup.object().shape({
    folderName: Yup.string()
      .trim() // trims whitespace before validation
      .required('Showcase name is required')
      .max(50, 'Maximum 50 characters allowed')
      .matches(
        /^[A-Za-z][A-Za-z0-9 _-]*$/,
        'Name must start with a letter and contain only letters, numbers, spaces, hyphens, or underscores'
      ),
  });

  const allShowCaseErrorDetails = useAppSelector(
    (state: any) => state.showcaseReducer.allShowCaseErrorDetails
  );
  const allShowCaseLoading = useAppSelector(
    (state) => state.showcaseReducer.allShowCaseLoading
  );
  const allShowCaseResponse = useAppSelector(
    (state: any) => state.showcaseReducer.allShowCaseResponse
  );
  const createShowCaseError = useAppSelector(
    (state: any) => state.showcaseReducer.createShowCaseError
  );
  const createShowCaseLoading = useAppSelector(
    (state) => state.showcaseReducer.createShowCaseLoading
  );
  const createShowCaseResponse = useAppSelector(
    (state) => state.showcaseReducer.createShowCaseResponse
  );
  const getUserDetailsResponse = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );
  const deleteShowCaseError = useAppSelector(
    (state: any) => state.showcaseReducer.deleteShowCaseError
  );
  const deleteShowCaseLoading = useAppSelector(
    (state) => state.showcaseReducer.deleteShowCaseLoading
  );
  const deleteShowCaseResponse = useAppSelector(
    (state) => state.showcaseReducer.deleteShowCaseResponse
  );
  const renameShowCaseError = useAppSelector(
    (state: any) => state.showcaseReducer.renameShowCaseError
  );
  const renameShowCaseLoading = useAppSelector(
    (state) => state.showcaseReducer.renameShowCaseLoading
  );
  const renameShowCaseResponse = useAppSelector(
    (state) => state.showcaseReducer.renameShowCaseResponse
  );
  const moveShowcaseError = useAppSelector(
    (state: any) => state.showcaseReducer.moveShowcaseError
  );
  const moveShowcaseLoading = useAppSelector(
    (state) => state.showcaseReducer.moveShowcaseLoading
  );
  const moveShowcaseResponse = useAppSelector(
    (state) => state.showcaseReducer.moveShowcaseResponse
  );
  // useEffect(() => {
  //   if (
  //     !allShowCaseLoading &&
  //     !allShowCaseErrorDetails &&
  //     !allShowCaseResponse &&
  //     getUserDetailsResponse &&
  //     getUserDetailsResponse.defaultWorkspace &&
  //     getUserDetailsResponse.defaultWorkspace.id &&
  //     session
  //   ) {
  //     dispatch(
  //       allShowCase(
  //         getUserDetailsResponse.defaultWorkspace.id,
  //         session.access_token,
  //         pagination.page,
  //         pagination.limit
  //       )
  //     );
  //   }

  //   if (allShowCaseResponse?.pagination) {
  //     setPagination((prev) => ({
  //       ...prev,
  //       total: allShowCaseResponse.pagination.total,
  //       page: allShowCaseResponse.pagination.page,
  //       limit: allShowCaseResponse.pagination.limit,
  //       totalPages: allShowCaseResponse.pagination.totalPages,
  //     }));
  //   }

  //   if (
  //     (createShowCaseResponse || createShowCaseError) &&
  //     !createShowCaseLoading &&
  //     session &&
  //     getUserDetailsResponse &&
  //     getUserDetailsResponse.defaultWorkspace &&
  //     getUserDetailsResponse.defaultWorkspace.id
  //   ) {
  //     setShowModal(false);
  //     dispatch(
  //       allShowCase(
  //         getUserDetailsResponse.defaultWorkspace.id,
  //         session.access_token,
  //         1,
  //         pagination.limit
  //       )
  //     );
  //     if (
  //       createShowCaseResponse &&
  //       !createShowCaseError &&
  //       session &&
  //       getUserDetailsResponse &&
  //       getUserDetailsResponse.defaultWorkspace &&
  //       getUserDetailsResponse.defaultWorkspace.id
  //     ) {
  //       toast({
  //         variant: 'default',
  //         title: 'Showcase has been created successfully!',
  //       });
  //       dispatch(saveCreateShowCase(null as any));
  //     }
  //     if (createShowCaseError) {
  //       dispatch(setCreateShowCaseError(null as any));
  //       toast({
  //         variant: 'destructive',
  //         title: createShowCaseError,
  //       });
  //     }
  //   }

  //   if (
  //     (deleteShowCaseResponse || deleteShowCaseError) &&
  //     !deleteShowCaseLoading &&
  //     session &&
  //     getUserDetailsResponse &&
  //     getUserDetailsResponse.defaultWorkspace &&
  //     getUserDetailsResponse.defaultWorkspace.id
  //   ) {
  //     setDeleteDemo({
  //       id: '',
  //       showDeleteModal: false,
  //     });
  //     dispatch(
  //       allShowCase(
  //         getUserDetailsResponse.defaultWorkspace.id,
  //         session.access_token,
  //         pagination.page,
  //         pagination.limit
  //       )
  //     );
  //     if (
  //       deleteShowCaseResponse &&
  //       !deleteShowCaseError &&
  //       session &&
  //       getUserDetailsResponse &&
  //       getUserDetailsResponse.defaultWorkspace &&
  //       getUserDetailsResponse.defaultWorkspace.id
  //     ) {
  //       toast({
  //         variant: 'default',
  //         title: 'Showcase has been deleted successfully!',
  //       });
  //       dispatch(saveDeleteShowCase(null as any));
  //     }
  //     if (deleteShowCaseError) {
  //       dispatch(setDeleteShowCaseError(null as any));
  //       toast({
  //         variant: 'destructive',
  //         title: deleteShowCaseError,
  //       });
  //     }
  //   }

  //   if (
  //     (renameShowCaseResponse || renameShowCaseError) &&
  //     !renameShowCaseLoading &&
  //     session &&
  //     getUserDetailsResponse &&
  //     getUserDetailsResponse.defaultWorkspace &&
  //     getUserDetailsResponse.defaultWorkspace.id
  //   ) {
  //     setRenameFolder({
  //       id: '',
  //       name: '',
  //       show: false,
  //     });
  //     dispatch(
  //       allShowCase(
  //         getUserDetailsResponse.defaultWorkspace.id,
  //         session.access_token,
  //         pagination.page,
  //         pagination.limit
  //       )
  //     );
  //     if (
  //       renameShowCaseResponse &&
  //       !renameShowCaseError &&
  //       session &&
  //       getUserDetailsResponse &&
  //       getUserDetailsResponse.defaultWorkspace &&
  //       getUserDetailsResponse.defaultWorkspace.id
  //     ) {
  //       toast({
  //         variant: 'default',
  //         title: 'Showcase has been updated successfully!',
  //       });
  //       dispatch(saveRenameShowCase(null as any));
  //     }
  //     if (renameShowCaseError) {
  //       dispatch(setRenameShowCaseError(null as any));
  //       toast({
  //         variant: 'destructive',
  //         title: renameShowCaseError,
  //       });
  //     }
  //   }

  //   if (
  //     (moveShowcaseResponse || moveShowcaseError) &&
  //     !moveShowcaseLoading &&
  //     session &&
  //     getUserDetailsResponse &&
  //     getUserDetailsResponse.defaultWorkspace &&
  //     getUserDetailsResponse.defaultWorkspace.id
  //   ) {
  //     setMoveShowcase({
  //       id: '',
  //       name: '',
  //       show: false,
  //     });
  //     if (
  //       moveShowcaseResponse &&
  //       !moveShowcaseError &&
  //       session &&
  //       getUserDetailsResponse &&
  //       getUserDetailsResponse.defaultWorkspace &&
  //       getUserDetailsResponse.defaultWorkspace.id
  //     ) {
  //       toast({
  //         variant: 'default',
  //         title: 'Showcase has been moved successfully!',
  //       });
  //       dispatch(saveMoveShowcase(null as any));
  //       dispatch(
  //         allShowCase(
  //           getUserDetailsResponse.defaultWorkspace.id,
  //           session.access_token,
  //           pagination.page,
  //           pagination.limit
  //         )
  //       );
  //     }
  //     if (moveShowcaseError) {
  //       dispatch(setMoveShowcaseError(null as any));
  //       toast({
  //         variant: 'destructive',
  //         title: moveShowcaseError,
  //       });
  //     }
  //   }
  // }, [
  //   getUserDetailsResponse,
  //   allShowCaseErrorDetails,
  //   allShowCaseLoading,
  //   allShowCaseResponse,
  //   createShowCaseError,
  //   createShowCaseLoading,
  //   createShowCaseResponse,
  //   deleteShowCaseError,
  //   deleteShowCaseLoading,
  //   deleteShowCaseResponse,
  //   renameShowCaseError,
  //   renameShowCaseLoading,
  //   renameShowCaseResponse,
  //   moveShowcaseError,
  //   moveShowcaseLoading,
  //   moveShowcaseResponse,
  //   session,
  //   pagination.page,
  //   pagination.limit,
  // ]);

  const didFetchAllShowcaseRun = useRef(false);

useEffect(() => {
  // --- Initial fetch ---
  if (
    !allShowCaseLoading &&
    !allShowCaseErrorDetails &&
    !allShowCaseResponse &&
    getUserDetailsResponse?.defaultWorkspace?.id &&
    session &&
    !didFetchAllShowcaseRun.current
  ) {
    didFetchAllShowcaseRun.current = true; // ✅ avoid duplicate run in Strict Mode
    dispatch(
      allShowCase(
        getUserDetailsResponse.defaultWorkspace.id,
        session.access_token,
        pagination.page,
        pagination.limit
      )
    );
  }

  // --- Pagination update ---
  if (allShowCaseResponse?.pagination) {
    setPagination((prev) => ({
      ...prev,
      total: allShowCaseResponse.pagination.total,
      page: allShowCaseResponse.pagination.page,
      limit: allShowCaseResponse.pagination.limit,
      totalPages: allShowCaseResponse.pagination.totalPages,
    }));
  }

  // --- Create showcase ---
  if (
    (createShowCaseResponse || createShowCaseError) &&
    !createShowCaseLoading &&
    session &&
    getUserDetailsResponse?.defaultWorkspace?.id
  ) {
    setShowModal(false);
    dispatch(
      allShowCase(
        getUserDetailsResponse.defaultWorkspace.id,
        session.access_token,
        1,
        pagination.limit
      )
    );

    if (createShowCaseResponse && !createShowCaseError) {
      toast({
        variant: 'default',
        title: 'Showcase has been created successfully!',
        duration: 2000
      });
      dispatch(saveCreateShowCase(null as any));
    }

    if (createShowCaseError) {
      dispatch(setCreateShowCaseError(null as any));
      toast({
        variant: 'destructive',
        title: createShowCaseError,
        duration: 2000
      });
    }
  }

  // --- Delete showcase ---
  if (
    (deleteShowCaseResponse || deleteShowCaseError) &&
    !deleteShowCaseLoading &&
    session &&
    getUserDetailsResponse?.defaultWorkspace?.id
  ) {
    setDeleteDemo({ id: '', showDeleteModal: false });
    dispatch(
      allShowCase(
        getUserDetailsResponse.defaultWorkspace.id,
        session.access_token,
        pagination.page,
        pagination.limit
      )
    );

    if (deleteShowCaseResponse && !deleteShowCaseError) {
      toast({
        variant: 'default',
        title: 'Showcase has been deleted successfully!',
        duration: 2000
      });
      dispatch(saveDeleteShowCase(null as any));
    }

    if (deleteShowCaseError) {
      dispatch(setDeleteShowCaseError(null as any));
      toast({
        variant: 'destructive',
        title: deleteShowCaseError,
        duration: 2000
      });
    }
  }

  // --- Rename showcase ---
  if (
    (renameShowCaseResponse || renameShowCaseError) &&
    !renameShowCaseLoading &&
    session &&
    getUserDetailsResponse?.defaultWorkspace?.id
  ) {
    setRenameFolder({ id: '', name: '', show: false });
    dispatch(
      allShowCase(
        getUserDetailsResponse.defaultWorkspace.id,
        session.access_token,
        pagination.page,
        pagination.limit
      )
    );

    if (renameShowCaseResponse && !renameShowCaseError) {
      toast({
        variant: 'default',
        title: 'Showcase has been updated successfully!',
        duration: 2000
      });
      dispatch(saveRenameShowCase(null as any));
    }

    if (renameShowCaseError) {
      dispatch(setRenameShowCaseError(null as any));
      toast({
        variant: 'destructive',
        title: renameShowCaseError,
        duration: 2000
      });
    }
  }

  // --- Move showcase ---
  if (
    (moveShowcaseResponse || moveShowcaseError) &&
    !moveShowcaseLoading &&
    session &&
    getUserDetailsResponse?.defaultWorkspace?.id
  ) {
    setMoveShowcase({ id: '', name: '', currentCategory:"", show: false });

    if (moveShowcaseResponse && !moveShowcaseError) {
      toast({
        variant: 'default',
        title: 'Showcase has been moved successfully!',
        duration: 2000
      });
      dispatch(saveMoveShowcase(null as any));
      dispatch(
        allShowCase(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          pagination.page,
          pagination.limit
        )
      );
    }

    if (allShowCaseResponse?.pagination) {
      setPagination((prev) => ({
        ...prev,
        total: allShowCaseResponse.pagination.total,
        page: allShowCaseResponse.pagination.page,
        limit: allShowCaseResponse.pagination.limit,
        totalPages: allShowCaseResponse.pagination.totalPages,
      }));
    }

    if (
      (createShowCaseResponse || createShowCaseError) &&
      !createShowCaseLoading &&
      session &&
      getUserDetailsResponse &&
      getUserDetailsResponse.defaultWorkspace &&
      getUserDetailsResponse.defaultWorkspace.id
    ) {
      setShowModal(false);
      dispatch(
        allShowCase(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          1,
          pagination.limit
        )
      );
      if (
        createShowCaseResponse &&
        !createShowCaseError &&
        session &&
        getUserDetailsResponse &&
        getUserDetailsResponse.defaultWorkspace &&
        getUserDetailsResponse.defaultWorkspace.id
      ) {
        toast({
          variant: 'default',
          title: 'Showcase has been created successfully!',
          duration: 2000
        });
        dispatch(saveCreateShowCase(null as any));
      }
      if (createShowCaseError) {
        dispatch(setCreateShowCaseError(null as any));
        toast({
          variant: 'destructive',
          title: createShowCaseError,
          duration: 2000
        });
      }
    }

    if (
      (deleteShowCaseResponse || deleteShowCaseError) &&
      !deleteShowCaseLoading &&
      session &&
      getUserDetailsResponse &&
      getUserDetailsResponse.defaultWorkspace &&
      getUserDetailsResponse.defaultWorkspace.id
    ) {
      setDeleteDemo({
        id: '',
        showDeleteModal: false,
      });
      dispatch(
        allShowCase(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          pagination.page,
          pagination.limit
        )
      );
      if (
        deleteShowCaseResponse &&
        !deleteShowCaseError &&
        session &&
        getUserDetailsResponse &&
        getUserDetailsResponse.defaultWorkspace &&
        getUserDetailsResponse.defaultWorkspace.id
      ) {
        toast({
          variant: 'default',
          title: 'Showcase has been deleted successfully!',
          duration: 2000
        });
        dispatch(saveDeleteShowCase(null as any));
      }
      if (deleteShowCaseError) {
        dispatch(setDeleteShowCaseError(null as any));
        toast({
          variant: 'destructive',
          title: deleteShowCaseError,
          duration: 2000
        });
      }
    }
  }
}, [
  getUserDetailsResponse,
  allShowCaseErrorDetails,
  allShowCaseLoading,
  allShowCaseResponse,
  createShowCaseError,
  createShowCaseLoading,
  createShowCaseResponse,
  deleteShowCaseError,
  deleteShowCaseLoading,
  deleteShowCaseResponse,
  renameShowCaseError,
  renameShowCaseLoading,
  renameShowCaseResponse,
  moveShowcaseError,
  moveShowcaseLoading,
  moveShowcaseResponse,
  session,
  pagination.page,
  pagination.limit,
  dispatch,
]);

  
  
  useEffect(() => {
    if (allShowCaseResponse?.data) {
      setLocalShowcases(allShowCaseResponse.data);
    }
  }, [allShowCaseResponse?.data]);

  const handleCreate = () => {
    navigation('/showcases/create');
  };
  const closeModal = () => {
    setShowModal(!showModal);
  };

  const handlePageChange = (page: number) => {
    if (
      session &&
      getUserDetailsResponse &&
      getUserDetailsResponse.defaultWorkspace &&
      getUserDetailsResponse.defaultWorkspace.id
    ) {
      setPagination((prev) => ({
        ...prev,
        page,
      }));
      dispatch(
        allShowCase(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          page,
          pagination.limit
        )
      );
    }
  };

  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 3;

    let startPage = Math.max(
      1,
      pagination.page - Math.floor(maxVisiblePages / 2)
    );
    const endPage = Math.min(
      pagination.totalPages,
      startPage + maxVisiblePages - 1
    );

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }

    return pageNumbers;
  };

  const renderPagination = () => {
    return (
      <div
        className={styles['pagination-controls']}
        style={{
          display: 'flex',
          justifyContent: 'right',
          alignItems: 'right',
        }}
      >
        <div className={styles['pagination-buttons']}>
          <button
            className={styles['pagination-button']}
            onClick={() => handlePageChange(pagination.page - 1)}
            disabled={pagination.page === 1}
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>
          {getPageNumbers().map((page) => (
            <button
              key={page}
              className={`${styles['pagination-button']} ${
                page === pagination.page ? styles['active'] : ''
              }`}
              onClick={() => handlePageChange(page)}
            >
              {page}
            </button>
          ))}
          <button
            className={styles['pagination-button']}
            onClick={() => handlePageChange(pagination.page + 1)}
            disabled={pagination.page === pagination.totalPages}
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </button>
        </div>
      </div>
    );
  };

  const [showSteps, setShowSteps] = useState(false);
  const formatCategory = (category: string) => {
    return category === 'SHARED_WORKSPACE' ? 'SHARED' : category;
  };
  const handleShowStepsToggle = () => {
    // Toggle visibility
    setShowSteps((prev) => {
      const newValue = !prev;

      // After setting to "true", scroll into view
      if (newValue) {
        // Delay scroll to allow DOM to render the div
        setTimeout(() => {
          const target = document.getElementById('stepsDiv');
          if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
          }
        }, 100); // 100ms delay is usually enough
      }

      return newValue;
    });
  };

  const handleNavigate = () => {
    window.open(
      'https://chromewebstore.google.com/detail/happydemoio/hglolikmflgadmkaheflokcchfkfafde',
      '_blank'
    );
  };

  const messages = ['Loading your showcases...', 'Fetched data...'];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return deleteShowCaseLoading ||
    renameShowCaseLoading ||
    createShowCaseLoading ||
    allShowCaseLoading ? (
    <div className={styles['loadercontainer']}>
      {/* <span className={styles['loader']}></span> */}
      <div className={styles['loadercontainer']}>
        <div className={styles['loader-container']}>
          <div className={styles['rotating-group']}>
            <svg className={styles['arc-svg']} viewBox="0 0 200 200">
              <path
                className={styles['arc-path']}
                d="M 156.57 43.43 A 80 80 0 1 1 43.43 156.57"
                strokeDasharray="200.2 62.8"
              />
              <path
                className={styles['arc-path']}
                d="M 43.43 156.57 A 80 80 0 1 1 156.57 43.43"
                strokeDasharray="200.2 62.8"
              />
            </svg>
            <div className={`${styles['dot']} ${styles['dot-1']}`}></div>
            <div className={`${styles['dot']} ${styles['dot-2']}`}></div>
          </div>
          <div className={styles['play-icon']}></div>
        </div>
        <div className={styles['loader-text']}>{messages[index]}</div>
      </div>
    </div>
  ) : (
    <div className={styles['container']}>
      <style>{`
        .main_body {
          background: #f9f9f9 !important;
        }
          .nav
          {
          background: #f9f9f9 !important;
          border-bottom: transparent !important
          }
          .wrapper-container
          {
          background-color: #f9fafb !important
          }
           .nav-item .nav-link.active {
   color: #FF6D00 !important;
   }
   .nav-item .nav-link::after {
   border-radius: 0.25rem 0.25rem !important;
             }
`}</style>
      <ViewContainer className={styles['settingContainer']}>
        <WrapperContainer>
          <Row>
            <Col sm="12">
              <div
                className={`${styles['members-header']} mb-4 mt-2 d-flex justify-content-between align-items-center`}
              >
                <div className={styles['header-content']}>
                  <h2 className="text-xl font-semibold text-gray-900 mb-0">
                    Showcases
                  </h2>
                  <p className="text-[#676767] text-xs font-normal mb-0">
                    Create a unified story by grouping happydemos into one
                    shareable and embeddable showcase.
                  </p>
                </div>
                {role !== 'Viewer' && (
                  <FeatureGate id="showcase_create">
                    {(isEnabled: boolean) => (
                      <div className="d-flex justify-content-end gap-[5px]">
                        <Button
                          onClick={() => setShowModal(true)}
                          className="bg-orange-500 text-white  rounded hover:bg-orange-600 transition-colors !h-[34px] !leading-[32px] pt-0 pb-0  !text-xs !border-[#ff6f00] d-flex flex-row gap-2 align-items-center disabled:bg-orange-500 disabled:hover:bg-orange-500 disabled:cursor-not-allowed"
                          disabled={!isEnabled}
                        >
                          <Image
                            src="../assets/icons/Frame (15).svg"
                            className="w-[20px]"
                          />
                          Create Showcase
                        </Button>
                        {!isEnabled && (
                          <Badge
                            className="rounded-[6px] text-[0.875rem] font-normal ps-3 pe-3 pt-0 pb-0 text-white 
                                           bg-gradient-to-r from-[#FF6D00] to-[#7B2CBF] h-[35px] leading-[35px] cursor-pointer"
                            onClick={() => navigation('/billing')}
                          >
                            Upgrade
                          </Badge>
                        )}
                      </div>
                    )}
                  </FeatureGate>
                )}
              </div>
            </Col>
          </Row>
          {/* <Row className="mb-3">
          <Col sm="12" className="d-flex flex-row justify-content-end">
            <Button
              style={{
                backgroundColor: '#ff6f00',
                color: 'white',
                border: '1px solid #ff6f00',
              }}
              onClick={() => setShowModal(true)}
              className="d-flex flex-row gap-2 align-items-center"
            >
              <Image src="../assets/icons/Frame (15).svg" />
              Create Showcase
            </Button>
          </Col>
        </Row> */}

          <Row>
            {/* <Col sm="12">
              <Table>
                <thead className='table-header'>
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Published</th>
                    <th>Shared</th>
                    <th>Created</th>
                    <th className="text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {allShowCaseResponse &&
                  allShowCaseResponse.data &&
                  allShowCaseResponse.data.length > 0 ? (
                    allShowCaseResponse.data.map((showcase: any) => (
                      <tr key={showcase.id}>
                        <td
                          onClick={() =>
                            navigation(`/showcases/details/${showcase.id}`)
                          }
                        >
                          {showcase.name}
                        </td>
                        <td
                          onClick={() =>
                            navigation(`/showcases/details/${showcase.id}`)
                          }
                        >
                          {showcase.category}
                        </td>
                        <td
                          onClick={() =>
                            navigation(`/showcases/details/${showcase.id}`)
                          }
                        >
                          {showcase.published ? 'Yes' : 'No'}
                        </td>
                        <td
                          onClick={() =>
                            navigation(`/showcases/details/${showcase.id}`)
                          }
                        >
                          {showcase.shared ? 'Yes' : 'No'}
                        </td>
                        <td
                          onClick={() =>
                            navigation(`/showcases/details/${showcase.id}`)
                          }
                        >
                          {new Date(
                            parseInt(showcase.created_at)
                          ).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </td>
                        <td>
                          <div className="d-flex flex-row gap-3 justify-content-center">
                            <div className="text-center">
                              <OverlayTrigger
                                placement="top"
                                delay={{ show: 20, hide: 20 }}
                                overlay={renameShowcaseTooltip}
                              >
                                <span
                                  style={{
                                    textDecoration: 'underline',
                                    cursor: 'pointer',
                                  }}
                                >
                                  <Image
                                    src="../assets/icons/Frame (7).svg"
                                    className="cursor-pointer h-4 w-4"
                                    onClick={() => {
                                      setRenameFolder({
                                        id: showcase.id,
                                        name: showcase.name,
                                        show: true,
                                      });
                                    }}
                                  />
                                </span>
                              </OverlayTrigger>
                            </div>

                            <div className="text-center">
                              <OverlayTrigger
                                placement="top"
                                delay={{ show: 20, hide: 20 }}
                                overlay={moveShowcaseTooltip}
                              >
                                <span
                                  style={{
                                    textDecoration: 'underline',
                                    cursor: 'pointer',
                                  }}
                                >
                                  <Image
                                    src="../assets/icons/Frame (8).svg"
                                    className="cursor-pointer h-4 w-4"
                                    onClick={() => {
                                      setMoveShowcase({
                                        id: showcase.id,
                                        name: showcase.category,
                                        show: true,
                                      });
                                    }}
                                  />
                                </span>
                              </OverlayTrigger>
                            </div>
 <div className="text-center">
                              <OverlayTrigger
                                placement="top"
                                delay={{ show: 20, hide: 20 }}
                                overlay={deleteShowcaseTooltip}
                              >
                                <span
                                  style={{
                                    textDecoration: 'underline',
                                    cursor: 'pointer',
                                  }}
                                >
                                  <Image
                                    src="../assets/icons/Frame (9).svg"
                                    className="cursor-pointer h-4 w-4"
                                    onClick={() => {
                                      setDeleteDemo({
                                        id: showcase.id,
                                        showDeleteModal: true,
                                      });
                                    }}
                                  />
                                </span>
                              </OverlayTrigger>
                            </div>

                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="text-center">
                        No data found
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
              {!allShowCaseLoading &&
                allShowCaseResponse?.data?.length > 0 &&
                renderPagination()}
            </Col> */}
            <Col sm="12">
              <div className="">
                {localShowcases?.length > 0 ? (
                  localShowcases.map((showcase: any) => (
                    <div
                      key={showcase.id}
                      className="bg-white shadow-sm rounded-xl border border-gray-200 p-4 hover:shadow-md transition relative mb-3 d-flex align-items-center justify-content-between"
                      style={{ cursor: 'pointer' }}
                      onClick={() =>
                        navigation(`/showcases/details/${showcase.id}`)
                      }
                    >
                      <div className="d-flex align-items-center cursor-pointer gap-4">
                        <div className="bg-indigo-100 leading-[45px] w-[45px] h-[45px] rounded-[8px] text-center d-flex align-items-center justify-content-center">
                          <PiSlideshowDuotone className="text-indigo-500 text-xl" />
                        </div>

                        <div>
                          <h2 className="text-sm font-semibold text-gray-900 mb-0 cursor-pointer truncate">
                            {showcase.name}
                          </h2>

                          <p className="font-normal text-gray-500 mb-1 text-[11px]">
                            Created on{' '}
                            {new Date(
                              parseInt(showcase.created_at)
                            ).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </p>
                          <div className="flex items-center text-sm text-gray-700 gap-3">
                            <span className="flex items-center gap-1 text-xs">
                              <BiSolidCategory />
                              {formatCategory(showcase.category)} Showcase
                            </span>
                            <span className="flex items-center gap-1 text-xs">
                              <MdPublish className="text-lg" />
                              {showcase.published ? 'Yes' : 'No'} Published
                            </span>
                            <span className="flex items-center gap-1 text-xs">
                              <FaShare />
                              {showcase.shared ? 'Yes' : 'No'} Shared
                            </span>
                          </div>
                        </div>
                      </div>
                      {role !== 'Viewer' && (
                        <div className="flex items-center gap-2 justify-content-right">
                          {/* <Image
                src="../assets/icons/Frame (7).svg"
                className="text-gray-400 !text-xs hover:text-gray-800"
                onClick={(e) => {
                  e.stopPropagation();
                  setRenameFolder({ id: showcase.id, name: showcase.name, show: true });
                }}
              /> */}
                          <MdDriveFileRenameOutline
                            title="Rename Showcase"
                            className="text-gray-400 !text-md hover:text-gray-800"
                            onClick={(e) => {
                              e.stopPropagation();
                              setRenameFolder({
                                id: showcase.id,
                                name: showcase.name,
                                show: true,
                              });
                            }}
                          />

                          {/* <Image
                src="../assets/icons/Frame (8).svg"
                className="cursor-pointer h-4 w-4"
                onClick={(e) => {
                  e.stopPropagation();
                  setMoveShowcase({ id: showcase.id, name: showcase.category, show: true });
                }}
              /> */}
                          {/* <LuFolderInput
                          title="Move Showcase"
                          className="text-gray-400 !text-md hover:text-gray-800"
                          onClick={(e) => {
                            e.stopPropagation();
                            setMoveShowcase({
                              id: showcase.id,
                              name: showcase.category,
                              show: true,
                            });
                          }}
                        /> */}

                          <LuFolderInput
                            title="Move Showcase"
                            className="text-gray-400 !text-md hover:text-gray-800"
                            onClick={(e) => {
                              e.stopPropagation();
                              setMoveShowcase({
                                id: showcase.id,
                                name: showcase.name,
                                currentCategory: showcase.category,
                                show: true,
                              });
                            }}
                          />

                          <RiDeleteBin5Line
                            title="Delete Showcase"
                            className="text-gray-400 !text-md hover:text-gray-800"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteDemo({
                                id: showcase.id,
                                showDeleteModal: true,
                              });
                            }}
                          />
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="w-100 text-center py-4 pt-0">
                    <div>
                      <div className="ps-[0px] pe-[0px] mb-[35px]">
                        <div
                          className="p-6 gap-2 d-flex align-items-center bg-[#f5f3ff] shadow-md rounded-xl"
                          style={{
                            background:
                              'linear-gradient(-90deg, rgba(150, 19, 255, 0.06) 0%, rgba(194, 119, 255, 0.2) 100%)',
                          }}
                        >
                          <Image
                            src="../assets/icons/create.jpeg"
                            className="rounded-xl h-[150px]"
                          />
                          <div className="ms-5 !text-left">
                            <h2 className="text-xl font-bold mb-1">
                              Create a new demo
                            </h2>
                            <p className="text-[#676767] text-sm font-normal mb-0">
                              Create elegant interactive product demos in
                              minutes. Close more deals, drive product adoption
                              and accelerate time-to-value.
                            </p>
                            <button
                              className={
                                'bg-[#ff6f00] text-white px-6 py-2 rounded !hover:[#ea580c] text-xs font-semibold mt-3'
                              }
                              onClick={handleShowStepsToggle}
                            >
                              Create from extension
                            </button>
                          </div>
                        </div>
                      </div>
                      {showSteps && (
                        <div
                          className="step mt-4  mt-[35px] mb-[35px]"
                          id="stepsDiv"
                        >
                          <div
                            className="p-6 gap-2 d-flex align-items-center bg-[#f5f3ff] shadow-md rounded-xl"
                            style={{
                              background:
                                'linear-gradient(175deg, rgba(255, 109, 0, 0.01) 7.85%, rgba(255, 109, 0, 0.1) 124.51%)',
                            }}
                          >
                            <div className="relative w-full">
                              <div className="flex flex-col items-center justify-center text-center px-6 py-4">
                                <div className="bg-[#ff6f00] w-[50px] h-[50px] mb-3 rounded-[50%] text-[#fff] d-flex align-items-center">
                                  <FaRocket className="text-md text-center m-auto" />
                                </div>
                                <h2 className="text-2xl font-bold text-black mb-2 text-xl font-semibold text-gray-900 mb-0">
                                  How to Create Your Demo
                                </h2>
                                <p className="text-gray-700 text-base max-w-md text-[#676767] text-xs font-normal mb-2">
                                  Follow these simple steps to record your first
                                  demo
                                </p>

                                <Row className="mt-6 d-flex flex-wrap">
                                  {[
                                    {
                                      number: 1,
                                      icon: (
                                        <RiEarthFill className="text-lg text-[#ff6f00]" />
                                      ),
                                      title: 'Navigate to Website',
                                      desc: 'Open the website or application you want to create a demo for in your browser.',
                                    },
                                    {
                                      number: 2,
                                      icon: (
                                        <IoExtensionPuzzle className="text-lg text-[#ff6f00]" />
                                      ),
                                      title: 'Find Extension Icon',
                                      desc: 'Look for our extension icon in the top-right corner of your browser toolbar.',
                                    },
                                    {
                                      number: 3,
                                      icon: (
                                        <GiArrowCursor className="text-lg text-[#ff6f00]" />
                                      ),
                                      title: 'Click on Icon',
                                      desc: 'Click the extension icon to open the extension menu and access recording options.',
                                    },
                                    {
                                      number: 4,
                                      icon: (
                                        <FaRecordVinyl className="text-lg text-[#ff6f00]" />
                                      ),
                                      title: 'Start Recording',
                                      desc: 'Choose “Start Recording Demos” from the menu to begin capturing your demo.',
                                    },
                                    {
                                      number: 5,
                                      icon: (
                                        <FaCircleStop className="text-lg text-[#ff6f00]" />
                                      ),
                                      title: 'Stop Recording',
                                      desc: 'Once done, click stop recording. Your demo will be ready in our dashboard.',
                                    },
                                    {
                                      number: <FaCheck />,
                                      icon: (
                                        <LuCircleDashed className="text-lg text-[#26d726]" />
                                      ),
                                      title: 'Demo Ready!',
                                      desc: 'Your interactive demo is now ready to share and showcase to your audience.',
                                    },
                                  ].map((item, idx, arr) => {
                                    const isLast = idx === arr.length - 1;
                                    return (
                                      <Col
                                        sm="4"
                                        key={idx}
                                        className="d-flex mb-3"
                                      >
                                        <div
                                          className={`p-3 rounded-[10px] text-left d-flex flex-column h-100 w-100 shadow-sm ${
                                            isLast
                                              ? 'bg-[#e6fbee] border !border-[#3be33b]'
                                              : 'bg-white border-transparent'
                                          }`}
                                        >
                                          <div className="d-flex align-items-center gap-2 mb-3">
                                            <div
                                              className={`font-semibold text-xs w-[30px] h-[30px] rounded-[50%] text-[#fff] d-flex align-items-center justify-content-center ${
                                                isLast
                                                  ? 'bg-[#13b213] text-white'
                                                  : 'bg-[#ff6f00] text-white'
                                              }`}
                                            >
                                              {item.number}
                                            </div>
                                            <div className="d-flex align-items-center gap-2">
                                              {item.icon}
                                            </div>
                                          </div>
                                          <h3 className="font-semibold mb-2 text-sm">
                                            {item.title}
                                          </h3>
                                          <p className="text-gray-700 text-xs font-normal mb-0">
                                            {item.desc}
                                          </p>
                                        </div>
                                      </Col>
                                    );
                                  })}
                                </Row>

                                <div className="d-flex align-items-center gap-3 bg-[#fff] border-2 w-full justify-content-between border-dashed mt-2 border-[#fed7aa] p-3 rounded-[8px]">
                                  <div className="d-flex align-items-center gap-3">
                                    <div className="bg-[#feecd4] w-[40px] h-[40px] rounded-[50%] text-[#ff6f00] d-flex align-items-center">
                                      <FaRocket className="text-md text-center m-auto" />
                                    </div>
                                    <div className="text-left">
                                      <h2 className="font-semibold mb-0 text-sm">
                                        Pro Tip
                                      </h2>
                                      <p className="text-gray-700 text-xs font-normal mb-0">
                                        Record multiple short demos for
                                        different features to keep your audience
                                        engaged!
                                      </p>
                                    </div>
                                  </div>
                                  <button
                                    onClick={handleNavigate}
                                    className="bg-orange-500 text-white px-6 py-2 rounded hover:bg-orange-600 text-xs font-semibold"
                                  >
                                    Get Started
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {!allShowCaseLoading &&
                allShowCaseResponse?.data?.length > 0 &&
                renderPagination()}
            </Col>
          </Row>
        </WrapperContainer>
      </ViewContainer>

      {showModal && (
        <Dialog open={showModal} onOpenChange={closeModal}>
          <DialogContent>
            <Formik
              initialValues={{ folderName: '' }}
              validationSchema={sharedWorkspaceSchema}
              onSubmit={(values) => {
                if (
                  values &&
                  session &&
                  getUserDetailsResponse?.defaultWorkspace?.id
                ) {
                  const newVal = {
                    workspace_id: getUserDetailsResponse.defaultWorkspace.id,
                    name: values.folderName,
                  };
                  dispatch(createShowCase(newVal, session.access_token));
                }
              }}
            >
              {({
                values,
                errors,
                touched,
                handleChange,
                handleSubmit,
                resetForm,
              }) => (
                <Form onSubmit={handleSubmit}>
                  <DialogHeader>
                    <DialogTitle>Create New Showcase</DialogTitle>
                  </DialogHeader>
                  <div className="grid w-full mt-4 mb-4">
                    <div>
                      <label
                        htmlFor="name"
                        className="text-base text-[#19212A] font-medium mb-2"
                      >
                        Showcase Name
                      </label>
                      <Field
                        name="folderName"
                        render={() => (
                          <div>
                            <TextInput
                              type="text"
                              placeholder="Enter name of your showcase"
                              value={values.folderName}
                              onChange={handleChange('folderName')}
                              isValid={touched.folderName && !errors.folderName}
                              isInvalid={!!errors.folderName}
                              errorMsg={
                                (touched.folderName && errors.folderName) || ''
                              }
                              maxLength={30}
                              className=" mb-1"
                            />
                            <span className="text-danger !text-xs text-right d-block">
                              {values.folderName.length} / 30
                            </span>
                          </div>
                        )}
                      />
                    </div>
                  </div>
                  <DialogFooter className="flex gap-2 !justify-center">
                    <DialogClose asChild>
                      <Button
                        variant="white"
                        className="!w-[120px]"
                        type="button"
                        onClick={() => {
                          resetForm();
                          setShowModal(false);
                        }}
                      >
                        Cancel
                      </Button>
                    </DialogClose>
                    <Button
                      style={{
                        backgroundColor: '#ff6f00',
                        color: 'white',
                        border: '1px solid #ff6f00',
                      }}
                      className="!w-[180px]"
                      type="submit"
                      loading={createShowCaseLoading}
                      disabled={!values.folderName}
                    >
                      Create Folder
                    </Button>
                  </DialogFooter>
                </Form>
              )}
            </Formik>
          </DialogContent>
        </Dialog>
      )}

      <Dialog
        open={renameFolder.show}
        onOpenChange={() => {
          setRenameFolder({
            id: '',
            name: '',
            show: false,
          });
        }}
      >
        <DialogContent>
          <Formik
            initialValues={{
              folderName: renameFolder.name || '',
            }}
            validationSchema={sharedWorkspaceSchema}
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
                    <DialogTitle>Rename Showcase</DialogTitle>
                  </DialogHeader>
                  <div className="grid w-full mt-4 mb-4">
                    <div>
                      <label
                        htmlFor="name"
                        className="text-base text-[#19212A] font-medium mb-2"
                      >
                        Showcase Name
                      </label>
                      <Field
                        name="folderName"
                        render={() => (
                          <div>
                            <TextInput
                              type="text"
                              placeholder="Enter name of your showcase name"
                              value={values.folderName}
                              onChange={(e) =>
                                handleChange({
                                  target: {
                                    name: 'folderName',
                                    value: e.target.value.trimStart(),
                                  },
                                })
                              }
                              onBlur={() => setFieldTouched('folderName')}
                            />
                          </div>
                        )}
                      />
                    </div>
                  </div>
                  <DialogFooter className="flex gap-2 !justify-center">
                    <DialogClose asChild>
                      <Button
                        variant="white"
                        className="!w-[120px]"
                        type="button"
                        onClick={() => {
                          setRenameFolder({
                            id: '',
                            name: '',
                            show: false,
                          });
                        }}
                      >
                        Cancel
                      </Button>
                    </DialogClose>
                    <Button
                      variant="primary"
                      className="!w-[210px]"
                      type="submit"
                      disabled={!values.folderName}
                      loading={renameShowCaseLoading}
                      onClick={() => {
                        const newVal = {
                          name: values.folderName,
                        };
                        dispatch(
                          renameShowCase(
                            newVal,
                            renameFolder.id,
                            session.access_token
                          )
                        );
                      }}
                    >
                      Update Showcase Name
                    </Button>
                  </DialogFooter>
                </Form>
              );
            }}
          </Formik>
        </DialogContent>
      </Dialog>

      {/* delete */}
      <Dialog
        open={deleteDemo.showDeleteModal}
        onOpenChange={() =>
          setDeleteDemo({
            id: '',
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
              Are you sure you want to delete this showcase? This action cannot
              be undone.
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
                if (deleteDemo.id && session) {
                  dispatch(
                    fetchDeleteShowcase(deleteDemo.id, session.access_token)
                  );
                }
              }}
              loading={deleteShowCaseLoading}
            >
              Delete Showcase
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={moveShowcase.show}
        onOpenChange={() =>
          setMoveShowcase({
            id: '',
            name: '',
            currentCategory: '',
            show: false,
          })
        }
      >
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
                  className="h-6 w-6 text-blue-600"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                  />
                </svg>
              </div>
              Confirmation
            </DialogTitle>
            <DialogDescription className="text-center p-4">
              Are you sure you want to move this showcase from{' '}
              <strong>{formatCategory(moveShowcase.currentCategory)}</strong> to{' '}
              <strong>
                {formatCategory(
                  moveShowcase.currentCategory === 'PERSONAL'
                    ? 'SHARED_WORKSPACE'
                    : 'PERSONAL'
                )}
              </strong>{' '}
              showcase?
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex gap-2 !justify-center">
            <DialogClose asChild>
              <Button
                variant="white"
                className="!w-[120px]"
                type="button"
                onClick={() =>
                  setMoveShowcase({
                    id: '',
                    name: '',
                    currentCategory: '',
                    show: false,
                  })
                }
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              variant="primary"
              className="!w-[170px]"
              type="submit"
              loading={moveShowcaseLoading}
              onClick={() => {
                const targetCategory =
                  moveShowcase.currentCategory === 'PERSONAL'
                    ? 'SHARED_WORKSPACE'
                    : 'PERSONAL';

                const newVal = { category: targetCategory };

                if (
                  newVal &&
                  session &&
                  getUserDetailsResponse &&
                  getUserDetailsResponse.defaultWorkspace &&
                  getUserDetailsResponse.defaultWorkspace.id
                ) {
                  dispatch(
                    fetchmoveShowcase(
                      newVal,
                      moveShowcase.id,
                      session.access_token
                    )
                  );
                  setLocalShowcases((prev) =>
                    prev.filter((item) => item.id !== moveShowcase.id)
                  );

                  setMoveShowcase({
                    id: '',
                    name: '',
                    currentCategory: '',
                    show: false,
                  });
                }
              }}
            >
              Move Showcase
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default Showcases;
