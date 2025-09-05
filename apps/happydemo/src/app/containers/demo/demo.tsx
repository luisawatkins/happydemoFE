import {
  Button,
  Card,
  Col,
  Container,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  H1,
  H2,
  H4,
  H5,
  H6,
  Image,
  Row,
  Table,
  TextInput,
  useToast,
} from '@hd/ui-components';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChevronLeft,
  faChevronRight,
  faSearch,
} from '@fortawesome/free-solid-svg-icons';
import styles from './demo.module.scss';
import { Dropdown, Pagination, Form } from 'react-bootstrap';
import { Nav } from '@hd/ui-components';
import {
  JSXElementConstructor,
  Key,
  ReactElement,
  ReactNode,
  ReactPortal,
  useEffect,
  useState,
  useRef,
} from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';

import { useAuth } from '../auth-scree/auth-provider/AuthProvider';
import {
  FetchDemoByStep,
  FetchDemoList,
  FetchDemoList1,
  moveDemoOutOfFolder,
} from '../../store/demo/actions';

import {
  FetchfolderList,
  getFolderDemoDetailsRequest,
  createFolderRequest,
  updateFolderRequest,
  FetchDeletefolder,
  FetchSharedFolderList,
  FetchSharedDemoList,
  FetchPersonalFolderList,
  FetchPersonalDemoList,
  moveFolderRequest,
} from '../../store/folder/actions';
import {
  FetchDeleteDemo,
  FetchUpdateDemoReq,
  FetchMoveDemoInFolder,
} from '../../store/demo/actions';
import {
  saveCreateFolder,
  setCreateFolderError,
  saveUpdateFolder,
  setUpdateFolderError,
  saveDeleteFolder,
  saveMoveFolder,
  setDeleteFolderError,
  setMoveFolderError,
} from '../../store/folder/reducer';

import {
  saveDeleteDemo,
  saveMoveDemoInFolder,
  saveUpdateDemoNameCatagary,
  setMoveDemoInFolderError,
} from '../../store/demo/reducer';
import { CommonUtils, DateUtils } from '@api-sdk';
import { useLocation, useNavigate } from 'react-router-dom';
import * as Yup from 'yup';
import { Field, Form as BootstrapForm, Formik, useFormik } from 'formik';
import { Tooltip, OverlayTrigger } from 'react-bootstrap';
import { FiChevronDown, FiChevronUp } from 'react-icons/fi';
import PaginationControls from '../Pagination/PaginationControls';
import { FaEye } from 'react-icons/fa6';
import { FaUser } from 'react-icons/fa';
import { FaFolder } from 'react-icons/fa6';
import { FaRocket } from 'react-icons/fa';
import { RiEarthFill } from 'react-icons/ri';
import { IoExtensionPuzzle } from 'react-icons/io5';
import { GiArrowCursor } from 'react-icons/gi';
import { FaRecordVinyl } from 'react-icons/fa';
import { FaCircleStop } from 'react-icons/fa6';
import { FaCheck } from 'react-icons/fa6';
import { LuCircleDashed } from 'react-icons/lu';
import { RiListOrdered2 } from 'react-icons/ri';

/* eslint-disable-next-line */
export interface PaginationState {
  currentPage: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

interface PaginationControlsProps {
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}
export interface DemoProps {}

export function Demo(props: DemoProps) {
  const [preDemoPage, setPreDemoPage] = useState(1);
  5;
  const role = localStorage.getItem('WSrole');
  const { toast } = useToast();
  const { session } = useAuth();
  const dispatch = useAppDispatch();
  const navigation = useNavigate();
  const location = useLocation();
  const highlightFolderId = location.state?.highlightFolderId || null;
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  const messages = ['Loading Demos...', 'Fetched data...'];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Redux state
  const demoListResponse = useAppSelector(
    (state: any) => state.demoReducer.demoListResponse
  );
  const demoListError = useAppSelector(
    (state) => state.demoReducer.demoListError
  );
  const demoListloading = useAppSelector(
    (state) => state.demoReducer.demoListloading
  );
  const folderListResponse = useAppSelector(
    (state) => state.folderReducer.folderListResponse
  );
  const folderListError = useAppSelector(
    (state) => state.folderReducer.folderListError
  );
  const folderListloading = useAppSelector(
    (state) => state.folderReducer.folderListloading
  );
  const getUserDetailsResponse = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );
  const createFolderError = useAppSelector(
    (state: any) => state.folderReducer.createFolderError
  );
  const createFolderResponse = useAppSelector(
    (state) => state.folderReducer.createFolderResponse
  );
  const createFolderloading = useAppSelector(
    (state) => state.folderReducer.createFolderloading
  );
  const updateFolderError = useAppSelector(
    (state: any) => state.folderReducer.updateFolderError
  );
  const updateFolderResponse = useAppSelector(
    (state) => state.folderReducer.updateFolderResponse
  );
  const updateFolderloading = useAppSelector(
    (state) => state.folderReducer.updateFolderloading
  );
  const deleteDemoResponse = useAppSelector(
    (state) => state.demoReducer.deleteDemoResponse
  );
  const deleteDemoError = useAppSelector(
    (state: any) => state.demoReducer.deleteDemoError
  );
  const deleteDemoloading = useAppSelector(
    (state) => state.demoReducer.deleteDemoLoading
  );
  const updateDemoNameCatagaryError = useAppSelector(
    (state: any) => state.demoReducer.updateDemoNameCatagaryError
  );
  const updateDemoNameCatagaryResponse = useAppSelector(
    (state) => state.demoReducer.updateDemoNameCatagaryResponse
  );
  const updateDemoNameCatagaryloading = useAppSelector(
    (state) => state.demoReducer.updateDemoNameCatagaryloading
  );
  const moveDemoInFolderLoading = useAppSelector(
    (state) => state.demoReducer.moveDemoInFolderLoading
  );

  // Local state
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  useEffect(() => {
    if (demoListResponse || folderListResponse) {
      setIsInitialLoad(false);
    }
  }, [demoListResponse, folderListResponse]);
  const [showAllFolders, setShowAllFolders] = useState(false);
  const [showFolder, setShowFolder] = useState(false);
  const [showSharedDemo, setShowSharedDemo] = useState(0);
  const [showPersonalDemo, setShowPersonalDemo] = useState(0);
  const [totelViewCount, setTotelViewCount] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [showAllDemos, setShowAllDemos] = useState(false);
  const demoItemsPerPage = 6;
  const [demoCurrentPage, setDemoCurrentPage] = useState(1);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [folderCurrentPage, setFolderCurrentPage] = useState(1);
  const [selectedFolderMove, setSelectedFolderMove] = useState<any>(null);
  const [selectedTab, setSelectedTab] = useState<'folders' | 'demos'>(
    'folders'
  );
  const [moveModalStep, setMoveModalStep] = useState<'destination' | 'folders'>(
    'destination'
  );
  const [selectedDestinationType, setSelectedDestinationType] = useState<
    'shared' | 'personal' | null
  >(null);

  const handleDemoPageChange = (page: number) => {
    setDemoCurrentPage(page);
  };
  const [showDeleteModal, setShowDeleteModal] = useState({
    id: '',
    show: false,
  });
  const [renameFolder, setRenameFolder] = useState({
    id: '',
    name: '',
    show: false,
  });
  const [showMoveDemo, setShowMoveDemo] = useState({
    id: '',
    folderId: '',
    name: '',
    show: false,
  });
  const [moveDemoInFolder, setMoveDemoInFolder] = useState({
    demoId: '',
    show: false,
  });

  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [lastMovedFolder, setLastMovedFolder] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [itemsPerPage] = useState(6);
  const [key, setKey] = useState('All Folders');
  const [showTableSection, setShowTableSection] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const [activeTab, setActiveTab] = useState<'folders' | 'demos'>('folders');
  const handleNavSelect = (eventKey: string | null) => {
    if (eventKey) {
      setKey(eventKey);
    }
  };
  const [remainDemo, setRemainDemo] = useState({
    id: '',
    name: '',
    show: false,
  });

  const [deleteDemo, setDeleteDemo] = useState({
    id: '',
    showDeleteModal: false,
  });

  const handleFolderView = () => {
    setShowFolder(!showFolder);
  };

  const closeModal = () => {
    setShowModal(!showModal);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal({
      id: '',
      show: false,
    });
  };

  const startCapture = () => {
    window.open(
      'https://chromewebstore.google.com/detail/happydemoio/hglolikmflgadmkaheflokcchfkfafde',
      '_blank'
    );
  };

  const handleDropdownToggle = (folderId: string) => {
    setOpenDropdownId((prev) => (prev === folderId ? null : folderId));
  };

  const handleCloseDropdown = () => {
    setOpenDropdownId(null);
  };

