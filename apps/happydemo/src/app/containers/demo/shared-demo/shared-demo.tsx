/* eslint-disable react-hooks/exhaustive-deps */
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
import styles from './shared-demo.module.scss';
import { Dropdown, OverlayTrigger, Tooltip } from 'react-bootstrap';
import * as Yup from 'yup';
import { Field, Form, Formik, useFormik } from 'formik';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { AnyAction } from 'redux';
import { ThunkDispatch } from 'redux-thunk';
import { Form as BootstrapForm } from 'react-bootstrap';
import {
  FetchDeleteDemo,
  FetchDemoByStep,
  FetchDemoList,
  FetchMoveDemoInFolder,
  FetchUpdateDemoReq,
  moveDemoOutOfFolder,
} from '../../../store/demo/actions';
import { cacheService } from '../../../services/cacheService';
import { useAuth } from '../../auth-scree/auth-provider/AuthProvider';
import {
  createFolderRequest,
  FetchDeletefolder,
  FetchfolderList,
  FetchSharedFolderList,
  getFolderDemoDetailsRequest,
  moveFolderRequest,
  updateFolderRequest,
  FetchSharedDemoList1,
} from '../../../store/folder/actions';
import {
  saveCreateFolder,
  saveDeleteFolder,
  saveMoveFolder,
  saveUpdateFolder,
  setCreateFolderError,
  setDeleteFolderError,
  setMoveFolderError,
  setUpdateFolderError,
} from '../../../store/folder/reducer';
import { DateUtils } from '@api-sdk';
import {
  saveDeleteDemo,
  saveMoveDemoInFolder,
  saveUpdateDemoNameCatagary,
  setMoveDemoInFolderError,
} from '../../../store/demo/reducer';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChevronLeft,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons';
import { FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { Nav } from '@hd/ui-components';

import { FaRocket } from 'react-icons/fa';
import { RiEarthFill } from 'react-icons/ri';
import { IoExtensionPuzzle } from 'react-icons/io5';
import { GiArrowCursor } from 'react-icons/gi';
import { FaRecordVinyl } from 'react-icons/fa';
import { FaCircleStop } from 'react-icons/fa6';
import { FaCheck } from 'react-icons/fa6';
import { LuCircleDashed } from 'react-icons/lu';
import { FaFolder } from 'react-icons/fa6';
import { RiListOrdered2 } from 'react-icons/ri';
import { FaEye } from 'react-icons/fa6';
import { faPen, faTrash, faSearch } from '@fortawesome/free-solid-svg-icons';

interface ActionResult<T = any> {
  payload?: T;
  type: string;
}

interface ThunkResult<T> extends ActionResult<T> {
  meta?: any;
  error?: boolean;
}

/* eslint-disable-next-line */
export interface SharedDemoProps {}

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

export function SharedDemo(props: SharedDemoProps) {
  const role = localStorage.getItem('WSrole');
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

  const { toast } = useToast();
  const [showModal, setShowModal] = useState(false);
  const [moveDemoInFolder, setMoveDemoInFolder] = useState({
    demoId: '',
    show: false,
  });
  const [showAllFolders, setShowAllFolders] = useState(false);
  const [demoCurrentPage, setDemoCurrentPage] = useState(1);
  const [totalSharedFolderCount, setTotalSharedFolderCount] = useState(0);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const demoItemsPerPage = 6;
  const [showDeleteModal, setShowDeleteModal] = useState({
    id: '',
    show: false,
  });
  const [showMoveDemo, setShowMoveDemo] = useState({
    id: '',
    folderId: '',
    name: '',
    show: false,
  });
  const [moveFolder, setMoveFolder] = useState({
    id: '',
    show: false,
  });
  const [renameFolder, setRenameFolder] = useState({
    id: '',
    name: '',
    show: false,
  });
  const [remainDemo, setRemainDemo] = useState({
    id: '',
    name: '',
    show: false,
  });

  const [key, setKey] = useState('Shared Folder');
  const handleNavSelect = (eventKey: string | null) => {
    if (eventKey) {
      setKey(eventKey);
    }
  };

  const [showAllDemos, setShowAllDemos] = useState(false);
  const [showFolder, setShowFolder] = useState(false);
  const [showSharedDemo, setShowSharedDemo] = useState(0);
  const [showPersonalDemo, setShowPersonalDemo] = useState(0);
  const [totelViewCount, setTotelViewCount] = useState(0);
  const [folderCurrentPage, setFolderCurrentPage] = useState(1);
  const [moveModalStep, setMoveModalStep] = useState<'destination' | 'folders'>(
    'destination'
  );
  const [selectedDestinationType, setSelectedDestinationType] = useState<
    'shared' | 'personal' | null
  >(null);
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const itemsPerPage = 10;
  const [searchTerm, setSearchTerm] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const handleFolderView = () => {
    setShowFolder(!showFolder);
  };
  const navigation = useNavigate();
  const closeModal = () => {
    setShowModal(!showModal);
  };
  const closeDeleteModal = () => {
    setShowDeleteModal({
      id: '',
      show: false,
    });
  };
  const closeMoveDemo = () => {
    setShowMoveDemo({
      id: '',
      folderId: '',
      name: '',
      show: false,
    });
  };
  const sharedWorkspaceSchema = Yup.object().shape({
    // folderName: Yup.string().required('Folder Name is required'),
    folderName: Yup.string()
      .trim() // removes leading/trailing whitespace for validation
      .matches(/^[^\s]/, 'Folder name cannot start with a space')
      .required('Folder name is required'),
  });
  const demospaceSchema = Yup.object().shape({
    folderName: Yup.string().required('Demo Name is required'),
  });
  const categoryType = 'shared';
  const handleOpenFolder = (id: string) => {
    dispatch(
      getFolderDemoDetailsRequest(id, categoryType, session.access_token)
    );
    navigation(`/sharedworkspace/folder-details/${id}`);
  };
  const handleOpenPrview = (id: string) => {
    navigation(`/demo/${id}`);
    dispatch(FetchDemoByStep(id, session.access_token));
  };
  const { session } = useAuth();
  const dispatch = useAppDispatch() as ThunkDispatch<any, any, AnyAction>;
  const demoListResponse = useAppSelector(
    (state: any) => state.demoReducer.demoListResponse
  );
  const demoListError = useAppSelector(
    (state) => state.demoReducer.demoListError
  );
  const demoListloading = useAppSelector(
    (state) => state.demoReducer.demoListloading
  );

  const sharedDemoListResponse = useAppSelector(
    (state: any) => state.folderReducer.sharedDemoListResponse
  );
  const getUserDetailsResponse = useAppSelector(
    (state: any) => state.accountReducer.getUserDetailsResponse
  );
  const sharedFolderListResponse = useAppSelector(
    (state) => state.folderReducer.sharedFolderListResponse
  );
  const folderListError = useAppSelector(
    (state) => state.folderReducer.folderListError
  );
  const folderListloading = useAppSelector(
    (state) => state.folderReducer.folderListloading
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
  const updateDemoNameCatagaryloading = useAppSelector(
    (state) => state.demoReducer.updateDemoNameCatagaryloading
  );
  const updateDemoNameCatagaryResponse = useAppSelector(
    (state) => state.demoReducer.updateDemoNameCatagaryResponse
  );
  const moveFolderError = useAppSelector(
    (state: any) => state.folderReducer.moveFolderError
  );
  const moveFolderloading = useAppSelector(
    (state) => state.folderReducer.moveFolderloading
  );
  const moveFolderResponse = useAppSelector(
    (state) => state.folderReducer.moveFolderResponse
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
  const moveDemoInFolderLoading = useAppSelector(
    (state) => state.demoReducer.moveDemoInFolderLoading
  );

  const personalFolderListResponse = useAppSelector(
    (state: any) => state.folderReducer.personalFolderListResponse
  );

  const personalDemoListResponse = useAppSelector(
    (state: any) => state.folderReducer.personalDemoListResponse
  );

  const createFolderSchema = Yup.object().shape({
    folderName: Yup.string()
      .required('Folder name is required')
      .max(50, 'Folder name must be at most 50 characters')
      .matches(/^[A-Za-z]/, 'Folder name must start with a letter'),
  });

  // Simple function to filter out demos that are in folders
  const filterDemosNotInFolders = (demos: any[], folders: any[]) => {
    if (!demos || !folders) return demos || [];

    const demoIdsInFolders = new Set();

    folders.forEach((folder: any) => {
      // Check different possible ways demos might be stored
      const folderDemos =
        folder.demos ||
        folder.demoList ||
        folder.demo_list ||
        folder.children ||
        [];

      if (Array.isArray(folderDemos)) {
        folderDemos.forEach((demo: any) => {
          if (demo.id) demoIdsInFolders.add(demo.id);
          if (demo.demo_id) demoIdsInFolders.add(demo.demo_id);
        });
      }

      // Check if demos are stored as just IDs
      if (folder.demo_ids && Array.isArray(folder.demo_ids)) {
        folder.demo_ids.forEach((id: any) => demoIdsInFolders.add(id));
      }
    });

    return demos.filter(
      (demo: any) =>
        demo.category === 'SHARED_WORKSPACE' && !demoIdsInFolders.has(demo.id)
    );
  };

  const [demoPagination, setDemoPagination] = useState<PaginationState>({
    currentPage: 1,
    perPage: 6,
    totalItems: 0,
    totalPages: 0,
    hasNext: false,
    hasPrevious: false,
  });

  const [folderPagination, setFolderPagination] = useState<PaginationState>({
    currentPage: 1,
    perPage: 5,
    totalItems: 0,
    totalPages: 0,
    hasNext: false,
    hasPrevious: false,
  });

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

  useEffect(() => {
    const handleClickOutside = () => setOpenDropdownId(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const didFetchSharedFolderListRun = useRef(false);

  // --------------------------------------------------------------- pagination

  const [sharedDemoPage, setSharedDemoPage] = useState(1);
  const [sharedDemoLimit, setSharedDemoLimit] = useState(6);
  const [showAllSharedDemos, setShowAllSharedDemos] = useState(false);

  const formikShared = useFormik({
    initialValues: {
      sharedDemoSearch: '',
      sharedDemoStartDate: '',
      sharedDemoEndDate: '',
    },
    onSubmit: (values) => {
      setSharedDemoPage(1);
      dispatch(
        FetchSharedDemoList1(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          1,
          sharedDemoLimit,
          values.sharedDemoSearch,
          values.sharedDemoStartDate,
          values.sharedDemoEndDate
        )
      );
    },
  });

  const PaginationControls = ({
    currentPage,
    totalItems,
    itemsPerPage,
    onPageChange,
  }: PaginationControlsProps) => {
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    if (totalPages <= 1) return null;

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
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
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

  useEffect(() => {
    if (
      session &&
      getUserDetailsResponse?.defaultWorkspace?.id &&
      (sharedDemoPage || sharedDemoLimit)
    ) {
      dispatch(
        FetchSharedDemoList1(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          sharedDemoPage,
          sharedDemoLimit,
          formikShared.values.sharedDemoSearch,
          formikShared.values.sharedDemoStartDate,
          formikShared.values.sharedDemoEndDate
        )
      );
    }
  }, [sharedDemoPage, sharedDemoLimit]);

  //--------------------------------------------------------------------------------------

  useEffect(() => {
    const fetchSharedFolders = async () => {
      if (session && getUserDetailsResponse?.defaultWorkspace?.id) {
        const cacheKey = `shared_folders_${
          getUserDetailsResponse.defaultWorkspace.id
        }_${folderPagination.currentPage}_${searchTerm || ''}`;
        const cachedData = cacheService.getCache(cacheKey);

        if (cachedData) {
          dispatch({ type: 'SAVE_SHARED_FOLDER_LIST', payload: cachedData });
        } else {
          await dispatch(
            FetchSharedFolderList(
              getUserDetailsResponse.defaultWorkspace.id,
              session.access_token,
              folderPagination.currentPage,
              folderPagination.perPage,
              searchTerm
            )
          );
          // Cache will be handled in the action creator
        }
      }
    };

    fetchSharedFolders();
  }, [
    folderPagination.currentPage,
    folderPagination.perPage,
    searchTerm,
    session,
    getUserDetailsResponse,
    dispatch,
  ]);

  useEffect(() => {
    console.log('hi');
    const fetchSharedDemos = async () => {
      if (session && getUserDetailsResponse?.defaultWorkspace?.id) {
        const cacheKey = `shared_demos_${getUserDetailsResponse.defaultWorkspace.id}_${folderPagination.currentPage}`;
        const cachedData = cacheService.getCache(cacheKey);

        if (cachedData) {
          dispatch({ type: 'SAVE_SHARED_DEMO_LIST', payload: cachedData });
        } else {
          await dispatch(
            FetchSharedDemoList1(
              getUserDetailsResponse.defaultWorkspace.id,
              session.access_token,
              folderPagination.currentPage,
              folderPagination.perPage,
              formikShared.values.sharedDemoSearch,
              formikShared.values.sharedDemoStartDate,
              formikShared.values.sharedDemoEndDate
            )
          );
          // Cache will be handled in the action creator
        }
      }
    };

    if (!sharedDemoListResponse) fetchSharedDemos();
  }, [
    folderPagination.currentPage,
    folderPagination.perPage,
    formikShared.values.sharedDemoSearch,
    formikShared.values.sharedDemoStartDate,
    formikShared.values.sharedDemoEndDate,
    session,
    getUserDetailsResponse,
    dispatch,
  ]);

  useEffect(() => {
    const fetchDemos = async () => {
      if (
        !demoListloading &&
        !demoListError &&
        !demoListResponse &&
        session &&
        getUserDetailsResponse?.defaultWorkspace?.id
      ) {
        const cacheKey = `demos_${getUserDetailsResponse.defaultWorkspace.id}_${demoPagination.currentPage}`;
        const cachedData = cacheService.getCache(cacheKey);

        if (cachedData) {
          dispatch({ type: 'SAVE_DEMO_LIST', payload: cachedData });
        } else {
          await dispatch(
            FetchDemoList(
              getUserDetailsResponse.defaultWorkspace.id,
              session.access_token,
              demoPagination.currentPage,
              demoPagination.perPage
            )
          );
          // Cache will be handled in the action creator
        }
      }
    };

    fetchDemos();
  }, [
    demoPagination.currentPage,
    demoPagination.perPage,
    session,
    getUserDetailsResponse,
    demoListloading,
    demoListError,
    demoListResponse,
    dispatch,
  ]);

  useEffect(() => {
    const fetchFolders = async () => {
      if (
        !folderListloading &&
        !folderListError &&
        !sharedFolderListResponse &&
        session &&
        getUserDetailsResponse?.defaultWorkspace?.id
      ) {
        const cacheKey = `shared_folders_${
          getUserDetailsResponse.defaultWorkspace.id
        }_${folderPagination.currentPage}_${searchTerm || ''}`;
        const cachedData = cacheService.getCache(cacheKey);

        if (cachedData) {
          dispatch({ type: 'SAVE_SHARED_FOLDER_LIST', payload: cachedData });
        } else {
          dispatch(
            FetchSharedFolderList(
              getUserDetailsResponse.defaultWorkspace.id,
              session.access_token,
              folderPagination.currentPage,
              folderPagination.perPage,
              searchTerm
            )
          );
          // Cache will be handled in the action creator
        }
      }
    };

    fetchFolders();
  }, [
    folderPagination.currentPage,
    folderPagination.perPage,
    searchTerm,
    session,
    getUserDetailsResponse,
    folderListloading,
    folderListError,
    sharedFolderListResponse,
    dispatch,
  ]);

  useEffect(() => {
    if (demoListResponse?.demo?.pagination) {
      setDemoPagination({
        currentPage: demoListResponse.demo.pagination.current_page,
        perPage: demoListResponse.demo.pagination.per_page,
        totalItems: demoListResponse.demo.pagination.total_items,
        totalPages: demoListResponse.demo.pagination.total_pages,
        hasNext: demoListResponse.demo.pagination.has_next,
        hasPrevious: demoListResponse.demo.pagination.has_previous,
      });
    }
  }, [demoListResponse]);

  useEffect(() => {
    if (sharedFolderListResponse?.pagination) {
      setFolderPagination({
        currentPage: sharedFolderListResponse.pagination.current_page,
        perPage: sharedFolderListResponse.pagination.per_page,
        totalItems: sharedFolderListResponse.pagination.total_count,
        totalPages: sharedFolderListResponse.pagination.total_pages,
        hasNext: sharedFolderListResponse.pagination.has_next,
        hasPrevious: sharedFolderListResponse.pagination.has_previous,
      });
    }
  }, [sharedFolderListResponse]);

  //pagination
  const handleFolderPageChange = (newPage: number) => {
    setFolderCurrentPage(newPage);
    // Update folder pagination state and trigger API call
    setFolderPagination((prev) => ({ ...prev, currentPage: newPage }));

    if (session && getUserDetailsResponse?.defaultWorkspace?.id) {
      dispatch(
        FetchSharedFolderList(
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
    setFolderPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(e.target.value);
  };

  const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleDemoPageChange = (page: number) => {
    setDemoCurrentPage(page);
  };

  // Server-side pagination - folders are already filtered and paginated by API
  const sharedFolders = sharedFolderListResponse?.folders || [];

  const PaginationControlsAlt = ({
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

  if (
    !demoListloading &&
    !demoListError &&
    !demoListResponse &&
    session &&
    getUserDetailsResponse &&
    getUserDetailsResponse.defaultWorkspace &&
    getUserDetailsResponse.defaultWorkspace.id
  ) {
    dispatch(
      FetchDemoList(
        getUserDetailsResponse.defaultWorkspace.id,
        session.access_token
      )
    );
  }
  if (
    !folderListloading &&
    !folderListError &&
    !sharedFolderListResponse &&
    session &&
    getUserDetailsResponse &&
    getUserDetailsResponse.defaultWorkspace &&
    getUserDetailsResponse.defaultWorkspace.id
  ) {
    dispatch(
      FetchfolderList(
        getUserDetailsResponse.defaultWorkspace.id,
        session.access_token
      )
    );
  }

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
          session.access_token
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
        dispatch(
          FetchSharedFolderList(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token,
            folderPagination.currentPage,
            folderPagination.perPage
          )
        );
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
        dispatch(
          FetchSharedFolderList(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token,
            folderPagination.currentPage,
            folderPagination.perPage
          )
        );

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
          session.access_token
        )
      );
      dispatch(
        FetchSharedFolderList(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          folderPagination.currentPage,
          folderPagination.perPage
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
          session.access_token
        )
      );

      if (deleteFolderResponse) {
        toast({
          variant: 'default',
          title: 'Folder deleted successfully!',
          duration: 2000,
        });
        dispatch(
          FetchSharedFolderList(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token,
            folderPagination.currentPage,
            folderPagination.perPage
          )
        );
        dispatch(
          FetchfolderList(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token
          )
        );
        dispatch(saveDeleteFolder(null as any));
      }

      if (deleteFolderError) {
        if (deleteFolderError.code === 'FOLDER_HAS_DEMOS') {
          toast({
            variant: 'destructive',
            title: deleteFolderError.message,
            duration: 2000,
          });
        } else {
          toast({
            variant: 'destructive',
            title: deleteFolderError.message || 'Failed to delete folder',
            duration: 2000,
          });
        }
        dispatch(setDeleteFolderError(null as any));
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
          FetchSharedDemoList1(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token,
            sharedDemoPage,
            sharedDemoLimit,
            formikShared.values.sharedDemoSearch,
            formikShared.values.sharedDemoStartDate,
            formikShared.values.sharedDemoEndDate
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
          toast({
            variant: 'default',
            title: 'Demo moved to folder successfully!',
            duration: 2000,
          });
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
            // Check if the response contains the "already in folder" message
            if (
              moveDemoInFolderResponse.message ===
              'Demo is already in this folder'
            ) {
              toast({
                variant: 'destructive',
                title: 'Demo is already in this folder',
                duration: 2000,
                description:
                  'This demo has already been moved to the selected folder.',
              });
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
    }
  }, [
    createFolderResponse,
    createFolderError,
    createFolderloading,
    session,
    getUserDetailsResponse,
    moveFolderError,
    moveFolderloading,
    moveFolderResponse,
    updateFolderError,
    updateFolderResponse,
    updateFolderloading,
    deleteFolderError,
    deleteFolderResponse,
    deleteFolderloading,
    moveDemoInFolderResponse,
    moveDemoInFolderError,
    moveDemoInFolderLoading,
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

        dispatch(
          FetchSharedDemoList1(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token,
            sharedDemoPage,
            sharedDemoLimit,
            formikShared.values.sharedDemoSearch,
            formikShared.values.sharedDemoStartDate || '',
            formikShared.values.sharedDemoEndDate || ''
          )
        );
        dispatch(
          FetchDemoList(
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
        dispatch(
          FetchDemoList(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token
          )
        );
        dispatch(
          FetchSharedDemoList1(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token,
            sharedDemoPage,
            sharedDemoLimit,
            formikShared.values.sharedDemoSearch,
            formikShared.values.sharedDemoStartDate || '',
            formikShared.values.sharedDemoEndDate || ''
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
    sharedFolderListResponse,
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
  const handleMoveDemo = () => {
    if (selectedFolder) {
      // Move to specific folder
      const newVal = {
        demoId: showMoveDemo.id,
        folderId: selectedFolder,
        demoCategoryType:
          selectedDestinationType === 'personal' ? 'personal' : 'shared',
      };
      dispatch(FetchMoveDemoInFolder(newVal, session.access_token));
      dispatch(
        FetchfolderList(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token
        )
      );
      dispatch(
        FetchDemoList(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          demoPagination.currentPage,
          demoPagination.perPage
        )
      );
      dispatch(
        FetchSharedDemoList1(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          sharedDemoPage,
          sharedDemoLimit,
          formikShared.values.sharedDemoSearch || '',
          formikShared.values.sharedDemoStartDate || '',
          formikShared.values.sharedDemoEndDate || ''
        )
      );
      setShowMoveDemo({ id: '', folderId: '', name: '', show: false });
    }
  };

  const handleMoveToWorkspace = () => {
    if (selectedDestinationType === 'personal') {
      // Move to shared workspace (out of current folder)
      const newVal = {
        demoId: showMoveDemo.id,
        title: showMoveDemo.name,
        demo_category_type: 'default',
        category: 'PERSONAL',
      };
      dispatch(
        FetchUpdateDemoReq(newVal, showMoveDemo.id, session.access_token)
      );
      dispatch(
        FetchSharedDemoList1(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          sharedDemoPage,
          sharedDemoLimit,
          formikShared.values.sharedDemoSearch || '',
          formikShared.values.sharedDemoStartDate || '',
          formikShared.values.sharedDemoEndDate || ''
        )
      );

      setShowMoveDemo({ id: '', folderId: '', name: '', show: false });
      // dispatch(moveDemoOutOfFolder(newVal, session.access_token));
    } else if (selectedDestinationType === 'shared') {
      // Move to personal workspace (out of current folder)
      const newVal = {
        demoId: showMoveDemo.id,
        folderId: showMoveDemo.folderId,
        title: showMoveDemo.name,
        demo_category_type: 'default',
        category: 'SHARED_WORKSPACE',
      };
      dispatch(moveDemoOutOfFolder(newVal, session.access_token));
      dispatch(
        FetchSharedDemoList1(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          sharedDemoPage,
          sharedDemoLimit,
          formikShared.values.sharedDemoSearch || '',
          formikShared.values.sharedDemoStartDate || '',
          formikShared.values.sharedDemoEndDate || ''
        )
      );
      setShowMoveDemo({ id: '', folderId: '', name: '', show: false });
    }
  };

  const [deleteDemo, setDeleteDemo] = useState({
    id: '',
    showDeleteModal: false,
  });

  const handleDeleteDemo = () => {
    if (deleteDemo.id) {
      const newVal = {
        id: deleteDemo.id,
      };
      dispatch(FetchDeleteDemo(newVal, session.access_token));
      dispatch(
        FetchSharedDemoList1(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          sharedDemoPage,
          sharedDemoLimit,
          formikShared.values.sharedDemoSearch || '',
          formikShared.values.sharedDemoStartDate || '',
          formikShared.values.sharedDemoEndDate || ''
        )
      );
    }
  };

  return demoListloading ||
    deleteDemoResponse ||
    updateDemoNameCatagaryloading ||
    folderListloading ||
    deleteDemoloading ||
    deleteFolderloading ? (
    <div className={styles['loadercontainer']}>
      <span className={styles['loader']}></span>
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
                <Card className="shadow-md">
                  <div className="iconDiv">
                    <Image src="../assets/icons/Frame (2).svg" />
                  </div>
                  <div className="d-flex flex-column gap-2">
                    <H4>Total Created</H4>

                    <H4 className="title">
                      {demoListResponse?.demo?.demos.length || '0'}
                    </H4>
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
                      {/* {sharedDemoListResponse?.demo?.demos.length || "0"} */}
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
          {sharedFolderListResponse &&
            sharedFolderListResponse.folders &&
            // sharedFolderListResponse.folders.filter(
            //   (folder: any) => folder.category === 'SHARED_WORKSPACE'
            // ).length > 0 &&
            !showFolder && (
              <Card className="Explore">
                <div className="mb-3 d-flex align-items-center justify-content-between">
                  <div className="d-flex justify-content-between align-items-center mb-0">
                    <H2 className={'text-md font-semibold text-gray-900 mb-0'}>
                      Shared Folder
                    </H2>
                  </div>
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
                        placeholder="Search folders..."
                        value={searchInput}
                        onChange={handleSearchInputChange}
                        onKeyPress={handleSearchKeyPress}
                        className={styles['search-input']}
                      />
                    </div>

                    <Button
                      variant="primary"
                      onClick={handleSearch}
                      className="!bg-[#ff6d00] !border-[#ff6d00] hover:!bg-[#ff8500] hover:!border-[#ff8500] text-white !h-[35px] !ps-2 !pe-2 !p-[auto] !leading-[35px] !h-[35px] rounded-2 !w-[60px]"
                      style={{ width: '60px' }}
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

                {showFolder ? (
                  <></>
                ) : (
                  <>
                  {sharedFolderListResponse?.folders?.length>0 ?
                    <Row>
                      {sharedFolderListResponse?.folders
                        ?.filter(
                          (folder: any) =>
                            folder.category === 'SHARED_WORKSPACE'
                        )
                        .slice(0, showAllFolders ? undefined : 3)
                        .map((folder: any, index: number) => (
                          <Col
                            sm="4"
                            key={folder.id || index}
                            className="cursor-pointer mb-3"
                          >
                            <Card
                              className="shadow-md align-items-center"
                              onClick={() => handleOpenFolder(folder.id)}
                            >
                              {/* <Image src="../assets/icons/Frame (6).svg" /> */}
                              <div
                                className={`iconDiv bg-[#ffe0c8] text-[#ff6d00] rounded-[8px] p-2`}
                              >
                                <FaFolder className="text-[#ff6d00]" />
                              </div>
                              <div className="d-flex min-w-0 me-2 flex-column gap-2">
                                <H4 className="truncate">
                                  {folder.folder_name}
                                </H4>

                                <H5 className="text-xs">
                                  {folder.demo_count} Demos
                                </H5>
                              </div>

                              <div className="dropdown">
                                <button
                                  className="btn btn-link p-0 border-0"
                                  type="button"
                                  aria-expanded={openDropdownId === folder.id}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setOpenDropdownId((prev) =>
                                      prev === folder.id ? null : folder.id
                                    );
                                  }}
                                >
                                  <Image
                                    src="../assets/icons/Menu.svg"
                                    alt="menu"
                                    className="w-[18px]"
                                  />
                                </button>

                                {openDropdownId === folder.id && (
                                  <ul
                                    className="dropdown-menu show"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      setOpenDropdownId(null);
                                    }}
                                  >
                                    <li>
                                      <button
                                        className="dropdown-item"
                                        type="button"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          setRenameFolder({
                                            id: folder.id,
                                            name: folder.folder_name,
                                            show: true,
                                          });
                                          setOpenDropdownId(null);
                                        }}
                                      >
                                        <Image
                                          src="../assets/icons/Frame (7).svg"
                                          alt="rename"
                                        />{' '}
                                        Rename
                                      </button>
                                    </li>

                                    <li>
                                      <button
                                        className="dropdown-item"
                                        type="button"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          setMoveFolder({
                                            id: folder.id,
                                            show: true,
                                          });
                                          setOpenDropdownId(null); // close after action
                                        }}
                                      >
                                        <Image
                                          src="../assets/icons/Frame (8).svg"
                                          alt="move"
                                        />{' '}
                                        Move To
                                      </button>
                                    </li>

                                    <li>
                                      <button
                                        className="dropdown-item"
                                        type="button"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          setShowDeleteModal({
                                            id: folder.id,
                                            show: true,
                                          });
                                          setOpenDropdownId(null); // close after action
                                        }}
                                      >
                                        <Image
                                          src="../assets/icons/Frame (9).svg"
                                          alt="delete"
                                        />{' '}
                                        Delete
                                      </button>
                                    </li>
                                  </ul>
                                )}
                              </div>
                            </Card>
                          </Col>
                        ))}
                    </Row>:
                    <Row>
                      <span className='text-center'>
                        No Folders Found
                      </span>
                    </Row>
                    }
                    {/* Pagination Controls */}
                    {sharedFolderListResponse?.pagination &&
                      sharedFolderListResponse.pagination.total_count >
                        sharedFolderListResponse.pagination.per_page && (
                        <div className="d-flex justify-content-center mt-4">
                          <PaginationControls
                            currentPage={folderPagination.currentPage}
                            totalItems={folderPagination.totalItems}
                            itemsPerPage={folderPagination.perPage}
                            onPageChange={handleFolderPageChange}
                          />
                        </div>
                      )}
                  </>
                )}
              </Card>
            )}

          {!showFolder && (
            <Card className="demos">
              <div className="d-flex justify-content-between mb-2 align-items-center">
                <H2 className="text-md font-semibold text-gray-900 mb-3">
                  Demos
                </H2>
                <BootstrapForm
                  onSubmit={formikShared.handleSubmit}
                  className="flex gap-2 mb-3"
                >
                  {/* {sharedDemoListResponse?.demo?.demos && ( */}
                  <span className="flex items-center px-3 py-1 rounded-[30px]  text-red-500 !text-xs font-medium">
                    <span className="w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                    Total :{' '}
                    {sharedDemoListResponse?.demo?.pagination?.total_items || 0}
                  </span>

                  <div
                    className={`d-flex align-items-center gap-2 ${styles['search-container']}`}
                  >
                    <FontAwesomeIcon
                      icon={faSearch}
                      className={styles['search-icon']}
                    />

                    <BootstrapForm.Control
                      type="text"
                      name="sharedDemoSearch"
                      placeholder="Search demos..."
                      value={formikShared.values.sharedDemoSearch}
                      onChange={formikShared.handleChange}
                      className={styles['search-input']}
                    />
                  </div>
                  <div
                    className={`d-flex align-items-center ${styles['search-container']}`}
                  >
                    <BootstrapForm.Control
                      type="date"
                      name="sharedDemoStartDate"
                      value={formikShared.values.sharedDemoStartDate}
                      onChange={formikShared.handleChange}
                      className={`ps-2 pe-2 ${styles['search-input']}`}
                    />
                  </div>
                  <div
                    className={`d-flex align-items-center ${styles['search-container']}`}
                  >
                    <BootstrapForm.Control
                      type="date"
                      name="sharedDemoEndDate"
                      value={formikShared.values.sharedDemoEndDate}
                      onChange={formikShared.handleChange}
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
                      formikShared.resetForm();
                      setSharedDemoPage(1);
                      dispatch(
                        FetchSharedDemoList1(
                          getUserDetailsResponse.defaultWorkspace.id,
                          session.access_token,
                          1,
                          sharedDemoLimit,
                          '',
                          '',
                          ''
                        )
                      );
                    }}
                  >
                    Reset
                  </Button>
                </BootstrapForm>
              </div>

              {showFolder ? (
                <></>
              ) : (
                <>
                  <Row>
                    {sharedDemoListResponse?.demo?.demos ? (
                      (() => {
                        const filteredSharedDemos =
                          sharedDemoListResponse.demo.demos.filter(
                            (demo: any) =>
                              demo.category === 'SHARED_WORKSPACE' &&
                              demo.demo_category_type === 'default'
                          );

                        // Apply the existing folder filtering logic to the filtered demos
                        const demosNotInFolders = filterDemosNotInFolders(
                          filteredSharedDemos,
                          sharedFolderListResponse?.folders || []
                        );

                        return sharedDemoListResponse?.demo?.demos?.length >
                          0 ? (
                          sharedDemoListResponse?.demo?.demos?.map(
                            (ele: any, index: number) => (
                              <Col
                                sm="4"
                                className="mb-3"
                                key={ele.id || index}
                              >
                                <Card
                                  className="shadow-md bg-white border-0 cursor-pointer"
                                  onClick={() => handleOpenPrview(ele.id)}
                                >
                                  <div className="img">
                                    {ele.thumbnail_url ? (
                                      <Image src={ele.thumbnail_url} />
                                    ) : (
                                      <div
                                        style={{
                                          width: '100%',
                                          height: '100%',
                                        }}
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
                                      <div className="d-flex flex-row align-items-center justify-content-between w-full mb-2 mt-2">
                                        <H6 className="font-semibold !text-gray-400 mb-0 d-flex align-items-center text-[11px] me-4">
                                          <FaEye className="me-1" />{' '}
                                          {ele.view_count} Views
                                        </H6>
                                        <H6 className="font-semibold !text-gray-400 mb-0 align-items-center d-flex text-[11px]">
                                          <RiListOrdered2 className="me-1" />{' '}
                                          {ele.step_number} Steps
                                        </H6>
                                      </div>
                                    </div>
                                    <div className="d-flex align-items-center justify-content-between">
                                      <H6 className="font-normal text-gray-500 mb-0 text-[10px]">
                                        Created on{' '}
                                        {DateUtils.formatDate(ele.created_at)}
                                      </H6>
                                      {role !== 'Viewer' && (
                                        <Dropdown
                                          className="leading-[0px]"
                                          show={openDropdownId === ele.id} // controlled open
                                          onToggle={() =>
                                            setOpenDropdownId((prev) =>
                                              prev === ele.id ? null : ele.id
                                            )
                                          }
                                          onClick={(e) => e.stopPropagation()} // prevent bubbling
                                        >
                                          <Dropdown.Toggle
                                            // as="span" // keep custom image visible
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
                                                setRemainDemo({
                                                  id: ele.id,
                                                  name: ele.title,
                                                  show: true,
                                                });
                                                setOpenDropdownId(null); // close after action
                                              }}
                                            >
                                              <Image
                                                src="../assets/icons/Frame (7).svg"
                                                className="me-2"
                                              />
                                              Rename
                                            </Dropdown.Item>

                                            <Dropdown.Item
                                              onClick={() => {
                                                if (
                                                  getUserDetailsResponse?.id !==
                                                  ele?.created_by
                                                ) {
                                                  toast({
                                                    variant: 'destructive',
                                                    title:
                                                      'You don’t have permission to move this folder.',
                                                    duration: 2000,
                                                  });
                                                  setOpenDropdownId(null); // still close
                                                  return;
                                                }
                                                setShowMoveDemo({
                                                  id: ele.id,
                                                  folderId: ele.folder_id || '',
                                                  name: ele.title,
                                                  show: true,
                                                });
                                                setOpenDropdownId(null); // close after action
                                              }}
                                            >
                                              <Image
                                                src="../assets/icons/Frame (8).svg"
                                                className="me-2"
                                              />
                                              Move To
                                            </Dropdown.Item>

                                            <Dropdown.Item
                                              onClick={() => {
                                                setDeleteDemo({
                                                  id: ele.id,
                                                  showDeleteModal: true,
                                                });
                                                setOpenDropdownId(null); // close after action
                                              }}
                                            >
                                              <Image
                                                src="../assets/icons/Frame (9).svg"
                                                className="me-2"
                                              />
                                              Delete
                                            </Dropdown.Item>
                                          </Dropdown.Menu>
                                        </Dropdown>
                                      )}
                                    </div>
                                  </div>
                                </Card>
                              </Col>
                            )
                          )
                        ) : (
                          <BlankData />
                        );
                      })()
                    ) : (
                      <BlankData />
                    )}
                  </Row>

                  {sharedDemoListResponse?.demo?.pagination?.total_pages >
                    1 && (
                    <PaginationControls
                      currentPage={
                        sharedDemoListResponse.demo.pagination.current_page
                      }
                      totalItems={
                        sharedDemoListResponse.demo.pagination.total_items
                      }
                      itemsPerPage={
                        sharedDemoListResponse.demo.pagination.per_page
                      }
                      onPageChange={(page) => setSharedDemoPage(page)}
                    />
                  )}
                </>
              )}
            </Card>
          )}
        </Row>
      </Container>

      <Container>
        <Row>
          {showFolder ? (
            <Col sm="12">
              <Nav
                className="ms-2 me-2 mt-4"
                activeKey={key}
                onSelect={handleNavSelect}
              >
                <Nav.Item>
                  <Nav.Link className="!text-md" eventKey="Shared Folder">
                    <span>Shared Folder</span>
                  </Nav.Link>
                  <Nav.Link eventKey="demos">
                    <span>Demos</span>
                  </Nav.Link>
                </Nav.Item>
              </Nav>

              <Row>
                <Col sm="12" className="subdiv">
                  {key === 'Shared Folder' &&
                    showFolder &&
                    sharedFolderListResponse &&
                    sharedFolderListResponse.folders && (
                      <Card className="Explore">
                        {/* Search Bar */}
                        <div className="mb-3">
                          <div className="d-flex gap-2 align-items-center justify-content-end">
                            <div className="position-relative">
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
                              </div>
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
                                className="!bg-white !border-gray-300 text-gray-700 hover:!bg-gray-50 h-[38px] px-4 rounded-2 flex items-center gap-2"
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
                              const personalFolders =
                                sharedFolderListResponse.folders.filter(
                                  (folder: any) =>
                                    folder.category === 'SHARED_WORKSPACE'
                                );

                              if (personalFolders.length === 0) {
                                return (
                                  <tr>
                                    <td colSpan={5} className="text-center">
                                      No folders found
                                    </td>
                                  </tr>
                                );
                              }

                              // Server-side pagination - display all folders from API response
                              return sharedFolders.length > 0 ? (
                                sharedFolders.map(
                                  (folder: any, index: number) => (
                                    <tr key={folder.id || index}>
                                      <td
                                        onClick={() =>
                                          handleOpenFolder(folder.id)
                                        }
                                      >
                                        {folder.folder_name}
                                      </td>
                                      <td
                                        onClick={() =>
                                          handleOpenFolder(folder.id)
                                        }
                                      >
                                        {folder.demo_count || '0'}
                                      </td>
                                      <td
                                        onClick={() =>
                                          handleOpenFolder(folder.id)
                                        }
                                      >
                                        {DateUtils.formatDate(
                                          folder.updated_at
                                        )}
                                      </td>
                                      <td
                                        onClick={() =>
                                          handleOpenFolder(folder.id)
                                        }
                                      >
                                        {folder.category}
                                      </td>
                                      <td>
                                        <div className="d-flex flex-row gap-3 justify-content-center">
                                          <Image
                                            src="../assets/icons/Frame (7).svg"
                                            className="cursor-pointer h-4 w-4"
                                            onClick={() => {
                                              setRenameFolder({
                                                id: folder.id,
                                                name: folder.folder_name,
                                                show: true,
                                              });
                                            }}
                                          />
                                          <Image
                                            src="../assets/icons/Frame (8).svg"
                                            className="cursor-pointer h-4 w-4"
                                            onClick={() =>
                                              setMoveFolder({
                                                id: folder.id,
                                                show: true,
                                              })
                                            }
                                          />
                                          <Image
                                            src="../assets/icons/Frame (9).svg"
                                            className="cursor-pointer h-4 w-4"
                                            onClick={() =>
                                              setShowDeleteModal({
                                                id: folder.id,
                                                show: true,
                                              })
                                            }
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

                        {/* Pagination Controls */}
                        {sharedFolderListResponse?.pagination &&
                          sharedFolderListResponse.pagination.total_count >
                            sharedFolderListResponse.pagination.per_page && (
                            <PaginationControlsAlt
                              currentPage={folderPagination.currentPage}
                              totalItems={folderPagination.totalItems}
                              itemsPerPage={folderPagination.perPage}
                              onPageChange={handleFolderPageChange}
                            />
                          )}
                      </Card>
                    )}

                  {key === 'demos' && showFolder && (
                    <Card className="demos">
                      <div className="mb-3">
                        <div className="d-flex gap-2 align-items-center justify-content-end">
                          <BootstrapForm
                            onSubmit={formikShared.handleSubmit}
                            className="flex gap-2 mb-3"
                          >
                            {sharedDemoListResponse?.demo?.demos && (
                              <span className="flex items-center px-3 py-1 rounded-[30px]  text-red-500 !text-xs font-medium">
                                <span className="w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                                Total :{' '}
                                {sharedDemoListResponse?.demo?.pagination
                                  ?.total_items || 0}
                              </span>
                              // <span className="bg-[#ff6f00] text-white text-[10px] font-bold rounded-full px-[6px] py-[2px] flex items-center justify-center shadow">
                              //   Total :{' '}
                              //   {sharedDemoListResponse.demo.pagination.total_items}
                              // </span>
                            )}
                            <div
                              className={`d-flex align-items-center gap-2 ${styles['search-container']}`}
                            >
                              <FontAwesomeIcon
                                icon={faSearch}
                                className={styles['search-icon']}
                              />

                              <BootstrapForm.Control
                                type="text"
                                name="sharedDemoSearch"
                                placeholder="Search demos..."
                                value={formikShared.values.sharedDemoSearch}
                                onChange={formikShared.handleChange}
                                className={styles['search-input']}
                              />
                            </div>
                            <div
                              className={`d-flex align-items-center ${styles['search-container']}`}
                            >
                              <BootstrapForm.Control
                                type="date"
                                name="sharedDemoStartDate"
                                value={formikShared.values.sharedDemoStartDate}
                                onChange={formikShared.handleChange}
                                className={`ps-2 pe-2 ${styles['search-input']}`}
                              />
                            </div>
                            <div
                              className={`d-flex align-items-center ${styles['search-container']}`}
                            >
                              <BootstrapForm.Control
                                type="date"
                                name="sharedDemoEndDate"
                                value={formikShared.values.sharedDemoEndDate}
                                onChange={formikShared.handleChange}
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
                                formikShared.resetForm();
                                setSharedDemoPage(1);
                                dispatch(
                                  FetchSharedDemoList1(
                                    getUserDetailsResponse.defaultWorkspace.id,
                                    session.access_token,
                                    1,
                                    sharedDemoLimit,
                                    '',
                                    '',
                                    ''
                                  )
                                );
                              }}
                            >
                              Reset
                            </Button>
                          </BootstrapForm>
                        </div>
                      </div>
                      {showFolder ? (
                        <>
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
                                if (
                                  sharedDemoListResponse?.demo?.demos?.length >
                                  0
                                ) {
                                  return sharedDemoListResponse?.demo?.demos?.map(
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
                                              src="../assets/icons/Frame (7).svg"
                                              className="cursor-pointer h-4 w-4"
                                              onClick={() =>
                                                setRemainDemo({
                                                  id: demo.id,
                                                  name: demo.title,
                                                  show: true,
                                                })
                                              }
                                            />
                                            <Image
                                              src="../assets/icons/Frame (8).svg"
                                              className="cursor-pointer h-4 w-4"
                                              onClick={() =>
                                                setShowMoveDemo({
                                                  id: demo.id,
                                                  folderId:
                                                    demo.folder_id || '',
                                                  name: demo.title,
                                                  show: true,
                                                })
                                              }
                                            />
                                            <Image
                                              src="../assets/icons/Frame (9).svg"
                                              className="cursor-pointer h-4 w-4"
                                              onClick={() =>
                                                setDeleteDemo({
                                                  id: demo.id,
                                                  showDeleteModal: true,
                                                })
                                              }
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
                          {/* <PaginationControls
                              pagination={demoPagination}
                              onPageChange={handleDemoPageChange}
                            /> */}
                          <PaginationControls
                            currentPage={
                              sharedDemoListResponse?.demo?.pagination
                                ?.current_page
                            }
                            totalItems={
                              sharedDemoListResponse?.demo?.pagination
                                ?.total_items
                            }
                            itemsPerPage={
                              sharedDemoListResponse?.demo?.pagination?.per_page
                            }
                            onPageChange={(page) => setSharedDemoPage(page)}
                          />
                        </>
                      ) : (
                        <Row>
                          {demoListResponse?.demo?.demos ? (
                            (() => {
                              const personalDemos = filterDemosNotInFolders(
                                demoListResponse.demo.demos,
                                sharedFolderListResponse?.folders || []
                              );

                              const slicedDemos = personalDemos.slice(
                                0,
                                showAllDemos ? personalDemos.length : 4
                              );

                              return slicedDemos.length > 0 ? (
                                slicedDemos.map((ele: any, index: number) => (
                                  <Col
                                    sm="3"
                                    className="mb-3"
                                    key={ele.id || index}
                                  >
                                    <Card
                                      className="shadow-md bg-white border-0 cursor-pointer"
                                      onClick={() => handleOpenPrview(ele.id)}
                                    >
                                      <div className="img">
                                        {ele.thumbnail_url ? (
                                          <Image src={ele.thumbnail_url} />
                                        ) : (
                                          <div
                                            style={{
                                              width: '100%',
                                              height: '100%',
                                            }}
                                          />
                                        )}
                                      </div>
                                      <div className="main border-t border-t-[#dee2e6]">
                                        <div className="min-w-0 me-2">
                                          <H5 className="truncate text-sm mb-0">
                                            {ele.title}
                                          </H5>
                                        </div>
                                        <div className="d-flex flex-row align-items-center justify-between">
                                          <div className="d-flex flex-row align-items-center gap-3">
                                            <H6 className="text-xs font-normal">
                                              {ele.step_number} Steps
                                            </H6>
                                            <H6 className="text-xs font-normal">
                                              {DateUtils.formatDate(
                                                ele.created_at
                                              )}
                                            </H6>
                                          </div>

                                          {role !== 'Viewer' && (
                                            <Dropdown
                                              onClick={(e) =>
                                                e.stopPropagation()
                                              }
                                            >
                                              <Dropdown.Toggle
                                                variant="success"
                                                id="dropdown-basic"
                                              >
                                                <Image
                                                  src="../assets/icons/Menu.svg"
                                                  className="aboulte w-[16px]"
                                                />
                                              </Dropdown.Toggle>
                                              <Dropdown.Menu>
                                                <Dropdown.Item
                                                  onClick={() =>
                                                    setRemainDemo({
                                                      id: ele.id,
                                                      name: ele.title,
                                                      show: true,
                                                    })
                                                  }
                                                >
                                                  <Image src="../assets/icons/Frame (7).svg" />
                                                  Rename
                                                </Dropdown.Item>
                                                <Dropdown.Item
                                                  onClick={() =>
                                                    setShowMoveDemo({
                                                      id: ele.id,
                                                      folderId:
                                                        ele.folder_id || '',
                                                      name: ele.title,
                                                      show: true,
                                                    })
                                                  }
                                                >
                                                  <Image src="../assets/icons/Frame (8).svg" />
                                                  Move To
                                                </Dropdown.Item>

                                                <Dropdown.Item
                                                  onClick={() =>
                                                    setDeleteDemo({
                                                      id: ele.id,
                                                      showDeleteModal: true,
                                                    })
                                                  }
                                                >
                                                  <Image src="../assets/icons/Frame (9).svg" />
                                                  Delete
                                                </Dropdown.Item>
                                              </Dropdown.Menu>
                                            </Dropdown>
                                          )}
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
                      )}
                    </Card>
                  )}
                </Col>
              </Row>
            </Col>
          ) : (
            <></>
          )}
        </Row>
      </Container>

      {/* create new folder */}

      <Dialog open={showModal} onOpenChange={closeModal}>
        <DialogContent>
          <Formik
            initialValues={{
              folderName: '',
            }}
            validationSchema={createFolderSchema}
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
                      disabled={!values.folderName}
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

      {/* Rename Folder */}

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
              // This is not needed since you're handling submission in the button onClick
            }}
            validateOnBlur
            validateOnChange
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
              // Add custom validation function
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
                    <DialogTitle>Rename Folder</DialogTitle>
                  </DialogHeader>
                  <div className="grid w-full mt-4 mb-4">
                    <div>
                      <label
                        htmlFor="folderName"
                        className="text-base text-[#19212A] font-medium mb-2"
                      >
                        Folder Name
                      </label>
                      <Field
                        name="folderName"
                        render={() => (
                          <TextInput
                            type="text"
                            placeholder="Enter name of your folder"
                            value={values.folderName}
                            onChange={(e) => {
                              handleChange('folderName')(e);

                              if (touched.folderName) {
                                validateFolderName(e.target.value);
                              }
                            }}
                            onBlur={() => {
                              setFieldTouched('folderName', true);
                              // Validate on blur
                              validateFolderName(values.folderName);
                            }}
                            isValid={touched.folderName && !errors.folderName}
                            isInvalid={
                              touched.folderName && !!errors.folderName
                            }
                            errorMsg={
                              (touched.folderName && errors.folderName) || ''
                            }
                          />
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
                      disabled={!values.folderName || !!errors.folderName}
                      loading={updateFolderloading}
                      onClick={() => {
                        if (validateFolderName(values.folderName)) {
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
                          dispatch(
                            FetchSharedFolderList(
                              getUserDetailsResponse.defaultWorkspace.id,
                              session.access_token,
                              folderPagination.currentPage,
                              folderPagination.perPage
                            )
                          );
                        }
                      }}
                    >
                      Update Folder
                    </Button>
                  </DialogFooter>
                </Form>
              );
            }}
          </Formik>
        </DialogContent>
      </Dialog>

      {/* Move ot demo workspace*/}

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
            onSubmit={(values) => {}}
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
                    {sharedFolderListResponse &&
                      sharedFolderListResponse.folders &&
                      sharedFolderListResponse.folders.length > 0 &&
                      sharedFolderListResponse.folders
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

      <Dialog
        open={showMoveDemo.show}
        onOpenChange={() => {
          setShowMoveDemo({ id: '', folderId: '', name: '', show: false });
          setMoveModalStep('destination');
          setSelectedDestinationType(null);
          setSelectedFolder(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="d-flex align-items-center gap-2">
              {moveModalStep === 'folders' && (
                <button
                  onClick={() => {
                    setMoveModalStep('destination');
                    setSelectedFolder(null);
                  }}
                  className="btn btn-link p-0 border-0"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M15 18L9 12L15 6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              )}
              Move {showMoveDemo.name}
              {moveModalStep === 'folders' &&
                selectedDestinationType === 'personal' && (
                  <span className="text-sm text-gray-500">
                    - Folders in Personal:
                  </span>
                )}
              {moveModalStep === 'folders' &&
                selectedDestinationType === 'shared' && (
                  <span className="text-sm text-gray-500">
                    - Folders in Shared:
                  </span>
                )}
            </DialogTitle>
            <DialogDescription>
              {moveModalStep === 'destination' &&
                'Choose where to move your demo'}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 mb-4">
            {moveModalStep === 'destination' && (
              <>
                <H6 className="mb-3 font-medium">Choose destination:</H6>

                {/* Shared with team option */}
                <div
                  className={`d-flex align-items-center justify-between p-3 border rounded mb-3 cursor-pointer ${
                    selectedDestinationType === 'shared'
                      ? 'border-primary bg-light'
                      : 'border-gray-300'
                  }`}
                  onClick={() => {
                    setSelectedDestinationType('shared');
                  }}
                >
                  <div className="d-flex align-items-center gap-3">
                    <div className="bg-primary bg-opacity-10 p-2 rounded">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                        <path
                          d="M9 11C11.2091 11 13 9.20914 13 7C13 4.79086 11.2091 3 9 3C6.79086 3 5 4.79086 5 7C5 9.20914 6.79086 11 9 11Z"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                        <path
                          d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                        <path
                          d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                      </svg>
                    </div>
                    <div>
                      <H6 className="mb-0 font-medium">Shared with team</H6>
                      <small className="text-muted">
                        Accessible by all team members
                      </small>
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    {selectedDestinationType === 'shared' && (
                      <div
                        className="bg-primary rounded-circle d-flex align-items-center justify-content-center"
                        style={{ width: '20px', height: '20px' }}
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="white"
                        >
                          <path
                            d="M20 6L9 17L4 12"
                            stroke="white"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    )}
                    <div
                      className="cursor-pointer hover:bg-slate-300 p-2 rounded"
                      onClick={() => {
                        setMoveModalStep('folders');
                        setSelectedFolder(null);
                      }}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M9 18L15 12L9 6"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Personal option */}
                <div
                  className={`d-flex align-items-center justify-between p-3 border rounded mb-3 cursor-pointer ${
                    selectedDestinationType === 'personal'
                      ? 'border-primary bg-light'
                      : 'border-gray-300'
                  }`}
                  onClick={() => setSelectedDestinationType('personal')}
                >
                  <div className="d-flex align-items-center gap-3">
                    <div className="bg-secondary bg-opacity-10 p-2 rounded">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                        <path
                          d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                      </svg>
                    </div>
                    <div>
                      <H6 className="mb-0 font-medium">Personal</H6>
                      <small className="text-muted">Only visible to you</small>
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    {selectedDestinationType === 'personal' && (
                      <div
                        className="bg-primary rounded-circle d-flex align-items-center justify-content-center"
                        style={{ width: '20px', height: '20px' }}
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="white"
                        >
                          <path
                            d="M20 6L9 17L4 12"
                            stroke="white"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    )}
                    <div
                      className="cursor-pointer hover:bg-slate-300 p-2 rounded"
                      onClick={() => {
                        setMoveModalStep('folders');
                        setSelectedFolder(null);
                      }}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M9 18L15 12L9 6"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Show recent folders section */}
                {selectedDestinationType && (
                  <div className="mt-4">
                    <H6 className="mb-3 font-medium">Recent folders:</H6>

                    {/* Show folders based on selected destination type */}
                    {sharedFolderListResponse?.folders
                      ?.filter((folder: any) =>
                        selectedDestinationType === 'personal'
                          ? folder.category === 'PERSONAL'
                          : folder.category === 'SHARED_WORKSPACE'
                      )
                      .slice(0, 2) // Show only 2 recent folders
                      .map((folder: any) => (
                        <div
                          key={folder.id}
                          className={`d-flex align-items-center justify-between p-3 border rounded mb-2 cursor-pointer ${
                            selectedFolder === folder.id
                              ? 'border-primary bg-light'
                              : 'border-gray-300'
                          }`}
                          onClick={() => setSelectedFolder(folder.id)}
                        >
                          <div className="d-flex align-items-center gap-3">
                            <svg
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="none"
                            >
                              <path
                                d="M4 20C3.45 20 2.97933 19.8043 2.588 19.413C2.19667 19.0217 2.00067 18.5507 2 18V6C2 5.45 2.196 4.97933 2.588 4.588C2.98 4.19667 3.45067 4.00067 4 4H10L12 6H20C20.55 6 21.021 6.196 21.413 6.588C21.805 6.98 22.0007 7.45067 22 8V18C22 18.55 21.8043 19.021 21.413 19.413C21.0217 19.805 20.5507 20.0007 20 20H4ZM4 18H20V8H11.175L9.175 6H4V18Z"
                                fill="#FF6D00"
                              />
                            </svg>
                            <span className="font-medium">
                              {folder.folder_name}
                            </span>
                          </div>
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <path
                              d="M9 18L15 12L9 6"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                      ))}
                  </div>
                )}
              </>
            )}

            {moveModalStep === 'folders' && (
              <>
                {/* Show all folders for the selected destination type */}
                <div className="mt-4">
                  {sharedFolderListResponse?.folders
                    ?.filter((folder: any) =>
                      selectedDestinationType === 'personal'
                        ? folder.category === 'PERSONAL'
                        : folder.category === 'SHARED_WORKSPACE'
                    )
                    .map((folder: any) => (
                      <div
                        key={folder.id}
                        className={`d-flex align-items-center justify-between p-3 border rounded mb-2 cursor-pointer ${
                          selectedFolder === folder.id
                            ? 'border-primary bg-light'
                            : 'border-gray-300'
                        }`}
                        onClick={() => setSelectedFolder(folder.id)}
                      >
                        <div className="d-flex align-items-center gap-3">
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <path
                              d="M4 20C3.45 20 2.97933 19.8043 2.588 19.413C2.19667 19.0217 2.00067 18.5507 2 18V6C2 5.45 2.196 4.97933 2.588 4.588C2.98 4.19667 3.45067 4.00067 4 4H10L12 6H20C20.55 6 21.021 6.196 21.413 6.588C21.805 6.98 22.0007 7.45067 22 8V18C22 18.55 21.8043 19.021 21.413 19.413C21.0217 19.805 20.5507 20.0007 20 20H4ZM4 18H20V8H11.175L9.175 6H4V18Z"
                              fill="#FF6D00"
                            />
                          </svg>
                          <div>
                            <div className="font-medium">
                              {folder.folder_name}
                            </div>
                            <small className="text-muted">
                              {folder.demo_count || 0} demos
                            </small>
                          </div>
                        </div>
                        {selectedFolder === folder.id && (
                          <div
                            className="bg-primary rounded-circle d-flex align-items-center justify-content-center"
                            style={{ width: '20px', height: '20px' }}
                          >
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 24 24"
                              fill="white"
                            >
                              <path
                                d="M20 6L9 17L4 12"
                                stroke="white"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              </>
            )}
          </div>

          <DialogFooter className="d-flex justify-between align-items-center">
            <div className="d-flex gap-2">
              <Button
                variant="white"
                className="!w-[100px]"
                onClick={() => {
                  setShowMoveDemo({
                    id: '',
                    folderId: '',
                    name: '',
                    show: false,
                  });
                  setMoveModalStep('destination');
                  setSelectedDestinationType(null);
                  setSelectedFolder(null);
                }}
              >
                Cancel
              </Button>

              <Button
                variant="primary"
                className="!w-[120px]"
                loading={
                  updateDemoNameCatagaryloading || moveDemoInFolderLoading
                }
                disabled={
                  moveModalStep === 'destination'
                    ? !selectedDestinationType
                    : moveModalStep === 'folders'
                    ? !selectedFolder
                    : false
                }
                onClick={() => {
                  if (moveModalStep === 'destination') {
                    if (selectedDestinationType && selectedFolder) {
                      // If user selected a folder from recent folders, proceed with move
                      handleMoveDemo();
                      setShowMoveDemo({
                        id: '',
                        folderId: '',
                        name: '',
                        show: false,
                      });
                    } else if (selectedDestinationType) {
                      // If user just selected destination type, show folders
                      handleMoveToWorkspace();
                      setShowMoveDemo({
                        id: '',
                        folderId: '',
                        name: '',
                        show: false,
                      });
                    }
                  } else if (moveModalStep === 'folders' && selectedFolder) {
                    // User selected a specific folder, proceed with move
                    handleMoveDemo();
                    setShowMoveDemo({
                      id: '',
                      folderId: '',
                      name: '',
                      show: false,
                    });
                  } else if (selectedDestinationType && !selectedFolder) {
                    // User wants to move to workspace (not specific folder)
                    handleMoveToWorkspace();
                    setShowMoveDemo({
                      id: '',
                      folderId: '',
                      name: '',
                      show: false,
                    });
                  }
                }}
              >
                {moveModalStep === 'destination' && selectedDestinationType
                  ? 'Move Demo'
                  : moveModalStep === 'destination' && selectedFolder
                  ? 'Move Demo'
                  : moveModalStep === 'destination' &&
                    selectedDestinationType &&
                    !selectedFolder
                  ? 'Move Demo'
                  : moveModalStep === 'folders'
                  ? 'Move Demo'
                  : 'Next'}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Move to personal Folder*/}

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
              Are you sure you want to move this folder to personal workspace.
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
                  category: 'PERSONAL',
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
              onClick={handleDeleteDemo}
              loading={deleteDemoloading}
            >
              Delete Demo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* remain demo */}

      <Dialog
        open={remainDemo.show}
        onOpenChange={() => {
          setRemainDemo({
            id: '',
            name: '',
            show: false,
          });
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
                          <TextInput
                            type="text"
                            placeholder="Enter name of your demo"
                            value={values.folderName}
                            onChange={handleChange('folderName')}
                            onBlur={() => setFieldTouched('folderName')}
                            isValid={touched.folderName && !errors.folderName}
                            isInvalid={!!errors.folderName}
                            errorMsg={
                              (touched.folderName && errors.folderName) || ''
                            }
                          />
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
                          setRemainDemo({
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
                          title: values.folderName,
                          category: 'SHARED_WORKSPACE',
                        };
                        dispatch(
                          FetchUpdateDemoReq(
                            newVal,
                            remainDemo.id,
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
      {/* Delete folder */}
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
    </div>
  );
}

export default SharedDemo;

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
      <div className="ps-[2px] pe-[2px]">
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

function BlankFolderData() {
  return (
    <Row className="d-flex align-items-center flex-column justify-content-center text-center gap-3">
      <Image
        src="../assets/icons/Empty-amico 1.svg"
        style={{ width: '200px', height: '200px' }}
      />
      <H1 className="text-center text-xl font-bold">No folder found</H1>
    </Row>
  );
}
