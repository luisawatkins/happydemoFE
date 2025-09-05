/**
 * @author Omkar Gaikwad
 * @description Account actions
 * @copyright Ashok d
 */

import { ThunkAction } from 'redux-thunk';
import { RootState } from '..';
import { AnyAction } from 'redux';
import {
  ServiceException,
  AccountService,
  ErrorDetails,
  CreateUserReq,
  CreateWorkSpaceReq,
  InviteUserReq,
  MakeWorkspaceReq,
  UpdateProfile,
  AddroleReq,
  DeleteProfile,
} from '@api-sdk';
import {
  resetCreateAccountError,
  setCreateAccountError,
  saveCreateAccount,
  startCreateAccountLoading,
  stopCreateAccountLoading,
  resetGetUserDetailsError,
  setGetUserDetailsError,
  saveGetUserDetails,
  startGetUserDetails,
  stopGetUserDetails,
  resetCreateWorkspaceError,
  setCreateWorkspaceError,
  saveCreateWorkspaceDetails,
  startCreateWorkspaceDetails,
  stopCreateWorkspaceDetails,
  resetInviteUserError,
  setInviteUserError,
  saveInviteUser,
  startInviteUserLoading,
  stopInviteUserLoading,
  resetMakeWorkspaceDefaultError,
  setMakeWorkspaceDefaultError,
  saveMakeWorkspaceDefault,
  startMakeWorkspaceDefaultLoading,
  stopMakeWorkspaceDefaultLoading,
  resetUpdateProfileError,
  setUpdateProfileError,
  saveUpdateProfile,
  startUpdateProfileLoading,
  stopUpdateProfileLoading,
  resetDeleteProfileError,
  setDeleteProfileError,
  saveDeleteProfile,
  startDeleteProfileLoading,
  stopDeleteProfileLoading,
  resetAddRoleError,
  setAddRoleError,
  saveAddRole,
  startAddRoleLoading,
  stopAddRoleLoading,
  resetGetAnalyticsError,
  setGetAnalyticsError,
  saveGetAnalytics,
  startGetAnalyticsLoading,
  stopGetAnalyticsLoading,
  resetGetAnalyticsTableDataError,
  setGetAnalyticsTableDataError,
  saveGetAnalyticsTableData,
  startGetAnalyticsTableDataLoading,
  stopGetAnalyticsTableDataLoading,
  resetGetGraphDataError,
  setGetGraphDataError,
  saveGetGraphData,
  startGetGraphDataLoading,
  stopGetGraphDataLoading,
  getDemoAnalyticsLoading,
  saveGetDemoAnalyticsData
} from './reducer';
import { environment } from '../../../environments/environment';
function getAccountService(accessToken: string) {
  const accountService = new AccountService(
    environment.apiServerUrl,
    accessToken
  );
  return accountService;
}

export const FetchAddRole =
  (MakeWorkspaceReq: AddroleReq, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetAddRoleError({}));
        dispatch(startAddRoleLoading({}));
        const workspaceDetails = await accountService.roleReq(MakeWorkspaceReq);
        dispatch(saveAddRole(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setAddRoleError(error.getDetails()));
        } else {
          dispatch(setAddRoleError(error));
        }
      } finally {
        dispatch(stopAddRoleLoading({}));
      }
    };

export const FetchMakeDefultWorkspace =
  (MakeWorkspaceReq: MakeWorkspaceReq, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetMakeWorkspaceDefaultError({}));
        dispatch(startMakeWorkspaceDefaultLoading({}));
        const workspaceDetails = await accountService.makeWorkspaceDefault(MakeWorkspaceReq);
        dispatch(saveMakeWorkspaceDefault(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setMakeWorkspaceDefaultError(error.getDetails()));
        } else {
          dispatch(setMakeWorkspaceDefaultError(error));
        }
      } finally {
        dispatch(stopMakeWorkspaceDefaultLoading({}));
      }
    };


export const FetchInviteUser =
  (UpdateUserReq: InviteUserReq, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetInviteUserError({}));
        dispatch(startInviteUserLoading({}));
        const workspaceDetails = await accountService.inviteUser(UpdateUserReq);
        dispatch(saveInviteUser(workspaceDetails));
      } catch (error: any) {
        dispatch(setInviteUserError(error));
      } finally {
        dispatch(stopInviteUserLoading({}));
      }
    };

export const FetchUserDetailsBySubId = async (access_token: string, subId: string) => {
  const accountService = getAccountService(access_token);
  const getUserData = await accountService.getUserData(subId);

  return getUserData;
};

export const FetchUpdateUser = async (access_token: string, UserMetaData: any) => {
  const accountService = getAccountService(access_token);
  const getUserMetaData = await accountService.updateUserData(UserMetaData);

  return getUserMetaData;
};

