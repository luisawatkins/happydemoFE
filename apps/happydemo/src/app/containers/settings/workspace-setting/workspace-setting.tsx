import { useState, useEffect, useMemo } from 'react';
import styles from './workspace-setting.module.scss';
import { useAuth } from '../../auth-scree/auth-provider/AuthProvider';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useNavigate } from 'react-router-dom';
import {
  Row,
  useToast,
  Col,
  Button,
  H3,
  Modal,
  TextInput,
  Select,
} from '@hd/ui-components';
import { environment } from 'apps/happydemo/src/environments/environment';
import React from 'react';
import {
  faPen,
  faTrash,
  faPlus,
  faChevronLeft,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Form from 'react-bootstrap/Form';
import { faChevronDown, faChevronUp } from '@fortawesome/free-solid-svg-icons';
import InviteMembers from '../invite-members/invite.spex';
import { ServiceException, AccountService } from '@api-sdk';
import { FetchInviteMemberDetails } from '../../../store/settings/actions';
import { Field, Formik } from 'formik';
import * as Yup from 'yup';
import {
  FetchCreateUser,
  FetchInviteUser,
  FetchMakeDefultWorkspace,
  FetchWorkspacesDetails,
} from '../../../store/account/actions';
import {
  faUsers,
  faBullhorn,
  faPenToSquare,
  faPlay,
} from '@fortawesome/free-solid-svg-icons';
import WorkspaceMemeber from '../member/member.spex';
import { MdWorkspacesOutline } from 'react-icons/md';
import { IoIosArrowRoundBack } from 'react-icons/io';

interface PaginationData {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface WorkspaceSettingProps {}

// Updated interface to match new API response
interface Workspace {
  demo_count: number;
  member_count: number;
  id: string;
  name: string;
  status: string;
  is_default: boolean;
  created_at?: string;
  plan_to_use?: string;
  industry?: string;
  hear_about_us?: string;
  people_in_team?: string;
  role?: string;
}

interface WorkspaceFormData {
  name: string;
  plan_to_use: string;
  industry: string;
  hear_about_us: string;
  people_in_team: string;
}

export function WorkspaceSetting(props: WorkspaceSettingProps) {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const apiServerUrl = environment.apiServerUrl;
  const { session } = useAuth();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [dropValue, setDropValue] = useState('');
  const [workspaceLetter, setWorkspaceLetter] = useState('');
  const [activeWorkspaceId, setActiveWorkspaceId] = useState('');
  const [editingWorkspace, setEditingWorkspace] = useState<Workspace | null>(
    null
  );
  const [allInviteMemberData, setallInviteMemeberData] = useState<any | null>(
    null
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(
    null
  );
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [memberList, setMemberList] = useState<any[]>([]);
  const [showInvite, setShowInvite] = useState(false);
  const navigation = useNavigate();
  const [pagination, setPagination] = useState<PaginationData>({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 15,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const validationSchema = Yup.object().shape({
    email: Yup.string()
      .matches(
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        'Email must include @, domain, and a valid extension (e.g. .com)'
      )
      .required('Email is required'),
  });
  const invitedMembersResponse = useAppSelector(
    (state) => state.settingReducer.getInvitedMembersResponse
  );
  console.log('Invited Members Response:', invitedMembersResponse);

  const getUserDetailsResponse = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );

  const inviteUserloading = useAppSelector(
    (state) => state.accountReducer.inviteUserloading
  );

  const openShowInvite = () => setShowInvite(true);
  // Add state at the top inside WorkspaceSetting
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  const handleOpenInviteModal = () => {
    setIsInviteModalOpen(true);
  };

  const handleCloseInviteModal = () => {
    setIsInviteModalOpen(false);
  };

  const roleArray = [
    { label: 'Admin', value: 'Admin' },
    { label: 'Editor', value: 'Editor' },
    { label: 'Viewer', value: 'Viewer' },
  ];

  useEffect(() => {
    if (getUserDetailsResponse) {
      setIsLoading(false);

      if (getUserDetailsResponse.workspaces) {
        if (Array.isArray(getUserDetailsResponse.workspaces)) {
          setWorkspaces(getUserDetailsResponse.workspaces);
        } else {
          const accessible = getUserDetailsResponse.workspaces.accessible || [];
          const restricted = getUserDetailsResponse.workspaces.restricted || [];
          const allWorkspaces = [...accessible, ...restricted];
          setWorkspaces(allWorkspaces);
        }
      }

      if (getUserDetailsResponse.defaultWorkspace) {
        const activeWorkspace = getUserDetailsResponse.defaultWorkspace;
        setDropValue(activeWorkspace.name);
        setWorkspaceLetter(activeWorkspace.name.charAt(0));
        setActiveWorkspaceId(activeWorkspace.id);
      }
    }
  }, [getUserDetailsResponse]);

  // Initialize form data when editing workspace changes
  useEffect(() => {
    if (editingWorkspace) {
      setFormData({
        name: editingWorkspace.name || '',
        plan_to_use: editingWorkspace.plan_to_use || '',
        industry: editingWorkspace.industry || '',
        hear_about_us: editingWorkspace.hear_about_us || '',
        people_in_team: editingWorkspace.people_in_team || '',
      });
    }
  }, [editingWorkspace]);

  // Get non-default workspaces for display
  const displayWorkspaces = React.useMemo(() => {
    return workspaces.filter((workspace) => workspace);
  }, [workspaces]);

  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    workspaceId: string;
    workspaceName: string;
  }>({
    isOpen: false,
    workspaceId: '',
    workspaceName: '',
  });

  const formatDate = (timestamp: string | number) => {
    try {
      const date = new Date(Number(timestamp));
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const [formData, setFormData] = useState<WorkspaceFormData>({
    name: '',
    plan_to_use: '',
    industry: '',
    hear_about_us: '',
    people_in_team: '',
  });

  const handleDeleteClick = (workspaceId: string, workspaceName: string) => {
    const defaultWorkspaceId = getUserDetailsResponse?.defaultWorkspace?.id;

    if (workspaceId === defaultWorkspaceId) {
      toast({
        variant: 'destructive',
        title: 'Cannot delete default workspace',
        description: 'Please set another workspace as default before deleting.',
        duration: 2000,
      });
      return;
    }

    setDeleteConfirmation({
      isOpen: true,
      workspaceId,
      workspaceName,
    });
  };

  // Function to close delete confirmation modal
  const handleCloseDeleteModal = () => {
    setDeleteConfirmation({
      isOpen: false,
      workspaceId: '',
      workspaceName: '',
    });
  };

  // Function to confirm delete
  const handleConfirmDelete = () => {
    if (deleteConfirmation.workspaceId) {
      handleDeleteWorkspace(deleteConfirmation.workspaceId);
      handleCloseDeleteModal();
    }
  };

  useEffect(() => {
    const defaultWs = getUserDetailsResponse?.workspaces?.find(
      (ws: { is_default: any }) => ws.is_default
    );
    if (defaultWs) setSelectedWorkspaceId(defaultWs.id);
  }, [getUserDetailsResponse]);

  const selectedWorkspace = getUserDetailsResponse?.workspaces?.find(
    (ws: { id: string | null }) => ws.id === selectedWorkspaceId
  );
  const memberCount = selectedWorkspace?.member_count ?? 0;
  console.log('check please', memberCount);

  const handleDeleteWorkspace = (workspaceId: string) => {
    const deleteWorkspace = async () => {
      try {
        const response = await fetch(
          `${apiServerUrl}user/workspaces/${workspaceId}`,
          {
            method: 'DELETE',
            headers: {
              Authorization: `Bearer ${session?.access_token}`,
              'Content-Type': 'application/json',
            },
          }
        );

        if (!response.ok) {
          throw new Error('Failed to delete workspace');
        }

        toast({
          variant: 'default',
          title: 'Workspace has been deleted successfully!',
          duration: 2000,
        });

        // Update local state by removing the deleted workspace
        setWorkspaces((prev) =>
          prev.filter((workspace) => workspace.id !== workspaceId)
        );

        // Optional: Reload after a delay if you prefer
        setTimeout(() => {
          location.reload();
        }, 1500);
      } catch (error) {
        console.error('Error deleting workspace:', error);
        setError('Failed to delete workspace');
        toast({
          variant: 'destructive',
          title: 'Failed to delete workspace',
          description: 'Please try again later.',
          duration: 2000,
        });
      }
    };
    deleteWorkspace();
  };

  const handleWorkspace = () => {
    navigate('/workspace');
  };

  const handleEditWorkspace = (workspace: Workspace) => {
    setEditingWorkspace(workspace);
    setValidationError(null);
  };

  const handleCloseModal = () => {
    setEditingWorkspace(null);
    setValidationError(null);
  };

  const handleInputChange = (field: keyof WorkspaceFormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear validation error when user starts typing name
    if (field === 'name') {
      setValidationError(validateWorkspaceName(value));
    }
  };

  const handleRenameWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingWorkspace) return;

    const validationError = validateWorkspaceName(formData.name);
    if (validationError) {
      setValidationError(validationError);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(
        `${apiServerUrl}user/workspaces/update/${editingWorkspace.id}`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${session?.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to update workspace');
      }

      toast({
        variant: 'default',
        title: 'Workspace has been updated successfully!',
        duration: 2000,
      });

      // Update local state
      setWorkspaces((prev) =>
        prev.map((workspace) =>
          workspace.id === editingWorkspace.id
            ? { ...workspace, ...formData }
            : workspace
        )
      );

      handleCloseModal();

      setTimeout(() => {
        location.reload();
      }, 1500);
    } catch (error) {
      console.error('Error updating workspace:', error);
      setError('Failed to update workspace');
      toast({
        variant: 'destructive',
        title: 'Failed to update workspace',
        description: 'Please try again later.',
        duration: 2000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Allow domain-like patterns: letters, numbers, spaces, @, ., -, _
    const allowedPattern = /[a-zA-Z0-9\s@.\-_]/;
    if (
      !allowedPattern.test(e.key) &&
      ![
        'Backspace',
        'Delete',
        'Tab',
        'Enter',
        'ArrowLeft',
        'ArrowRight',
      ].includes(e.key)
    ) {
      e.preventDefault();
    }
  };

  const validateWorkspaceName = (name: string): string | null => {
    if (!name.trim()) {
      return 'Workspace name cannot be empty';
    }
    if (name.length < 3) {
      return 'Workspace name must be at least 3 characters long';
    }
    if (name.length > 50) {
      return 'Workspace name cannot exceed 50 characters';
    }

    // Updated pattern to allow domain-like names
    const allowedPattern = /^[a-zA-Z0-9\s@.\-_]+$/;
    if (!allowedPattern.test(name)) {
      return 'Special characters not allowed. Only letters, numbers, spaces, @, ., -, _ are permitted';
    }

    return null;
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      handleCloseModal();
    }
  };

  const handleDeleteOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      handleCloseDeleteModal();
    }
  };

  const handleInviteMemeberBox = () => {};

  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  const getAccountService = (accessToken: string) => {
    return new AccountService(environment.apiServerUrl, accessToken);
  };

  const fetchWorkspaces = async (page: number) => {
    try {
      setIsLoading(true);
      const accountServiceInstance = getAccountService(session?.access_token);
      const data = await accountServiceInstance.getuserDetails(
        page,
        pagination.itemsPerPage
      );

      setWorkspaces(data.workspaces || []);
      setPagination({
        currentPage: data.pagination.currentPage,
        totalPages: data.pagination.totalPages,
        totalItems: data.pagination.totalItems,
        itemsPerPage: data.pagination.itemsPerPage,
        hasNextPage: data.pagination.hasNextPage,
        hasPrevPage: data.pagination.hasPrevPage,
      });

      if (data.defaultWorkspace) {
        setDropValue(data.defaultWorkspace.name);
        setWorkspaceLetter(data.defaultWorkspace.name.charAt(0));
        setActiveWorkspaceId(data.defaultWorkspace.id);
      }

      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching workspaces:', error);
      setError('Failed to fetch workspaces');
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (session?.access_token) {
      fetchWorkspaces(1);
    }
  }, [session?.access_token]);

  const handlePageChange = (page: number) => {
    fetchWorkspaces(page);
  };

  const closeShowInvite = () => {
    setShowInvite(false);
    navigation('/');
  };

  const [showAll, setShowAll] = useState(false);

  return (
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
      {isLoading ? (
        <div className={styles['loading']}>Loading workspaces...</div>
      ) : error ? (
        <div className={styles['error']}>{error}</div>
      ) : (
        <div className={styles['table-containers']}>
          <div className={styles['table-scroll-containers']}>
            {expandedRowId ? (
              // Show only the expanded row's details
              (() => {
                const workspace = displayWorkspaces.find(
                  (w) => w.id === expandedRowId
                );
                if (!workspace) return null;
                return (
                  <div className="">
                    <div className={styles['workspace-table']}>
                      <span
                        className="rounded-2 bg-[#fff] w-[90px] text-[#ff6f00] border-[#ff6f00] text-[14px] flex flex-row items-center gap-2 
 hover:bg-[#ff6f00] !active:bg-[#ff6f00] hover:border-[#ff6f00] hover:!text-white !h-[30px] p-0 pe-2 ps-2 !text-xs btn btn-primary btn-sm mt-4 mb-3"
                        style={{
                          fontSize: '12px',
                          cursor: 'pointer',
                        }}
                        onClick={() => setExpandedRowId(null)}
                      >
                        <IoIosArrowRoundBack className="!text-lg" /> Back
                      </span>
                      <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-4 ps-3 hover:shadow-md transition relative">
                        <div>
                          <div className={styles['collapse-row']}>
                            <div className={styles['collapse-content']}>
                              <Row className="m-0 border-[#CCCBC8] align-items-center">
                                <Col sm="8" lg="8" md="8">
                                  <div className="flex items-center w-[100%] overflow-hidden">
                                    <span className="min-w-[38px] h-[38px] bg-[#ff6d00] uppercase text-white flex items-center justify-center rounded-[8px]">
                                      {workspaceLetter || '?'}
                                    </span>
                                    <div className="ml-2 flex flex-col overflow-hidden">
                                      <div className="d-flex align-items-center">
                                        <div
                                          title={
                                            dropValue || 'Select Workspace'
                                          }
                                          className="text-sm font-semibold text-gray-900 mb-0 cursor-pointer truncate"
                                        >
                                          {dropValue || 'Select Workspace'}
                                          {/* {dropValue && dropValue.length > 50
                                            ? `${dropValue.slice(0, 50)}...`
                                            : dropValue || 'Select Workspace'} */}
                                        </div>
                                        <p
                                          className="text-xs  text-[#828A91] "
                                          style={{
                                            display: 'inline-block',
                                            padding: '3px 8px',
                                            borderRadius: '4px',
                                            fontSize: '9px',
                                            fontWeight: 500,
                                            backgroundColor: '#dcfce7',
                                            color: '#166534',
                                          }}
                                        >
                                          {workspace.status}
                                        </p>
                                      </div>
                                      <div className="d-block d-sm-flex align-items-center mt-1">
                                        <div className="d-flex align-items-center">
                                          <p className="font-normal text-gray-500 mb-0 text-[11px]">
                                            Created date on
                                            <span className="font-normal text-gray-500 mb-1 text-[11px] ms-1">
                                              {workspace.created_at
                                                ? formatDate(
                                                    workspace.created_at
                                                  )
                                                : 'N/A'}
                                            </span>
                                          </p>
                                        </div>
                                        <div className="d-flex align-items-center">
                                          <p className="font-semibold text-gray-900 !text-[11px] !font-medium ml-0 sm:!ml-4">
                                            <FontAwesomeIcon icon={faUsers} />{' '}
                                            <span className="text-xs ms-2 text-[#828A91]">
                                              <span>
                                                {workspace?.member_count || '0'}
                                              </span>
                                            </span>{' '}
                                            Members
                                          </p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </Col>
                                {/* <Col sm="4" lg="4" md="4" className="text-end">
                                  <Button
                                    onClick={handleWorkspace}
                                    style={{
                                      backgroundColor: '#ff6f00',
                                      border: '1px solid #f59622',
                                      marginTop: 'auto',
                                    }}
                                  >
                                    <FontAwesomeIcon
                                      className="pe-1"
                                      icon={faPlus}
                                      style={{ fontSize: '14px' }}
                                    />{' '}
                                    Create Workspace
                                  </Button>

                                  <Button
                                    type="submit"
                                    variant="none"
                                    className={'w-auto ms-2'}
                                    onClick={() =>
                                      handleEditWorkspace(workspace)
                                    }
                                    title="Edit"
                                  >
                                    <FontAwesomeIcon
                                      className="pe-2"
                                      icon={faPen}
                                      style={{ fontSize: '10px' }}
                                    />
                                    Edit
                                  </Button>
                                </Col> */}
                              </Row>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* <Button
                        className=""
                        style={{
                          backgroundColor: '#ff6f00',
                          border: '1px solid #f59622',
                          marginTop: '4%',
                          marginLeft: '85%',
                        }}
                        onClick={openShowInvite}
                      >
                        Invite Member
                      </Button> */}
                    </div>
                    <style>
                      {`
                        .invite_table-container__hy5K0 {
                          margin-top: 1rem;
                        }
                      `}
                    </style>
                    <div className="mt-3">
                      {/* <InviteMembers workspaceId={activeWorkspaceId} /> */}
                      <WorkspaceMemeber workspaceId={activeWorkspaceId} />
                    </div>
                  </div>
                );
              })()
            ) : (
              <Row className="mt-4 mb-4">
                <Col sm="12">
                  <div className="d-block d-md-flex mb-3 align-items-center justify-content-between">
                    <div>
                      <h2 className="text-md font-semibold text-gray-900 mb-0">
                        Your Workspaces
                      </h2>
                      <p className="text-[#676767] text-xs font-normal mb-2">
                        Manage Members Across Unified Workspaces.
                      </p>
                    </div>
                    <div className="text-xs text-gray-500">
                      <Button
                        onClick={handleWorkspace}
                        className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 transition-colors !h-[34px] !leading-[32px] pt-0 pb-0  !text-xs !border-[#ff6f00]"
                      >
                        <FontAwesomeIcon
                          className="pe-1"
                          icon={faPlus}
                          style={{ fontSize: '14px' }}
                        />{' '}
                        Create Workspace
                      </Button>
                    </div>
                  </div>
                </Col>

                {(showAll ? workspaces : workspaces.slice(0, 5)).map(
                  (workspace) => (
                    <React.Fragment key={workspace.id}>
                      <Col md={12} lg={12} className="mb-3">
                        <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-4 hover:shadow-md transition relative">
                          <div className="flex max-[400px]:block align-items-center justify-between">
                            <div
                              className="d-flex align-items-center w-full sm:w-[95%]  cursor-pointer"
                              onClick={() => {
                                setExpandedRowId(
                                  expandedRowId === workspace.id
                                    ? null
                                    : workspace.id
                                );
                                setDropValue(workspace.name);
                                setWorkspaceLetter(workspace.name.charAt(0));
                                setActiveWorkspaceId(workspace.id);
                              }}
                            >
                              <div className="bg-indigo-100 leading-[45px] w-[45px] h-[45px] rounded-[8px] text-center d-flex align-items-center justify-content-center">
                                {/* <FontAwesomeIcon
                                  icon={faBullhorn}
                                  className="text-indigo-500"
                                /> */}
                                <MdWorkspacesOutline className="text-indigo-500 text-xl" />
                              </div>

                              <div className="">
                                <h2
                                  className="text-sm font-semibold text-gray-900 mb-0 cursor-pointer truncate"
                                  title={workspace.name}
                                >
                                  {/* {workspace.name} */}
                                  {workspace.name.length > 20
                                    ? `${workspace.name.substring(0, 20)}...`
                                    : workspace.name}
                                </h2>
                                <p className="font-normal text-gray-500 mb-1 text-[11px]">
                                  Created on{' '}
                                  {workspace.created_at
                                    ? formatDate(workspace.created_at)
                                    : 'N/A'}
                                </p>
                                <div className="flex items-center text-sm text-gray-700 gap-3">
                                  <span className="flex items-center gap-1 text-xs">
                                    <FontAwesomeIcon icon={faUsers} />{' '}
                                    {workspace.member_count} members
                                  </span>
                                  <span className="flex items-center gap-1 text-xs">
                                    <FontAwesomeIcon
                                      icon={faPlay}
                                      style={{ fontSize: '11px' }}
                                    />
                                    {workspace.demo_count} demos
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 justify-content-end text-end ml-0 mt-0 max-[400px]:!mt-3 min-[400px]:ml-3 shrink-0">
                              <button
                                title="Edit"
                                onClick={() => handleEditWorkspace(workspace)}
                                disabled={workspace.role === 'Viewer'}
                                className="disabled:cursor-not-allowed"
                              >
                                <FontAwesomeIcon
                                  icon={faPenToSquare}
                                  className="text-gray-400 !text-xs hover:text-gray-800"
                                />
                              </button>
                              <button
                                onClick={() =>
                                  handleDeleteClick(
                                    workspace.id,
                                    workspace.name
                                  )
                                }
                                title="Delete"
                                disabled={workspace.role === 'Viewer'}
                                className="disabled:cursor-not-allowed"
                              >
                                <FontAwesomeIcon
                                  icon={faTrash}
                                  className="text-gray-400 !text-xs hover:text-gray-800"
                                />
                              </button>
                            </div>
                          </div>
                        </div>
                      </Col>
                    </React.Fragment>
                  )
                )}

                {workspaces.length > 5 && (
                  <Col sm="12" className="text-center mt-3">
                    <Button
                      onClick={() => setShowAll(!showAll)}
                      className="rounded-2 bg-[#fff] text-black border-[#ff6f00] text-[14px] flex flex-row items-center gap-2 
 hover:bg-[#ff6f00] !active:bg-[#ff6f00] hover:border-[#ff6f00] hover:!text-white !h-[30px] p-0 pe-2 ps-2 !text-xs btn btn-primary btn-sm"
                    >
                      {showAll ? (
                        <>
                          Show Less{' '}
                          <FontAwesomeIcon
                            className="text-xs ms-1"
                            style={{ fontSize: '10px' }}
                            icon={faChevronUp}
                          />
                        </>
                      ) : (
                        <>
                          Show More{' '}
                          <FontAwesomeIcon
                            className="text-xs ms-1"
                            style={{ fontSize: '10px' }}
                            icon={faChevronDown}
                          />
                        </>
                      )}
                    </Button>
                  </Col>
                )}

                {workspaces.length === 0 && (
                  <Col>
                    <p className="text-center text-gray-500">
                      No workspaces found.
                    </p>
                  </Col>
                )}
              </Row>
            )}
          </div>
        </div>
      )}

      {/* invite member */}
      <Modal
        centered
        show={showInvite}
        closeModal={closeShowInvite}
        className={styles['inviteUser']}
      >
        <Modal.Header
          className="relative"
          style={{
            display: 'flex',
            flexDirection: 'column',
            padding: '31px',
          }}
        >
          <H3>
            <span className="items-center flex gap-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M20.774 18C21.5233 18 22.1193 17.5285 22.6545 16.8691C23.7499 15.5194 21.9513 14.4408 21.2654 13.9126C20.568 13.3756 19.7894 13.0714 19 13M18 11C19.3807 11 20.5 9.88071 20.5 8.5C20.5 7.11929 19.3807 6 18 6"
                  stroke="#FF6D00"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M3.22596 18C2.47666 18 1.88067 17.5285 1.34555 16.8691C0.250087 15.5194 2.04867 14.4408 2.73465 13.9126C3.43197 13.3756 4.21058 13.0714 5 13M5.5 11C4.11929 11 3 9.88071 3 8.5C3 7.11929 4.11929 6 5.5 6"
                  stroke="#FF6D00"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M8.0838 15.1112C7.06203 15.743 4.38299 17.0331 6.0147 18.6474C6.81178 19.436 7.69952 20 8.81563 20H15.1844C16.3005 20 17.1882 19.436 17.9853 18.6474C19.617 17.0331 16.938 15.743 15.9162 15.1112C13.5201 13.6296 10.4799 13.6296 8.0838 15.1112Z"
                  stroke="#FF6D00"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M15.5 7.5C15.5 9.433 13.933 11 12 11C10.067 11 8.5 9.433 8.5 7.5C8.5 5.567 10.067 4 12 4C13.933 4 15.5 5.567 15.5 7.5Z"
                  stroke="#FF6D00"
                  strokeWidth="1.5"
                />
              </svg>
              Invite your member
            </span>
          </H3>
          <h6 className="text-xs">
            Anyone signing up with this Invite link will join your workspace.
          </h6>

          {/* Close Button */}
          <button
            type="button"
            onClick={closeShowInvite}
            className="absolute top-2 right-2 text-gray-500 hover:text-black"
            aria-label="Close"
            style={{ fontSize: '34px' }}
          >
            &times;
          </button>
        </Modal.Header>

        <Formik
          initialValues={{
            email: '',
            role: '',
            workspace: getUserDetailsResponse?.defaultWorkspace?.id || '',
          }}
          validationSchema={validationSchema}
          onSubmit={(values) => {
            //
          }}
        >
          {({
            values,
            errors,
            touched,
            setFieldValue,
            setFieldTouched,
            handleChange,
            dirty,
            isValid,
          }) => {
            return (
              <Form>
                <Modal.Body>
                  <Row>
                    <Col sm="12" className="mb-3">
                      <span>Email</span>
                      <Field
                        name="email"
                        render={() => (
                          <TextInput
                            type="email"
                            value={values.email}
                            onChange={handleChange('email')}
                            onBlur={() => setFieldTouched('email')}
                            isValid={touched.email && !errors.email}
                            isInvalid={!!errors.email}
                            errorMsg={(touched.email && errors.email) || ''}
                            placeholder="Email"
                          />
                        )}
                      />
                    </Col>

                    <Col sm="12">
                      <span>Role</span>
                      <Field
                        name="role"
                        render={() => (
                          <Select
                            onChange={(newValue) => {
                              setFieldValue('role', newValue.value);
                              handleChange('role')(newValue.value);
                            }}
                            onBlur={() => {
                              setFieldTouched('role', true);
                            }}
                            className={
                              errors.role && touched.role ? 'is-invalid' : ''
                            }
                            options={roleArray}
                          />
                        )}
                      ></Field>
                      {errors.role && touched.role && (
                        <div className="invalid-feedback d-block">
                          {errors.role}
                        </div>
                      )}
                    </Col>

                    <Col sm="12" style={{ marginTop: 18 }}>
                      <span>Workspace</span>
                      <Field
                        name="workspace"
                        render={() => {
                          const workspaceOptions =
                            getUserDetailsResponse?.workspaces?.map(
                              (ws: { name: any; id: any }) => ({
                                label: ws.name,
                                value: ws.id,
                              })
                            ) || [];

                          {
                            console.log('workspace id', workspaceOptions);
                          }
                          return (
                            <Select
                              value={
                                workspaceOptions.find(
                                  (option: { value: any }) =>
                                    option.value === values.workspace
                                ) || null
                              }
                              onChange={(newValue) => {
                                setFieldValue('workspace', newValue.value);
                                handleChange('workspace')(newValue.value);
                              }}
                              onBlur={() => setFieldTouched('workspace', true)}
                              className={
                                errors.workspace && touched.workspace
                                  ? 'is-invalid'
                                  : ''
                              }
                              options={workspaceOptions}
                            />
                          );
                        }}
                      />
                      {errors.workspace && touched.workspace && (
                        <div className="invalid-feedback d-block"></div>
                      )}
                    </Col>
                  </Row>
                </Modal.Body>
                <Modal.Footer>
                  <Button variant="none" width="auto" onClick={closeShowInvite}>
                    Cancel
                  </Button>
                  <Button
                    style={{
                      backgroundColor: '#ff6d00',
                      border: '#ff6d00',
                    }}
                    variant="primary"
                    className={'!w-[140px]'}
                    loading={inviteUserloading}
                    disabled={!values.email}
                    onClick={() => {
                      if (
                        values &&
                        session &&
                        getUserDetailsResponse &&
                        getUserDetailsResponse.defaultWorkspace &&
                        getUserDetailsResponse.defaultWorkspace.id
                      ) {
                        const newVale = {
                          workspace_id:
                            getUserDetailsResponse.defaultWorkspace.id,
                          email: values.email,
                          name: values.role,
                        };
                        dispatch(
                          FetchInviteUser(newVale, session.access_token)
                        );
                      }
                    }}
                  >
                    Send invite
                  </Button>
                </Modal.Footer>
              </Form>
            );
          }}
        </Formik>
      </Modal>

      {/* Edit Modal */}
      {editingWorkspace && (
        <div className={styles['modal-overlay']} onClick={handleOverlayClick}>
          <div
            className={styles['modal-content']}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles['modal-header']}>
              <h2>Edit Workspace</h2>
              <button
                className={styles['close-button']}
                onClick={handleCloseModal}
                aria-label="Close modal"
                type="button"
              >
                ×
              </button>
            </div>

            <form
              onSubmit={handleRenameWorkspace}
              className={styles['edit-form']}
            >
              <div className={`${styles['form-group']} mb-0`}>
                <label htmlFor="workspace-name">Workspace Name *</label>
                <input
                  type="text"
                  id="workspace-name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  onKeyDown={handleKeyDown}
                  required
                  maxLength={50}
                  minLength={3}
                  className={validationError ? styles['input-error'] : 'mb-1'}
                  placeholder="e.g., My Workspace or user@domain.com"
                />
                <span className="text-danger !text-xs text-right d-block">
                  {formData.name.length} / 50
                </span>
                {validationError && (
                  <div className={styles['error-message']}>
                    {validationError}
                    <div className={styles['allowed-chars']}>
                      Allowed: letters, numbers, spaces, @, ., -, _
                    </div>
                  </div>
                )}
              </div>

              <div className={styles['form-group']}>
                <label htmlFor="plan-to-use">
                  How do you plan to use this workspace?
                </label>
                <select
                  id="plan-to-use"
                  value={formData.plan_to_use}
                  onChange={(e) =>
                    handleInputChange('plan_to_use', e.target.value)
                  }
                >
                  <option value="">Select an option</option>
                  <option value="personal">Personal Projects</option>
                  <option value="business">Business/Work</option>
                  <option value="education">Education/Learning</option>
                  <option value="research">Research & Development</option>
                  <option value="collaboration">Team Collaboration</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className={styles['form-group']}>
                <label htmlFor="industry">Industry</label>
                <select
                  id="industry"
                  value={formData.industry}
                  onChange={(e) =>
                    handleInputChange('industry', e.target.value)
                  }
                >
                  <option value="">Select industry</option>
                  <option value="technology">Information Technology</option>
                  <option value="healthcare">Healthcare</option>
                  <option value="finance">Finance</option>
                  <option value="education">Education</option>
                  <option value="retail">Retail</option>
                  <option value="manufacturing">Manufacturing</option>
                  <option value="consulting">Consulting</option>
                  <option value="marketing">Marketing</option>
                  <option value="nonprofit">Non-profit</option>
                  <option value="government">Government</option>
                  <option value="agriculture">Agriculture</option>
                  <option value="energy">Energy</option>
                  <option value="telecommunications">Telecommunications</option>
                  <option value="construction">Construction</option>
                  <option value="automotive">Automotive</option>
                  <option value="pharmaceuticals">Pharmaceuticals</option>
                </select>
              </div>

              <div className={styles['form-group']}>
                <label htmlFor="hear-about-us">
                  How did you hear about us?
                </label>
                <select
                  id="hear-about-us"
                  value={formData.hear_about_us}
                  onChange={(e) =>
                    handleInputChange('hear_about_us', e.target.value)
                  }
                >
                  <option value="">Select an option</option>
                  <option value="search-engine">Search Engine</option>
                  <option value="social-media">Social Media</option>
                  <option value="friend-colleague">Friend/Colleague</option>
                  <option value="blog-article">Blog/Article</option>
                  <option value="advertisement">Advertisement</option>
                  <option value="conference-event">Conference/Event</option>
                  <option value="newsletter">Newsletter</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className={styles['form-group']}>
                <label htmlFor="people-in-team">
                  Number of people in your team
                </label>
                <select
                  id="people-in-team"
                  value={formData.people_in_team}
                  onChange={(e) =>
                    handleInputChange('people_in_team', e.target.value)
                  }
                >
                  <option value="">Select team size</option>
                  <option value="1">Just me</option>
                  <option value="6-10">0-10</option>
                  <option value="11-25">11-50</option>
                  <option value="51-100">51-100</option>
                  <option value="100+">100+</option>
                </select>
              </div>

              <div className={styles['form-actions']}>
                <button
                  type="submit"
                  style={{
                    cursor:
                      !!validationError || !formData.name.trim()
                        ? 'not-allowed'
                        : 'pointer',
                    backgroundColor:
                      !!validationError || !formData.name.trim()
                        ? '#f7ceb0'
                        : '#ff6f00',
                  }}
                  className={styles['save-button']}
                  disabled={!!validationError || !formData.name.trim()}
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  className={styles['cancel-button']}
                  onClick={handleCloseModal}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmation.isOpen && (
        <div
          className={styles['modal-overlay']}
          onClick={handleDeleteOverlayClick}
        >
          <div
            className={styles['modal-content']}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles['modal-header']}>
              <h2>Delete Workspace</h2>
              <button
                className={styles['close-button']}
                onClick={handleCloseDeleteModal}
                aria-label="Close modal"
                type="button"
              >
                ×
              </button>
            </div>

            <div className={styles['delete-modal-body']}>
              <div className={styles['warning-icon']}>
                <FontAwesomeIcon
                  icon={faTrash}
                  style={{ color: '#fa4e4e', fontSize: '48px' }}
                />
              </div>
              <p className={styles['delete-warning']}>
                Are you sure you want to delete the workspace{' '}
                <strong>"{deleteConfirmation.workspaceName}"</strong>?
              </p>
              <p className={styles['delete-note']}>
                This action cannot be undone. All data associated with this
                workspace will be permanently deleted.
              </p>
            </div>

            <div className={styles['form-actions']}>
              <button
                type="button"
                className={styles['delete-confirm-button']}
                onClick={handleConfirmDelete}
                style={{ backgroundColor: '#fa4e4e', color: 'white' }}
              >
                Yes, Delete
              </button>
              <button
                type="button"
                className={styles['cancel-button']}
                onClick={handleCloseDeleteModal}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default WorkspaceSetting;
