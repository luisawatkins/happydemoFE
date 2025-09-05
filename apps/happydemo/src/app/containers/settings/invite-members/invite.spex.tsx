import {
  Button,
  Col,
  H3,
  H4,
  Modal,
  Nav,
  Row,
  Select,
  TextInput,
  ViewContainer,
  WrapperContainer,
  useToast,
} from '@hd/ui-components';
import Table from 'react-bootstrap/Table';
import styles from '../invite-members/invite.module.scss';
import { useEffect, useMemo, useState } from 'react';
import { faPen, faTrash, faSearch } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useAuth } from '../../../containers/auth-scree/auth-provider/AuthProvider';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { FetchInviteMemberDetails } from '../../../store/settings/actions';
import { environment } from 'apps/happydemo/src/environments/environment';
import { useNavigate } from 'react-router-dom';
import { FaAngleLeft } from 'react-icons/fa6';
import { FaAngleRight } from 'react-icons/fa6';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup'; // if not imported yet

import { allShowCase } from '../../../store/showcase/actions';

// import { FetchInviteUser } from '../../../store/settings/actions';
import {
  saveInviteUser,
  setCreateWorkspaceError,
  setInviteUserError,
  setMakeWorkspaceDefaultError,
} from '../../../store/account/reducer';
import { FetchInviteUser } from '../../../store/account/actions';

import { FaUserPlus } from 'react-icons/fa6';

export interface InviteMembersProps {
  workspaceId: string;
}
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@hd/ui-components';
import workspace from '../../workspace/workspace';
// Adjust as needed

interface Member {
  id: string;
  email: string;
  status: 'ACCEPTED' | 'PENDING';
  role: string;
  workspace_name: string;
  created_at: string;
  updated_at: string;
  user_id: string | null;
  name: string | null;
  profile_image: string | null;
}

interface MembersResponse {
  success: boolean;
  data: {
    members: Member[];
    totalCount: number;
    currentPage: number;
    totalPages: number;
    appliedFilters: {
      search: string;
      status: string;
      role: string;
    };
  };
}