export const FetchCreateUser =
  (UpdateUserReq: CreateUserReq, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetCreateAccountError({}));
        dispatch(startCreateAccountLoading({}));
        const workspaceDetails = await accountService.createuser(UpdateUserReq);
        dispatch(saveCreateAccount(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setCreateAccountError(error.getDetails()));
        } else {
          dispatch(setCreateAccountError(error));
        }
      } finally {
        dispatch(stopCreateAccountLoading({}));
      }
    };

export const FetchWorkspacesDetails =
  (access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetGetUserDetailsError({}));
        dispatch(startGetUserDetails({}));
        const workspaceDetails = await accountService.getuserDetails();
        dispatch(saveGetUserDetails(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setGetUserDetailsError(error.getDetails()));
        } else {
          dispatch(setGetUserDetailsError(error));
        }
      } finally {
        dispatch(stopGetUserDetails({}));
      }
    };




export const FetchCreateWorkSpaceReq =
  (UpdateUserReq: CreateWorkSpaceReq, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetCreateWorkspaceError({}));
        dispatch(startCreateWorkspaceDetails({}));
        const workspaceDetails = await accountService.createWorkSpace(UpdateUserReq);
        dispatch(saveCreateWorkspaceDetails(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setCreateWorkspaceError(error.getDetails()));
        } else {
          dispatch(setCreateWorkspaceError(error));
        }
      } finally {
        dispatch(stopCreateWorkspaceDetails({}));
      }
    };


export const FetchUpdateProfile =
  (formData: UpdateProfile | FormData, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetUpdateProfileError({}));
        dispatch(startUpdateProfileLoading({}));
        const workspaceDetails = await accountService.updateProfile(formData);
        dispatch(saveUpdateProfile(workspaceDetails));
      } catch (error: any) {
        dispatch(setUpdateProfileError(error));
      } finally {
        dispatch(stopUpdateProfileLoading({}));
      }
    };


export const FetchDeleteProfile =
  (deleteProfileData: DeleteProfile, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetDeleteProfileError({}));
        dispatch(startDeleteProfileLoading({}));
        const workspaceDetails = await accountService.deleteProfile(deleteProfileData);
        dispatch(saveDeleteProfile(workspaceDetails));
      } catch (error: any) {
        dispatch(setDeleteProfileError(error));
      } finally {
        dispatch(stopDeleteProfileLoading({}));
      }
    };

export const FetchGetAnalytics =
  (workspaceId: any, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetGetAnalyticsError({}));
        dispatch(startGetAnalyticsLoading({}));
        const workspaceDetails = await accountService.getAnalytics(workspaceId);
        dispatch(saveGetAnalytics(workspaceDetails));
      } catch (error: any) {
        dispatch(setGetAnalyticsError(error));
      } finally {
        dispatch(stopGetAnalyticsLoading({}));
      }
    }

export const FetchGetDemoAnalytics =
  (demoId: any, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        // dispatch(resetGetAnalyticsError({}));
        dispatch(getDemoAnalyticsLoading({}));
        const workspaceDetails = await accountService.getDemoAnalytics(demoId);
        dispatch(saveGetDemoAnalyticsData(workspaceDetails));
      } catch (error: any) {
        dispatch(setGetAnalyticsError(error));
      }
    }

export const FetchGetAnalyticsTableData = (
  workspaceId: any,
  access_token: string,
  page: number = 1,
  pageSize: number = 5
): ThunkAction<void, RootState, unknown, AnyAction> =>
  async (dispatch) => {
    try {
      const accountService = getAccountService(access_token);
      dispatch(resetGetAnalyticsTableDataError({}));
      dispatch(startGetAnalyticsTableDataLoading({}));

      // Pass pagination parameters to the service method
      const workspaceDetails = await accountService.getAnalyticsTableData(
        workspaceId,
        page,
        pageSize
      );

      dispatch(saveGetAnalyticsTableData(workspaceDetails));
    } catch (error: any) {
      dispatch(setGetAnalyticsTableDataError(error));
    } finally {
      dispatch(stopGetAnalyticsTableDataLoading({}));
    }
  }

export const FetchGetGraphData =
  (id: string, startDate: string, endDate: string, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetGetGraphDataError({}));
        dispatch(startGetGraphDataLoading({}));
        const workspaceDetails = await accountService.getGraphData(id, startDate, endDate);
        dispatch(saveGetGraphData(workspaceDetails));
      } catch (error: any) {
        dispatch(setGetGraphDataError(error));
      } finally {
        dispatch(stopGetGraphDataLoading({}));
      }
    }

export const sendInvitationData = async (inviteToken: string, invitationId: string, access_token: string) => {
  try {
    const accountService = getAccountService(access_token);
    const response = await accountService.sendInvite(inviteToken, invitationId);

    return response;
  } catch (error: any) {
    console.error("Error failed", error);
    throw error;
  }
}

