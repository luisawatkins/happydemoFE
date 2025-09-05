import styles from './success-page.module.scss';
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import demo from "./tick.svg"
import {
  Button,
  Card,
  Col,
  H2,
  H3,
  Loader,
  P,
  Row,
  useToast
} from '@hd/ui-components';
import { useAuth } from '../../auth-scree/auth-provider/AuthProvider'
import { FetchWorkspacesDetails } from '../../../store/account/actions';
import { useAppDispatch } from '../../../store/hooks';

/* eslint-disable-next-line */
export interface SuccessPageProps { }

export function SuccessPage(props: SuccessPageProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { session } = useAuth();
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const [loading, setLoading] = useState<boolean>(true);
  const [success, setSuccess] = useState<boolean>(false);
  const [subscriptionDetails, setSubscriptionDetails] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);


  const getAccessToken = (): string => {
    if (session?.access_token) {
      return session.access_token;
    }

    const localToken = localStorage.getItem('access_token');
    if (localToken) {
      return localToken;
    }

    return '';
  };

  useEffect(() => {
    const verifySubscription = async () => {
      try {
        const params = new URLSearchParams(location.search);
        const sessionId = params.get('session_id');

        if (!sessionId) {
          setError('No session ID found in URL');
          setLoading(false);
          return;
        }
        const accessToken = getAccessToken();

        if (!accessToken) {
          setError('Authentication token not found');
          setLoading(false);
          return;
        }

        const response = await fetch(`https://apidev.happydemo.io/api/secure/checkout/success?session_id=${sessionId}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to verify subscription');
        }

        const data = await response.json();
        setSubscriptionDetails(data);
        // if (accessToken) {
        //   dispatch(FetchWorkspacesDetails(accessToken));
        // }
        setSuccess(true);
        toast({
          variant: 'default',
          title: 'Subscription Successful!',
          duration: 2000,
          description: 'Your workspace subscription has been activated.',
        });
      } catch (error) {
        console.error('Subscription verification error:', error);
        setError(error instanceof Error ? error.message : 'There was an error verifying your subscription');

        toast({
          variant: 'destructive',
          title: 'Verification Failed',
          duration: 2000,
          description: error instanceof Error ? error.message : 'There was an error verifying your subscription',
        });
      } finally {
        setLoading(false);
      }
    };

    verifySubscription();
  }, [location.search, toast]);

  const handleBackToWorkspaces = () => {
    navigate('/');
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center py-20">
        <Loader />
        <P className="mt-4 text-center">
          Verifying your subscription...
        </P>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Row className="mb-6">
          <Col sm="12">
            <div className="flex items-center justify-between">
              <Button variant="none" onClick={handleBackToWorkspaces}>
                Back to Workspaces
              </Button>
              <H2 className="mb-2">Subscription Error</H2>
            </div>
          </Col>
        </Row>

        <Row>
          <Col sm="12">
            <Card className="border border-red-300 bg-red-50 p-6">
              <H3 className="text-red-700 mb-4">Subscription Verification Failed</H3>
              <P className="mb-6">{error}</P>
              <Button
                variant="primary"
                onClick={handleBackToWorkspaces}
              >
                Return to Workspaces
              </Button>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }

  return (
    // <div className="p-6">
    //   <Row className="mb-6">
    //     <Col sm="12">
    //       <div className="flex items-center justify-between">
    //         <Button variant="none" onClick={handleBackToWorkspaces}>
    //           Back to Workspaces
    //         </Button>
    //         {/* <H2 className="mb-2">Subscription Successful</H2> */}
    //       </div>
    //     </Col>
    //   </Row>

    //   <Row style={{display: 'flex', justifyContent: 'center'}}>
    //     <Col sm="6" >
    //       <Card className="border border-green-300 bg-green-50 p-6 text-center">
    //            <h2><b>Payment has done Successfully!</b></h2>
    //         <div className="flex justify-center mb-4">

    //           <br></br>
    //           <svg
    //             className="h-16 w-16 text-green-500"
    //             fill="none"
    //             viewBox="0 0 24 24"
    //             stroke="currentColor"
    //           >
    //             <path
    //               strokeLinecap="round"
    //               strokeLinejoin="round"
    //               strokeWidth={2}
    //               d="M5 13l4 4L19 7"
    //             />
    //           </svg>

    //         </div>
    //         <H3 className="text-green-700 mb-4">Your Subscription is Now Active!</H3>

    //         {subscriptionDetails && (
    //           <div className="mb-6 max-w-md mx-auto">
    //             {subscriptionDetails.plan && (
    //               <P className="text-gray-700 mb-2">
    //                 <strong>Plan:</strong> {subscriptionDetails.plan}
    //               </P>
    //             )}
    //             {subscriptionDetails.workspace && (
    //               <P className="text-gray-700 mb-2">
    //                 <strong>Workspace:</strong> {subscriptionDetails.workspace}
    //               </P>
    //             )}
    //             {subscriptionDetails.startDate && (
    //               <P className="text-gray-700 mb-2">
    //                 <strong>Start Date:</strong> {new Date(subscriptionDetails.startDate).toLocaleDateString()}
    //               </P>
    //             )}
    //           </div>
    //         )}

    //         <Button
    //           variant="primary"
    //           onClick={handleBackToWorkspaces}
    //         >
    //           Go to Your Workspace
    //         </Button>
    //       </Card>
    //     </Col>
    //   </Row>
    // </div>
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-100 to-green-50 p-4">
      <div className="backdrop-blur-md bg-white/70 border border-green-200 shadow-lg rounded-xl p-8 max-w-lg w-full text-center">
        <div className="mb-4">
          <div className="bg-green-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto shadow">
            <svg className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>
        <h2 className="text-2xl font-bold text-green-800 mb-2">Subscription Activated</h2>
        <p className="text-gray-700 mb-4">Thank you for subscribing. Your workspace is ready.</p>
        {/* {subscriptionDetails && (
          <div className="bg-white/90 border border-gray-300 p-4 rounded-lg mb-6 text-left">
            <p><strong>Plan:</strong> {subscriptionDetails.plan}</p>
            <p><strong>Workspace:</strong> {subscriptionDetails.workspace}</p>
            <p><strong>Start Date:</strong> {new Date(subscriptionDetails.startDate).toLocaleDateString()}</p>
          </div>
        )} */}
        <Button variant="primary" onClick={handleBackToWorkspaces}>Go to Workspace</Button>
      </div>
    </div>

  );
};

export default SuccessPage;



