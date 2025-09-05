import {
  Button,
  Col,
  H2,
  H3,
  H4,
  H5,
  H6,
  Loader,
  Modal,
  P,
  Row,
  Select,
  Sidebar,
  TextInput,
  ThemeProvider,
  TopHeader,
  useToast,
  DialogClose,
} from '@hd/ui-components';
import {
  JSXElementConstructor,
  Key,
  lazy,
  ReactElement,
  ReactNode,
  ReactPortal,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import styles from './app.module.scss';
import { useLocation, useNavigate, Routes, Route } from 'react-router-dom';
import * as Yup from 'yup';
import { Field, Form, Formik } from 'formik';
import { useAuth } from './containers/auth-scree/auth-provider/AuthProvider';
import Login from './containers/auth-scree/login/login';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { environment } from 'apps/happydemo/src/environments/environment';
import { GoCheck } from 'react-icons/go';
import {
  FetchInviteUser,
  FetchMakeDefultWorkspace,
  FetchUpdateUser,
  FetchUserDetailsBySubId,
  FetchWorkspacesDetails,
} from './store/account/actions';
import {
  saveInviteUser,
  setCreateWorkspaceError,
  setInviteUserError,
  setMakeWorkspaceDefaultError,
} from './store/account/reducer';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { ChevronDownIcon } from '@heroicons/react/24/outline';
import workspace from './containers/workspace/workspace';
import { InvitationVerification } from './containers/auth-scree/invitation-verification/invitation-verification';
import { InvitationHandler } from './containers/auth-scree/invitation-verification/invitation-handler';

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FetchFeatureAccess } from './store/feature/action';
import FeatureGate from './containers/featureGate/featureGate';
import { Badge } from 'react-bootstrap';
import { FeatureAccessService } from '@api-sdk';
import { RiMenuFold3Fill } from 'react-icons/ri';

const apiServerUrl = environment.apiServerUrl;
const Home = lazy(() => import('./containers/home/home'));
const BillingPage = lazy(() => import('./containers/billing/billing'));
// Simplified subscription status hook - all users have access now
const useSubscriptionStatus = () => {
  return {
    isExpired: false,
    hasActiveSubscription: true,
  };
};

const sidebarItems = [
  {
    children: [
      {
        icon: '/assets/icons/onboardingf.svg',
        title: 'Dashboard',
        url: '/',
        show: true,
      },

      {
        icon: '/assets/icons/Demo.svg',
        title: 'Demo',
        url: '/dashboard',
        show: true,
      },
      {
        icon: '/assets/icons/showcase.svg',
        title: 'Showcases',
        url: 'showcases',
        show: true,
      },
      {
        icon: '/assets/icons/customization.svg',
        title: 'Customization',
        url: '/customization',
        show: true,
      },
      {
        icon: '/assets/icons/anlitic.svg',
        title: 'Analytics',
        url: '/analytics',
        show: true,
      },
      {
        icon: '/assets/icons/setting.svg',
        title: 'Settings',
        url: '/settings',
        show: true,
      },
      {
        icon: '/assets/icons/billing.svg',
        title: 'Billing',
        url: '/billing',
        show: true,
      },
      {
        icon: '/assets/icons/Team.svg',
        title: 'Invite team member',
        url: '/invite',
        show: true,
      },
    ],
    icon: '/assets/icons/dashboard-icon.svg',
    title: 'Menu',
  },
];

declare global {
  interface Window {
    autoLogoutTimer: NodeJS.Timeout;
  }
}

const validationSchema = Yup.object().shape({
  email: Yup.string()
    .matches(
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      'Email must include @, domain, and a valid extension (e.g. .com)'
    )
    .required('Email is required'),
  role: Yup.string().required('Role is required'),
});

interface UserDetails {
  user_id: string;
  demo_quota_allocated: number;
  demo_quota_consumption: number;
  voiceover_quota_allocated: number;
  voiceover_quota_consumption: number;
  workspace_quota_allocated: number;
  workspace_quota_consumption: number;
  created_at: string;
  updated_at: string;
}

interface Feature {
  plan_id: string;
  feature_key: string;
  status: boolean;
}

interface FeatureAccessResponse {
  user_details: UserDetails;
  feature_list: Feature[];
}

