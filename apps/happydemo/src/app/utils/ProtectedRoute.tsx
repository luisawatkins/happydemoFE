import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useToast } from '@hd/ui-components';
import { useAppSelector } from '../store/hooks';

// Define restricted routes that require subscription
const RESTRICTED_ROUTES = [
  '/analytics',
  '/showcases',
  '/customization',
  '/dashboard',
  '/demo',
  '/sharedworkspace',
  '/personalworkspace',
  '/invite',
];

// Fixed subscription status logic based on your backend response
const useSubscriptionStatus = () => {
  const getUserDetailsResponse = useAppSelector(
    (state) => state.accountReducer.getUserDetailsResponse
  );

  if (!getUserDetailsResponse?.defaultWorkspace) {
    return { isExpired: true, hasActiveSubscription: false };
  }

  const defaultWorkspace = getUserDetailsResponse.defaultWorkspace;
  const workspaces = getUserDetailsResponse.workspaces;

  // Check if current defaultWorkspace is in accessible array
  let isInAccessibleArray = false;
  if (workspaces?.accessible?.length > 0) {
    isInAccessibleArray = workspaces.accessible.some(
      (ws: any) => ws.id === defaultWorkspace.id
    );
  }

  // Determine access based on multiple factors
  const hasActiveSubscription =
    defaultWorkspace.hasAccess === true ||
    defaultWorkspace.reason === 'active_subscription' ||
    isInAccessibleArray;

  const isExpired = !hasActiveSubscription;

  return { isExpired, hasActiveSubscription };
};

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isExpired } = useSubscriptionStatus();
  const [hasShownToast, setHasShownToast] = useState(false);

  useEffect(() => {
    const currentPath = location.pathname;

    // Check if current route is restricted
    const isRestrictedRoute = RESTRICTED_ROUTES.some((route) =>
      currentPath.startsWith(route)
    );

    // Only redirect if user is expired AND trying to access restricted route
    if (isExpired && isRestrictedRoute) {
      if (!hasShownToast) {
        toast({
          variant: 'destructive',
          title: 'Subscription expired. Please renew to access all features.',
          description: 'You are being redirected to the billing page.',
          duration: 2000
        });
        setHasShownToast(true);
      }

      navigate('/billing', {
        state: {
          redirectFrom: currentPath,
          reason: 'subscription_expired',
        },
        replace: true,
      });
    }
  }, [location.pathname, isExpired, navigate, toast, hasShownToast]);

  return <>{children}</>;
};
