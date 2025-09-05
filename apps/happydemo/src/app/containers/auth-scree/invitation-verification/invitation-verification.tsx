import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { InvitationService } from '../../../services/invitationService';
import { useAuth } from '../../auth-scree/auth-provider/AuthProvider';

export function InvitationVerification() {
  const { session } = useAuth();
  const { invitationId, verificationId } = useParams<{ invitationId: string; verificationId: string }>();
  console.log('Invitation verification params:', { invitationId, verificationId });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    console.log('InvitationVerification - Session state:', { 
      hasSession: !!session, 
      invitationId, 
      verificationId,
      pathname: window.location.pathname
    });

    const verifyInvitation = async () => {
      try {
        const { success, data } = await InvitationService.verifyInvitation(invitationId!, verificationId!, session?.access_token);

        if (!success) {
          window.location.href = 'https://dev.happydemo.io/';
          return;
        }

        if (data.is_user_registered) {
          try {
            await InvitationService.acceptInvitation(invitationId!, verificationId!, session?.access_token);
            
            window.location.href = data.redirect_url;
          } catch (error) {
            console.error('Error accepting invitation:', error);
            window.location.href = 'https://dev.happydemo.io/';
          }
        } else {
          window.location.href = 'https://dev.happydemo.io/';
        }
      } catch (error) {
        console.error('Error verifying invitation:', error);
        window.location.href = 'https://dev.happydemo.io/';
      } finally {
        setIsLoading(false);
      }
    };

    if (invitationId && verificationId) {
      verifyInvitation();
    } else {
      window.location.href = 'https://dev.happydemo.io/';
    }
  }, [invitationId, verificationId]);

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      {isLoading && <div>Verifying invitation...</div>}
    </div>
  );
}

export default InvitationVerification;