export function App() {
  const { toast } = useToast();
  const { session, logout } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const location = useLocation();
  const dispatch = useAppDispatch();
  const navigation = useNavigate();
  const [isWorkspaceAllowed, setIsWorkspaceAllowed] = useState<string | null>(
    null
  );
  const [totalDemos, setTotalDemos] = useState<number | null>(0);
  const [totalDemosAllowed, setTotalDemosAllowed] = useState<number | null>(0);
  const [progress, setProgress] = useState<number | null>(0);

  //state to control sidebar
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  function getFeatureService(accessToken: string) {
    return new FeatureAccessService(environment.apiServerUrl, accessToken);
  }

  const permissionDetails = useAppSelector(
    (state) => state.featureReducer.permissionDetails
  );

  console.log("permissionDetails",permissionDetails)

  const hasCalled = useRef(false);

  useEffect(() => {
    if (session?.access_token && !hasCalled.current) {
      if (!permissionDetails || (typeof permissionDetails === 'object' && Object.keys(permissionDetails).length === 0)) {
        dispatch(FetchFeatureAccess(session.access_token));
      } else {
        restrictionCall();
        hasCalled.current = true;
      }
    }
  }, [session?.access_token, permissionDetails]);

  const restrictionCall = async () => {
    if (!session?.access_token) {
      console.warn(
        'Session or access_token not available for restriction call'
      );
      return;
    }

    // const service = getFeatureService(session.access_token);
    // const response: FeatureAccessResponse = await service.getFeatureAccess();
    // const workspaceQuota = response?.feature_list?.filter(
    //   (feature) => feature.feature_key === 'workspace_qouta'
    // );
    setTotalDemos(permissionDetails?.user_details?.demo_quota_consumption);
    setTotalDemosAllowed(permissionDetails?.user_details?.demo_quota_allocated);
    setIsWorkspaceAllowed(
      permissionDetails?.user_details?.workspace_quota_allocated?.toString()
    );
  };

  const { isExpired, hasActiveSubscription } = useSubscriptionStatus();
  const demoListResponse = useAppSelector(
    (state) => state.demoReducer.demoListResponse
  );
  const navigate = useNavigate();
  const closeModal = () => {
    setShowModal(!showModal);
  };

  const closeShowInvite = () => {
    setShowInvite(false);
    navigation('/');
  };

  useEffect(() => {
    const progress = (Number(totalDemos) / Number(totalDemosAllowed)) * 100;
    setProgress(progress);
  }, [totalDemos, totalDemosAllowed]);

  const getUserDetailsError = useAppSelector(
    (state) => state.accountReducer.getUserDetailsError
  );

  const getUserDetailsResponse = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );
  const getUserDetailsloading = useAppSelector(
    (state) => state.accountReducer.getUserDetailsloading
  );

  const inviteUserError = useAppSelector(
    (state: any) => state.accountReducer.inviteUserError
  );
  const inviteUserResponse = useAppSelector(
    (state) => state.accountReducer.inviteUserResponse
  );
  const inviteUserloading = useAppSelector(
    (state) => state.accountReducer.inviteUserloading
  );
  const createWorkspaceError = useAppSelector(
    (state: any) => state.accountReducer.createWorkspaceError
  );
  const createWorkspaceResponse = useAppSelector(
    (state) => state.accountReducer.createWorkspaceResponse
  );
  const createWorkspaceloading = useAppSelector(
    (state) => state.accountReducer.createWorkspaceloading
  );
  const makeWorkspaceDefaultError = useAppSelector(
    (state: any) => state.accountReducer.makeWorkspaceDefaultError
  );
  const makeWorkspaceDefaultResponse = useAppSelector(
    (state) => state.accountReducer.makeWorkspaceDefaultResponse
  );
  const makeWorkspaceDefaultloading = useAppSelector(
    (state) => state.accountReducer.makeWorkspaceDefaultloading
  );

  const getFeatureResponse = useAppSelector(
    (state) => state.featureReducer.permissions
  );
  const isDefaultFreePlan = getFeatureResponse?.['workspace_qouta'] === true;

  const roleArray = [
    { label: 'Admin', value: 'Admin' },
    { label: 'Editor', value: 'Editor' },
    { label: 'Viewer', value: 'Viewer' },
  ];

  useEffect(() => {
    if (
      session?.access_token &&
      !getUserDetailsError &&
      !getUserDetailsResponse &&
      !getUserDetailsloading
    ) {
      dispatch(FetchWorkspacesDetails(session.access_token));
      const pendingInvitationId = localStorage.getItem('pendingInvitationId');
      const pendingVerificationId = localStorage.getItem(
        'pendingVerificationId'
      );
      const hasStoredInvitation = localStorage.getItem('hasStoredInvitation');

      if (
        pendingInvitationId &&
        pendingVerificationId &&
        hasStoredInvitation === 'true'
      ) {
        localStorage.removeItem('pendingInvitationId');
        localStorage.removeItem('pendingVerificationId');
        localStorage.removeItem('hasStoredInvitation');

        navigation(
          `/invitation/${pendingInvitationId}/${pendingVerificationId}`
        );
      }
    }
  }, []);

  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       const getUserDetails = await FetchUserDetailsBySubId(
  //         session.access_token,
  //         session.user?.id
  //       );

  //       if (!getUserDetails) {
  //         const frontendUserData = {
  //           id: session.user?.id,
  //           email: session.user?.email,
  //           user_meta_data: {
  //             name:
  //               session.user?.user_metadata?.full_name ||
  //               session.user?.user_metadata?.name,
  //             avatar_url:
  //               session.user?.user_metadata?.avatar_url ||
  //               session.user?.user_metadata?.picture,
  //             phone: session.user?.user_metadata?.phone,
  //           },
  //           last_sign_in_at: session.user?.last_sign_in_at,
  //         };

  //         const response = await FetchUpdateUser(
  //           session.access_token,
  //           frontendUserData
  //         );

  //         if (!response.ok) {
  //           throw new Error(`HTTP error! status: ${response.status}`);
  //         }

  //         const newUserData = await response.json();
  //       }
  //     } catch (error: any) {
  //       console.error('Error in fetchData:', error);
  //     }
  //   };

  //   if (session.access_token && session.user?.id) {
  //     fetchData();
  //   }
  // }, [session.access_token, session.user?.id]);

  useEffect(() => {
    if (
      getUserDetailsResponse &&
      !getUserDetailsError &&
      !getUserDetailsloading &&
      hasNoWorkspaces(getUserDetailsResponse.workspaces) &&
      location.pathname !== '/workspace'
    ) {
      navigation('/workspace');
      return;
    }

    if (
      (createWorkspaceResponse || createWorkspaceError) &&
      !createWorkspaceloading
    ) {
      if (createWorkspaceResponse && !createWorkspaceError) {
        if (session?.access_token) {
          dispatch(FetchWorkspacesDetails(session.access_token));
        }
        navigation('/');
        window.location.reload();
        toast({
          variant: 'default',
          title: 'Workspace created successfully!',
          duration: 2000,
        });
      }
      if (createWorkspaceError) {
        dispatch(setCreateWorkspaceError(null as any));
        toast({
          variant: 'destructive',
          title: createWorkspaceError,
          duration: 2000,
        });
      }
    }

    if (
      (makeWorkspaceDefaultResponse || makeWorkspaceDefaultError) &&
      !makeWorkspaceDefaultloading
    ) {
      if (makeWorkspaceDefaultResponse && !makeWorkspaceDefaultError) {
        navigation('/');
        window.location.reload();
        toast({
          variant: 'default',
          title: 'Workspace set as default successfully!',
          duration: 2000,
        });
      }
      if (makeWorkspaceDefaultError) {
        dispatch(setMakeWorkspaceDefaultError(null as any));
        toast({
          variant: 'destructive',
          title: makeWorkspaceDefaultError,
          duration: 2000,
        });
      }
    }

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
    getUserDetailsloading,
    getUserDetailsResponse,
    getUserDetailsError,
    inviteUserloading,
    inviteUserResponse,
    inviteUserError,
    createWorkspaceResponse,
    makeWorkspaceDefaultloading,
    makeWorkspaceDefaultResponse,
    makeWorkspaceDefaultError,
    navigation,
    dispatch,
    session,
    toast,
  ]);

  // Helper function to check if workspaces are empty - updated to handle new API format
  const hasNoWorkspaces = (workspaces: any) => {
    if (!workspaces) return true;

    // Handle new simplified array format
    if (Array.isArray(workspaces)) {
      return workspaces.length === 0;
    }

    // Handle legacy object format with accessible/restricted
    if (typeof workspaces === 'object') {
      const accessible = workspaces.accessible || [];
      const restricted = workspaces.restricted || [];
      return accessible.length === 0 && restricted.length === 0;
    }

    return true;
  };

  const resetTimer = useCallback(() => {
    if (session) {
      // Clear existing timeout
      if (window.autoLogoutTimer) {
        clearTimeout(window.autoLogoutTimer);
      }
      // Set new timeout for 6 Hours
      window.autoLogoutTimer = setTimeout(() => {
        logout();
        navigation('/');
      }, 6 * 60 * 60 * 1000);
    }
  }, [session, logout, navigation]);

  useEffect(() => {
    if (session) {
      // Initialize timer
      resetTimer();

      // Add event listeners for user activity
      const events = [
        'load',
        'mousemove',
        'mousedown',
        'click',
        'scroll',
        'keypress',
      ];

      const handleUserActivity = () => {
        resetTimer();
      };

      events.forEach((event) => {
        window.addEventListener(event, handleUserActivity);
      });

      // Cleanup
      return () => {
        if (window.autoLogoutTimer) {
          clearTimeout(window.autoLogoutTimer);
        }
        events.forEach((event) => {
          window.removeEventListener(event, handleUserActivity);
        });
      };
    }
    return undefined;
  }, [session, resetTimer]);

  useEffect(() => {
    if (location.pathname.startsWith('/invite')) {
      setShowInvite(true);
    }
  }, [location, session]);

  if (location.pathname.startsWith('/demo') && !session) {
    return (
      <ThemeProvider>
        <Home />
      </ThemeProvider>
    );
  }

  if (getUserDetailsloading) {
    return (
      <ThemeProvider>
        <Loader />
      </ThemeProvider>
    );
  }

  if (
    location.pathname.startsWith('/demo') ||
    location.pathname.startsWith('/showcases/create') ||
    location.pathname.startsWith('/edit') ||
    location.pathname.startsWith('/workspace') ||
    location.pathname.startsWith('/showcases/details') ||
    location.pathname.startsWith('/showcase/shared-showcase')
  ) {
    return (
      <ThemeProvider>
        <Suspense fallback={<Loader />}>
          <Home />
        </Suspense>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      {isSidebarOpen && (
        <Sidebar
          logo={'./assets/icons/DemoSense.svg'}
          items={sidebarItems}
          toogleSidebar={closeModal}
          workSpaceName={
            <WorkspaceDropDown isWorkspaceAllowed={isWorkspaceAllowed} />
          }
          subscriptionStatus={{ isExpired, hasActiveSubscription }}
          totalDemos={totalDemos || 0}
          totalDemosAllowed={totalDemosAllowed || 0}
          progress={progress || 0}
        />
      )}
      <RiMenuFold3Fill
        className={`cursor-pointer text-2xl ms-2 z-20 absolute hover:text-orange-500 top-4 mt-1 transition-transform duration-300 ${
          isSidebarOpen
            ? 'left-72 rotate-0 max-[767px]:text-white'
            : 'left-0 rotate-180 min-[767px]:text-dark'
        }
         ${isSidebarOpen ? 'max-[575px]:left-64' : 'max-[575px]:left-0'}
        `}
        onClick={toggleSidebar}
      />
      <div className={styles['grid-container']}>
        <main
          className={`${styles['main-container']} position-relative ${
            !isSidebarOpen ? styles['noSidebar'] : ''
          }`}
          onClick={() => {
            if (window.innerWidth <= 767 && isSidebarOpen) {
              setIsSidebarOpen(false);
            }
          }}
        >
          <TopHeader
            toogleSidebar={closeModal}
            userDetails={getUserDetailsResponse}
            logout={logout}
          />
          <div className="main_body max-[575px]:!px-[10px]">
            <Suspense fallback={<Loader />}>
              <Routes>
                <Route
                  path="/invitation/:invitationId/:verificationId"
                  element={
                    session ? <InvitationVerification /> : <InvitationHandler />
                  }
                />
                <Route path="*" element={<Home />} />
              </Routes>
            </Suspense>
          </div>
        </main>
      </div>
      <Modal
        show={showModal}
        onClose={closeModal}
        size="sm"
        className={styles['extensionModal']}
      >
        <Modal.Header>
          <img src="./assets/icons/DemoSense.svg" className="logo" />
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            onClick={closeModal}
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M18.851 6.45104C18.9366 6.36563 19.0044 6.26421 19.0507 6.15258C19.0971 6.04094 19.1209 5.92127 19.121 5.80041C19.1211 5.67954 19.0974 5.55985 19.0512 5.44815C19.005 5.33646 18.9373 5.23496 18.8518 5.14944C18.7664 5.06393 18.665 4.99607 18.5534 4.94975C18.4417 4.90343 18.3221 4.87955 18.2012 4.87947C18.0803 4.8794 17.9606 4.90313 17.849 4.94931C17.7373 4.9955 17.6358 5.06323 17.5502 5.14864L11.9998 10.699L6.45104 5.14864C6.27833 4.97593 6.04409 4.87891 5.79984 4.87891C5.55559 4.87891 5.32135 4.97593 5.14864 5.14864C4.97593 5.32135 4.87891 5.55559 4.87891 5.79984C4.87891 6.04409 4.97593 6.27833 5.14864 6.45104L10.699 11.9998L5.14864 17.5486C5.06313 17.6342 4.99529 17.7357 4.94901 17.8474C4.90273 17.9591 4.87891 18.0789 4.87891 18.1998C4.87891 18.3208 4.90273 18.4405 4.94901 18.5523C4.99529 18.664 5.06313 18.7655 5.14864 18.851C5.32135 19.0237 5.55559 19.1208 5.79984 19.1208C5.92078 19.1208 6.04054 19.097 6.15227 19.0507C6.264 19.0044 6.36553 18.9366 6.45104 18.851L11.9998 13.3006L17.5502 18.851C17.723 19.0235 17.9571 19.1204 18.2012 19.1202C18.4453 19.1201 18.6793 19.0229 18.8518 18.8502C19.0243 18.6775 19.1212 18.4434 19.121 18.1993C19.1209 17.9552 19.0238 17.7211 18.851 17.5486L13.3006 11.9998L18.851 6.45104Z"
              fill="#FF6D00"
            />
          </svg>
        </Modal.Header>
        <Modal.Body>
          <svg
            width="64"
            height="64"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M53.6667 61V55.6667C53.6667 52.8377 52.5429 50.1246 50.5425 48.1242C48.5421 46.1238 45.829 45 43 45H40.3333C39.6261 45 38.9478 44.719 38.4477 44.219C37.9476 43.7189 37.6667 43.0406 37.6667 42.3333V29C37.6667 27.5855 37.1048 26.229 36.1046 25.2288C35.1044 24.2286 33.7478 23.6667 32.3333 23.6667C30.9188 23.6667 29.5623 24.2286 28.5621 25.2288C27.5619 26.229 27 27.5855 27 29V53L20.6 44.4667C20.1032 43.8043 19.459 43.2667 18.7185 42.8964C17.9779 42.5261 17.1613 42.3333 16.3333 42.3333H15.176C12.8693 42.3333 11 44.2027 11 46.5093C11 47.2667 11.2053 48.0107 11.5947 48.6587L19 61M32.3333 15.6667V13M48.3333 31.6667H51M13.6667 31.6667H16.3333M19.9147 19.248L18.0293 17.3627M44.752 19.248L46.6373 17.3627"
              stroke="#FF6D00"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <div>
            <ol className="ps-0">
              <li className="mb-1 d-flex align-items-top">
                <p className="me-1 w-[10px]">1.</p>
                <p>Navigate to Website you want to record</p>
              </li>
              <li className="mb-1 d-flex align-items-top">
                <p className="me-1 w-[10px]">2.</p>
                <p>
                  Find Extension Icon: Look for our extension icon in the
                  top-right corner of your browser toolbar.
                </p>
              </li>
              <li className="mb-1 d-flex align-items-top">
                <p className="me-1 w-[10px]">3.</p>
                <p>
                  Click on Icon: Click the extension icon to open the extension
                  menu.
                </p>
              </li>
              <li className="mb-1 d-flex align-items-top">
                <p className="me-1 w-[10px]">4.</p>
                <p>Choose "Start Recording Demos" from the menu.</p>
              </li>
              <li className="mb-1 d-flex align-items-top">
                <p className="me-1 w-[10px]">5.</p>
                <p>
                  Once done, click onto stop recording. Your demo will be ready
                  in a our dashboard.
                </p>
              </li>
            </ol>
          </div>

          {/* <P>1. Navigate to Website you want to record</P>
          <P>
            {' '}
            2. Find Extension Icon: Look for our extension icon in the top-right
            corner of your browser toolbar.
          </P>
          <P>
            3. Click on Icon: Click the extension icon to open the extension
            menu.
          </P>
          <P>4. Choose "Start Recording Demos" from the menu.</P>
          <P>
            5. Once done, click onto stop recording. Your demo will be ready in
            a our dashboard.
          </P> */}
          <hr />
          <H5>Can't find extension?</H5>
          <P>Click the puzzle icon in the top right corner of chrome.</P>
          <P>Click on "happydemo" to access the menu</P>
          <P>Click the pin icon next to the extension to pin the extension.</P>
        </Modal.Body>
      </Modal>
      {/* invite member */}
      <Modal
        centered
        show={showInvite}
        closeModal={closeShowInvite}
        className={styles['inviteUser']}
      >
        <Modal.Header className="relative">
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
            style={{ fontSize: '34px', marginTop: '-27px' }}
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
          onSubmit={(values) => {}}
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
            // return (
            //   <Form>
            //     <Modal.Body>
            //       <Row>
            //         <Col sm="12" className="mb-3">
            //           <span>Email</span>
            //           <Field
            //             name="email"
            //             render={() => (
            //               <TextInput
            //                 type="email"
            //                 value={values.email}
            //                 onChange={handleChange('email')}
            //                 onBlur={() => setFieldTouched('email')}
            //                 isValid={touched.email && !errors.email}
            //                 isInvalid={!!errors.email}
            //                 errorMsg={(touched.email && errors.email) || ''}
            //                 placeholder="Email"
            //               />
            //             )}
            //           />
            //         </Col>
            //         <Col sm="12">
            //           <span>Role</span>
            //           <Field
            //             name="role"
            //             render={() => (
            //               <Select
            //                 onChange={(newValue) => {
            //                   setFieldValue('role', newValue.value);
            //                   handleChange('role')(newValue.value);
            //                 }}
            //                 onBlur={() => {
            //                   setFieldTouched('role', true);
            //                 }}
            //                 className={
            //                   errors.role && touched.role ? 'is-invalid' : ''
            //                 }
            //                 options={roleArray}
            //               />
            //             )}
            //           ></Field>
            //           {errors.role && touched.role && (
            //             <div className="invalid-feedback d-block">
            //               {errors.role}
            //             </div>
            //           )}
            //         </Col>

            //         <Col sm="12" style={{ marginTop: 18 }}>
            //           <span>Workspace</span>
            //           <Field
            //             name="workspace"
            //             render={() => {
            //               const workspaceOptions =
            //                 getUserDetailsResponse?.workspaces?.map(
            //                   (ws: { name: any; id: any, role: string }) => ({
            //                     label: ws.name,
            //                     value: ws.id,
            //                     role: ws.role
            //                   })
            //                 ) || [];

            //               return (
            //                 <Select
            //                   value={
            //                     workspaceOptions.find(
            //                       (option: { value: any }) =>
            //                         option.value === values.workspace
            //                     ) || null
            //                   }
            //                   onChange={(newValue) => {
            //                     setFieldValue('workspace', newValue.value);
            //                     handleChange('workspace')(newValue.value);
            //                   }}
            //                   onBlur={() => setFieldTouched('workspace', true)}
            //                   className={
            //                     errors.workspace && touched.workspace
            //                       ? 'is-invalid'
            //                       : ''
            //                   }
            //                   options={workspaceOptions}
            //                 />
            //               );
            //             }}
            //           />
            //           {errors.workspace && touched.workspace && (
            //             <div className="invalid-feedback d-block"></div>
            //           )}
            //         </Col>
            //       </Row>
            //     </Modal.Body>
            //     <Modal.Footer>
            //       <Button variant="none" width="auto" onClick={closeShowInvite}>
            //         Cancel
            //       </Button>
            //       <Button
            //         variant="primary"
            //         className={'!w-[140px]'}
            //         loading={inviteUserloading}
            //         disabled={!values.email}
            //         style={{
            //           backgroundColor: '#ff6d00',
            //           border: '#ff6d00',
            //         }}
            //         onClick={() => {
            //           if (isDefaultFreePlan && values.role === 'Admin') {
            //             toast({
            //               variant: 'destructive',
            //               title:
            //                 'You cannot invite an Admin in the default free plan.',
            //             });
            //             return;
            //           }

            //           if (
            //             values &&
            //             session &&
            //             getUserDetailsResponse &&
            //             getUserDetailsResponse.defaultWorkspace &&
            //             getUserDetailsResponse.defaultWorkspace.id
            //           ) {
            //             const newVale = {
            //               workspace_id:
            //                 getUserDetailsResponse.defaultWorkspace.id,
            //               email: values.email,
            //               name: values.role,
            //             };
            //             dispatch(
            //               FetchInviteUser(newVale, session.access_token)
            //             );
            //           }
            //         }}
            //       >
            //         Send invite
            //       </Button>
            //     </Modal.Footer>
            //   </Form>
            // );

            return (
              <Form>
                <Modal.Body>
                  <Row>
                    {/* Email */}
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

                    {/* Workspace FIRST */}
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
                                setFieldValue('role', '');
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

                    {/* Role SECOND - Filtered */}
                    <Col sm="12" style={{ marginTop: 18 }}>
                      <span>Role</span>
                      <Field
                        name="role"
                        render={() => {
                          // Find selected workspace role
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
                          }[] = [
                            { label: 'Please select', value: '' }, // placeholder
                          ];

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
                                errors.role && touched.role && !values.role
                                  ? 'is-invalid'
                                  : ''
                              }
                              options={filteredRoles}
                              isDisabled={!values.workspace}
                            />
                          );
                        }}
                      />
                      {errors.role && touched.role && !values.role && (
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
                    variant="primary"
                    className={'!w-[140px]'}
                    loading={inviteUserloading}
                    disabled={!values.email || !values.role}
                    style={{
                      backgroundColor: '#ff6d00',
                      border: '#ff6d00',
                    }}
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
                        getUserDetailsResponse?.defaultWorkspace?.id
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
    </ThemeProvider>
  );
}

export default App;

const Folder03Icon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    width={22}
    height={22}
    color={'#2D70C8'}
    fill={'none'}
    {...props}
  >
    <path
      d="M2.36064 15.1788C1.98502 13.2956 1.79721 12.354 2.33084 11.7159C2.36642 11.6734 2.40405 11.6323 2.44361 11.5927C3.03686 11 4.08674 11 6.1865 11H17.8135C19.9133 11 20.9631 11 21.5564 11.5927C21.5959 11.6323 21.6336 11.6734 21.6692 11.7159C22.2028 12.354 22.015 13.2956 21.6394 15.1788C21.0993 17.8865 20.8292 19.2404 19.8109 20.0721C19.7414 20.1288 19.6698 20.1833 19.5961 20.2354C18.5163 21 17.0068 21 13.9876 21H10.0124C6.99323 21 5.48367 21 4.40387 20.2354C4.33022 20.1833 4.2586 20.1288 4.18914 20.0721C3.17075 19.2404 2.90072 17.8865 2.36064 15.1788Z"
      stroke="currentColor"
      strokeWidth="2.5"
    />
    <path
      d="M4 11V5.5C4 4.11929 5.11929 3 6.5 3H8.92963C9.59834 3 10.2228 3.3342 10.5937 3.8906L12 6M12 6H8.5M12 6H17.5C18.8807 6 20 7.11929 20 8.5V11"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Define interface for workspace object structure - simplified
interface Workspace {
  id: string;
  name: string;
  status: string;
  is_default: boolean;
  role: string;
}

// Define interface for workspace option objects - simplified
interface WorkspaceOption {
  icon: React.ReactNode;
  name: string;
  id: string;
  isDefault: boolean;
  role: string;
}

// function WorkspaceDropDown({isWorkspaceAllowed: any}) {
function WorkspaceDropDown({
  isWorkspaceAllowed,
}: {
  isWorkspaceAllowed: any;
}) {
  const { session } = useAuth();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [dropValue, setDropValue] = useState<string>('');
  const [workspaceLetter, setWorkspaceLetter] = useState<string>('');
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [memberList, setMemberList] = useState<any[]>([]);
  const [allInviteMemberData, setallInviteMemeberData] = useState<any | null>(
    null
  );
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(
    null
  );
  const { toast } = useToast();

  const getFeatureResponse = useAppSelector(
    (state) => state.featureReducer.permissions
  );

  const getUserDetailsResponse = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );

  const makeWorkspaceDefaultloading = useAppSelector(
    (state) => state.accountReducer.makeWorkspaceDefaultloading
  );

  const makeWorkspaceDefaultError = useAppSelector(
    (state) => state.accountReducer.makeWorkspaceDefaultError
  );

  const makeWorkspaceDefaultResponse = useAppSelector(
    (state) => state.accountReducer.makeWorkspaceDefaultResponse
  );

  const handleNewWorkspace = () => {
    navigate('/workspace');
  };

  useEffect(() => {
    const defaultWs = getUserDetailsResponse?.workspaces?.find(
      (ws: { is_default: any }) => ws.is_default
    );
    if (defaultWs) setSelectedWorkspaceId(defaultWs.id);
  }, [getUserDetailsResponse]);

  const getWorkspacesData = useCallback(() => {
    if (!getUserDetailsResponse?.workspaces) {
      return [];
    }

    if (Array.isArray(getUserDetailsResponse.workspaces)) {
      return getUserDetailsResponse.workspaces as Workspace[];
    }

    if (typeof getUserDetailsResponse.workspaces === 'object') {
      return [...getUserDetailsResponse.workspaces] as Workspace[];
    }

    return [];
  }, [getUserDetailsResponse]);

  const workspaces = getWorkspacesData();

  useEffect(() => {
    if (getUserDetailsResponse?.defaultWorkspace) {
      const defaultWorkspace = getUserDetailsResponse.defaultWorkspace;
      setDropValue(defaultWorkspace.name);
      const activeWS = getUserDetailsResponse?.workspaces?.filter(
        (workspace: { id: any }) => workspace.id === defaultWorkspace.id
      );
      localStorage.setItem('WSrole', activeWS[0]?.role);
      // localStorage.setItem('WSrole', 'Viewer');
      setWorkspaceLetter(defaultWorkspace.name.charAt(0).toUpperCase());
      setActiveWorkspaceId(defaultWorkspace.id);
    }
  }, [getUserDetailsResponse]);

  // Monitor the default workspace setting process
  useEffect(() => {
    if (isLoading && !makeWorkspaceDefaultloading) {
      setIsLoading(false);

      if (makeWorkspaceDefaultResponse && !makeWorkspaceDefaultError) {
        toast({
          variant: 'default',
          title: 'Default workspace updated successfully!',
          duration: 2000,
        });

        // Refresh workspace data
        if (session && session.access_token) {
          dispatch(FetchWorkspacesDetails(session.access_token));
        }
      } else if (makeWorkspaceDefaultError) {
        toast({
          variant: 'destructive',
          duration: 2000,
          title:
            typeof makeWorkspaceDefaultError === 'string'
              ? makeWorkspaceDefaultError
              : 'Failed to update default workspace',
        });

        // Reset error state
        dispatch(setMakeWorkspaceDefaultError({}));
      }
    }
  }, [
    isLoading,
    makeWorkspaceDefaultloading,
    makeWorkspaceDefaultResponse,
    makeWorkspaceDefaultError,
    dispatch,
    toast,
    session,
  ]);

  // Convert workspaces to menu option format - simplified
  const workspaceOptions = useMemo<WorkspaceOption[]>(() => {
    return workspaces.map((workspace: Workspace) => {
      const isDefault =
        getUserDetailsResponse?.defaultWorkspace?.id === workspace.id;

      return {
        icon: <Folder03Icon />,
        name: workspace.name,
        id: workspace.id,
        isDefault,
        role: workspace.role,
      };
    });
  }, [workspaces, getUserDetailsResponse]);

  // Handle workspace selection - simplified since all workspaces are accessible
  const handleWorkspaceSelect = (workspace: WorkspaceOption) => {
    if (workspace.isDefault) {
      return;
    }

    if (!session?.access_token) {
      console.warn(
        'Session or access_token not available for workspace selection'
      );
      return;
    }

    // Allow selection of any workspace - no restrictions
    setDropValue(workspace.name);
    setWorkspaceLetter(workspace.name.charAt(0).toUpperCase());
    setActiveWorkspaceId(workspace.id);
    localStorage.setItem('WSrole', workspace.role);
    // Set as default in backend
    setIsLoading(true);
    dispatch(
      FetchMakeDefultWorkspace(
        { workspace_id: workspace.id },
        session.access_token
      )
    );

    // Show success feedback
    toast({
      variant: 'default',
      title: `${workspace.name} Selected`,
      description: 'Workspace switched successfully.',
      duration: 2000,
    });
  };

  const selectedWorkspace = getUserDetailsResponse?.workspaces?.find(
    (ws: { id: string | null }) => ws.id === selectedWorkspaceId
  );
  const memberCount = selectedWorkspace?.member_count ?? 0;

  // const invitedWorkspaces = workspaces.filter((ws: any) => {
  //   return Array.isArray(ws.is_invitation) && ws.is_invitation.length > 0;
  // });

  // const createdWorkspaces = workspaces.filter(
  //   (ws: any) =>
  //     Array.isArray(ws.is_invitation) && ws.is_invitation.length === 0
  // );

  const invitedWorkspaces = workspaces.filter(
    (ws: any) => ws.is_invitation === true
  );
  const createdWorkspaces = workspaces.filter(
    (ws: any) => ws.is_invitation === false
  );
  const invitedWorkspaceOptions: WorkspaceOption[] = invitedWorkspaces.map(
    (workspace: Workspace) => ({
      icon: <Folder03Icon />,
      name: workspace.name,
      id: workspace.id,
      isDefault: getUserDetailsResponse?.defaultWorkspace?.id === workspace.id,
      role: workspace.role,
    })
  );

  const createdWorkspaceOptions: WorkspaceOption[] = createdWorkspaces.map(
    (workspace: Workspace) => ({
      icon: <Folder03Icon />,
      name: workspace.name,
      id: workspace.id,
      isDefault: getUserDetailsResponse?.defaultWorkspace?.id === workspace.id,
      role: workspace.role,
    })
  );

  const getFeatureCountValidation = useAppSelector(
    (state) => state.featureReducer.featureCountValidation
  );

  const featurePermission = useAppSelector(
    (state) => state.featureReducer.permissions
  );

  return (
    <>
      <Menu
        as="div"
        className="relative inline-block text-left mt-2 w-full bg-[#F5F6F8] rounded-[8px]"
      >
        <div>
          <MenuButton
            className={`workspace-creation h-[50px] inline-flex w-full rounded-md items-center justify-between px-2 py-2 text-gray-900 ring-inset ring-gray-300 ${
              isLoading ? 'opacity-75 cursor-wait' : ''
            }`}
            disabled={isLoading}
          >
            <div className="flex items-center w-[90%] overflow-hidden">
              <span className="min-w-[38px] h-[38px] bg-[#ff6d00] uppercase text-white flex items-center justify-center rounded-[8px]">
                {workspaceLetter || '?'}
              </span>
              <div className="ml-2 flex flex-col overflow-hidden">
                <div className="text-sm font-semibold w-full text-[#4C5668] truncate">
                  {dropValue || 'Select Workspace'}
                </div>
                <div className="text-xs flex flex-start text-[#828A91]">
                  <span>
                    <span>
                      <span>{memberCount} Members</span>
                    </span>
                  </span>
                </div>
              </div>
            </div>
            {isLoading ? (
              <svg
                className="animate-spin h-5 w-5 text-gray-500"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            ) : (
              <ChevronDownIcon
                className="-mr-1 h-5 w-5 text-gray-400"
                aria-hidden="true"
              />
            )}
          </MenuButton>
        </div>

        <MenuItems className="absolute right-0 z-10 w-full origin-top-right rounded-[8px] bg-white shadow-lg ring-1 ring-black ring-opacity-5 transition focus:outline-none flex flex-col max-h-80">
          <div className="flex-1 overflow-y-auto cursor-pointer py-1">
            {/* Created Workspaces Section */}
            {createdWorkspaceOptions.length > 0 && (
              <>
                <div className="px-4 py-1 text-xs text-gray-500 uppercase">
                  Created Workspaces
                </div>
                {createdWorkspaceOptions.map((workspace: WorkspaceOption) => (
                  <MenuItem key={workspace.id}>
                    {({ active }: { active: boolean }) => (
                      <a
                        onClick={() => handleWorkspaceSelect(workspace)}
                        className={`block px-4 py-2 text-sm no-underline cursor-pointer
                  ${active ? 'bg-sky-100' : ''}
                  ${workspace.isDefault ? 'bg-sky-50' : ''}
                `}
                      >
                        <div className="flex gap-2 items-center">
                          <div className="w-[5%]">
                            {workspace.isDefault && (
                              <GoCheck className="text-base text-blue-500" />
                            )}
                          </div>
                          <div className="flex flex-col min-w-0 w-[95%]">
                            <span className="truncate">{workspace.name}</span>
                            {workspace.isDefault && (
                              <span className="text-[10px] text-gray-500">
                                default
                              </span>
                            )}
                          </div>
                        </div>
                      </a>
                    )}
                  </MenuItem>
                ))}
              </>
            )}
            <hr />
            {/* Invited Workspaces Section */}
            {invitedWorkspaceOptions.length > 0 && (
              <>
                <div className="px-4 py-1 text-xs text-gray-500 uppercase">
                  Invited Workspaces
                </div>
                {invitedWorkspaceOptions.map((workspace: WorkspaceOption) => (
                  <MenuItem key={workspace.id}>
                    {({ active }: { active: boolean }) => (
                      <a
                        onClick={() => handleWorkspaceSelect(workspace)}
                        className={`block px-4 py-2 text-sm no-underline cursor-pointer
                  ${active ? 'bg-sky-100' : ''}
                  ${workspace.isDefault ? 'bg-sky-50' : ''}
                `}
                      >
                        <div className="flex gap-2 items-center">
                          <div className="w-[5%]">
                            {workspace.isDefault && (
                              <GoCheck className="text-base text-blue-500" />
                            )}
                          </div>
                          <div className="flex items-center min-w-0 w-[95%]">
                            <span className="truncate">{workspace.name}</span>
                          </div>
                        </div>
                      </a>
                    )}
                  </MenuItem>
                ))}
              </>
            )}
          </div>
          <div
            id="workspace_qouta"
            className="border-t border-gray-200 bg-white sticky bottom-0"
          >
            <MenuItem>
              <button
                onClick={() =>
                  (getUserDetailsResponse?.workspaces || []).filter(
                    (ws: { is_invitation: any }) => !ws.is_invitation
                  ).length >= Number(isWorkspaceAllowed)
                    ? navigate('/billing')
                    : handleNewWorkspace()
                }
                type="button"
                className="workspace-options flex items-center block w-full h-[40px] px-4 py-2 text-left no-underline text-sm hover:bg-[#E8E8E8]"
                disabled={isLoading}
              >
                {(getUserDetailsResponse?.workspaces || []).filter(
                  (ws: { is_invitation: any }) => !ws.is_invitation
                ).length >= Number(isWorkspaceAllowed) ? (
                  <Badge
                    className="rounded-[6px] text-[12px] font-normal px-2 text-white bg-gradient-to-r from-[#FF6D00] to-[#7B2CBF] cursor-pointer w-full d-block !h-[34px] !leading-[32px] pt-0 pb-0"
                    onClick={() => navigate('/billing')}
                  >
                    Upgrade
                  </Badge>
                ) : (
                  <div className="flex items-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-5 h-5 text-[#ff6f00]"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 4.5v15m7.5-7.5h-15"
                      />
                    </svg>
                    <span className="ml-2 text-md text-[#ff6f00] font-medium">
                      Add New Workspace
                    </span>
                  </div>
                )}
              </button>
            </MenuItem>
          </div>
        </MenuItems>
      </Menu>

      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
}
