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
  Modal,
  Row,
  Table,
  TextInput,
  useToast,
} from '@hd/ui-components';

import styles from './personal-workspace.module.scss';
import { Dropdown, Tab, Tabs } from 'react-bootstrap';
import * as Yup from 'yup';
import { Field, Form, Formik, useFormik, move } from 'formik';
import { useEffect, useState, ChangeEvent, KeyboardEvent } from 'react';
import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  FetchDeleteDemo,
  FetchDemoByStep,
  FetchDemoList,
  FetchDublicateDemo,
  FetchMoveDemoInFolder,
  FetchUpdateDemoReq,
  moveDemoOutOfFolder,
} from '../../../store/demo/actions';
import { useAuth } from '../../auth-scree/auth-provider/AuthProvider';
import {
  createFolderRequest,
  FetchDeletefolder,
  FetchfolderList,
  FetchPersonalDemoList,
  FetchPersonalDemoList1,
  FetchPersonalFolderList,
  getFolderDemoDetailsRequest,
  moveFolderRequest,
  updateFolderRequest,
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
import { cacheService } from '../../../services/cacheService';
import {
  saveDeleteDemo,
  saveDuplicateDemo,
  saveMoveDemoInFolder,
  saveUpdateDemoNameCatagary,
  setMoveDemoInFolderError,
} from '../../../store/demo/reducer';
import { ChevronDown } from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChevronLeft,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons';
import { Tooltip, OverlayTrigger } from 'react-bootstrap';
import { FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { title } from 'process';
import { Nav, WrapperContainer } from '@hd/ui-components';
import { FaRocket } from 'react-icons/fa';
import { RiEarthFill } from 'react-icons/ri';
import { IoExtensionPuzzle } from 'react-icons/io5';
import { GiArrowCursor } from 'react-icons/gi';
import { FaRecordVinyl } from 'react-icons/fa';
import { FaCircleStop } from 'react-icons/fa6';
import { FaCheck } from 'react-icons/fa6';
import { LuCircleDashed } from 'react-icons/lu';
import { FaFolder } from 'react-icons/fa6';
import { FaEye } from 'react-icons/fa6';
import { RiListOrdered2 } from 'react-icons/ri';
import { faPen, faTrash, faSearch } from '@fortawesome/free-solid-svg-icons';

import { Form as BootstrapForm } from 'react-bootstrap';

const renderCreateFolderTooltip = (props: any) => (
  <Tooltip {...props}>Create New Folder</Tooltip>
);

const renderViewFolderTooltip = (props: any) => (
  <Tooltip {...props}>View as Grid</Tooltip>
);

const renderListFolderTooltip = (props: any) => (
  <Tooltip {...props}>View as List</Tooltip>
);

/* eslint-disable-next-line */
export interface PersonalWorkspaceProps { }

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

export function PersonalWorkspace(props: PersonalWorkspaceProps) {
  const role = localStorage.getItem('WSrole');
  const [showAllDemos, setShowAllDemos] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [showAllFolders, setShowAllFolders] = useState(false);
  const [key, setKey] = useState('Personal Folder');
  const handleNavSelect = (eventKey: string | null) => {
    if (eventKey) {
      setKey(eventKey);
    }
  };

  const navigate = useNavigate();
  const { toast } = useToast();
  const [showModal, setShowModal] = useState(false);
  const [moveDemoInFolder, setMoveDemoInFolder] = useState({
    demoId: '',
    show: false,
  });
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [filteredDemoList, setFilteredDemoList] = useState([]);
  const [filteredFolderList, setFilteredFolderList] = useState([]);
  const [showPersonalFolder, setShowPersonalFolder] = useState(0);
  const [moveModalStep, setMoveModalStep] = useState<'destination' | 'folders'>(
    'destination'
  );
  const [selectedDestinationType, setSelectedDestinationType] = useState<
    'shared' | 'personal' | null
  >(null);
  const [showDeleteModal, setShowDeleteModal] = useState({
    id: '',
    show: false,
  });
  const [showMoveDemo, setShowMoveDemo] = useState({
    folderId: '',
    id: '',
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
  const [demoMoved, setDemoMoved] = useState<boolean | null>(false);
  const [showFolder, setShowFolder] = useState(false);
  const [showSharedDemo, setShowSharedDemo] = useState(0);
  const [showPersonalDemo, setShowPersonalDemo] = useState(0);
  const [totelViewCount, setTotelViewCount] = useState(0);
  const [folderCurrentPage, setFolderCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const [demoCurrentPage, setDemoCurrentPage] = useState(1);
  const demoItemsPerPage = 6;
  const [searchTerm, setSearchTerm] = useState('');
  const [searchInput, setSearchInput] = useState('');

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
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);


  const createFolderSchema = Yup.object().shape({
    folderName: Yup.string()
      .required('Folder name is required')
      .max(50, 'Folder name must be at most 50 characters')
      .matches(/^[A-Za-z]/, 'Folder name must start with a letter'),
  });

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
    // folderName: Yup.string().required('Demo Name is required'),
    folderName: Yup.string()
      .trim() // removes leading/trailing whitespace for validation
      .matches(/^[^\s]/, 'Folder name cannot start with a space')
      .required('Folder name is required'),
  });
  const categoryType = 'personal';
  const handleOpenFolder = (id: string) => {
    dispatch(
      getFolderDemoDetailsRequest(id, categoryType, session.access_token)
    );
    navigation(`/personalworkspace/folder-details/${id}`);
  };
  const handleOpenPrview = (id: string) => {
    navigation(`/demo/${id}`);
    dispatch(FetchDemoByStep(id, session.access_token));
  };
  const { session } = useAuth();
  const dispatch = useAppDispatch();

  const demoListResponse = useAppSelector(
    (state: any) => state.demoReducer.demoListResponse
  );
  const demoListError = useAppSelector(
    (state) => state.demoReducer.demoListError
  );
  const demoListloading = useAppSelector(
    (state) => state.demoReducer.demoListloading
  );

  const getUserDetailsResponse = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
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
  const duplicateDemoError = useAppSelector(
    (state: any) => state.demoReducer.duplicateDemoError
  );
  const duplicateDemoloading = useAppSelector(
    (state) => state.demoReducer.duplicateDemoloading
  );
  const duplicateDemoResponse = useAppSelector(
    (state) => state.demoReducer.duplicateDemoResponse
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
  const sharedFolderListResponse = useAppSelector(
    (state: any) => state.folderReducer.sharedFolderListResponse
  );

  const sharedDemoListResponse = useAppSelector(
    (state: any) => state.folderReducer.sharedDemoListResponse
  );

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
    perPage: 6,
    totalItems: 0,
    totalPages: 0,
    hasNext: false,
    hasPrevious: false,
  });

  //--------------------------------------------------------------------------------------pagination

  const [personalDemoPage, setPersonalDemoPage] = useState(1);
  const [personalDemoLimit] = useState(6);

  interface PersonalDemoFormValues {
    personalDemoSearch: string;
    personalDemoStartDate: string;
    personalDemoEndDate: string;
  }

  const formikPersonal = useFormik({
    initialValues: {
      personalDemoSearch: '',
      personalDemoStartDate: '',
      personalDemoEndDate: '',
    },
    onSubmit: (values: PersonalDemoFormValues) => {
      setPersonalDemoPage(1); // reset to first page
      dispatch(
        FetchPersonalDemoList1(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          1,
          personalDemoLimit,
          values.personalDemoSearch,
          values.personalDemoStartDate,
          values.personalDemoEndDate
        )
      );
    },
  });

  const [activeTab, setActiveTab] = useState('Personal Folder');

  useEffect(() => {
    const fetchPersonalFolders = async () => {
      if (session && getUserDetailsResponse?.defaultWorkspace?.id) {
        const cacheKey = `personal_folders_${getUserDetailsResponse.defaultWorkspace.id
        }_${folderPagination.currentPage}_${searchTerm || ''}`;
        const cachedData = cacheService.getCache(cacheKey);

        if (cachedData) {
          dispatch({ type: 'SAVE_PERSONAL_FOLDER_LIST', payload: cachedData });
        } else {
          await dispatch(
            FetchPersonalFolderList(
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

    fetchPersonalFolders();
  }, [
    folderPagination.currentPage,
    folderPagination.perPage,
    searchTerm,
    session,
    getUserDetailsResponse,
    dispatch,
  ]);

  const didFetchPersonalDemoListRun = useRef(false);

  useEffect(() => {
    if (session && getUserDetailsResponse?.defaultWorkspace?.id) {
      dispatch(
        FetchPersonalDemoList1(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          folderPagination.currentPage,
          folderPagination.perPage,
          formikPersonal.values.personalDemoSearch || '',
          formikPersonal.values.personalDemoStartDate || '',
          formikPersonal.values.personalDemoEndDate || ''
        )
      );
    }
  }, []);

  useEffect(() => {
    if (
      !demoListloading &&
      !demoListError &&
      !demoListResponse &&
      session &&
      getUserDetailsResponse &&
      getUserDetailsResponse.defaultWorkspace &&
      getUserDetailsResponse.defaultWorkspace.id &&
      personalFolderListResponse
    ) {
      dispatch(
        FetchDemoList(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          demoPagination.currentPage,
          demoPagination.perPage
        )
      );
    }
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
    if (
      !folderListloading &&
      !folderListError &&
      !folderListResponse &&
      session &&
      getUserDetailsResponse &&
      getUserDetailsResponse.defaultWorkspace &&
      getUserDetailsResponse.defaultWorkspace.id
    ) {
      dispatch(
        FetchfolderList(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          folderPagination.currentPage,
          folderPagination.perPage
        )
      );
    }
  }, [
    folderPagination.currentPage,
    folderPagination.perPage,
    session,
    getUserDetailsResponse,
    folderListloading,
    folderListError,
    folderListResponse,
    dispatch,
  ]);

  useEffect(() => {
    if (demoListResponse?.demo?.pagination) {
      const { pagination } = demoListResponse.demo;
      setDemoPagination((prev) => ({
        ...prev,
        currentPage: pagination.current_page,
        perPage: pagination.per_page,
        totalItems: pagination.total_items,
        totalPages: pagination.total_pages,
        hasNext: pagination.has_next,
        hasPrevious: pagination.has_previous,
      }));
    }
  }, [demoListResponse]);

  useEffect(() => {
    if (folderListResponse?.pagination) {
      const { pagination } = folderListResponse;
      setFolderPagination((prev) => ({
        ...prev,
        currentPage: pagination.current_page,
        perPage: pagination.per_page,
        totalItems: pagination.total_count,
        totalPages: pagination.total_pages,
        hasNext: pagination.has_next,
        hasPrevious: pagination.has_previous,
      }));
    }
  }, [folderListResponse]);

  const handleFolderPageChange = (page: number) => {
    setFolderCurrentPage(page);
    // Update folder pagination state and trigger API call
    setFolderPagination((prev) => ({ ...prev, currentPage: page }));

    if (session && getUserDetailsResponse?.defaultWorkspace?.id) {
      dispatch(
        FetchPersonalFolderList(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          page,
          folderPagination.perPage
        )
      );
    }
  };

  const handleDemoPageChange = (page: number) => {
    setDemoCurrentPage(page);
  };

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
            className={`rounded-[10px] w-[44px] h-[44px] text-base font-medium ${currentPage === page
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
        session.access_token,
        demoPagination.currentPage,
        demoPagination.perPage
      )
    );
  }

  if (
    !folderListloading &&
    !folderListError &&
    !folderListResponse &&
    session &&
    getUserDetailsResponse &&
    getUserDetailsResponse.defaultWorkspace &&
    getUserDetailsResponse.defaultWorkspace.id
  ) {
    dispatch(
      FetchfolderList(
        getUserDetailsResponse.defaultWorkspace.id,
        session.access_token,
        folderPagination.currentPage,
        folderPagination.perPage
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
        FetchPersonalFolderList(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          folderPagination.currentPage,
          folderPagination.perPage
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
      (moveFolderResponse || moveFolderError) &&
      !moveFolderloading &&
      session &&
      getUserDetailsResponse?.defaultWorkspace?.id
    ) {
      setMoveFolder({ id: '', show: false });
      dispatch(
        FetchPersonalFolderList(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          folderPagination.currentPage,
          folderPagination.perPage
        )
      );

      dispatch(
        FetchfolderList(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          folderPagination.currentPage,
          folderPagination.perPage
        )
      );

      if (moveFolderResponse && !moveFolderError) {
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

        dispatch(
          FetchPersonalFolderList(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token,
            folderPagination.currentPage,
            folderPagination.perPage
          )
        );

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
          FetchPersonalFolderList(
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
      (duplicateDemoResponse || duplicateDemoError) &&
      !duplicateDemoloading &&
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
      if (duplicateDemoResponse && !duplicateDemoError) {
        toast({
          variant: 'default',
          title: 'Demo duplicated successfully!',
          duration: 2000,
        });
        dispatch(saveDuplicateDemo(null as any));
      }
      if (duplicateDemoError) {
        toast({
          variant: 'destructive',
          title: duplicateDemoError,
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
              description:
                'This demo has already been moved to the selected folder.',
              duration: 2000,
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
    duplicateDemoResponse,
    duplicateDemoError,
    duplicateDemoloading,
    moveDemoInFolderResponse,
    moveDemoInFolderError,
    moveDemoInFolderLoading,
    toast,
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
          duration: 2000
        });
        dispatch(
          FetchDemoList(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token
          )
        );
        dispatch(
          FetchPersonalDemoList1(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token,
            folderPagination.currentPage,
            folderPagination.perPage,
            formikPersonal.values.personalDemoSearch || '',
            formikPersonal.values.personalDemoStartDate || '',
            formikPersonal.values.personalDemoEndDate || ''
          )
        );
        dispatch(saveDeleteDemo(null as any));
      }
      if (deleteDemoError) {
        toast({
          variant: 'destructive',
          title: deleteDemoError,
          duration: 2000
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
          FetchPersonalDemoList1(
            getUserDetailsResponse.defaultWorkspace.id,
            session.access_token,
            folderPagination.currentPage,
            folderPagination.perPage,
            formikPersonal.values.personalDemoSearch || '',
            formikPersonal.values.personalDemoStartDate || '',
            formikPersonal.values.personalDemoEndDate || ''
          )
        );

        dispatch(saveUpdateDemoNameCatagary(null as any));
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
    duplicateDemoResponse,
    duplicateDemoError,
    duplicateDemoloading,
  ]);

  const filterDemosNotInFolders = (demos: any[], folders: any[]) => {
    const folderIds = folders.map((folder) => folder.id);
    return demos.filter(
      (demo) =>
        demo.category === 'PERSONAL' && !folderIds.includes(demo.folder_id)
    );
  };

  const handleMoveDemo = async () => {
    if (selectedFolder) {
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
    }
    dispatch(
      FetchPersonalDemoList1(
        getUserDetailsResponse.defaultWorkspace.id,
        session.access_token,
        folderPagination.currentPage,
        folderPagination.perPage,
        formikPersonal.values.personalDemoSearch || '',
        formikPersonal.values.personalDemoStartDate || '',
        formikPersonal.values.personalDemoEndDate || ''
      )
    );
  };

  const handleMoveToWorkspace = () => {
    if (selectedDestinationType === 'shared') {
      const newVal = {
        demoId: showMoveDemo.id,
        title: showMoveDemo.name,
        demo_category_type: 'default',
        category: 'SHARED_WORKSPACE',
      };
      dispatch(
        FetchUpdateDemoReq(newVal, showMoveDemo.id, session.access_token)
      );
      dispatch(
        FetchPersonalDemoList1(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          folderPagination.currentPage,
          folderPagination.perPage,
          formikPersonal.values.personalDemoSearch || '',
          formikPersonal.values.personalDemoStartDate || '',
          formikPersonal.values.personalDemoEndDate || ''
        )
      );
      setShowMoveDemo({ id: '', folderId: '', name: '', show: false });
      // dispatch(moveDemoOutOfFolder(newVal, session.access_token));
    } else if (selectedDestinationType === 'personal') {
      const newVal = {
        demoId: showMoveDemo.id,
        folderId: showMoveDemo.folderId, // Current folder ID
        title: showMoveDemo.name,
        demo_category_type: 'default',
        category: 'PERSONAL',
      };
      dispatch(moveDemoOutOfFolder(newVal, session.access_token));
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
        FetchPersonalDemoList1(
          getUserDetailsResponse.defaultWorkspace.id,
          session.access_token,
          folderPagination.currentPage,
          folderPagination.perPage,
          formikPersonal.values.personalDemoSearch || '',
          formikPersonal.values.personalDemoStartDate || '',
          formikPersonal.values.personalDemoEndDate || ''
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
              {/* <div className="d-flex flex-row align-items-center gap-4">
                <Image
                  src="../assets/icons/Frame.svg"
                  className="createFolder"
                  onClick={() => setShowModal(true)}
                />
                {showFolder ? (
                  <Image
                    src="../assets/icons/Frame (14).svg"
                    className="createFolder"
                    onClick={handleFolderView}
                  />
                ) : (
                  <Image
                    src="../assets/icons/Frame (1).svg"
                    className="createFolder"
                    onClick={handleFolderView}
                  />
                )}
              </div> */}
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
          {personalFolderListResponse &&
            personalFolderListResponse.folders &&
            !showFolder && (
              <Card className="Explore">
                {/* Search and Title Bar */}
                <div className="mb-3 d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    {!showFolder && (
                      <H2
                        className={`text-md font-semibold text-gray-900 mb-0 ${
                          showFolder ? ' mb-3' : ''
                        }`}
                      >
                        Personal Folder
                      </H2>
                    )}
                    {/* Only show the button in grid view */}
                  </div>
                  {/* Search Bar */}
                  <div className="d-flex gap-2 align-items-center">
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
                        variant="primary"
                        size="sm"
                        className="!bg-[#ff6d00] !border-[#ff6d00] hover:!bg-[#ff8500] hover:!border-[#ff8500] text-white !h-[35px] !ps-2 !pe-2 !p-[auto] !leading-[35px] !h-[35px] rounded-2 !w-[60px]"
                        style={{ width: '60px' }}
                      >
                        Search
                      </Button>
                    </div>

                    {/* <div className="position-relative flex-grow-1">
                      <input
                        type="text"
                        className="form-control pl-10 pr-10 rounded-2 border border-gray-300 focus:border-[#ff6d00] focus:ring-[#ff6d00] h-[38px]"
                        placeholder="Search folders..."
                        value={searchInput}
                        onChange={handleSearchInputChange}
                        onKeyPress={handleSearchKeyPress}
                      />
                    </div>
                    <Button
                      variant="primary"
                      onClick={handleSearch}
                      size="sm"
                      className="!bg-[#ff6d00] !border-[#ff6d00] hover:!bg-[#ff8500] hover:!border-[#ff8500] text-white h-[38px] px-4 rounded-2"
                    >
                      Search
                    </Button> */}
                    {searchTerm && (
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setSearchTerm('');
                          setSearchInput('');
                        }}
                        size="sm"
                        className="!bg-white !border-gray-300 text-gray-700 hover:!bg-gray-50 !h-[35px] !ps-2 !pe-2 !leading-[35px] !p-0 rounded-2 !w-[auto] rounded-2 flex items-center gap-2 "
                      >
                        Clear
                      </Button>
                    )}
                  </div>
                </div>
                {showFolder ? (
                  <></>
                ) : (
                  <div>
                    {personalFolderListResponse?.folders?.length > 0 ? (
                      <Row>
                        {(() => {
                          const personalFolders =
                            personalFolderListResponse?.folders?.filter(
                              (folder: any) => folder.category === 'PERSONAL'
                            ) || [];

                          return personalFolders.length > 0 ? (
                            <>
                              {personalFolders.map(
                                (folder: any, index: number) => (
                                  <Col
                                    sm="4"
                                    key={folder.id || index}
                                    className="mb-3 cursor-pointer"
                                  >
                                    <Card
                                      className="shadow-md transition-all duration-300 hover:shadow-lg  hover:border hover:border-orange-900 align-items-center"
                                      onClick={() =>
                                        handleOpenFolder(folder.id)
                                      }
                                    >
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
                                          {folder.demo_count || 0} Demos
                                        </H5>
                                      </div>
                                      <div className="dropdown">
                                        <button
                                          className="btn btn-link p-0 border-0"
                                          type="button"
                                          aria-expanded={
                                            openDropdownId ===
                                            `folder-${folder.id}`
                                          }
                                          onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setOpenDropdownId((prev) =>
                                              prev === `folder-${folder.id}`
                                                ? null
                                                : `folder-${folder.id}`
                                            );
                                          }}
                                        >
                                          <Image
                                            src="../assets/icons/Menu.svg"
                                            className="w-[18px]"
                                            alt="menu"
                                          />
                                        </button>
                                       {openDropdownId === `folder-${folder.id}` && (
                                        <ul
                                          className="dropdown-menu show" 
                                          onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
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
                                              <Image src="../assets/icons/Frame (7).svg" alt="rename" /> Rename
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
                                                setOpenDropdownId(null); 
                                              }}
                                            >
                                              <Image src="../assets/icons/Frame (8).svg" alt="move" /> Move To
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
                                                setOpenDropdownId(null); 
                                              }}
                                            >
                                              <Image src="../assets/icons/Frame (9).svg" alt="delete" /> Delete
                                            </button>
                                          </li>
                                        </ul>
                                      )}
                                      </div>
                                    </Card>
                                  </Col>
                                )
                              )}
                            </>
                          ) : (
                            <div className="text-center w-100 p-4">
                              No personal folders found
                            </div>
                          );
                        })()}
                      </Row>
                    ) : (
                      <Row>
                        <span className="text-center">No Folders Found</span>
                      </Row>
                    )}
                    {/* Pagination Controls */}
                    {personalFolderListResponse?.pagination &&
                      personalFolderListResponse.pagination.total_count >
                        personalFolderListResponse.pagination.per_page && (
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
                )}
              </Card>
            )}
          {/* {!showFolder && (
            <Card className="demos">
              {!showFolder && (
                <H2 className={'text-xl font-semibold mb-3'}>Demos</H2>
              )} */}
          {!showFolder && (
            <Card className="demos">
              <div className="d-flex justify-content-between mb-2">
                <H2 className="text-md font-semibold text-gray-900 mb-3">
                  Demos
                </H2>
                <BootstrapForm
                  onSubmit={formikPersonal.handleSubmit}
                  className="flex gap-2 mb-3"
                >
                  <span className="flex items-center px-3 py-1 rounded-[30px]  text-red-500 !text-xs font-medium">
                    <span className="w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                    Total :{' '}
                    {personalDemoListResponse?.demo?.pagination?.total_items ||
                      0}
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
                      name="personalDemoSearch"
                      placeholder="Search demos..."
                      value={formikPersonal.values.personalDemoSearch}
                      onChange={formikPersonal.handleChange}
                      className={styles['search-input']}
                    />
                  </div>
                  <div
                    className={`d-flex align-items-center ${styles['search-container']}`}
                  >
                    <BootstrapForm.Control
                      type="date"
                      name="personalDemoStartDate"
                      value={formikPersonal.values.personalDemoStartDate}
                      onChange={formikPersonal.handleChange}
                      className={`ps-2 pe-2 ${styles['search-input']}`}
                    />
                  </div>
                  <div
                    className={`d-flex align-items-center gap-2 ${styles['search-container']}`}
                  >
                    <BootstrapForm.Control
                      type="date"
                      name="personalDemoEndDate"
                      value={formikPersonal.values.personalDemoEndDate}
                      onChange={formikPersonal.handleChange}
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
                      formikPersonal.resetForm();
                      setPersonalDemoPage(1);
                      dispatch(
                        FetchPersonalDemoList1(
                          getUserDetailsResponse.defaultWorkspace.id,
                          session.access_token,
                          1,
                          personalDemoLimit,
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
                    {personalDemoListResponse?.demo?.demos ? (
                      (() => {
                        const filteredDemos =
                          personalDemoListResponse.demo.demos.filter(
                            (demo: any) =>
                              demo.category === 'PERSONAL' &&
                              demo.demo_category_type === 'default'
                          );

                        return filteredDemos.length > 0 ? (
                          filteredDemos.map((demo: any, index: number) => (
                            <Col sm="4" className="mb-3" key={demo.id || index}>
                              <Card
                                className="shadow-md bg-white border-0 cursor-pointer"
                                onClick={() => handleOpenPrview(demo.id)}
                              >
                                <div className="img">
                                  {demo.thumbnail_url ? (
                                    <Image src={demo.thumbnail_url} />
                                  ) : (
                                    <div
                                      style={{ width: '100%', height: '100%' }}
                                    />
                                  )}
                                </div>
                                <div className="main border-t border-t-[#dee2e6]">
                                  <div className="min-w-0 me-2">
                                    <H5 className="truncate text-sm mb-0 text-xs font-semibold text-gray-900 mb-1 cursor-pointer">
                                      {demo.title}
                                    </H5>
                                  </div>
                                  <div className="d-flex flex-row align-items-center justify-between">
                                    <div className="d-flex flex-row align-items-center justify-content-between w-full mb-2 mt-2">
                                      <H6 className="font-semibold !text-gray-400 mb-0 d-flex align-items-center text-[11px] me-4">
                                        <FaEye className="me-1" />{' '}
                                        {demo.view_count} Views
                                      </H6>
                                      <H6
                                        className={
                                          'font-semibold !text-gray-400 mb-0 align-items-center d-flex text-[11px]'
                                        }
                                      >
                                        <RiListOrdered2 className="me-1" />{' '}
                                        {demo.step_number} Steps
                                      </H6>
                                    </div>
                                  </div>
                                  <div className="d-flex align-items-center justify-content-between">
                                    <H6
                                      className={
                                        'font-normal text-gray-500 mb-0 text-[10px]'
                                      }
                                    >
                                      Created on{' '}
                                      {DateUtils.formatDate(demo.created_at)}
                                    </H6>
                                    <div className="dropdown leading-[0px]">
                                      <button
                                        className="btn btn-link p-0 border-0"
                                        type="button"
                                        aria-expanded={
                                          openDropdownId === `demo-${demo.id}`
                                        }
                                        onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          setOpenDropdownId((prev) =>
                                            prev === `demo-${demo.id}`
                                              ? null
                                              : `demo-${demo.id}`
                                          );
                                        }}
                                      >
                                        <Image
                                          src="../assets/icons/Menu.svg"
                                          className="w-[16px]"
                                          alt="menu"
                                        />
                                      </button>

                                      {role !== 'Viewer' &&
                                        openDropdownId ===
                                          `demo-${demo.id}` && (
                                          <ul
                                            className="dropdown-menu show"
                                            onClick={(e) => {
                                              e.preventDefault();
                                              e.stopPropagation();
                                            }}
                                          >
                                            <li>
                                              <button
                                                className="dropdown-item"
                                                type="button"
                                                onClick={(e) => {
                                                  e.preventDefault();
                                                  e.stopPropagation();
                                                  setRemainDemo({
                                                    id: demo.id,
                                                    name: demo.title,
                                                    show: true,
                                                  });
                                                  setOpenDropdownId(null); // ✅ close after action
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
                                                  setShowMoveDemo({
                                                    id: demo.id,
                                                    name: demo.title,
                                                    show: true,
                                                    folderId:
                                                      demo.folder_id || '',
                                                  });
                                                  setOpenDropdownId(null);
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
                                                  setDeleteDemo({
                                                    id: demo.id,
                                                    showDeleteModal: true,
                                                  });
                                                  setOpenDropdownId(null);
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

                  {personalDemoListResponse?.demo?.pagination?.total_pages >
                    1 && (
                    <PaginationControls
                      currentPage={
                        personalDemoListResponse.demo.pagination.current_page
                      }
                      totalItems={
                        personalDemoListResponse.demo.pagination.total_items
                      }
                      itemsPerPage={
                        personalDemoListResponse.demo.pagination.per_page
                      }
                      onPageChange={(page) => {
                        setPersonalDemoPage(page);
                        dispatch(
                          FetchPersonalDemoList1(
                            getUserDetailsResponse.defaultWorkspace.id,
                            session.access_token,
                            page,
                            personalDemoLimit,
                            formikPersonal.values.personalDemoSearch,
                            formikPersonal.values.personalDemoStartDate,
                            formikPersonal.values.personalDemoEndDate
                          )
                        );
                      }}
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
                  <Nav.Link className="!text-md" eventKey="Personal Folder">
                    <span className="d-flex text-sm gap-2">
                      Personal Folder
                    </span>
                  </Nav.Link>
                  <Nav.Link eventKey="demos">
                    <span className="d-flex text-sm gap-2">Demos</span>
                  </Nav.Link>
                </Nav.Item>
              </Nav>

              <Row>
                <Col sm="12" className="subdiv">
                  {key === 'Personal Folder' && showFolder && (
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
                              <Button
                                onClick={handleSearch}
                                className="!bg-[#ff6d00] !border-[#ff6d00] hover:!bg-[#ff8500] hover:!border-[#ff8500] text-white !h-[35px] !ps-2 !pe-2 !leading-[35px] !p-0 rounded-2 !w-[auto]"
                              >
                                Search
                              </Button>
                            </div>

                            {/* <input
                              type="text"
                              className="form-control pl-10 pr-10 rounded-2 border border-gray-300 focus:border-[#ff6d00] focus:ring-[#ff6d00] h-[38px]"
                              placeholder="Search folders..."
                              value={searchInput}
                              onChange={handleSearchInputChange}
                              onKeyPress={handleSearchKeyPress}
                            />
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                              </svg>
                            </div> */}
                          </div>
                          {/* <Button
                            variant="primary"
                            onClick={handleSearch}
                            size="sm"
                            className="!bg-[#ff6d00] !border-[#ff6d00] hover:!bg-[#ff8500] hover:!border-[#ff8500] text-white h-[38px] px-4 rounded-2"
                          >
                            Search
                          </Button> */}
                          {searchTerm && (
                            <Button
                              variant="secondary"
                              onClick={() => {
                                setSearchTerm('');
                                setSearchInput('');
                              }}
                              size="sm"
                              className="!bg-white !border-gray-300 text-gray-700 hover:!bg-gray-50 h-[38px] px-4 rounded-2 flex items-center gap-2 !h-[35px] !ps-2 !pe-2 !leading-[35px] !p-0 rounded-2 !w-[auto]"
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
                              personalFolderListResponse?.folders?.filter(
                                (folder: any) => folder.category === 'PERSONAL'
                              ) || [];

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
                            return personalFolders.map(
                              (folder: any, index: number) => (
                                <tr key={folder.id || index}>
                                  <td
                                    onClick={() => handleOpenFolder(folder.id)}
                                  >
                                    {folder.folder_name}
                                  </td>
                                  <td
                                    onClick={() => handleOpenFolder(folder.id)}
                                  >
                                    {folder.demo_count || '0'}
                                  </td>
                                  <td
                                    onClick={() => handleOpenFolder(folder.id)}
                                  >
                                    {DateUtils.formatDate(folder.updated_at)}
                                  </td>
                                  <td
                                    onClick={() => handleOpenFolder(folder.id)}
                                  >
                                    {folder.category}
                                  </td>
                                  <td>
                                    <div className="d-flex flex-row gap-3 justify-content-center">
                                      <Image
                                        src="../assets/icons/Frame (7).svg"
                                        className="cursor-pointer h-4 w-4"
                                        onClick={() =>
                                          setRenameFolder({
                                            id: folder.id,
                                            name: folder.folder_name,
                                            show: true,
                                          })
                                        }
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
                            );
                          })()}
                        </tbody>
                      </Table>

                      {/* Pagination Controls */}
                      {personalFolderListResponse?.pagination &&
                        personalFolderListResponse.pagination.total_count >
                          personalFolderListResponse.pagination.per_page && (
                          <PaginationControls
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
                          <div className="position-relative">
                            <div
                              className={`d-flex align-items-center gap-2 ${styles['search-container']}`}
                            >
                              <BootstrapForm
                                onSubmit={formikPersonal.handleSubmit}
                                className="flex gap-2 mb-3"
                              >
                                {personalDemoListResponse?.demo?.demos && (
                                  <>
                                    <span className="flex items-center px-3 py-1 rounded-[30px]  text-red-500 !text-xs font-medium">
                                      <span className="w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                                      Total :{' '}
                                      {
                                        personalDemoListResponse?.demo
                                          ?.pagination?.total_items
                                      }
                                    </span>

                                    {/* <span className="bg-[#ff6f00] text-white text-[10px] font-bold rounded-full px-[6px] py-[2px] flex items-center justify-center shadow">
                              Total :{' '}
                              {
                                personalDemoListResponse.demo.pagination
                                  .total_items
                              }
                            </span> */}
                                  </>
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
                                    name="personalDemoSearch"
                                    placeholder="Search demos..."
                                    value={
                                      formikPersonal.values.personalDemoSearch
                                    }
                                    onChange={formikPersonal.handleChange}
                                    className={styles['search-input']}
                                  />
                                </div>
                                <div
                                  className={`d-flex align-items-center ${styles['search-container']}`}
                                >
                                  <BootstrapForm.Control
                                    type="date"
                                    name="personalDemoStartDate"
                                    value={
                                      formikPersonal.values
                                        .personalDemoStartDate
                                    }
                                    onChange={formikPersonal.handleChange}
                                    className={`ps-2 pe-2 ${styles['search-input']}`}
                                  />
                                </div>
                                <div
                                  className={`d-flex align-items-center gap-2 ${styles['search-container']}`}
                                >
                                  <BootstrapForm.Control
                                    type="date"
                                    name="personalDemoEndDate"
                                    value={
                                      formikPersonal.values.personalDemoEndDate
                                    }
                                    onChange={formikPersonal.handleChange}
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
                                    formikPersonal.resetForm();
                                    setPersonalDemoPage(1);
                                    dispatch(
                                      FetchPersonalDemoList1(
                                        getUserDetailsResponse.defaultWorkspace
                                          .id,
                                        session.access_token,
                                        1,
                                        personalDemoLimit,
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
                        </div>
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
                            const filteredDemos =
                              personalDemoListResponse?.demo?.demos.filter(
                                (demo: any) =>
                                  demo.category === 'PERSONAL' &&
                                  demo.demo_category_type === 'default'
                              );

                            if (filteredDemos.length > 0) {
                              return filteredDemos.map(
                                (demo: any, index: number) => (
                                  <tr key={demo.id || index}>
                                    <td
                                      onClick={() => handleOpenPrview(demo.id)}
                                    >
                                      {demo.title}
                                    </td>
                                    <td
                                      onClick={() => handleOpenPrview(demo.id)}
                                    >
                                      {demo.step_number || '0'}
                                    </td>
                                    <td
                                      onClick={() => handleOpenPrview(demo.id)}
                                    >
                                      {DateUtils.formatDate(demo.created_at)}
                                    </td>
                                    <td
                                      onClick={() => handleOpenPrview(demo.id)}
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
                                              folderId: demo.folder_id || '',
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
                        {/* 
                      </Table>
                      {demoListResponse?.demo?.demos?.length > 0 && (
                        <PaginationControls
                          currentPage={demoCurrentPage}
                          totalItems={
                            filterDemosNotInFolders(
                              demoListResponse?.demo?.demos || [],
                              folderListResponse?.folders || []
                            ).length
                          }
                          itemsPerPage={demoItemsPerPage}
                          onPageChange={handleDemoPageChange}
                        />
                      )} */}
                      </Table>

                      {personalDemoListResponse?.demo?.pagination?.total_pages >
                        1 && (
                        <PaginationControls
                          currentPage={
                            personalDemoListResponse?.demo?.pagination
                              ?.current_page
                          }
                          totalItems={
                            personalDemoListResponse?.demo?.pagination
                              ?.total_items
                          }
                          itemsPerPage={
                            personalDemoListResponse?.demo?.pagination?.per_page
                          }
                          onPageChange={(page) => {
                            setPersonalDemoPage(page);
                            dispatch(
                              FetchPersonalDemoList1(
                                getUserDetailsResponse?.defaultWorkspace?.id,
                                session.access_token,
                                page,
                                personalDemoLimit,
                                formikPersonal.values.personalDemoSearch,
                                formikPersonal.values.personalDemoStartDate,
                                formikPersonal.values.personalDemoEndDate
                              )
                            );
                          }}
                        />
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
                            category: 'PERSONAL',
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
                    <DialogTitle>Rename Folder</DialogTitle>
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
                          <TextInput
                            type="text"
                            placeholder="Enter name of your folder"
                            value={values.folderName}
                            onChange={handleChange('folderName')}
                            onBlur={() => setFieldTouched('folderName')}
                            isValid={touched.folderName && !errors.folderName}
                            isInvalid={!!errors.folderName}
                            errorMsg={
                              (touched.folderName && errors.folderName) || ''
                            }
                            maxLength={50}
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
                      disabled={!values.folderName}
                      loading={updateFolderloading}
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
                      Update Folder
                    </Button>
                  </DialogFooter>
                </Form>
              );
            }}
          </Formik>
        </DialogContent>
      </Dialog>

      {/* Move ot demo */}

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
                    {personalFolderListResponse?.folders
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
                  {folderListResponse?.folders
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
                        .filter((ele: any) => ele.category === 'PERSONAL')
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
                          demoCategoryType: 'personal',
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
              Are you sure you want to move this folder to shared workspace.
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
                          category: 'PERSONAL',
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
              loading={deleteFolderloading}
              type="submit"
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

export default PersonalWorkspace;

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
`}</style>
      <div className="ps-[0px] pe-[0px] mt-[15px] mb-[15px]">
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
