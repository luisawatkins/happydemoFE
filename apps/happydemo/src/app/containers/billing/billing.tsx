import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  Col,
  H2,
  H3,
  H4,
  H5,
  Loader,
  P,
  Row,
  useToast,
  ViewContainer,
  WrapperContainer,
  Nav,
  Table,
} from '@hd/ui-components';
import { useAuth } from '../auth-scree/auth-provider/AuthProvider';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { FetchWorkspacesDetails } from '../../store/account/actions';
import './billing.module.scss';
import styles from '../settings/settings.module.scss';
import Billing from '../settings/billing/billing'; // Not directly used in provided snippet, but kept for context
import HistoryTable from '../settings/history/history';
import { GoCheck } from 'react-icons/go';
import { RxCross1 } from 'react-icons/rx';
import { FaCrown } from 'react-icons/fa6';
import { VscHistory } from 'react-icons/vsc';
import { FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { FetchPaymentHistoryDetails } from '../../store/settings/actions';

// Define subscription plans with price IDs
const SUBSCRIPTION_PLANS = [
  {
    id: 'FREE',
    title: 'Free',
    price: '$0',
    period: '/month',
    features: [
      'Workspaces: 1',
      'Demos: Up to 5 demos',
      'Users: Unlimited invited',
      'Editor Access: Basic demo editing only',
      'Sharing: Shareable demo links and embed options',
      'Showcases: Can create demo showcases and share',
      'Analytics: Track views, engagement, and step dropoffs for an individual Happydemo or for the entire workspace.',
      'Viewer Links: 5 links per demo',
      'AI Voiceover Credits: 1 credit',
      'Custom branding: ❌Watermark, logo, and page CTA customization',
      'Custom Domain: ❌ Fully brand your share links with a custom domain.',
      'Demo Download: Includes watermark',
    ],
    recommended: false,
    buttonText: 'Free Trial',
    // priceId: 'price_1RH1R6Q9Xk1QjiIXiEuYuWHz',
  },
  {
    id: 'BASIC',
    title: 'Basic',
    price: '$30',
    period: '/month',
    features: [
      'Workspaces: Up to 5',
      'Demos: Up to 15 demos',
      'Users: Unlimited invited',
      'Editor Access: Full editing access + ability to create showcases',
      'Sharing: Shareable demo links and embed options',
      'Showcases: Can create demo showcases and share',
      'Analytics: Track views, engagement, and step dropoffs for an individual Happydemo or for the entire workspace.',
      'Viewer Links: Unlimited',
      'AI Voiceover Credits: 15 credits',
      'Custom branding: Watermark, logo, and page CTA customization',
      'Custom Domain: Fully brand your share links with a custom domain.',
      'Demo Download: No branding (under development)',
    ],
    recommended: true,
    buttonText: 'Subscribe to Basic',
  },
  {
    id: 'PROFESSIONAL',
    title: 'Professional',
    price: '$50',
    period: '/month',
    features: [
      'Workspaces: Up to 15',
      'Demos: Up to 45 demos',
      'Users: Unlimited invited',
      'Editor Access: Full editing access + ability to create showcases',
      'Sharing: Shareable demo links and embed options',
      'Showcases: Can create demo showcases and share',
      'Analytics: Track views, engagement, and step dropoffs for an individual Happydemo or for the entire workspace.',
      'Viewer Links: Unlimited',
      'AI Voiceover Credits: Unlimited',
      'Custom branding: Watermark, logo, and page CTA customization',
      'Custom Domain: Fully brand your share links with a custom domain.',
      'Demo Download: No branding (under development)',
    ],
    recommended: false,
    buttonText: 'Subscribe to Professional',
    isCustom: true,
  },
];
const handleUpgradeClick = () => {
  const target = document.getElementById('choose-plan');
  if (target) {
    target.scrollIntoView({ behavior: 'smooth' });
  }
};
interface Payment {
  id: string;
  subscription_id: string | null;
  status: string;
  amount: number;
  currency: string | null;
  payment_method: string | null;
  payment_method_type: string | null;
  card_last4: string | null;
  card_type: string | null;
  customer: {
    id: string | null;
    name: string;
    email: string;
  };
  plan_id: string;
  error_message: string | null;
  created_at: string;
  updated_at: string;
  expire_at: string | null;
}

const getDaysLeft = (endDate: string) => {
  if (!endDate) return null;

  const start = new Date();
  const end = new Date(endDate);
  // Calculate days difference and add 1 to include current day
  const diffMs = end.getTime() - start.getTime();
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  return Math.max(0, daysLeft);
};
const featureComparisonData = [
  { feature: 'Workspaces', values: ['1', '5', '15'] },
  { feature: 'Demo', values: ['5', '25', '45'] },
  { feature: 'Editor Access', values: ['Basic', 'Full', 'Full'] },
  { feature: 'Sharing', values: [true, true, true] },
  { feature: 'Showcases', values: [true, true, true] },
  { feature: 'AI Voiceover Credits', values: ['1', '15', 'Unlimited'] },
  { feature: 'Viewer Links', values: ['5', 'Unlimited', 'Unlimited'] },
  { feature: 'Analytics', values: [true, true, true] },
  { feature: 'Custom branding', values: [false, true, true] },
  { feature: 'Custom Domain', values: [false, true, true] },
  { feature: 'Demo Download', values: [false, false, true] },
];

interface PaginationData {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

const usePaymentHistory = () => {
  const { session } = useAuth();
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getPaymentHistoryResponse = useAppSelector(
    (state) => state.settingReducer.getPaymentHistoryResponse
  );

  // console.log('data', getPaymentHistoryResponse?.data?.items);

  const getUserDetailsResponse = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );

  const fetchPaymentHistory = useCallback(
    async (page: number = 1, limit: number = 10) => {
      if (
        !session?.access_token ||
        !getUserDetailsResponse?.defaultWorkspace?.id
      ) {
        setError('Missing authentication or workspace information');
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        await dispatch(
          FetchPaymentHistoryDetails(
            session.access_token,
            getUserDetailsResponse.defaultWorkspace.id,
            page,
            limit
          )
        );
      } catch (err) {
        setError('Failed to fetch payment history');
        console.error('Error fetching payment history:', err);
      } finally {
        setIsLoading(false);
      }
    },
    [
      session?.access_token,
      getUserDetailsResponse?.defaultWorkspace?.id,
      dispatch,
    ]
  );

  return {
    paymentHistoryResponse: getPaymentHistoryResponse,
    isLoading,
    error,
    fetchPaymentHistory,
  };
};

interface BillingPageProps {}

const BillingPage: React.FC<BillingPageProps> = () => {
  const { paymentHistoryResponse, isLoading, error, fetchPaymentHistory } =
    usePaymentHistory();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { session } = useAuth();
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [workspaceName, setWorkspaceName] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState<boolean>(false);

  const [pagination, setPagination] = useState<PaginationData>({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  useEffect(() => {
    const state = location.state as {
      workspaceId?: string;
      workspaceName?: string;
    } | null;

    if (state?.workspaceId) {
      setWorkspaceId(state.workspaceId);
      if (state.workspaceName) {
        setWorkspaceName(state.workspaceName);
      }
    }

    // Optional: fallback for query param
    const params = new URLSearchParams(location.search);
    const workspaceParam = params.get('workspace');
    if (workspaceParam && !workspaceId) {
      setWorkspaceId(workspaceParam);
    }

    // Fetch workspace details if needed
    if (session?.access_token && workspaceId && !workspaceName) {
      dispatch(FetchWorkspacesDetails(session.access_token));
    }
  }, [location, dispatch, session, workspaceId, workspaceName]);

  const getUserDetailsResponse = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );

  // console.log('getUserDetailsResponse', getUserDetailsResponse);
  useEffect(() => {
    fetchPaymentHistory(pagination.currentPage, pagination.itemsPerPage);
  }, [pagination.currentPage, pagination.itemsPerPage, fetchPaymentHistory]);

  const defaultWorkspace = getUserDetailsResponse?.defaultWorkspace;

  // FIX: Define currentPlanData here
  const currentPlanData = SUBSCRIPTION_PLANS.find(
    (plan) => plan.id === defaultWorkspace?.planId
  );

  useEffect(() => {
    if (workspaceId && !workspaceName && getUserDetailsResponse?.workspaces) {
      let workspaceFound = false;

      // Check in accessible workspaces
      if (getUserDetailsResponse.workspaces.accessible) {
        const workspace = getUserDetailsResponse.workspaces.accessible.find(
          (w: { id: string }) => w.id === workspaceId
        );
        if (workspace) {
          setWorkspaceName(workspace.name);
          workspaceFound = true;
        }
      }

      if (!workspaceFound && getUserDetailsResponse.workspaces.restricted) {
        const workspace = getUserDetailsResponse.workspaces.restricted.find(
          (w: { id: string }) => w.id === workspaceId
        );
        if (workspace) {
          setWorkspaceName(workspace.name);
        }
      }

      if (!workspaceFound && Array.isArray(getUserDetailsResponse.workspaces)) {
        const workspace = getUserDetailsResponse.workspaces.find(
          (w: { id: string }) => w.id === workspaceId
        );
        if (workspace) {
          setWorkspaceName(workspace.name);
        }
      }
    }
  }, [getUserDetailsResponse, workspaceId, workspaceName]);

  // Handle plan selection
  const handleSelectPlan = (planId: string) => {
    setSelectedPlan(planId);
  };

  const handleCustomPlanClick = (plan: (typeof SUBSCRIPTION_PLANS)[0]) => {
    // console.log('plan', plan);
    if (plan.id === 'FREE') {
      navigate(`/`);
    } else if (
      getUserDetailsResponse?.plan === 'PROFESSIONAL' &&
      plan.id === 'BASIC'
    ) {
      navigate(`/`);
    } else {
      navigate(`/checkout/${plan.id}`);
    }
  };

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

  // console.log('res', paymentHistoryResponse);

  const [previousPlan, setPreviousPlan] = useState<Payment | null>(null);

  useEffect(() => {
    if (
      !getUserDetailsResponse?.plan_start_date ||
      !paymentHistoryResponse?.data?.items
    )
      return;

    const planStartDate = new Date(getUserDetailsResponse?.plan_start_date);
    console.log('paymentHistoryResponse', paymentHistoryResponse);
    const previousPayments = paymentHistoryResponse?.data?.items
      ?.filter((p: { created_at: string | number | Date }) => {
        const createdAt = new Date(p.created_at);
        // strictly less than planStartDate & not equal
        return createdAt < planStartDate;
      })
      .sort(
        (
          a: { created_at: string | number | Date },
          b: { created_at: string | number | Date }
        ) => {
          return (
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
        }
      );
    console.log('previousPayments', previousPayments);

    if (previousPayments?.length > 0) {
      setPreviousPlan(previousPayments[0]);
    }
  }, [getUserDetailsResponse?.plan_start_date, paymentHistoryResponse]);

  const handleSubscribe = async () => {
    if (!selectedPlan) {
      toast({
        variant: 'destructive',
        title: 'Please select a subscription plan',
        duration: 2000,
      });
      return;
    }

    if (!defaultWorkspace?.id) {
      // Added optional chaining here as well
      toast({
        variant: 'destructive',
        title: 'No workspace selected',
        description: 'Please select a workspace to subscribe',
        duration: 2000,
      });
      return;
    }

    setLoading(true);

    try {
      const selectedPlanDetails = SUBSCRIPTION_PLANS.find(
        (plan) => plan.id === selectedPlan
      );

      if (!selectedPlanDetails) {
        throw new Error('Selected plan not found');
      }

      const accessToken = getAccessToken();

      if (!accessToken) {
        throw new Error('Authentication token not found');
      }

      const payload = {
        workspaceId: defaultWorkspace.id,
        successUrl: `${window.location.origin}/success`,
        cancelUrl: `${window.location.origin}/cancel`,
      };

      const response = await fetch(
        'https://apidev.happydemo.io/api/secure/subscription/checkout',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to initiate checkout');
      }

      const data = await response.json();
      // console.log('billing url******', data);

      if (data.url) {
        setRedirecting(true);
        toast({
          variant: 'default',
          title: 'Redirecting to checkout...',
          duration: 2000,
        });

        setTimeout(() => {
          window.location.href = data.url;
        }, 1000);
      } else {
        // If there's no URL, show success and refresh workspace data
        toast({
          variant: 'default',
          title: 'Subscription initiated!',
          description: `You'll be redirected to complete your subscription.`,
          duration: 2000,
        });

        // Reset workspace data in Redux
        if (accessToken) {
          dispatch(FetchWorkspacesDetails(accessToken));
        }
      }
    } catch (error) {
      console.error('Subscription error:', error);
      toast({
        variant: 'destructive',
        title: 'Subscription failed',
        duration: 2000,
        description:
          error instanceof Error
            ? error.message
            : 'There was an error processing your subscription. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  // Back to workspaces
  const handleCancel = () => {
    navigate('/');
  };

  const [key, setKey] = useState('Plans');

  const calculatePrice = getUserDetailsResponse?.price?.price / 100 || 0;

  const handleNavSelect = (eventKey: string | null) => {
    if (eventKey) {
      setKey(eventKey);
    }
  };

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const choosePlanRef = useRef<HTMLDivElement | null>(null);

  const scrollToChoosePlan = () => {
    choosePlanRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const el = document.getElementById('billing-container');
    if (el) {
      el.scrollIntoView({ behavior: 'instant' });
    }
  }, []);

  return (
    <div className="billing-container" id="billing-container">
      <style>{`
        .main_body {
          background: #f9f9f9 !important;
        }
          .nav
          {
          background: #f9fafb !important;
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

      {loading || redirecting ? (
        <div className="flex flex-col justify-center items-center py-12">
          <Loader />
          {redirecting && (
            <P className="mt-4 text-center">
              Redirecting to secure payment page...
            </P>
          )}
        </div>
      ) : (
        <ViewContainer
          className={`${styles['settingContainer']} bg-transparent p-0 pt-2 ms-4 me-4`}
        >
          <Row>
            <Col sm="12" className="subdiv mt-2 mb-4" id="choose-plan">
              <h2 className="text-xl font-semibold">Billing</h2>
              <p className="text-[#676767] text-xs font-normal mb-3">
                Manage your billing information.
              </p>
            </Col>
          </Row>

          <WrapperContainer>
            <Nav
              activeKey={key}
              onSelect={handleNavSelect}
              className="!bg-transparent"
            >
              <Nav.Item>
                <Nav.Link eventKey="Plans">
                  <span className="d-flex text-sm gap-2">
                    <FaCrown />
                    Subscription Plans
                  </span>
                </Nav.Link>
                <Nav.Link eventKey="History">
                  <span className="d-flex text-sm gap-2">
                    <VscHistory />
                    Payment History
                  </span>
                </Nav.Link>
              </Nav.Item>
            </Nav>
          </WrapperContainer>

          <Row>
            {/* <Col sm="12" className="subdiv mt-2 text-center">
                <h2 className="text-xl font-semibold">Choose Your Plan</h2>
                <p className="text-[#676767] text-xs font-normal mb-2">
                  Select the perfect plan for your needs
                </p>
              </Col> */}
            <Col sm="12" className="subdiv pt-4">
              {key === 'Plans' && (
                <Row>
                  <Col sm="12">
                    <div className="bg-white mb-3  shadow-sm rounded-xl border border-gray-200 p-3">
                      <div className="d-flex mb-3 align-items-center justify-content-between">
                        <h2 className="text-md font-semibold text-gray-900 mb-0">
                          Current Plan
                        </h2>
                        <div className="d-flex align-items-center gap-2">
                          <span className="badge badge-danger  bg-[#FCD7D2] text-[#ff6d00] rounded-[50px] ps-2 pe-2 p-1">
                            {(() => {
                              const daysLeft = getDaysLeft(
                                getUserDetailsResponse?.plan_end_date
                              );
                              return daysLeft !== null
                                ? `${daysLeft} days left`
                                : 'Unlimited';
                            })()}
                          </span>
                          <div className="text-xs text-gray-500">
                            <span className="badge badge-success bg-[#dcfce7] text-[#166534] rounded-[30px] ps-2 pe-2 p-1">
                              {getUserDetailsResponse?.status}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Plan Selection */}
                      <div className="d-flex mb-3  gap-2 justify-content-between align-items-end">
                        <div
                          className="pt-0 pb-0 border-l-orange-500 p-3"
                          style={{ borderLeftWidth: '3px' }}
                        >
                          {/* <h4 className="text-black text-sm mb-1 ">{getUserDetailsResponse?.plan}</h4>{' '} */}
                          <h4 className="text-black text-sm mb-1">
                            {getUserDetailsResponse?.plan
                              ?.charAt(0)
                              .toUpperCase() +
                              getUserDetailsResponse?.plan
                                ?.slice(1)
                                .toLowerCase()}
                          </h4>

                          <p className="text-[#676767] text-xs font-normal mb-2">
                            {getUserDetailsResponse?.plan === 'FREE'
                              ? 'Perfect for getting started'
                              : getUserDetailsResponse?.plan === 'BASIC'
                              ? 'Great for growing businesses'
                              : 'Plan for teams and enterprises'}
                          </p>

                          <div className="">
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="text-xl font-bold texgetUserDetailsResponse?.price?.pricet-orange gap-2 d-flex align-items-center">
                                  <span className="text-[#ff6f00]">
                                    ${getUserDetailsResponse?.price}
                                  </span>{' '}
                                  {/* This is hardcoded, consider using currentPlanData.price here */}
                                  <div className="text-xs text-gray-600 font-normal">
                                    /month{' '}
                                    {/* This is hardcoded, consider using currentPlanData.period here */}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex flex-row align-items-center gap-3">
                          {/* <Button variant="none" className='w-auto !text-[#ff6f00] hover:text-[#fff] !h-[34px] leading-[32px] pt-0 pb-0 btn btn-none'>
                        Manage Plan
                      </Button> */}
                          <Button
                            variant="primary"
                            className="w-auto !h-[34px] !leading-[32px] pt-0 pb-0"
                            onClick={handleUpgradeClick}
                          >
                            Upgrade
                          </Button>
                        </div>
                      </div>
                      {/* ----------------------------------------------------------------------------------------------------------------------------- */}
                      {/* <div
                        className="d-flex mb-3 pt-3 gap-2 align-items-center justify-content-between"
                        style={{ borderTopWidth: '3px' }}
                      >
                        <h2 className="text-md font-semibold text-gray-900 mb-0">
                          Previous Plan
                        </h2>
                      
                      </div>

                      <div className="d-flex mb-3  gap-2 justify-content-between align-items-end">
                        <div
                          className="pt-0 pb-0 border-l-orange-500 p-3"
                          style={{ borderLeftWidth: '3px' }}
                        >
                          
                          <h4 className="text-black text-sm mb-1">
                            {getUserDetailsResponse?.plan
                              ?.charAt(0)
                              .toUpperCase() +
                              getUserDetailsResponse?.plan
                                ?.slice(1)
                                .toLowerCase()}
                          </h4>

                          <p className="text-[#676767] text-xs font-normal mb-2">
                            {getUserDetailsResponse?.plan === 'FREE'
                              ? 'Perfect for getting started'
                              : getUserDetailsResponse?.plan === 'BASIC'
                              ? 'Great for growing businesses'
                              : 'Plan for teams and enterprises'}
                          </p>

                          <div className="">
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="text-xl font-bold texgetUserDetailsResponse?.price?.pricet-orange gap-2 d-flex align-items-center">
                                  <span className="text-[#ff6f00]">
                                    ${getUserDetailsResponse?.price}
                                  </span>{' '}
                                  
                                  <div className="text-xs text-gray-600 font-normal">
                                    /month{' '}
                                   
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex flex-row align-items-center gap-3">
                          
                          <Button
                            variant="primary"
                            className="w-auto !h-[34px] !leading-[32px] pt-0 pb-0"
                            onClick={handleUpgradeClick}
                          >
                            Renew
                          </Button>
                        </div>
                      </div> */}
                    </div>
                  </Col>
                  <Col
                    sm="12"
                    className="subdiv mt-2 text-center mb-4"
                    id="choose-plan"
                  >
                    <h2 className="text-xl font-semibold">Choose Your Plan</h2>
                    <p className="text-[#676767] text-xs font-normal mb-2">
                      Select the perfect plan for your needs
                    </p>
                  </Col>
                  {SUBSCRIPTION_PLANS.map((plan) => (
                    <Col
                      sm="6"
                      lg="6"
                      md="12"
                      xl="4"
                      key={plan.id}
                      className="mb-4"
                    >
                      <Card
                        className={`pb-4 h-full pt-4 h-100 relative hover:shadow-lg shadow-md rounded-xl transition-shadow duration-300 ${
                          getUserDetailsResponse?.plan === plan.id
                            ? 'border-1 border-[#ff6f00] shadow-[0_4px_6px_-1px_#ffd1ad,0_2px_4px_-2px_#ffd1ad]' // Highlight current plan
                            : plan.recommended || currentPlanData
                            ? 'border border-gray-200' // Highlight recommended plan
                            : 'border border-gray-200'
                        } transform hover:-translate-y-1`}
                      >
                        {/* "Current Plan" badge on the card */}
                        {getUserDetailsResponse?.plan === plan.id && (
                          <div
                            className="absolute top-[-10px] right-3 rounded-[20px] !text-[8px] bg-[#ff6f00] text-white text-xs font-normal"
                            style={{ padding: '1px 10px' }}
                          >
                            Current Plan
                          </div>
                        )}
                        {/* "Recommended" badge on the card (only if not current plan) */}
                        {plan.id === 'BASIC' && (
                          <div
                            className={`absolute top-[-10px] ${
                              getUserDetailsResponse?.plan === plan.id
                                ? 'right-20'
                                : 'right-3'
                            } me-2 rounded-[20px] !text-[8px] bg-[#508ef6] text-white text-xs font-normal`}
                            style={{ padding: '1px 10px' }}
                          >
                            Recommended
                          </div>
                        )}
                        <div className="">
                          <div className="mb-2 header-plan">
                            {/* <H3 className="mb-1 text-center text-md !font-semibold">
                                {plan.title}
                              </H3> */}
                            <H3
                              className={`mb-1 text-center text-md !font-semibold ${
                                getUserDetailsResponse?.plan === plan.id
                              }`}
                            >
                              {getUserDetailsResponse?.plan === plan.id
                                ? getUserDetailsResponse?.plan
                                    ?.charAt(0)
                                    .toUpperCase() +
                                  getUserDetailsResponse?.plan
                                    ?.slice(1)
                                    .toLowerCase()
                                : plan.title}
                            </H3>

                            <div className="flex justify-center items-baseline">
                              {/* <span className="text-xl font-bold">
                                  {plan.price}
                                </span>{' '} */}
                              <span
                                className={`text-xl font-bold ${
                                  getUserDetailsResponse?.plan === plan.id
                                    ? 'text-[#ff6f00]'
                                    : 'text-black'
                                }`}
                              >
                                {plan.price}
                              </span>{' '}
                              <span className="text-gray-500 ml-1 text-xs">
                                {plan.period}
                              </span>
                            </div>

                            <p className="text-[#676767] text-xs font-normal mb-2 text-center mt-1">
                              {plan.id === 'FREE'
                                ? 'Perfect for getting started'
                                : plan.id === 'BASIC'
                                ? 'Great for growing businesses'
                                : 'For large teams & enterprises'}
                            </p>
                          </div>

                          <div className="mt-auto text-center pt-2">
                            {getUserDetailsResponse?.plan === plan.id ? (
                              <Button
                                className="!w-full !h-[34px] !text-[#676767] !border-gray-400 !leading-[32px] pt-0 pb-0"
                                variant="none"
                                disabled // Disable button if it's the current plan
                              >
                                Current Plan
                              </Button>
                            ) : plan.id === 'Free' ? (
                              <Button
                                className="!w-full !h-[34px] !leading-[32px] pt-0 pb-0 text-sm"
                                variant="primary"
                                href="/"
                              >
                                Take a Tour
                              </Button>
                            ) : (
                              <Button
                                className="!w-full !h-[34px] leading-[32px] pt-0 pb-0 text-sm"
                                variant="primary"
                                onClick={() => handleCustomPlanClick(plan)}
                              >
                                {plan.buttonText === 'Free Trial'
                                  ? 'Take a Tour'
                                  : getUserDetailsResponse?.plan ===
                                      'PROFESSIONAL' && plan.id === 'BASIC'
                                  ? 'Take a Tour'
                                  : plan.buttonText}
                              </Button>
                            )}
                          </div>

                          <ul className="mb-0 mt-2 pricing_list position-relative list-disc space-y-2 pt-3">
                            {plan.features.map((feature, index) => {
                              const [key, ...rest] = feature.split(':');
                              const value = rest.join(':').trim();

                              // Determine if feature has a cross (❌) or is a tick (✅ or default)
                              const isCross = value.startsWith('❌');

                              const cleanedValue = value
                                .replace(/^✅|^❌/, '') // Remove emojis if present
                                .trim();

                              const iconBg = isCross
                                ? 'bg-[#fff' // Light orange background for cross
                                : 'bg-[#fff]'; // Light green background for tick
                              const iconComponent = isCross ? (
                                <RxCross1 className="text-gray-500" /> // Red cross icon
                              ) : (
                                <GoCheck className="text-[#27c661] text-xs" /> // Green check icon
                              );

                              return (
                                <li
                                  key={index}
                                  className={`text-sm leading-snug ${
                                    isCross ? 'opacity-40' : ''
                                  }`}
                                >
                                  <div className="flex items-start gap-2">
                                    <div
                                      className={`icon min-w-[1rem] min-h-[1rem] text-[0.6rem] flex justify-center items-center rounded-full mt-[2px] ${iconBg}`}
                                    >
                                      {iconComponent}
                                    </div>
                                    <div className="flex-1">
                                      <span className="text-xs text-black">
                                        {key}:
                                      </span>{' '}
                                      <span className="text-gray-600 font-normal text-xs ml-1 break-words">
                                        {cleanedValue}
                                      </span>
                                    </div>
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </Card>
                    </Col>
                  ))}

                  <Col sm="12">
                    <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-4 mt-2">
                      <h2 className="text-xl font-semibold mb-4 text-center">
                        Feature Comparison
                      </h2>
                      <div className="overflow-x-auto">
                        <Table className="w-full text-sm text-gray-600 !border-none">
                          <thead>
                            <tr>
                              <th className="py-2 px-0 text-left !text-sm">
                                Features
                              </th>
                              <th className="py-2 px-0 text-center !text-sm">
                                Free
                              </th>
                              <th className="py-2 px-0 text-center text-orange-500 !text-sm">
                                Basic
                              </th>
                              <th className="py-2 px-0 text-right !text-sm">
                                Professional
                              </th>
                            </tr>
                          </thead>
                          <tbody className="border-t">
                            {featureComparisonData.map((row, idx) => (
                              <tr
                                key={idx}
                                className="border-b last:border-b-0"
                              >
                                <td
                                  className="text-left !text-gray-600 !text-xs ps-0"
                                  style={{ padding: '4px 0px !important' }}
                                >
                                  {row.feature}
                                </td>

                                <td
                                  className="text-center !text-xs"
                                  style={{ padding: '4px 0px !important' }}
                                >
                                  {typeof row.values[0] === 'boolean' ? (
                                    row.values[0] ? (
                                      <GoCheck className="inline text-green-600" />
                                    ) : (
                                      <RxCross1
                                        className="inline text-gray-400"
                                        style={{ fontSize: '10px' }}
                                      />
                                    )
                                  ) : (
                                    row.values[0]
                                  )}
                                </td>

                                <td
                                  className="text-center  !text-xs"
                                  style={{ padding: '4px 0px !important' }}
                                >
                                  {typeof row.values[1] === 'boolean' ? (
                                    row.values[1] ? (
                                      <GoCheck className="inline text-green-600" />
                                    ) : (
                                      <RxCross1
                                        className="inline text-gray-400"
                                        style={{ fontSize: '10px' }}
                                      />
                                    )
                                  ) : (
                                    row.values[1]
                                  )}
                                </td>

                                <td
                                  className="text-right !pe-0 !text-xs"
                                  style={{ padding: '4px 0px !important' }}
                                >
                                  {typeof row.values[2] === 'boolean' ? (
                                    row.values[2] ? (
                                      <GoCheck className="inline text-green-600" />
                                    ) : (
                                      <RxCross1 className="inline text-red-500" />
                                    )
                                  ) : (
                                    row.values[2]
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </div>
                    </div>
                  </Col>

                  <Col sm="12">
                    <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-4 mt-4">
                      <h2 className="text-xl font-semibold text-center mb-4">
                        Frequently Asked Questions
                      </h2>

                      <div className="space-y-3">
                        {[
                          {
                            question:
                              'Can I switch my subscription plan later?',
                            answer:
                              'Yes, you can upgrade or downgrade your subscription at any time from your Billing section. Changes take effect immediately or at the end of your billing cycle, depending on the change.',
                          },
                          {
                            question: 'Will I lose my data if I cancel?',
                            answer:
                              'No, your data will be retained for a limited time even after cancellation. However, access to premium features will be disabled. You can reactivate your subscription anytime.',
                          },
                          {
                            question: 'Do you offer a free trial?',
                            answer:
                              'Yes, we offer a free trial for new users. No credit card is required to get started.',
                          },
                          {
                            question: 'How can I reactivate my subscription?',
                            answer:
                              'Simply log into your account and go to the billing section. From there, you can reactivate your subscription with your preferred plan.',
                          },
                          {
                            question: 'What payment methods do you accept?',
                            answer:
                              'We accept a variety of payment methods, including credit and debit cards, digital wallets, Buy Now Pay Later (BNPL), UPI/Rupay, and several European payment options.',
                          },
                          {
                            question: 'Is my payment information secure?',
                            answer:
                              'Yes. We use industry-standard encryption and secure payment gateways to protect your payment information',
                          },
                          {
                            question:
                              'Can I get an invoice or receipt for my payments?',
                            answer:
                              'Yes, You can also download past invoices from your billing section.',
                          },
                          {
                            question: 'Why was my payment declined?',
                            answer:
                              'Payments may be declined due to insufficient funds, expired card, incorrect card details, or restrictions set by your bank. Please check with your bank or try another payment method.',
                          },
                          {
                            question: 'Can I change my billing information?',
                            answer:
                              'Yes, go to the “Billing” section in your account and update your payment method or billing address anytime.',
                          },
                          {
                            question:
                              'Can I subscribe on behalf of a team or organization?',
                            answer:
                              'Absolutely. We offer team and enterprise plans that allow multiple users under one account. Contact our sales team for custom solutions.',
                          },
                        ].map((faq, idx) => {
                          const isOpen = openFaq === idx;

                          return (
                            <div
                              key={idx}
                              className="border border-gray-200 rounded-[8px] p-3 transition-all duration-300"
                            >
                              <button
                                onClick={() =>
                                  setOpenFaq((prev) =>
                                    prev === idx ? null : idx
                                  )
                                }
                                className="w-full flex justify-between items-center text-left"
                              >
                                <h5 className="text-sm text-gray-900">
                                  {faq.question}
                                </h5>
                                {isOpen ? (
                                  <FiChevronUp className="text-gray-600 text-lg" />
                                ) : (
                                  <FiChevronDown className="text-gray-600 text-lg" />
                                )}
                              </button>

                              {isOpen && (
                                <p className="text-xs text-gray-600 font-normal mt-2">
                                  {faq.answer}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </Col>
                </Row>
              )}

              {key === 'History' && <HistoryTable />}
            </Col>
          </Row>
        </ViewContainer>
      )}
    </div>
  );
};

export default BillingPage;