  useEffect(() => {
    const handleClickOutside = () => {
      setOpenDropdownId(null);
    };
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  const viewDemo = () => {
    setShowDemoModal(true);
  };

  const closeDemoModal = () => {
    setShowDemoModal(false);
  };

  const deleteFolderloading = useAppSelector(
    (state) => state.folderReducer.deleteFolderloading
  );
  const deleteFolderResponse = useAppSelector(
    (state) => state.folderReducer.deleteFolderResponse
  );
  const deleteFolderError = useAppSelector(
    (state: any) => state.folderReducer.deleteFolderError
  );
  const moveDemoInFolderResponse = useAppSelector(
    (state) => state.demoReducer.moveDemoInFolderResponse
  );
  const moveDemoInFolderError = useAppSelector(
    (state: any) => state.demoReducer.moveDemoInFolderError
  );
  const personalFolderListResponse = useAppSelector(
    (state: any) => state.folderReducer.personalFolderListResponse
  );
  const personalDemoListResponse = useAppSelector(
    (state: any) => state.folderReducer.personalDemoListResponse
  );
  console.log('personalDemoListResponse', personalDemoListResponse);

  const sharedFolderListResponse = useAppSelector(
    (state: any) => state.folderReducer.sharedFolderListResponse
  );
  const sharedDemoListResponse = useAppSelector(
    (state: any) => state.folderReducer.sharedDemoListResponse
  );
  console.log('sharedDemoListResponse', sharedDemoListResponse);

  const moveFolderError = useAppSelector(
    (state: any) => state.folderReducer.moveFolderError
  );
  const moveFolderloading = useAppSelector(
    (state) => state.folderReducer.moveFolderloading
  );
  const moveFolderResponse = useAppSelector(
    (state) => state.folderReducer.moveFolderResponse
  );

  const createFolderSchema = Yup.object().shape({
    folderName: Yup.string()
      .required('Folder name is required')
      .max(50, 'Folder name must be at most 50 characters')
      .matches(/^[A-Za-z]/, 'Folder name must start with a letter'),
  });

  const [folderPagination, setFolderPagination] = useState<PaginationState>({
    currentPage: 1,
    perPage: 6,
    totalItems: 0,
    totalPages: 0,
    hasNext: false,
    hasPrevious: false,
  });
  const [moveFolder, setMoveFolder] = useState({
    id: '',
    show: false,
  });

  const handleTabSelect = (key: string | null) => {
    if (key === 'folders' || key === 'demos') {
      setSelectedTab(key);
    }
  };

  const [preDemoLimit] = useState(6);
  const formik = useFormik({
    initialValues: {
      preDemoSearch: '',
      preDemoStartDate: '',
      preDemoEndDate: '',
    },
    onSubmit: (values) => {
      if (session && getUserDetailsResponse?.defaultWorkspace?.id) {
        dispatch(
          FetchDemoList1(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token,
            preDemoPage,
            preDemoLimit,
            values.preDemoSearch,
            values.preDemoStartDate || undefined,
            values.preDemoEndDate || undefined
          )
        );
      }
    },
  });
  useEffect(() => {
    if (getUserDetailsResponse?.defaultWorkspace?.id && session.access_token) {
      dispatch(
        FetchDemoList1(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          preDemoPage,
          preDemoLimit,
          formik.values.preDemoSearch,
          formik.values.preDemoStartDate || undefined,
          formik.values.preDemoEndDate || undefined
        )
      );
    }
  }, [
    getUserDetailsResponse.defaultWorkspace.id,
    session.access_token,
    preDemoPage,
    preDemoLimit,
  ]);

  const didFetchSharedFolderListRun = useRef(false);

  useEffect(() => {
    if (session && getUserDetailsResponse?.defaultWorkspace?.id) {
      dispatch(
        FetchfolderList(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          folderPagination.currentPage,
          folderPagination.perPage,
          searchTerm
        )
      );
    }
  }, [
    folderPagination.currentPage,
    folderPagination.perPage,
    searchTerm,
    session,
    getUserDetailsResponse,
    dispatch,
  ]);

  if (
    (moveFolderResponse || moveFolderError) &&
    !moveFolderloading &&
    session &&
    getUserDetailsResponse &&
    getUserDetailsResponse.defaultWorkspace &&
    getUserDetailsResponse.defaultWorkspace.id
  ) {
    setMoveFolder({
      id: '',
      show: false,
    });
    dispatch(
      FetchfolderList(
        getUserDetailsResponse.defaultWorkspace.id,
        session.access_token
      )
    );

    if (
      moveFolderResponse &&
      !moveFolderError &&
      session &&
      getUserDetailsResponse &&
      getUserDetailsResponse.defaultWorkspace &&
      getUserDetailsResponse.defaultWorkspace.id
    ) {
      toast({
        variant: 'default',
        title: 'Folder has been moved to shared workspace successfully!',
        duration: 2000,
      });
      dispatch(saveMoveFolder(null as any));
    }
    if (moveFolderError) {
      dispatch(setMoveFolderError(null as any));
      toast({
        variant: 'destructive',
        title: moveFolderError,
        duration: 2000,
      });
    }
  }

  useEffect(() => {
    const handleClickOutside = () => setOpenDropdownId(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const demoCount = demoListResponse?.demo?.demos.length;
  const closeMoveDemo = () => {
    setShowMoveDemo({
      id: '',
      folderId: '',
      name: '',
      show: false,
    });
  };
  const handleMoveFolder = (folder: any) => {
    setSelectedFolderMove(folder);
    setOpenMoveDialog(true); // open your modal/dialog
  };

  const handleGoToLocation = (folderId: string) => {
    navigation(`/sharedworkspace`, { state: { highlightFolderId: folderId } });
  };

  const handleOpenFolder = (
    folderId: string | null,
    category: string,
    demoId?: string
  ) => {
    if (category === 'PERSONAL') {
      if (folderId) {
        dispatch(
          getFolderDemoDetailsRequest(
            folderId,
            'personal',
            session.access_token
          )
        );
        navigation(`/personalworkspace`, {
          state: { highlightId: demoId },
        });
      } else {
        navigation(`/personalworkspace`, { state: { highlightId: demoId } });
      }
    } else if (category === 'SHARED_WORKSPACE') {
      if (folderId) {
        dispatch(
          getFolderDemoDetailsRequest(folderId, 'shared', session.access_token)
        );
        navigation(`/sharedworkspace`, {
          state: { highlightId: demoId },
        });
      } else {
        navigation(`/sharedworkspace`, { state: { highlightId: demoId } });
      }
    }
  };

  const handleMoveClick = (folder: any) => {
    setSelectedFolder(folder);
    setOpenMoveDialog(true);
  };

  const renderCreateFolderTooltip = (props: any) => (
    <Tooltip id="button-tooltip" {...props}>
      Create Folder
    </Tooltip>
  );
  const renderListFolderTooltip = (props: any) => (
    <Tooltip id="button-tooltip2" {...props}>
      View Folder's in List
    </Tooltip>
  );
  const renderViewFolderTooltip = (props: any) => (
    <Tooltip id="button-tooltip3" {...props}>
      View Folder's in Grid
    </Tooltip>
  );

  const folderSchema = Yup.object().shape({
    folderName: Yup.string()
      .trim()
      .matches(/^[^\s]/, 'Folder name cannot start with a space')
      .required('Folder name is required'),
  });

  const demospaceSchema = Yup.object().shape({
    folderName: Yup.string().required('Demo Name is required'),
  });

  // Removed duplicate API call

  useEffect(() => {
    if (session?.access_token && getUserDetailsResponse?.defaultWorkspace?.id) {
      dispatch(
        FetchfolderList(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          folderCurrentPage,
          itemsPerPage,
          searchTerm
        )
      );
    }
  }, [
    session?.access_token,
    getUserDetailsResponse?.defaultWorkspace?.id,
    folderCurrentPage,
    itemsPerPage,
    searchTerm,
    dispatch,
  ]);

  useEffect(() => {
    if (
      demoListResponse &&
      demoListResponse.demo &&
      demoListResponse.demo.demos
    ) {
      setShowPersonalDemo(
        demoListResponse.demo.demos.filter(
          (demo: any) => demo.category === 'PERSONAL'
        ).length
      );
      setShowSharedDemo(
        demoListResponse.demo.demos.filter(
          (demo: any) => demo.category === 'SHARED_WORKSPACE'
        ).length
      );
      setTotelViewCount(
        demoListResponse.demo.demos.reduce(
          (total: number, demo: any) => demo.total_view_count || 0,
          0
        )
      );
    }

    if ((deleteDemoResponse || deleteDemoError) && !deleteDemoloading) {
      setDeleteDemo({
        id: '',
        showDeleteModal: false,
      });
      if (
        deleteDemoResponse &&
        !deleteDemoError &&
        session &&
        getUserDetailsResponse &&
        getUserDetailsResponse.defaultWorkspace &&
        getUserDetailsResponse.defaultWorkspace.id
      ) {
        toast({
          variant: 'default',
          title: 'Demo deleted successfully!',
          duration: 2000,
        });

        // 🔥 Call API with pagination + search + filters
        dispatch(
          FetchDemoList1(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token,
            preDemoPage,
            preDemoLimit,
            formik.values.preDemoSearch,
            formik.values.preDemoStartDate || undefined,
            formik.values.preDemoEndDate || undefined
          )
        );

        dispatch(
          FetchfolderList(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token
          )
        );
        dispatch(saveDeleteDemo(null as any));
      }
      if (deleteDemoError) {
        toast({
          variant: 'destructive',
          title: deleteDemoError,
          duration: 2000,
        });
      }
    }

    if (
      (updateDemoNameCatagaryResponse || updateDemoNameCatagaryError) &&
      !updateDemoNameCatagaryloading
    ) {
      setShowMoveDemo({
        id: '',
        folderId: '',
        name: '',
        show: false,
      });
      setRemainDemo({
        id: '',
        name: '',
        show: false,
      });
      if (
        updateDemoNameCatagaryResponse &&
        !updateDemoNameCatagaryError &&
        session &&
        getUserDetailsResponse &&
        getUserDetailsResponse.defaultWorkspace &&
        getUserDetailsResponse.defaultWorkspace.id
      ) {
        toast({
          variant: 'default',
          title: 'Demo updated successfully!',
          duration: 2000,
        });

        // 🔥 Call API with pagination + search + filters
        dispatch(
          FetchDemoList1(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token,
            preDemoPage,
            preDemoLimit,
            formik.values.preDemoSearch,
            formik.values.preDemoStartDate || undefined,
            formik.values.preDemoEndDate || undefined
          )
        );

        dispatch(saveUpdateDemoNameCatagary(null as any));
      }
      if (updateDemoNameCatagaryError) {
        toast({
          variant: 'destructive',
          title: updateDemoNameCatagaryError,
          duration: 2000,
        });
      }
    }
  }, [
    getUserDetailsResponse,
    demoListResponse,
    demoListError,
    demoListloading,
    session,
    folderListResponse,
    folderListError,
    folderListloading,
    deleteDemoResponse,
    deleteDemoError,
    deleteDemoloading,
    toast,
    updateDemoNameCatagaryResponse,
    updateDemoNameCatagaryError,
    updateDemoNameCatagaryloading,
  ]);

  useEffect(() => {
    if (folderListResponse && folderListResponse.pagination) {
      setTotalPages(folderListResponse.pagination.total_pages);
      // Update folder pagination state with API response data
      setFolderPagination((prev) => ({
        ...prev,
        currentPage: folderListResponse.pagination.current_page,
        perPage: folderListResponse.pagination.per_page,
        totalItems: folderListResponse.pagination.total_count,
        totalPages: folderListResponse.pagination.total_pages,
        hasNext: folderListResponse.pagination.has_next,
        hasPrevious: folderListResponse.pagination.has_previous,
      }));
    }
  }, [folderListResponse]);

  const PaginationControls = ({
    currentPage,
    totalItems,
    itemsPerPage,
    onPageChange,
  }: PaginationControlsProps) => {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    if (totalPages <= 1) return null;

    const pagesToShow = [];

    if (currentPage > 1) pagesToShow.push(currentPage - 1);
    pagesToShow.push(currentPage);
    if (currentPage < totalPages) pagesToShow.push(currentPage + 1);

    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'right',
          alignItems: 'center',
          gap: '10px',
          marginTop: '20px',
        }}
      >
        {/* Previous Arrow */}
        <Button
          className="rounded-[10px] w-[44px] h-[44px] bg-white border border-gray-300 text-lg"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          style={{ color: '#000' }}
        >
          <FontAwesomeIcon icon={faChevronLeft} />
        </Button>

        {/* Page Numbers */}
        {pagesToShow.map((page) => (
          <Button
            key={page}
            className={`rounded-[10px] w-[44px] h-[44px] text-base font-medium ${
              currentPage === page
                ? 'bg-[#FF6D00] text-white'
                : 'bg-white text-black border border-gray-300'
            }`}
            onClick={() => onPageChange(page)}
          >
            {page}
          </Button>
        ))}

        {/* Next Arrow */}
        <Button
          className="rounded-[10px] w-[44px] h-[44px] bg-white border border-gray-300 text-lg"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          style={{ color: '#000' }}
        >
          <FontAwesomeIcon icon={faChevronRight} />
        </Button>
      </div>
    );
  };

  const handleMoveDemoToFolder = (
    demoId: string,
    folderId: string,
    category: string
  ) => {
    // optimistic update for UI
    setShowSharedDemo((prev) => prev + 1);
    setShowPersonalDemo((prev) => prev - 1);

    const newVal = {
      demoId,
      folderId,
      demoCategoryType: category === 'PERSONAL' ? 'personal' : 'shared',
    };
    dispatch(FetchMoveDemoInFolder(newVal, session.access_token));
  };

  const handleMoveDemoToWorkspace = (demoId: string, category: string) => {
    // Find the demo title from demoListResponse
    const demo = demoListResponse?.demo?.demos?.find(
      (d: any) => d.id === demoId
    );
    const title = demo ? demo.title : '';

    const newVal = {
      demoId,
      folderId: null,
      title,
      demo_category_type: 'default',
      category,
    };
    dispatch(moveDemoOutOfFolder(newVal, session.access_token));

    handleOpenFolder(null, category, demoId);
  };

  const handlePageChange = (page: number) => {
    if (
      page >= 1 &&
      page <= totalPages &&
      session &&
      getUserDetailsResponse?.defaultWorkspace?.id
    ) {
      setCurrentPage(page);
      dispatch(
        FetchfolderList(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          page,
          itemsPerPage
        )
      );
    }
  };

  const handleOpenPrview = (id: string) => {
    navigation(`/demo/${id}`);
    dispatch(FetchDemoByStep(id, session.access_token));
  };

  const handleFolderPageChange = (newPage: number) => {
    setFolderCurrentPage(newPage);
    // Update folder pagination state and trigger API call
    setFolderPagination((prev) => ({ ...prev, currentPage: newPage }));

    if (session && getUserDetailsResponse?.defaultWorkspace?.id) {
      dispatch(
        FetchfolderList(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          newPage,
          folderPagination.perPage,
          searchTerm
        )
      );
    }
  };

  const handleSearch = () => {
    setSearchTerm(searchInput);
    setFolderPagination((prev) => ({ ...prev, currentPage: 1 })); // Reset to first page when searching
  };

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(e.target.value);
  };

  const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const renderPaginationButtons = () => {
    const buttons = [];
    const maxVisiblePages = 3;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    buttons.push(
      <Button
        key="prev"
        className="rounded-[12px] w-[40px] h-[40px] bg-white border border-gray-300"
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        <FontAwesomeIcon icon={faChevronLeft} />
      </Button>
    );

    for (let i = startPage; i <= endPage; i++) {
      buttons.push(
        <Button
          key={i}
          className={`rounded-[12px] w-[40px] h-[40px] px-0 ${
            currentPage === i
              ? 'bg-[#FF6D00] text-white font-bold'
              : 'bg-white text-black border border-gray-300'
          }`}
          onClick={() => handlePageChange(i)}
        >
          {i}
        </Button>
      );
    }

    buttons.push(
      <Button
        key="next"
        className="rounded-[12px] w-[40px] h-[40px] bg-white border border-gray-300"
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        <FontAwesomeIcon icon={faChevronRight} />
      </Button>
    );

    return (
      <div className="pagination-controls d-flex gap-2 justify-content-center mt-3">
        {buttons}
      </div>
    );
  };

  function filterDemosNotInFolders(demos: any[], folders: any[]) {
    const demoIdsInFolders = new Set();

    folders.forEach((folder: any) => {
      (folder.demo_ids || []).forEach((id: string) => demoIdsInFolders.add(id));
    });

    return demos.filter((demo: any) => !demoIdsInFolders.has(demo.id));
  }

  const filteredDemos = filterDemosNotInFolders(
    demoListResponse?.demo?.demos || [],
    demoListResponse?.folders || []
  );
  const paginatedDemos = filteredDemos.slice(
    (demoCurrentPage - 1) * demoItemsPerPage,
    demoCurrentPage * demoItemsPerPage
  );
  // Handle create folder response
  useEffect(() => {
    if (
      (createFolderResponse || createFolderError) &&
      !createFolderloading &&
      session &&
      getUserDetailsResponse &&
      getUserDetailsResponse.defaultWorkspace &&
      getUserDetailsResponse.defaultWorkspace.id
    ) {
      setShowModal(false);
      dispatch(
        FetchfolderList(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          currentPage,
          itemsPerPage
        )
      );
      if (
        createFolderResponse &&
        !createFolderError &&
        session &&
        getUserDetailsResponse &&
        getUserDetailsResponse.defaultWorkspace &&
        getUserDetailsResponse.defaultWorkspace.id
      ) {
        toast({
          variant: 'default',
          title: 'Folder created successfully!',
          duration: 2000,
        });

        dispatch(saveCreateFolder(null as any));
      }
      if (createFolderError) {
        dispatch(setCreateFolderError(null as any));
        toast({
          variant: 'destructive',
          title: createFolderError,
          duration: 2000,
        });
      }
    }

    if (
      (updateFolderResponse || updateFolderError) &&
      !updateFolderloading &&
      session &&
      getUserDetailsResponse &&
      getUserDetailsResponse.defaultWorkspace &&
      getUserDetailsResponse.defaultWorkspace.id
    ) {
      setRenameFolder({
        id: '',
        name: '',
        show: false,
      });
      dispatch(
        FetchfolderList(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          currentPage,
          itemsPerPage
        )
      );
      if (
        updateFolderResponse &&
        !updateFolderError &&
        session &&
        getUserDetailsResponse &&
        getUserDetailsResponse.defaultWorkspace &&
        getUserDetailsResponse.defaultWorkspace.id
      ) {
        toast({
          variant: 'default',
          title: 'Folder updated successfully!',
          duration: 2000,
        });
        dispatch(saveUpdateFolder(null as any));
      }
      if (updateFolderError) {
        dispatch(setUpdateFolderError(null as any));
        toast({
          variant: 'destructive',
          title: updateFolderError,
          duration: 2000,
        });
      }
    }

    if (
      (deleteFolderResponse || deleteFolderError) &&
      !deleteFolderloading &&
      session &&
      getUserDetailsResponse &&
      getUserDetailsResponse.defaultWorkspace &&
      getUserDetailsResponse.defaultWorkspace.id
    ) {
      setShowDeleteModal({
        id: '',
        show: false,
      });
      dispatch(
        FetchfolderList(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          currentPage,
          itemsPerPage
        )
      );
      if (
        deleteFolderResponse &&
        !deleteFolderError &&
        session &&
        getUserDetailsResponse &&
        getUserDetailsResponse.defaultWorkspace &&
        getUserDetailsResponse.defaultWorkspace.id
      ) {
        toast({
          variant: 'default',
          title: 'Folder deleted successfully!',
          duration: 2000,
        });
        dispatch(saveDeleteFolder(null as any));
      }
      if (deleteFolderError) {
        dispatch(setDeleteFolderError(null as any));
        toast({
          variant: 'destructive',
          title: deleteFolderError,
          duration: 2000,
        });
      }
    }
    if (
      (moveDemoInFolderResponse || moveDemoInFolderError) &&
      !moveDemoInFolderLoading &&
      session &&
      getUserDetailsResponse &&
      getUserDetailsResponse.defaultWorkspace &&
      getUserDetailsResponse.defaultWorkspace.id
    ) {
      setMoveDemoInFolder({
        demoId: '',
        show: false,
      });
      dispatch(
        FetchfolderList(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token
        )
      );
      if (
        moveDemoInFolderResponse &&
        !moveDemoInFolderError &&
        session &&
        getUserDetailsResponse &&
        getUserDetailsResponse.defaultWorkspace &&
        getUserDetailsResponse.defaultWorkspace.id
      ) {
        toast({
          variant: 'default',
          title: 'Demo moved to folder successfully!',
          duration: 2000,
        });

        dispatch(
          FetchfolderList(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token
          )
        );
        dispatch(saveMoveDemoInFolder(null as any));
      }
      if (moveDemoInFolderError) {
        dispatch(setMoveDemoInFolderError(null as any));
        toast({
          variant: 'destructive',
          title: moveDemoInFolderError,
          duration: 2000,
        });
      }
      if (
        (moveDemoInFolderResponse || moveDemoInFolderError) &&
        !moveDemoInFolderLoading &&
        session &&
        getUserDetailsResponse &&
        getUserDetailsResponse.defaultWorkspace &&
        getUserDetailsResponse.defaultWorkspace.id
      ) {
        setMoveDemoInFolder({
          demoId: '',
          show: false,
        });

        dispatch(
          FetchfolderList(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token
          )
        );

        if (
          moveDemoInFolderResponse &&
          !moveDemoInFolderError &&
          session &&
          getUserDetailsResponse &&
          getUserDetailsResponse.defaultWorkspace &&
          getUserDetailsResponse.defaultWorkspace.id
        ) {
          if (
            moveDemoInFolderResponse &&
            !moveDemoInFolderError &&
            lastMovedFolder
          ) {
            toast({
              variant: 'default',
              title: 'Demo moved to folder successfully!',
              duration: 2000,
            });
            navigation(`/sharedworkspace/folder-details/${lastMovedFolder}`, {
              state: { highlightFolderId: lastMovedFolder },
            });

            dispatch(saveMoveDemoInFolder(null as any));
            setLastMovedFolder(null);
          } else {
            toast({
              variant: 'default',
              title: 'Demo moved to folder successfully!',
              duration: 2000,
            });
          }
          dispatch(saveMoveDemoInFolder(null as any));
        }

        if (moveDemoInFolderError) {
          dispatch(setMoveDemoInFolderError(null as any));
          toast({
            variant: 'destructive',
            title: moveDemoInFolderError,
            duration: 2000,
          });
        }
      }
    }
  }, [
    createFolderResponse,
    createFolderError,
    createFolderloading,
    updateFolderResponse,
    updateFolderError,
    updateFolderloading,
    deleteFolderResponse,
    deleteFolderError,
    deleteFolderloading,
    session,
    getUserDetailsResponse,
    currentPage,
    itemsPerPage,
  ]);

  // useEffect(() => {
  //   fetchDemos({}); // initial load
  // }, [page]);

  useEffect(() => {
    if (
      demoListResponse &&
      demoListResponse.demo &&
      demoListResponse.demo.demos
    ) {
      setShowPersonalDemo(
        demoListResponse.demo.demos.filter(
          (demo: any) => demo.category === 'PERSONAL'
        ).length
      );
      setShowSharedDemo(
        demoListResponse.demo.demos.filter(
          (demo: any) => demo.category === 'SHARED_WORKSPACE'
        ).length
      );
      setTotelViewCount(
        demoListResponse.demo.demos.reduce(
          (total: number, demo: any) => demo.total_view_count || 0,
          0
        )
      );
    }
  }, [
    getUserDetailsResponse,
    demoListResponse,
    demoListError,
    demoListloading,
    session,
    folderListResponse,
    folderListError,
    folderListloading,
  ]);

  const handleMoveDemo = () => {
    if (selectedFolder) {
      handleMoveDemoToFolder(
        showMoveDemo.id,
        selectedFolder,
        selectedDestinationType === 'personal' ? 'PERSONAL' : 'SHARED_WORKSPACE'
      );

      setShowMoveDemo({ id: '', folderId: '', name: '', show: false });
    }
  };

  const handleMoveToWorkspace = () => {
    if (selectedDestinationType === 'personal') {
      const newVal = {
        demoId: showMoveDemo.id,
        title: showMoveDemo.name,
        demo_category_type: 'default',
        category: 'PERSONAL',
      };
      dispatch(
        FetchUpdateDemoReq(newVal, showMoveDemo.id, session.access_token)
      );
      handleOpenFolder(null, 'PERSONAL', showMoveDemo.id);
    } else if (selectedDestinationType === 'shared') {
      const newVal = {
        demoId: showMoveDemo.id,
        folderId: showMoveDemo.folderId,
        title: showMoveDemo.name,
        demo_category_type: 'default',
        category: 'SHARED_WORKSPACE',
      };
      dispatch(moveDemoOutOfFolder(newVal, session.access_token));
      handleOpenFolder(null, 'SHARED_WORKSPACE', showMoveDemo.id);
    }

    setShowMoveDemo({ id: '', folderId: '', name: '', show: false });
  };

  // const handleDeleteDemo = () => {
  //   if (deleteDemo.id) {
  //     const newVal = {
  //       id: deleteDemo.id,
  //     };
  //     dispatch(FetchDeleteDemo(newVal, session.access_token));

  //     dispatch(
  //       FetchDemoList(
  //         getUserDetailsResponse.defaultWorkspace.id,
  //         session.access_token
  //       )
  //     );
  //   }
  // };

  // Delete handler

  const handleDeleteDemo = async (demoId: string) => {
    try {
      const newVal = {
        id: demoId,
      };
      await dispatch(FetchDeleteDemo(newVal, session.access_token));
      dispatch(saveDeleteDemo(demoId));
      toast({
        title: 'Demo deleted successfully',
        duration: 2000,
        // variant: "success",
      });
    } catch (error) {
      toast({
        title: 'Failed to delete demo',
        variant: 'destructive',
        duration: 2000,
      });
    }
  };

  function handleDemoClick(id: any): void {
    throw new Error('Function not implemented.');
  }

  // Add gridView state for toggling between grid and list view
  const [gridView, setGridView] = useState(false);

  return demoListloading ||
    folderListloading ||
    createFolderloading ||
    updateFolderloading ||
    deleteFolderloading ? (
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
    <div className={styles['demo_container']}>
      <Container>
        <Row>
          <Card className="features pt-0">
            <div className="d-flex flex-row align-items-center mb-3 justify-content-between">
              <H2 className={'text-md font-semibold text-gray-900 mb-0'}>
                Stats
              </H2>

              <div className="d-flex flex-row align-items-center gap-2">
                {role !== 'Viewer' && (
                  <div className="text-center">
                    <OverlayTrigger
                      placement="top"
                      delay={{ show: 20, hide: 20 }}
                      overlay={renderCreateFolderTooltip}
                    >
                      <span
                        style={{
                          textDecoration: 'underline',
                          cursor: 'pointer',
                        }}
                      >
                        <Image
                          src="../assets/icons/Frame.svg"
                          className="createFolder bg-[#f5f6f8] block w-[30px] h-[30px] rounded-[8px] p-[8px]"
                          onClick={() => setShowModal(true)}
                        />
                      </span>
                    </OverlayTrigger>
                  </div>
                )}
                {showFolder ? (
                  <div className="text-center">
                    <OverlayTrigger
                      placement="top"
                      delay={{ show: 250, hide: 250 }}
                      overlay={renderViewFolderTooltip}
                    >
                      <span
                        style={{
                          textDecoration: 'underline',
                          cursor: 'pointer',
                        }}
                      >
                        <Image
                          src="../assets/icons/Frame (14).svg"
                          className="createFolder bg-[#f5f6f8] block w-[30px] h-[30px] rounded-[8px] p-[8px]"
                          onClick={handleFolderView}
                        />
                      </span>
                    </OverlayTrigger>
                  </div>
                ) : (
                  <div className="text-center">
                    <OverlayTrigger
                      placement="top"
                      delay={{ show: 250, hide: 250 }}
                      overlay={renderListFolderTooltip}
                    >
                      <span
                        style={{
                          textDecoration: 'underline',
                          cursor: 'pointer',
                        }}
                      >
                        <Image
                          src="../assets/icons/Frame (1).svg"
                          className="createFolder bg-[#f5f6f8] block w-[30px] h-[30px] rounded-[8px] p-[8px]"
                          onClick={handleFolderView}
                        />
                      </span>
                    </OverlayTrigger>
                  </div>
                )}
              </div>
            </div>
            <Row>
              <Col sm="3">
                <Card className="shadow-md ">
                  <div className="iconDiv">
                    <Image src="../assets/icons/Frame (2).svg" />
                  </div>
                  <div className="d-flex flex-column gap-2">
                    <H4>Total Created</H4>
                    <H4 className="title">{demoCount || '0'}</H4>
                  </div>
                </Card>
              </Col>
              <Col sm="3">
                <Card className="shadow-md">
                  <div className="iconDiv">
                    <Image src="../assets/icons/Frame (3).svg" />
                  </div>
                  <div className="d-flex flex-column gap-2">
                    <H4>Total Views</H4>
                    <H4 className="title">
                      {demoListResponse?.demo.total_view_count || '0'}
                    </H4>
                  </div>
                </Card>
              </Col>
              <Col sm="3">
                <Card className="shadow-md">
                  <div className="iconDiv">
                    <Image src="../assets/icons/Frame (5).svg" />
                  </div>
                  <div className="d-flex flex-column gap-2">
                    <H4>
                      <a href={`./sharedworkspace`}>Shared Demos</a>
                    </H4>
                    <H4 className="title">
                      {demoListResponse?.demo?.category?.SHARED_WORKSPACE ||
                        '0'}
                    </H4>
                  </div>
                </Card>
              </Col>
              <Col sm="3">
                <Card className="shadow-md">
                  <div className="iconDiv">
                    <Image src="../assets/icons/Frame (4).svg" />
                  </div>
                  <div className="d-flex flex-column gap-2">
                    <H4>
                      <a href={`./personalworkspace`}>Personal Demos</a>
                    </H4>
                    <H4 className="title">
                      {demoListResponse?.demo?.category?.PERSONAL || '0'}
                    </H4>
                  </div>
                </Card>
              </Col>
            </Row>
          </Card>

          <style>{`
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
   .nav-item .nav-link::after {
    content: '';
    position: absolute;
    width: 0%;
    height: 0.125rem;
    background: #FF6D00;
    left: 0;
    bottom: -2px;
    z-index: 0;
    border-radius: 0.25rem 0.25rem 0 0;
    transition: 0.3s all;
}
    .hLBINK {
    border-bottom: 0.125rem solid rgba(204, 203, 200, 1) !important;
    padding: 0 1.125rem;
    gap: 2.5rem !important;
    background: #fff !important;
}

`}</style>

          {folderListResponse &&
          folderListResponse?.folders 
        ? (
            <Container>
              <Row>
                {showFolder ? (
                  <Col sm="12">
                    <Nav
                      className="ms-0 mb-3 me-0 mt-4"
                      activeKey={key}
                      onSelect={handleNavSelect}
                    >
                      <Nav.Item>
                        <Nav.Link className="!text-md" eventKey="All Folders">
                          <span>All Folders</span>
                        </Nav.Link>
                        <Nav.Link eventKey="demos">
                          <span>Demos</span>
                        </Nav.Link>
                      </Nav.Item>
                    </Nav>

                    <Row>
                      <Col sm="12" className="subdiv">
                        {key === 'All Folders' &&
                          showFolder &&
                          folderListResponse &&
                          folderListResponse.folders && (
                            <Card className="Explore mt-0">
                              {/* Search Input */}
                              <div className="d-flex justify-content-end align-items-center mb-3">
                                {/* <h5 className="mb-0">All Folders</h5> */}
                                <div className="d-flex gap-2">
                                  <div
                                    className={`d-flex align-items-center gap-2 ${styles['search-container']}`}
                                  >
                                    <FontAwesomeIcon
                                      icon={faSearch}
                                      className={styles['search-icon']}
                                    />
                                    <input
                                      type="text"
                                      className={styles['search-input']}
                                      placeholder="Search folders..."
                                      value={searchInput}
                                      onChange={handleSearchInputChange}
                                      onKeyPress={handleSearchKeyPress}
                                      style={{ width: '250px' }}
                                    />
                                  </div>
                                  <Button
                                    variant="primary"
                                    onClick={handleSearch}
                                    size="sm"
                                    className="!bg-[#ff6d00] !border-[#ff6d00] hover:!bg-[#ff8500] hover:!border-[#ff8500] text-white !h-[35px] !ps-2 !pe-2 !p-[auto] !leading-[35px] !h-[35px] rounded-2 !w-[60px]"
                                  >
                                    Search
                                  </Button>
                                  {searchTerm && (
                                    <Button
                                      variant="secondary"
                                      onClick={() => {
                                        setSearchTerm('');
                                        setSearchInput('');
                                      }}
                                      size="sm"
                                      className="!h-[36px] !ps-2 !pe-2 !leading-[36px] !p-0 rounded-2 !w-[auto]"
                                    >
                                      Clear
                                    </Button>
                                  )}
                                </div>
                              </div>
                              <Table>
                                <thead>
                                  <tr>
                                    <th>Folder Name</th>
                                    <th>Demo</th>
                                    <th>Last Modified</th>
                                    <th>Category</th>
                                    <th className="text-center">Actions</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {(() => {
                                    const allFolders =
                                      folderListResponse.folders;

                                    if (allFolders.length === 0) {
                                      return (
                                        <tr>
                                          <td
                                            colSpan={5}
                                            className="text-center"
                                          >
                                            No folders found
                                          </td>
                                        </tr>
                                      );
                                    }

                                    // Server-side pagination - display all folders from API response
                                    return allFolders.length > 0 ? (
                                      allFolders.map(
                                        (folder: any, index: number) => (
                                          <tr
                                            key={folder.id || index}
                                            className={`transition-all ${
                                              highlightFolderId === folder.id
                                                ? 'bg-yellow-100 border-2 border-yellow-400'
                                                : ''
                                            }`}
                                          >
                                            <td
                                              onClick={() =>
                                                handleOpenFolder(
                                                  folder.id,
                                                  folder.category,
                                                  folder.id
                                                )
                                              }
                                            >
                                              {folder.folder_name}
                                            </td>

                                            <td>{folder.demo_count || '0'}</td>
                                            <td>
                                              {DateUtils.formatDate(
                                                folder.updated_at
                                              )}
                                            </td>
                                            <td>{folder.category}</td>
                                            <td>
                                              <div className="d-flex flex-row gap-3 justify-content-center">
                                                <Image
                                                  src="../assets/icons/images.png"
                                                  className="cursor-pointer h-4 w-4"
                                                  onClick={() =>
                                                    handleOpenFolder(
                                                      folder.id,
                                                      folder.category,
                                                      folder.id
                                                    )
                                                  }
                                                  title="Go to Location"
                                                />
                                              </div>
                                            </td>
                                          </tr>
                                        )
                                      )
                                    ) : (
                                      <tr>
                                        <td colSpan={5} className="text-center">
                                          No folders found
                                        </td>
                                      </tr>
                                    );
                                  })()}
                                </tbody>
                              </Table>

                              {/* Pagination for all folders */}
                              {folderListResponse?.pagination &&
                                folderListResponse.pagination.total_count >
                                  folderListResponse.pagination.per_page && (
                                  <PaginationControls
                                    currentPage={folderPagination.currentPage}
                                    totalItems={folderPagination.totalItems}
                                    itemsPerPage={folderPagination.perPage}
                                    onPageChange={handleFolderPageChange}
                                  />
                                )}
                            </Card>
                          )}

                        {/* Demos - Table View */}
                        {key === 'demos' && showFolder && (
                          <Card className="demos p-0">
                            <div className="d-flex justify-content-end align-items-center mb-3">
                              <Form
                                onSubmit={formik.handleSubmit}
                                className="flex gap-2 mb-3"
                              >
                                {/* {demoListResponse?.demo?.demos &&
                                  demoListResponse.demo.pagination && ( */}
                                    <span className="flex items-center px-3 py-1 rounded-[30px]  text-red-500 !text-xs font-medium">
                                      <span className="w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                                      Total :{' '}
                                      {demoListResponse?.demo.pagination?.total_items || 0}
                                    </span>
                                   {/* )} */}
                                <div
                                  className={`d-flex align-items-center gap-2 ${styles['search-container']}`}
                                >
                                  <FontAwesomeIcon
                                    icon={faSearch}
                                    className={styles['search-icon']}
                                  />

                                  <Form.Control
                                    type="text"
                                    name="preDemoSearch"
                                    placeholder="Search demos..."
                                    value={formik.values.preDemoSearch}
                                    onChange={formik.handleChange}
                                    className={styles['search-input']}
                                  />
                                </div>
                                <div
                                  className={`d-flex align-items-center ${styles['search-container']}`}
                                >
                                  <Form.Control
                                    type="date"
                                    name="preDemoStartDate"
                                    value={formik.values.preDemoStartDate}
                                    onChange={formik.handleChange}
                                    className={`ps-2 pe-2 ${styles['search-input']}`}
                                  />
                                </div>
                                <div
                                  className={`d-flex align-items-center ${styles['search-container']}`}
                                >
                                  <Form.Control
                                    type="date"
                                    name="preDemoEndDate"
                                    value={formik.values.preDemoEndDate}
                                    onChange={formik.handleChange}
                                    className={`ps-2 pe-2 ${styles['search-input']}`}
                                  />
                                </div>
                                <Button
                                  type="submit"
                                  className="!bg-[#ff6d00] !border-[#ff6d00] hover:!bg-[#ff8500] hover:!border-[#ff8500] text-white !h-[36px] !ps-2 !pe-2 !leading-[36px] !p-0 rounded-2 !w-[auto]"
                                >
                                  Apply
                                </Button>
                                <Button
                                  type="button"
                                  variant="secondary"
                                  className="!h-[36px] !ps-2 !pe-2 !leading-[36px] !p-0 rounded-2 !w-[auto]"
                                  onClick={() => {
                                    formik.resetForm();
                                    setPreDemoPage(1);
                                    dispatch(
                                      FetchDemoList1(
                                        getUserDetailsResponse.defaultWorkspace
                                          .id,
                                        session.access_token,
                                        1,
                                        preDemoLimit,
                                        '',
                                        undefined,
                                        undefined
                                      )
                                    );
                                  }}
                                >
                                  Reset
                                </Button>
                              </Form>
                            </div>
                            <Table>
                              <thead>
                                <tr>
                                  <th>Demo Name</th>
                                  <th>Steps</th>
                                  <th>Created</th>
                                  <th>Category</th>
                                  <th className="text-center">Actions</th>
                                </tr>
                              </thead>
                              <tbody>
                                {(() => {
                                  const sharedDemos = filterDemosNotInFolders(
                                    demoListResponse?.demo?.demos || [],
                                    sharedDemoListResponse?.folders || []
                                  );

                                  const startIndex =
                                    (demoCurrentPage - 1) * demoItemsPerPage;
                                  const paginatedDemos = sharedDemos.slice(
                                    startIndex,
                                    startIndex + demoItemsPerPage
                                  );

                                  if (paginatedDemos.length > 0) {
                                    return paginatedDemos.map(
                                      (demo: any, index: number) => (
                                        <tr key={demo.id || index}>
                                          <td
                                            onClick={() =>
                                              handleOpenPrview(demo.id)
                                            }
                                          >
                                            {demo.title}
                                          </td>
                                          <td
                                            onClick={() =>
                                              handleOpenPrview(demo.id)
                                            }
                                          >
                                            {demo.step_number || '0'}
                                          </td>
                                          <td
                                            onClick={() =>
                                              handleOpenPrview(demo.id)
                                            }
                                          >
                                            {DateUtils.formatDate(
                                              demo.created_at
                                            )}
                                          </td>
                                          <td
                                            onClick={() =>
                                              handleOpenPrview(demo.id)
                                            }
                                          >
                                            {demo.category}
                                          </td>
                                          <td>
                                            <div className="d-flex flex-row gap-3 justify-content-center">
                                              <Image
                                                src="../assets/icons/images.png"
                                                className="cursor-pointer h-4 w-4"
                                                onClick={() =>
                                                  handleOpenFolder(
                                                    demo.folder_id || null,
                                                    demo.category as
                                                      | 'PERSONAL'
                                                      | 'SHARED_WORKSPACE',
                                                    demo.id
                                                  )
                                                }
                                                title="Go to Location"
                                              />
                                            </div>
                                          </td>
                                        </tr>
                                      )
                                    );
                                  } else {
                                    return (
                                      <tr>
                                        <td colSpan={5} className="text-center">
                                          No demos found
                                        </td>
                                      </tr>
                                    );
                                  }
                                })()}
                              </tbody>
                            </Table>

                            {/* Pagination for demos */}
                            <PaginationControls
                              currentPage={preDemoPage}
                              totalItems={
                                demoListResponse?.demo?.pagination
                                  ?.total_items || 0
                              }
                              itemsPerPage={preDemoLimit}
                              onPageChange={(page) => {
                                setPreDemoPage(page);
                                if (
                                  session &&
                                  getUserDetailsResponse?.defaultWorkspace?.id
                                ) {
                                  dispatch(
                                    FetchDemoList1(
                                      getUserDetailsResponse.defaultWorkspace
                                        .id,
                                      session.access_token,
                                      page,
                                      preDemoLimit,
                                      formik.values.preDemoSearch,
                                      formik.values.preDemoStartDate ||
                                        undefined,
                                      formik.values.preDemoEndDate || undefined
                                    )
                                  );
                                }
                              }}
                            />
                          </Card>
                        )}
                      </Col>
                    </Row>
                  </Col>
                ) : (
                  // ELSE CONDITION (Card Grid View)
                  <Col sm="12" className="p-0">
                    <Card className="Explore !mb-0">
                      {/* Search and Title Bar */}
                      <div className="">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <h2 className="text-md font-semibold text-gray-900 mb-0">
                            All Folders
                          </h2>

                          <div className="d-flex gap-2 align-items-center justify-content-end mb-3">
                            <div
                              className={`d-flex align-items-center gap-2 ${styles['search-container']}`}
                            >
                              <FontAwesomeIcon
                                icon={faSearch}
                                className={styles['search-icon']}
                              />
                              <input
                                type="text"
                                placeholder="Search folders..."
                                value={searchInput}
                                onChange={handleSearchInputChange}
                                onKeyPress={handleSearchKeyPress}
                                className={styles['search-input']}
                              />
                              <Button
                                onClick={handleSearch}
                                className="!bg-[#ff6d00] !border-[#ff6d00] hover:!bg-[#ff8500] hover:!border-[#ff8500] text-white !h-[35px] !ps-2 !pe-2 !leading-[35px] !p-0 rounded-2 !w-[auto]"
                              >
                                Search
                              </Button>
                            </div>
                            {searchTerm && (
                              <Button
                                variant="secondary"
                                onClick={() => {
                                  setSearchTerm('');
                                  setSearchInput('');
                                }}
                                size="sm"
                                className="!bg-white !border-gray-300 text-gray-700 hover:!bg-gray-50 h-[35px] px-4 rounded-2 flex items-center gap-2 !h-[35px] !ps-2 !pe-2 !leading-[35px] !p-0 rounded-2 !w-[auto]"
                              >
                                Clear
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="">
                        {   folderListResponse?.folders?.length > 0 ? <Row>
                          {folderListResponse?.folders?.map(
                            (folder: any, index: number) => (
                              <Col
                                sm="4"
                                key={folder.id || index}
                                className="cursor-pointer mb-3"
                              >
                                <Card
                                  className={`shadow-md d-flex align-items-center transition-all ${
                                    highlightFolderId === folder.id
                                      ? 'bg-yellow-100 border-2 border-yellow-400'
                                      : ''
                                  }`}
                                  onClick={() => {
                                    setSelectedFolderId(folder.id || null);
                                    handleOpenFolder(
                                      folder.id || null,
                                      folder.category,
                                      folder.id
                                    );
                                  }}
                                >
                                  <div className="iconDiv bg-[#ffe0c8] text-[#ff6d00] rounded-[8px] p-2">
                                    <FaFolder className="text-[#ff6d00]" />
                                  </div>
                                  <div className="d-flex flex-column gap-2 min-w-0 me-2">
                                    <h4 className="truncate">
                                      {folder.folder_name}
                                    </h4>
                                    <h5 className="text-xs">
                                      {folder.demo_count || 0} Demos
                                    </h5>
                                  </div>

                                  {role !== 'Viewer' && (
                                    <Dropdown
                                      show={openDropdownId === folder.id}
                                      onToggle={() =>
                                        handleDropdownToggle(folder.id)
                                      }
                                      onClick={(e) => e.stopPropagation()} // prevent closing immediately
                                    >
                                      <Dropdown.Toggle
                                        variant="success"
                                        id={`dropdown-${folder.id}`}
                                      >
                                        <Image
                                          className="w-[18px]"
                                          src="../assets/icons/Menu.svg"
                                        />
                                      </Dropdown.Toggle>
                                      <Dropdown.Menu>
                                        <Dropdown.Item
                                          onClick={() => {
                                            handleOpenFolder(
                                              folder.id,
                                              folder.category,
                                              folder.id
                                            );
                                            handleCloseDropdown(); // close after click
                                          }}
                                        >
                                          <Image src="../assets/icons/images.png" />
                                          Go to Location
                                        </Dropdown.Item>
                                      </Dropdown.Menu>
                                    </Dropdown>
                                  )}
                                </Card>
                              </Col>
                            )
                          )}
                        </Row> : 
                        <Row>
                          <span className='text-center'>
                            No Folders Found
                          </span>
                        </Row>
                        }
                        {/* Pagination Controls */}
                        {folderListResponse?.pagination &&
                          folderListResponse.pagination.total_count >
                            folderListResponse.pagination.per_page && (
                            <div className="d-flex justify-content-center mt-4">
                              <PaginationControls
                                currentPage={folderPagination.currentPage}
                                totalItems={folderPagination.totalItems}
                                itemsPerPage={folderPagination.perPage}
                                onPageChange={handleFolderPageChange}
                              />
                            </div>
                          )}
                      </div>
                    </Card>
                  </Col>
                )}
              </Row>
            </Container>
          ) : (
            <></>
          )}

          {!showFolder && (
            <Card className="demos">
              <div className="d-flex justify-content-between mb-2 align-items-center">
                <H2 className="text-md font-semibold text-gray-900 mb-3">
                  Demos
                </H2>
                {/* {(() => {
                  const personalDemos = filterDemosNotInFolders(
                    demoListResponse?.demo?.demos || [],
                    folderListResponse?.folders || []
                  );
                  return personalDemos.length > 0 ? (
                  
                  ) : null;
                })()} */}

                <Form
                  onSubmit={formik.handleSubmit}
                  className="flex gap-2 mb-3"
                >
                  {/* {demoListResponse?.demo?.demos &&
                    demoListResponse.demo.pagination && ( */}
                  <span className="flex items-center px-3 py-1 rounded-[30px]  text-red-500 !text-xs font-medium">
                    <span className="w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                    Total : {demoListResponse?.demo?.pagination?.total_items || 0}
                  </span>
                  {/* )} */}
                  <div
                    className={`d-flex align-items-center gap-2 ${styles['search-container']}`}
                  >
                    <FontAwesomeIcon
                      icon={faSearch}
                      className={styles['search-icon']}
                    />

                    <Form.Control
                      type="text"
                      name="preDemoSearch"
                      placeholder="Search demos..."
                      value={formik.values.preDemoSearch}
                      onChange={formik.handleChange}
                      className={styles['search-input']}
                    />
                  </div>
                  <div
                    className={`d-flex align-items-center ${styles['search-container']}`}
                  >
                    <Form.Control
                      type="date"
                      name="preDemoStartDate"
                      value={formik.values.preDemoStartDate}
                      onChange={formik.handleChange}
                      className={`ps-2 pe-2 ${styles['search-input']}`}
                    />
                  </div>
                  <div
                    className={`d-flex align-items-center ${styles['search-container']}`}
                  >
                    <Form.Control
                      type="date"
                      name="preDemoEndDate"
                      value={formik.values.preDemoEndDate}
                      onChange={formik.handleChange}
                      className={`ps-2 pe-2 ${styles['search-input']}`}
                    />
                  </div>
                  <Button
                    type="submit"
                    className="!bg-[#ff6d00] !border-[#ff6d00] hover:!bg-[#ff8500] hover:!border-[#ff8500] text-white !h-[36px] !ps-2 !pe-2 !leading-[36px] !p-0 rounded-2 !w-[auto]"
                  >
                    Apply
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    className="!h-[36px] !ps-2 !pe-2 !leading-[36px] !p-0 rounded-2 !w-[auto]"
                    onClick={() => {
                      formik.resetForm();
                      setPreDemoPage(1);
                      dispatch(
                        FetchDemoList1(
                          getUserDetailsResponse.defaultWorkspace.id,
                          session.access_token,
                          1,
                          preDemoLimit,
                          '',
                          undefined,
                          undefined
                        )
                      );
                    }}
                  >
                    Reset
                  </Button>
                </Form>
              </div>

              {showFolder ? (
                <></>
              ) : (
                <>
                  <Row>
                    {demoListloading ? (
                      <Col sm="12" className="text-center">
                        <div className="p-4">Loading...</div>
                      </Col>
                    ) : demoListResponse?.demo?.demos ? (
                      (() => {
                        const personalDemos = filterDemosNotInFolders(
                          demoListResponse.demo.demos,
                          folderListResponse?.folders || []
                        );

                        const slicedDemos = personalDemos.slice(
                          0,
                          showAllDemos ? personalDemos.length : 3
                        );

                        return personalDemos.length > 0 ? (
                          personalDemos.map((ele: any, index: number) => (
                            <Col sm="4" className="mb-3" key={ele.id || index}>
                              <Card
                                className="shadow-sm bg-white cursor-pointer rounded-[8px] border border-gray-200"
                                onClick={() => handleOpenPrview(ele.id)}
                              >
                                <div className="img !rounded-t-[8px] !rounded-b-[0px]">
                                  {ele.thumbnail_url ? (
                                    <Image src={ele.thumbnail_url} />
                                  ) : (
                                    <div
                                      style={{ width: '100%', height: '100%' }}
                                    />
                                  )}
                                </div>
                                <div className="main border-t border-t-[#dee2e6]">
                                  <div className="min-w-0 me-2">
                                    <H5 className="truncate text-sm mb-0 text-xs font-semibold text-gray-900 mb-1 cursor-pointer">
                                      {ele.title}
                                    </H5>
                                  </div>
                                  <div className="d-flex flex-row align-items-center justify-between">
                                    <div className="d-flex flex-row align-items-center justify-content-between w-full gap-3">
                                      <div className="d-flex flex-row align-items-center justify-content-between w-full mb-2 mt-2">
                                        <H6 className="font-semibold !text-gray-400 mb-0 d-flex align-items-center text-[11px] me-4">
                                          <FaEye className="me-1" />
                                          {ele.view_count || '0'} Views
                                        </H6>
                                        <H6 className="font-semibold !text-gray-400 mb-0 align-items-center d-flex text-[11px]">
                                          <RiListOrdered2 className="me-1" />{' '}
                                          {ele.step_number} Steps
                                        </H6>
                                      </div>
                                    </div>
                                  </div>
                                  <div>
                                    <div className="d-flex align-items-center justify-content-between">
                                      <H6 className="font-normal text-gray-500 mb-0 text-[10px]">
                                        Created on{' '}
                                        {DateUtils.formatDate(ele.created_at)}
                                      </H6>
                                      {role !== 'Viewer' && (
                                        <Dropdown
                                          className="leading-[0px]"
                                          show={openDropdownId === ele.id}
                                          onToggle={() =>
                                            setOpenDropdownId((prev) =>
                                              prev === ele.id ? null : ele.id
                                            )
                                          }
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          <Dropdown.Toggle
                                            variant="success"
                                            id="dropdown-basic"
                                          >
                                            <Image
                                              src="../assets/icons/Menu.svg"
                                              className="w-[16px]"
                                            />
                                          </Dropdown.Toggle>
                                          <Dropdown.Menu>
                                            <Dropdown.Item
                                              onClick={() => {
                                                if (ele.demo_id) {
                                                  handleOpenFolder(
                                                    ele.demo_id,
                                                    ele.category,
                                                    ele.demo_id
                                                  );
                                                } else {
                                                  if (
                                                    ele.category === 'PERSONAL'
                                                  ) {
                                                    navigation(
                                                      `/personalworkspace`,
                                                      {
                                                        state: {
                                                          highlightId: ele.id,
                                                        },
                                                      }
                                                    );
                                                  } else if (
                                                    ele.category ===
                                                    'SHARED_WORKSPACE'
                                                  ) {
                                                    navigation(
                                                      `/sharedworkspace`,
                                                      {
                                                        state: {
                                                          highlightId: ele.id,
                                                        },
                                                      }
                                                    );
                                                  }
                                                }
                                                setOpenDropdownId(null); // close after click
                                              }}
                                            >
                                              <Image src="../assets/icons/images.png" />
                                              Go to Location
                                            </Dropdown.Item>
                                          </Dropdown.Menu>
                                        </Dropdown>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </Card>
                            </Col>
                          ))
                        ) : (
                          <BlankData />
                        );
                      })()
                    ) : (
                      <BlankData />
                    )}
                  </Row>
                  {demoListResponse?.demo?.pagination &&
                    demoListResponse.demo.pagination.total_pages > 1 && (
                      <PaginationControls
                        currentPage={preDemoPage}
                        totalItems={
                          demoListResponse.demo.pagination.total_items || 0
                        }
                        itemsPerPage={preDemoLimit}
                        onPageChange={(page) => {
                          setPreDemoPage(page);
                          if (
                            session &&
                            getUserDetailsResponse?.defaultWorkspace?.id
                          ) {
                            dispatch(
                              FetchDemoList1(
                                getUserDetailsResponse.defaultWorkspace.id,
                                session.access_token,
                                page,
                                preDemoLimit,
                                formik.values.preDemoSearch,
                                formik.values.preDemoStartDate || undefined,
                                formik.values.preDemoEndDate || undefined
                              )
                            );
                          }
                        }}
                      />
                    )}
                </>
              )}
            </Card>
          )}
        </Row>
      </Container>

      {showDemoModal && (
        <div className={styles['modal-overlay']} onClick={closeDemoModal}>
          <div
            className={styles['modal-content']}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles['modal-header']}>
              <H4>Lets explore & create your first demo with HappyDemo.io</H4>
              <button
                className={styles['close-button']}
                onClick={closeDemoModal}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>
            <div className={styles['modal-body']}>
              <div
                style={{
                  position: 'relative',
                  paddingBottom: 'calc(56.25% + 42px)',
                  height: 0,
                  width: '100%',
                }}
              >
                <iframe
                  src="https://dev.happydemo.io/demo/shared-demo/dd07e761-0b0f-4f1f-bc06-9fe27192928e"
                  title="Freepik Demo(Copy)"
                  allow="clipboard-write"
                  frameBorder="0"
                  allowFullScreen
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    borderRadius: '8px',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* create folder */}
      <Dialog open={showModal} onOpenChange={closeModal}>
        <DialogContent>
          <Formik
            initialValues={{
              folderName: '',
            }}
            // validationSchema={folderSchema}
            validationSchema={createFolderSchema}
            onSubmit={(values) => {}}
          >
            {({
              values,
              errors,
              touched,
              handleChange,
              handleSubmit,
              setFieldTouched,
            }) => {
              return (
                <Form onSubmit={handleSubmit}>
                  <DialogHeader>
                    <DialogTitle>Create New Folder</DialogTitle>
                  </DialogHeader>
                  <div className="grid w-full mt-4 mb-4">
                    <div>
                      <label
                        htmlFor="name"
                        className="text-base text-[#19212A] font-medium mb-2"
                      >
                        Folder Name
                      </label>
                      <Field
                        name="folderName"
                        render={() => (
                          <>
                            <TextInput
                              type="text"
                              placeholder="Enter name of your folder"
                              value={values.folderName}
                              onChange={handleChange('folderName')}
                              onBlur={() => setFieldTouched('folderName')}
                              isValid={touched.folderName && !errors.folderName}
                              isInvalid={!!errors.folderName}
                              // errorMsg={
                              //   (touched.folderName && errors.folderName) || ''
                              // }
                              errorMsg=""
                              maxLength={50}
                            />
                            <div className="flex justify-between mt-1 w-full">
                              <span className="text-danger !text-xs text-right block mt-1">
                                {(touched.folderName && errors.folderName) ||
                                  ''}
                              </span>
                              <span className="text-danger !text-xs text-right block mt-1">
                                {values.folderName.length} / 50
                              </span>
                            </div>
                          </>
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
                        onClick={closeModal}
                      >
                        Cancel
                      </Button>
                    </DialogClose>
                    <Button
                      variant="primary"
                      className="!w-[180px]"
                      type="submit"
                      loading={createFolderloading}
                      disabled={!values.folderName || !!errors.folderName}
                      onClick={() => {
                        if (
                          values &&
                          session &&
                          getUserDetailsResponse &&
                          getUserDetailsResponse.defaultWorkspace &&
                          getUserDetailsResponse.defaultWorkspace.id
                        ) {
                          const newVal = {
                            workspace_id:
                              getUserDetailsResponse.defaultWorkspace.id,
                            folder_name: values.folderName,
                            category: 'SHARED_WORKSPACE',
                          };
                          dispatch(
                            createFolderRequest(newVal, session.access_token)
                          );
                        }
                      }}
                    >
                      Create Folder
                    </Button>
                  </DialogFooter>
                </Form>
              );
            }}
          </Formik>
        </DialogContent>
      </Dialog>

      {/* Rename Folder Modal */}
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
              setFieldError,
            }) => {
              const validateFolderName = (value: any) => {
                if (!value.trim()) {
                  setFieldError('folderName', 'Folder name is required');
                  return false;
                } else if (value.length < 3) {
                  setFieldError(
                    'folderName',
                    'Folder name must be at least 3 characters'
                  );
                  return false;
                } else if (value.length > 50) {
                  setFieldError(
                    'folderName',
                    'Folder name must be less than 50 characters'
                  );
                  return false;
                }
                return true;
              };
              return (
                <Form onSubmit={handleSubmit}>
                  <DialogHeader>
                    <DialogTitle>Rename Demo</DialogTitle>
                  </DialogHeader>
                  <div className="grid w-full mt-4 mb-4">
                    <div>
                      <label
                        htmlFor="name"
                        className="text-base text-[#19212A] font-medium mb-2"
                      >
                        Demo Name
                      </label>
                      <Field
                        name="folderName"
                        render={() => (
                          <>
                            <TextInput
                              type="text"
                              placeholder="Enter name of your demo"
                              value={values.folderName}
                              onChange={(e) => {
                                handleChange('folderName')(e);

                                if (touched.folderName) {
                                  validateFolderName(e.target.value);
                                }
                              }}
                              isValid={touched.folderName && !errors.folderName}
                              isInvalid={!!errors.folderName}
                              // errorMsg={
                              //   (touched.folderName && errors.folderName) || ''
                              // }
                              errorMsg=""
                              maxLength={50}
                            />
                            <div className="flex justify-between mt-1 w-full">
                              <span className="text-danger !text-xs text-right block mt-1">
                                {(touched.folderName && errors.folderName) ||
                                  ''}
                              </span>
                              <span className="text-danger !text-xs text-right block mt-1">
                                {values.folderName.length} / 50
                              </span>
                            </div>
                          </>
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
                      className="!w-[180px]"
                      type="submit"
                      disabled={!values.folderName}
                      loading={updateDemoNameCatagaryloading}
                      onClick={() => {
                        const newVal = {
                          folder_name: values.folderName,
                        };
                        dispatch(
                          updateFolderRequest(
                            newVal,
                            renameFolder.id,
                            session.access_token
                          )
                        );
                      }}
                    >
                      Update Demo
                    </Button>
                  </DialogFooter>
                </Form>
              );
            }}
          </Formik>
        </DialogContent>
      </Dialog>

      {/* Delete Folder Modal */}
      <Dialog open={showDeleteModal.show} onOpenChange={closeDeleteModal}>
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
              Are you sure you want to delete this folder? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex gap-2 !justify-center">
            <DialogClose asChild>
              <Button
                variant="white"
                className="!w-[120px]"
                type="button"
                onClick={closeDeleteModal}
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              variant="denger"
              className="!w-[170px]"
              type="submit"
              loading={deleteFolderloading}
              onClick={() => {
                if (showDeleteModal.id && session) {
                  dispatch(
                    FetchDeletefolder(showDeleteModal.id, session.access_token)
                  );
                }
              }}
            >
              Delete Folder
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Move ot demo workspace*/}

      <Dialog
        open={remainDemo.show}
        onOpenChange={() => {
          setRemainDemo({
            id: '',
            name: '',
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
                          demoCategoryType: 'shared',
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

      {/* Delete demo */}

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
              onClick={() => handleDeleteDemo(deleteDemo.id)}
              loading={deleteDemoloading}
            >
              Delete Demo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={moveFolder.show}
        onOpenChange={() =>
          setMoveFolder({
            id: '',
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
                  stroke-width="1.5"
                  stroke="currentColor"
                  aria-hidden="true"
                  data-slot="icon"
                  className="h-6 w-6 text-blue-600"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                  />
                </svg>
              </div>
              Confirmation
            </DialogTitle>
            <DialogDescription className="text-center p-4">
              Are you sure you want to move the folder?
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex gap-2 !justify-center">
            <DialogClose asChild>
              <Button
                variant="white"
                className="!w-[120px]"
                type="button"
                onClick={() =>
                  setMoveFolder({
                    id: '',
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
              loading={moveFolderloading}
              onClick={() => {
                const newVal = {
                  category: 'SHARED_WORKSPACE',
                };
                dispatch(
                  moveFolderRequest(newVal, moveFolder.id, session.access_token)
                );
              }}
            >
              Move Folder
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default Demo;

function BlankData() {
  const [showSteps, setShowSteps] = useState(false);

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

  return (
    <div>
      <div className="ps-[0px] pe-[0px] mt-[35px] mb-[35px]">
        <div
          className="p-6 gap-2 d-flex align-items-center bg-[#f5f3ff] shadow-md rounded-xl"
          style={{
            background:
              'linear-gradient(181deg, rgba(157, 78, 221, 0.05) 0.78%, rgba(157, 78, 221, 0.01) 99.38%)',
          }}
        >
          <Image
            src="../assets/icons/create.jpeg"
            className="rounded-xl h-[150px]"
          />
          <div className="ms-5">
            <H1 className="text-xl font-bold mb-1">Create a new demo</H1>
            <p className="text-[#676767] text-sm font-normal mb-0">
              Create elegant interactive product demos in minutes. Close more
              deals, drive product adoption and accelerate time-to-value.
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
          className="step mt-4 ps-[7px] pe-[7px] mt-[35px] mb-[35px]"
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
                  Follow these simple steps to record your first demo
                </p>

                <Row className="mt-6 d-flex flex-wrap">
                  {[
                    {
                      number: 1,
                      icon: <RiEarthFill className="text-lg text-[#ff6f00]" />,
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
                      icon: <FaCircleStop className="text-lg text-[#ff6f00]" />,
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
                      <Col sm="4" key={idx} className="d-flex mb-3">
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
                      <h2 className="font-semibold mb-0 text-sm">Pro Tip</h2>
                      <p className="text-gray-700 text-xs font-normal mb-0">
                        Record multiple short demos for different features to
                        keep your audience engaged!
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
  );
}
function setOpenMoveDialog(arg0: boolean) {
  throw new Error('Function not implemented.');
}
