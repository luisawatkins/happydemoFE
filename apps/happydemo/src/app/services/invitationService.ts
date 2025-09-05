import axios from 'axios';

export class InvitationService {
  public static async verifyInvitation(invitationId: string, verificationId: string, token?: string): Promise<any> {
    try {
      const response = await axios.get(
        `
https://apidev.happydemo.io/api/secure/workspaces/invitation/verify/${invitationId}/${verificationId}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : ''
          }
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  public static async acceptInvitation(invitationId: string, verificationId: string, token?: string): Promise<any> {
    try {
      const response = await axios.get(
        `
https://apidev.happydemo.io/api/secure/workspaces/invitation/${invitationId}/${verificationId}/accept`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : ''
          }
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}
