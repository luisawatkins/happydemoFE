import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

export function InvitationHandler() {
  const { invitationId, verificationId } = useParams<{ invitationId: string; verificationId: string }>();
  const [isStored, setIsStored] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log('InvitationHandler mounted with params:', { invitationId, verificationId });

    if (!invitationId || !verificationId) {
      setError('Missing invitation parameters');
      return;
    }

    try {
      localStorage.removeItem('pendingInvitationId');
      localStorage.removeItem('pendingVerificationId');

      console.log('Cleared existing storage, current state:', Object.entries(localStorage));

      localStorage.setItem('pendingInvitationId', invitationId);
      localStorage.setItem('pendingVerificationId', verificationId);

      const storedInvitationId = localStorage.getItem('pendingInvitationId');
      const storedVerificationId = localStorage.getItem('pendingVerificationId');

      console.log('Storage verification:', {
        stored: {
          invitationId: storedInvitationId,
          verificationId: storedVerificationId
        },
        expected: {
          invitationId,
          verificationId
        },
        matches: {
          invitationId: storedInvitationId === invitationId,
          verificationId: storedVerificationId === verificationId
        },
        allStorage: Object.entries(localStorage)
      });

      if (!storedInvitationId || !storedVerificationId) {
        throw new Error('Failed to store invitation data');
      }

      setIsStored(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      console.error('Error in InvitationHandler:', errorMessage);
      setError(errorMessage);
    }
  }, [invitationId, verificationId]);

  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (isStored) {
      timer = setTimeout(() => {
        console.log('Storage confirmed, redirecting to login...');
        window.location.href = 'https://dev.happydemo.io/';
      }, 100);
    } else if (error) {
      timer = setTimeout(() => {
        console.log('Error occurred, redirecting to login...');
        window.location.href = 'https://dev.happydemo.io/';
      }, 1000);
    }

    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [isStored, error]);

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column',
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      gap: '1rem'
    }}>
      {error ? (
        <div style={{ color: 'red' }}>
          Error: {error}
        </div>
      ) : (
        <div>
          {isStored ? 'Redirecting to login...' : 'Preparing invitation verification...'}
        </div>
      )}
    </div>
  );
}

export default InvitationHandler;