interface PaginationData {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface Workspace {
  member_count: string;
  id: string;
  name: string;
  status: string;
  is_default: boolean;
  created_at?: string;
  plan_to_use?: string;
  industry?: string;
  hear_about_us?: string;
  people_in_team?: string;
}

export function InviteMembers(this: any, { workspaceId }: InviteMembersProps) {
  const role = localStorage.getItem('WSrole');
  const { session } = useAuth();
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const apiServerUrl = environment.apiServerUrl;
  // Local state for filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [roleFilter, setRoleFilter] = useState('All Roles');
  const [workspaceFilter, setWorkspaceFilter] = useState('All Workspaces');
  const [memberList, setMemberList] = useState<any[]>([]);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showInvite, setShowInvite] = useState(false);
  const [isDisabled, setIsDisabled] = useState(false);
  const navigation = useNavigate();
  const [showModal, setShowModal] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);

  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [updatedRole, setUpdatedRole] = useState<string>('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const roles = ['Viewer', 'Editor', 'Admin'];

  const openShowInvite = () => setShowInvite(true);
  const closeShowInvite = () => setShowInvite(false);

  const getFeatureResponse = useAppSelector(
    (state) => state.featureReducer.permissions
  );
  const isDefaultFreePlan = getFeatureResponse?.['workspace_qouta'] === true;

  const roleArray = useMemo(() => {
    const roles = [
      { label: 'Admin', value: 'Admin' },
      { label: 'Editor', value: 'Editor' },
      { label: 'Viewer', value: 'Viewer' },
    ];

    // Remove Admin for free plan
    // if (isDefaultFreePlan) {
    //   return roles.filter((role) => role.value !== 'Admin');
    // }

    return roles;
  }, [isDefaultFreePlan]);

  // const [deleteConfirmation, setDeleteConfirmation] = useState<{
  //   isOpen: boolean;
  //   workspaceId: string;
  //   workspaceName: string;
  // }>({
  //   isOpen: false,
  //   workspaceId: '',
  //   workspaceName: '',
  // });

  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    id: string;
    email: string;
  }>({
    isOpen: false,
    id: '',
    email: '',
  });

  const [pagination, setPagination] = useState<PaginationData>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const inviteUserSchema = Yup.object().shape({
    email: Yup.string()
      .email('Invalid email address')
      .required('Email is required'),
    role: Yup.string().required('Role is required'),
    workspace: Yup.string().required('Workspace is required'),
  });

  const invitedMembersResponsee = useAppSelector(
    (state) => state.settingReducer.getInvitedMembersResponse
  );
  const invitedMembersResponse = useAppSelector(
    (state) => state.settingReducer.getInvitedMembersResponse
  ) as unknown as MembersResponse;

  const inviteUserError = useAppSelector(
    (state: any) => state.accountReducer.inviteUserError
  );
  const inviteUserResponse = useAppSelector(
    (state) => state.accountReducer.inviteUserResponse
  );
  const inviteUserloading = useAppSelector(
    (state) => state.accountReducer.inviteUserloading
  );

  const getUserDetailsResponse = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );

  useEffect(() => {
    if ((inviteUserResponse || inviteUserError) && !inviteUserloading) {
      setShowInvite(false);
      if (inviteUserResponse && !inviteUserError) {
        navigation('/');
        dispatch(saveInviteUser(null as any));
        toast({
          variant: 'default',
          title: 'Invite sent successfully!',
          duration: 2000,
        });
      }
      if (inviteUserError) {
        navigation('/');
        dispatch(setInviteUserError(null as any));
        toast({
          variant: 'destructive',
          title: inviteUserError.message,
          duration: 2000,
        });
      }
    }
  }, [
    getUserDetailsResponse,
    inviteUserloading,
    inviteUserResponse,
    inviteUserError,

    navigation,
    dispatch,
    session,
    toast,
  ]);

  const handleEditMember = (member: Member) => {
    setSelectedMember(member);
    setUpdatedRole(member.role);
    setIsEditModalOpen(true);
  };

  const handleSave = async (inviteId: string) => {
    if (!selectedMember || !session?.access_token) return;

    try {
      const response = await fetch(
        `${apiServerUrl}user/workspace/invite/role/${inviteId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            email: selectedMember.email,
            role: updatedRole,
          }),
        }
      );

      if (!response.ok) throw new Error('Failed to update member');

      toast({ title: 'Member role updated successfully', duration: 2000 });
      setMembers((prevMembers) =>
        prevMembers.map((member) =>
          member.id === selectedMember.id
            ? {
                ...member,
                role: updatedRole,
                updated_at: Date.now().toString(),
              }
            : member
        )
      );
    } catch (err) {
      toast({ title: 'Failed to update member role', duration: 2000 });
    } finally {
      setIsEditModalOpen(false);
    }
  };

  useEffect(() => {
    const fetchMembers = async () => {
      if (!session?.access_token) return;

      setLoading(true);
      try {
        const response = await fetch(
          `${apiServerUrl}user/invite/members?page=${currentPage}`,
          {
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
          }
        );

        const data = await response.json();

        if (data.success && data.data?.members) {
          setMembers(data.data.members);
          setTotalPages(data.data.totalPages || 1);
        } else {
          setMembers([]);
        }
      } catch (error) {
        setMembers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMembers();
  }, [session?.access_token, currentPage]);

  // const members = memberList || [];

  const handleDeleteInvite = async (inviteId: string) => {
    if (!session?.access_token) return;
    try {
      const response = await fetch(
        `${apiServerUrl}user/workspace/invite/${inviteId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) throw new Error('Failed to delete member invite');

      toast({
        variant: 'default',
        title: 'Member invite deleted successfully!',
        duration: 2000,
      });

      // Remove from local state
      setMembers((prev) => prev.filter((m) => m.id !== inviteId));
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Failed to delete invite',
        description: 'Please try again later.',
        duration: 2000,
      });
    }
  };

  const handleCloseDeleteModal = () => {
    setDeleteConfirmation({
      isOpen: false,
      id: '',
      email: '',
    });
  };

  const handleDeleteOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      handleCloseDeleteModal();
    }
  };

  // Function to confirm delete
  const handleConfirmDelete = () => {
    if (deleteConfirmation.id) {
      handleDeleteInvite(deleteConfirmation.id);
      setDeleteConfirmation({ isOpen: false, id: '', email: '' });
    }
  };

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

        setWorkspaces((prev) =>
          prev.filter((workspace) => workspace.id !== workspaceId)
        );

        setTimeout(() => {
          location.reload();
        }, 1500);
      } catch (error) {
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

  // Filter members based on search and filters
  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      member.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === 'All Status' || member.status === statusFilter;
    const matchesRole =
      roleFilter === 'All Roles' || member.role === roleFilter;
    const matchesWorkspace =
      workspaceFilter === 'All Workspaces' ||
      member.workspace_name === workspaceFilter;

    return matchesSearch && matchesStatus && matchesRole && matchesWorkspace;
  });

  // Get unique values for filter dropdowns
  const uniqueStatuses = [...new Set(members.map((m) => m.status))];
  const uniqueRoles = [...new Set(members.map((m) => m.role))];
  const uniqueWorkspaces = [...new Set(members.map((m) => m.workspace_name))];

  const formatDate = (timestamp: string) => {
    return new Date(parseInt(timestamp)).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getTimeAgo = (timestamp: string) => {
    const now = Date.now();
    const diff = now - parseInt(timestamp);
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 60) return `${minutes} minutes ago`;
    if (hours < 24) return `${hours} hours ago`;
    return `${days} days ago`;
  };

  const getStatusBadge = (status: string) => {
    const statusClass =
      status === 'ACCEPTED'
        ? styles['status-active']
        : status === 'PENDING'
        ? styles['status-pending']
        : styles['status-inactive'];

    const statusText =
      status === 'ACCEPTED'
        ? 'Active'
        : status === 'PENDING'
        ? 'Pending'
        : 'Inactive';

    return (
      <span className={`${styles['status-badge']} ${statusClass}`}>
        {statusText}
      </span>
    );
  };

  const getWorkspaceBadge = (workspaceName: string) => {
    // You can customize workspace badge colors based on workspace type
    const badgeClass = workspaceName.includes('Marketing')
      ? styles['workspace-marketing']
      : workspaceName.includes('Product')
      ? styles['workspace-product']
      : workspaceName.includes('Sales')
      ? styles['workspace-sales']
      : styles['workspace-default'];

    return (
      <span className={`${styles['workspace-badge']} ${badgeClass}`}>
        {workspaceName}
      </span>
    );
  };

  const closeModal = () => {
    setShowModal(!showModal);
  };

  // const closeShowInvite = () => {
  //   setShowInvite(false);
  //   navigation('/');
  // };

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

  return (
    <div
      className={`${styles['members-container']} shadow-sm rounded-xl border border-gray-200 mt-4`}
    >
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
      {/* Header Section */}
      <div className={styles['members-header']}>
        <div className={styles['header-content']}>
          <h2 className="text-md font-semibold text-gray-900 mb-0">
            All Members
          </h2>
          <p className="text-[#676767] text-xs font-normal mb-2">
            Manage members across all workspaces
          </p>
        </div>
        {/* <button className={styles['invite-button']} onClick={openShowInvite}>
          <span className={styles['invite-icon']}>+</span>
          Invite Member
        </button> */}
        <Button
          className={`d-flex gap-1 align-items-center bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 transition-colors !h-[34px] !leading-[32px] pt-0 pb-0 !text-xs !border-[#ff6f00]  opacity-1 disabled:cursor-not-allowed disabled:opacity-50 !bg-[#ff6f00]`}
          onClick={openShowInvite}
          // disabled={role === 'Editor' || role === 'Viewer'}
        >
          <FaUserPlus className="!text-sm" /> Invite Member
        </Button>
      </div>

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
          validationSchema={inviteUserSchema}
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

                    {/* <Col sm="12">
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
                    </Col> */}

                    <Col sm="12" style={{ marginTop: 18 }}>
                      <span>Workspace</span>
                      <Field
                        name="workspace"
                        render={() => {
                          const workspaceOptions =
                            getUserDetailsResponse?.workspaces?.map(
                              (ws: {
                                name: string;
                                id: string;
                                role: string;
                              }) => ({
                                label: ws.name,
                                value: ws.id,
                                role: ws.role,
                              })
                            ) || [];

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
                                setFieldValue('role', ''); // reset role to placeholder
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

                    <Col sm="12" style={{ marginTop: 18 }}>
                      <span>Role</span>
                      <Field
                        name="role"
                        render={() => {
                          const workspaceOptions =
                            getUserDetailsResponse?.workspaces?.map(
                              (ws: {
                                name: string;
                                id: string;
                                role: string;
                              }) => ({
                                label: ws.name,
                                value: ws.id,
                                role: ws.role,
                              })
                            ) || [];

                          const selectedWorkspace = workspaceOptions.find(
                            (ws: { value: any }) =>
                              ws.value === values.workspace
                          );

                          const filteredRoles: {
                            label: string;
                            value: string;
                          }[] = [{ label: 'Please select', value: '' }];

                          if (selectedWorkspace?.role === 'Admin') {
                            filteredRoles.push(
                              { label: 'Admin', value: 'Admin' },
                              { label: 'Editor', value: 'Editor' },
                              { label: 'Viewer', value: 'Viewer' }
                            );
                          } else if (selectedWorkspace?.role === 'Editor') {
                            filteredRoles.push(
                              { label: 'Editor', value: 'Editor' },
                              { label: 'Viewer', value: 'Viewer' }
                            );
                          } else if (selectedWorkspace?.role === 'Viewer') {
                            filteredRoles.push({
                              label: 'Viewer',
                              value: 'Viewer',
                            });
                          }

                          return (
                            <Select
                              value={
                                filteredRoles.find(
                                  (role) => role.value === values.role
                                ) || filteredRoles[0] // fallback to "Please select"
                              }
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
                              options={filteredRoles}
                              isDisabled={!values.workspace}
                            />
                          );
                        }}
                      />
                      {errors.role && touched.role && (
                        <div className="invalid-feedback d-block">
                          {errors.role}
                        </div>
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
                      // if (isDefaultFreePlan && values.role === 'Admin') {
                      //   toast({
                      //     variant: 'destructive',
                      //     title:
                      //       'You cannot invite an Admin in the default free plan.',
                      //   });
                      //   return;
                      // }

                      if (
                        values &&
                        session &&
                        getUserDetailsResponse &&
                        getUserDetailsResponse.defaultWorkspace &&
                        getUserDetailsResponse.defaultWorkspace.id
                      ) {
                        const newVale = {
                          workspace_id: values.workspace,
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

      {/* Filters Section */}
      <div className={styles['filters-section']}>
        <div
          className={`${styles['search-container']} w-full sm:max-w-[250px]`}
        >
          <FontAwesomeIcon icon={faSearch} className={styles['search-icon']} />
          <input
            type="text"
            placeholder="Search members..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`${styles['search-input']} w-full sm:w-[200px] box-border`}
          />
        </div>

        <div className={`${styles['filter-dropdowns']}`}>
          <select
            value={workspaceFilter}
            onChange={(e) => setWorkspaceFilter(e.target.value)}
            className={`${styles['filter-select']} w-[200px] box-border`}
          >
            <option value="All Workspaces">All Workspaces</option>
            {uniqueWorkspaces.map((workspace) => (
              <option key={workspace} value={workspace}>
                {workspace}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={`${styles['filter-select']} w-[200px] box-border`}
          >
            <option value="All Status">All Status</option>
            {uniqueStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className={`${styles['filter-select']} w-[200px] box-border`}
          >
            <option value="All Roles">All Roles</option>
            {uniqueRoles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table Section */}
      <div className={styles['table-container']}>
        <div className={styles['table-scroll-container']}>
          <div
            className={`${styles['table-scroll-container']} table-responsive`}
          >
            {/* <table className={styles['members-table']}>
            <thead className={styles['table-header']}>
              <tr>

                <th className={styles['col-member']}>NAME</th>
                <th className={styles['col-workspace']}>WORKSPACE</th>
                <th className={styles['col-role']}>ROLE</th>
                <th className={styles['col-joined']}>JOINED</th>
                <th className={styles['col-last-active']}>LAST ACTIVE</th>
                <th className={styles['col-status']}>STATUS</th>
                <th className={styles['col-actions']}>ACTIONS</th>
              </tr>
            </thead>
            <tbody className={styles['table-body']}>
              {filteredMembers.length > 0 ? (
                filteredMembers.map((member) => (
                  <tr key={`${member.id}-${member.workspace_name}`} className={styles['table-row']}>
                    <td className={styles['col-member']}>
                      <div className={styles['member-info']}>
                        <div className={styles['member-details']}>
                          <div
                            className={`${styles['member-name']} text-[12px] font-semibold text-gray-900 mb-0 cursor-pointer truncate`}
                          >
                            {member.name || 'Unknown User'}
                          </div>
                          <div
                            title={member.email}
                            className={`${styles['member-email']} font-normal truncate text-gray-500 mb-1 !text-[11px]`}
                          >
                            {member.email?.length > 20
                              ? `${member.email.slice(0, 20)}...`
                              : member.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className={styles['col-workspace']}>
                      <div
                        className="truncate font-normal mb-1 !text-[12px]"
                        title={member.workspace_name}
                      >
                        {member.workspace_name?.length > 20
                          ? `${member.workspace_name.slice(0, 20)}...`
                          : member.workspace_name}
                      </div>
                    </td>
                    <td className={styles['col-role']}>
                      <span
                        className={`${styles['role-text']} text-[12px] font-semibold text-gray-900 mb-0 cursor-pointer truncate`}
                      >
                        {member.role}
                      </span>
                    </td>
                    <td className={styles['col-joined']}>
                      <div className="text-[11px] font-normal text-gray-500 mb-0 cursor-pointer truncate">
                        {formatDate(member.created_at)}
                      </div>
                    </td>
                    <td className={styles['col-last-active']}>
                      <div className="text-[11px] font-normal text-gray-500 mb-0 cursor-pointer truncate">
                        {getTimeAgo(member.updated_at)}
                      </div>
                    </td>
                    <td className={styles['col-status']}>
                      <div className="whitespace-nowrap !text-[10px]">
                        {getStatusBadge(member.status)}
                      </div>
                    </td>
                    <td className={styles['col-actions']}>
                      <div className={styles['action-buttons']}>
                        <button
                          onClick={() => handleEditMember(member)}
                          className={`${styles['icon-button']} text-gray-400 !text-xs hover:text-gray-800`}
                          title="Edit"
                        >
                          <FontAwesomeIcon icon={faPen}  />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className={styles['no-data']}>
                    No members found
                  </td>
                </tr>
              )}
            </tbody>
          </table> */}
            <table className={styles['members-table']}>
              <thead className={styles['table-header']}>
                <tr>
                  <th className={styles['col-member']}>NAME</th>
                  <th className={styles['col-workspace']}>WORKSPACE</th>
                  <th className={styles['col-role']}>ROLE</th>
                  <th className={styles['col-joined']}>JOINED</th>
                  <th className={styles['col-last-active']}>LAST ACTIVE</th>
                  <th className={styles['col-status']}>STATUS</th>
                  <th className={styles['col-actions']}>ACTIONS</th>
                </tr>
              </thead>
              <tbody className={styles['table-body']}>
                {filteredMembers.length > 0 ? (
                  filteredMembers.map((member, index) => {
                    const workspaceBgColors = ['#dbeafe', '#dcfce7', '#f3e8ff'];
                    const workspaceTextColors = [
                      '#627fc9',
                      '#3f9195',
                      '#8c40b9',
                    ];
                    const colorIndex = index % workspaceBgColors.length;
                    const backgroundColor = workspaceBgColors[colorIndex];
                    const textColor = workspaceTextColors[colorIndex];

                    return (
                      <tr
                        key={`${member.id}-${member.workspace_name}`}
                        className={styles['table-row']}
                      >
                        <td className={styles['col-member']}>
                          <div className={styles['member-info']}>
                            <div className={styles['member-details']}>
                              <div
                                className={`${styles['member-name']} text-[12px] font-semibold text-gray-900 mb-0 truncate`}
                              >
                                {member.name || 'Unknown User'}
                              </div>
                              <div
                                title={member.email}
                                className={`${styles['member-email']} font-normal truncate text-gray-500 mb-1 !text-[11px]`}
                              >
                                {member.email?.length > 20
                                  ? `${member.email.slice(0, 20)}...`
                                  : member.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className={styles['col-workspace']}>
                          <div
                            className="truncate font-normal !text-[11px] inline-flex items-center !rounded-[30px]"
                            style={{
                              backgroundColor: backgroundColor,
                              color: textColor,
                              padding: '2px 8px',
                            }} // Apply the background color here
                            title={member.workspace_name}
                          >
                            {member.workspace_name?.length > 20
                              ? `${member.workspace_name.slice(0, 20)}...`
                              : member.workspace_name}
                          </div>
                        </td>
                        <td className={styles['col-role']}>
                          <span
                            className={`${styles['role-text']} text-[12px] font-semibold text-gray-900 mb-0 truncate`}
                          >
                            {member.role}
                          </span>
                        </td>
                        <td className={styles['col-joined']}>
                          <div className="text-[11px] font-normal text-gray-500 mb-0 truncate">
                            {formatDate(member.created_at)}
                          </div>
                        </td>
                        <td className={styles['col-last-active']}>
                          <div className="text-[11px] font-normal text-gray-500 mb-0 truncate">
                            {getTimeAgo(member.updated_at)}
                          </div>
                        </td>
                        <td className={styles['col-status']}>
                          <div className="whitespace-nowrap !text-[10px]">
                            {getStatusBadge(member.status)}
                          </div>
                        </td>
                        <td className={styles['col-actions']}>
                          <div className={styles['action-buttons']}>
                            <button
                              onClick={() => handleEditMember(member)}
                              className={`${styles['icon-button']} text-gray-400 !text-xs hover:text-gray-800 disabled:cursor-not-allowed`}
                              title="Edit"
                              disabled={role === 'Editor' || role === 'Viewer'}
                            >
                              <FontAwesomeIcon icon={faPen} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setDeleteConfirmation({
                                  isOpen: true,
                                  id: member.id,
                                  email: member.email,
                                });
                              }}
                              className={`${styles['icon-button']} text-gray-400 !text-xs hover:text-gray-800 disabled:cursor-not-allowed`}
                              title="Delete"
                              disabled={role === 'Editor' || role === 'Viewer'}
                            >
                              <FontAwesomeIcon icon={faTrash} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className={styles['no-data']}>
                      No members found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {totalPages > 1 && (
          <div className={`${styles['modern-pagination']} mb-3`}>
            <button
              className={`${styles['page-btn']} ${
                currentPage === 1 ? styles['disabled'] : ''
              }`}
              onClick={() => setCurrentPage((prev) => prev - 1)}
              disabled={currentPage === 1}
            >
              <FaAngleLeft className="m-auto" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`${styles['page-btn']} ${
                    currentPage === page ? styles['active'] : ''
                  }`}
                >
                  {page}
                </button>
              );
            })}

            <button
              className={`${styles['page-btn']} ${
                currentPage === totalPages ? styles['disabled'] : ''
              }`}
              onClick={() => setCurrentPage((prev) => prev + 1)}
              disabled={currentPage === totalPages}
            >
              <FaAngleRight className="m-auto" />
            </button>
          </div>
        )}
      </div>
      {/* {deleteConfirmation.isOpen && (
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
      )} */}

      <Modal
        centered
        show={deleteConfirmation.isOpen}
        closeModal={() =>
          setDeleteConfirmation({ isOpen: false, id: '', email: '' })
        }
      >
        <Modal.Header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h2 style={{ fontSize: '20px', fontWeight: 600 }}>Delete Member</h2>
          <button
            onClick={() =>
              setDeleteConfirmation({ isOpen: false, id: '', email: '' })
            }
            style={{
              background: 'none',
              border: 'none',
              fontSize: '20px',
              cursor: 'pointer',
              color: '#666',
            }}
          >
            ×
          </button>
        </Modal.Header>

        <Modal.Body style={{ textAlign: 'center' }}>
          <div style={{ margin: '20px 0' }}>
            <FontAwesomeIcon
              icon={faTrash}
              style={{ color: '#ff4d4f', fontSize: '48px' }}
            />
          </div>
          <p style={{ fontSize: '16px', marginBottom: '8px' }}>
            Are you sure you want to delete the user{' '}
            <strong style={{ color: '#ff4d4f' }}>
              "{deleteConfirmation.email}"
            </strong>
            ?
          </p>
          <p style={{ fontSize: '14px', color: '#666' }}>
            This action cannot be undone. All data associated with this user
            will be permanently deleted.
          </p>
        </Modal.Body>

        <Modal.Footer
          style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}
        >
          <Button
            style={{ backgroundColor: '#ff4d4f', border: 'none' }}
            onClick={handleConfirmDelete}
          >
            Yes, Delete
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              setDeleteConfirmation({ isOpen: false, id: '', email: '' })
            }
          >
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Pagination */}
      {invitedMembersResponse?.data && (
        <div className={styles['pagination-container']}>
          <div className={styles['pagination-info']}>
            Showing {(invitedMembersResponse.data.currentPage - 1) * 10 + 1} to{' '}
            {Math.min(
              invitedMembersResponse.data.currentPage * 10,
              invitedMembersResponse.data.totalCount
            )}{' '}
            of {invitedMembersResponse.data.totalCount} results
          </div>
          <div className={styles['pagination-controls']}>
            <button className={styles['pagination-button']}>‹</button>
            <button
              className={`${styles['pagination-button']} ${styles['active']}`}
            >
              {invitedMembersResponse.data.currentPage}
            </button>
            <button className={styles['pagination-button']}>
              {invitedMembersResponse.data.currentPage + 1}
            </button>
            <button className={styles['pagination-button']}>
              {invitedMembersResponse.data.currentPage + 2}
            </button>
            <button className={styles['pagination-button']}>›</button>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {/* {isEditModalOpen && selectedMember && (
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Member</DialogTitle>
            </DialogHeader>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label>Email:</label>
                <input
                  type="text"
                  value={selectedMember.email}
                  disabled
                  style={{ width: '100%', padding: '8px' }}
                />
              </div>
              <div>
                <label>Role:</label>
                <select
                  value={updatedRole}
                  onChange={(e) => setUpdatedRole(e.target.value)}
                  style={{ width: '100%', padding: '8px' }}
                >
                  {roles.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <button onClick={() => setIsEditModalOpen(false)}>Cancel</button>
              </DialogClose>
              <button onClick={handleSave}>Save</button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )} */}

      {isEditModalOpen && selectedMember && (
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-[20px]">Edit Member</DialogTitle>
            </DialogHeader>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                marginTop: '1rem',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontWeight: 600, marginBottom: '6px' }}>
                  Email
                </label>
                <input
                  type="text"
                  value={selectedMember.email}
                  disabled
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1px solid #d0d0d0',
                    backgroundColor: '#f5f5f5',
                    fontSize: '14px',
                    color: '#555',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontWeight: 600, marginBottom: '6px' }}>
                  Role
                </label>
                <select
                  value={updatedRole}
                  onChange={(e) => setUpdatedRole(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1px solid #d0d0d0',
                    fontSize: '14px',
                    backgroundColor: '#fff',
                    color: '#333',
                  }}
                >
                  {roles.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <DialogFooter
              style={{ marginTop: '24px', justifyContent: 'flex-end' }}
            >
              <DialogClose asChild>
                <button
                  className="bg-white text-[#ff6f00] border border-[#ff6f00] px-4 py-2 rounded hover:bg-orange-600 transition-colors !h-[40px] !leading-[32px] pt-0 pb-0 text-sm"
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#f0f0f0',
                    color: '#333',
                    border: 'none',
                    borderRadius: '6px',
                    marginRight: '8px',
                    cursor: 'pointer',
                  }}
                  onClick={() => setIsEditModalOpen(false)}
                >
                  Cancel
                </button>
              </DialogClose>
              <button
                className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 transition-colors !h-[40px] !leading-[32px] pt-0 pb-0 text-sm"
                onClick={handleSave.bind(this, selectedMember.id)}
              >
                Save
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

export default InviteMembers;
