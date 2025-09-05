/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * @author <Omkar Gaikwad>
 * @description Account Reducer
 * @copyright Ashok d
 */

import { ErrorDetails } from '@api-sdk';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AcountState {
  createAccountError?: ErrorDetails;
  createAccountloading: boolean;
  createAccountResponse?: any;
  getUserDetailsError?: ErrorDetails;
  getUserDetailsloading: boolean;
  getUserDetailsResponse?: any;
  createWorkspaceError?: ErrorDetails;
  createWorkspaceloading: boolean;
  createWorkspaceResponse?: any;
  inviteUserError?: ErrorDetails;
  inviteUserloading: boolean;
  inviteUserResponse?: any;
  makeWorkspaceDefaultError?: ErrorDetails;
  makeWorkspaceDefaultloading: boolean;
  makeWorkspaceDefaultResponse?: any;
  updateProfileError?: ErrorDetails;
  updateProfileloading: boolean;
  updateProfileResponse?: any;

  deleteProfileError?: ErrorDetails;
  deleteProfileResponse?: any;
  deleteProfileLoading: boolean;

  addRoleError?: ErrorDetails;
  addRoleResponse?: any;
  addRoleLoading: boolean;
  getAnalyticsError?: ErrorDetails;
  getAnalyticsResponse?: any;
  getAnalyticsLoading: boolean;
  getAnalyticsTableDataError?: ErrorDetails;
  getAnalyticsTableDataResponse?: any;
  getAnalyticsTableDataLoading: boolean;
  getGraphDataError?: ErrorDetails;
  getGraphDataResponse?: any;
  getGraphDataLoading: boolean;
  getDemoAnalyticsLoading: boolean;
  getDemoAnalyticsResponse?: any;
  getDemoAnalyticsError?: ErrorDetails;
}

const initialState: AcountState = {
  createAccountloading: false,
  getUserDetailsloading: false,
  createWorkspaceloading: false,
  inviteUserloading: false,
  makeWorkspaceDefaultloading: false,
  updateProfileloading: false,
  deleteProfileLoading: false,
  addRoleLoading: false,
  getAnalyticsLoading: false,
  getAnalyticsTableDataLoading: false,
  getGraphDataLoading: false,
  getDemoAnalyticsLoading: false
};

export const AcountSlice = createSlice({
  initialState,
  name: 'Account',
  reducers: {
    resetCreateAccountError: (state, action: PayloadAction<unknown>) => {
      state.createAccountError = undefined;
    },
    setCreateAccountError: (state, action: PayloadAction<ErrorDetails>) => {
      state.createAccountError = action.payload;
    },
    saveCreateAccount: (state, action: PayloadAction<any>) => {
      state.createAccountResponse = action.payload;
    },
    startCreateAccountLoading: (state, action: PayloadAction<unknown>) => {
      state.createAccountloading = true;
    },
    stopCreateAccountLoading: (state, action: PayloadAction<unknown>) => {
      state.createAccountloading = false;
    },

    resetGetUserDetailsError: (state, action: PayloadAction<unknown>) => {
      state.getUserDetailsError = undefined;
    },
    setGetUserDetailsError: (state, action: PayloadAction<ErrorDetails>) => {
      state.getUserDetailsError = action.payload;
    },
    saveGetUserDetails: (state, action: PayloadAction<any>) => {
      state.getUserDetailsResponse = action.payload;
    },
    startGetUserDetails: (state, action: PayloadAction<unknown>) => {
      state.getUserDetailsloading = true;
    },
    stopGetUserDetails: (state, action: PayloadAction<unknown>) => {
      state.getUserDetailsloading = false;
    },


    resetCreateWorkspaceError: (state, action: PayloadAction<unknown>) => {
      state.createWorkspaceError = undefined;
    },
    setCreateWorkspaceError: (state, action: PayloadAction<ErrorDetails>) => {
      state.createWorkspaceError = action.payload;
    },
    saveCreateWorkspaceDetails: (state, action: PayloadAction<any>) => {
      state.createWorkspaceResponse = action.payload;
    },
    startCreateWorkspaceDetails: (state, action: PayloadAction<unknown>) => {
      state.createWorkspaceloading = true;
    },
    stopCreateWorkspaceDetails: (state, action: PayloadAction<unknown>) => {
      state.createWorkspaceloading = false;
    },

    resetInviteUserError: (state, action: PayloadAction<unknown>) => {
      state.inviteUserError = undefined;
    },
    setInviteUserError: (state, action: PayloadAction<ErrorDetails>) => {
      state.inviteUserError = action.payload;
    },
    saveInviteUser: (state, action: PayloadAction<any>) => {
      state.inviteUserResponse = action.payload;
    },
    startInviteUserLoading: (state, action: PayloadAction<unknown>) => {
      state.inviteUserloading = true;
    },
    stopInviteUserLoading: (state, action: PayloadAction<unknown>) => {
      state.inviteUserloading = false;
    },

    resetMakeWorkspaceDefaultError: (state, action: PayloadAction<unknown>) => {
      state.makeWorkspaceDefaultError = undefined;
    },
    setMakeWorkspaceDefaultError: (state, action: PayloadAction<ErrorDetails>) => {
      state.makeWorkspaceDefaultError = action.payload;
    },
    saveMakeWorkspaceDefault: (state, action: PayloadAction<any>) => {
      state.makeWorkspaceDefaultResponse = action.payload;
    },
    startMakeWorkspaceDefaultLoading: (state, action: PayloadAction<unknown>) => {
      state.makeWorkspaceDefaultloading = true;
    },
    stopMakeWorkspaceDefaultLoading: (state, action: PayloadAction<unknown>) => {
      state.makeWorkspaceDefaultloading = false;
    },


    resetUpdateProfileError: (state, action: PayloadAction<unknown>) => {
      state.updateProfileError = undefined;
    },
    setUpdateProfileError: (state, action: PayloadAction<ErrorDetails>) => {
      state.updateProfileError = action.payload;
    },
    saveUpdateProfile: (state, action: PayloadAction<any>) => {
      state.updateProfileResponse = action.payload;
    },
    startUpdateProfileLoading: (state, action: PayloadAction<unknown>) => {
      state.updateProfileloading = true;
    },
    stopUpdateProfileLoading: (state, action: PayloadAction<unknown>) => {
      state.updateProfileloading = false;
    },



    //delete 
    resetDeleteProfileError: (state, action: PayloadAction<unknown>) => {
      state.deleteProfileError = undefined;
    },
    setDeleteProfileError: (state, action: PayloadAction<ErrorDetails>) => {
      state.deleteProfileError = action.payload;
    },
    saveDeleteProfile: (state, action: PayloadAction<any>) => {
      state.deleteProfileResponse = action.payload;
    },

    startDeleteProfileLoading: (state, action: PayloadAction<unknown>) => {
      state.deleteProfileLoading = true;
    },
    stopDeleteProfileLoading: (state, action: PayloadAction<unknown>) => {
      state.deleteProfileLoading = false;
    },



    resetAddRoleError: (state, action: PayloadAction<unknown>) => {
      state.addRoleError = undefined;
    },
    setAddRoleError: (state, action: PayloadAction<ErrorDetails>) => {
      state.addRoleError = action.payload;
    },
    saveAddRole: (state, action: PayloadAction<any>) => {
      state.addRoleResponse = action.payload;
    },
    startAddRoleLoading: (state, action: PayloadAction<unknown>) => {
      state.addRoleLoading = true;
    },
    stopAddRoleLoading: (state, action: PayloadAction<unknown>) => {
      state.addRoleLoading = false;
    },

    resetGetAnalyticsError: (state, action: PayloadAction<unknown>) => {
      state.getAnalyticsError = undefined;
    },
    setGetAnalyticsError: (state, action: PayloadAction<ErrorDetails>) => {
      state.getAnalyticsError = action.payload;
    },
    saveGetAnalytics: (state, action: PayloadAction<any>) => {
      state.getAnalyticsResponse = action.payload;
    },
    startGetAnalyticsLoading: (state, action: PayloadAction<unknown>) => {
      state.getAnalyticsLoading = true;
    },
    stopGetAnalyticsLoading: (state, action: PayloadAction<unknown>) => {
      state.getAnalyticsLoading = false;
    },

    resetGetAnalyticsTableDataError: (state, action: PayloadAction<unknown>) => {
      state.getAnalyticsTableDataError = undefined;
    },
    setGetAnalyticsTableDataError: (state, action: PayloadAction<ErrorDetails>) => {
      state.getAnalyticsTableDataError = action.payload;
    },
    saveGetAnalyticsTableData: (state, action: PayloadAction<any>) => {
      state.getAnalyticsTableDataResponse = action.payload;
    },
    startGetAnalyticsTableDataLoading: (state, action: PayloadAction<unknown>) => {
      state.getAnalyticsTableDataLoading = true;
    },
    stopGetAnalyticsTableDataLoading: (state, action: PayloadAction<unknown>) => {
      state.getAnalyticsTableDataLoading = false;
    },

    resetGetGraphDataError: (state, action: PayloadAction<unknown>) => {
      state.getGraphDataError = undefined;
    },
    setGetGraphDataError: (state, action: PayloadAction<ErrorDetails>) => {
      state.getGraphDataError = action.payload;
    },
    saveGetGraphData: (state, action: PayloadAction<any>) => {
      state.getGraphDataResponse = action.payload;
    },
    startGetGraphDataLoading: (state, action: PayloadAction<unknown>) => {
      state.getGraphDataLoading = true;
    },
    stopGetGraphDataLoading: (state, action: PayloadAction<unknown>) => {
      state.getGraphDataLoading = false;
    },
    getDemoAnalyticsLoading: (state, action: PayloadAction<unknown>) => {
      state.getDemoAnalyticsLoading = true;
    },
    saveGetDemoAnalyticsData: (state, action: PayloadAction<any>) => {
      state.getDemoAnalyticsResponse = action.payload;
    },
  },
});

export const {
  resetAddRoleError,
  setAddRoleError,
  saveAddRole,
  startAddRoleLoading,
  stopAddRoleLoading,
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
  resetCreateWorkspaceError,
  setCreateWorkspaceError,
  saveCreateWorkspaceDetails,
  startCreateWorkspaceDetails,
  stopCreateWorkspaceDetails,
  resetGetUserDetailsError,
  setGetUserDetailsError,
  saveGetUserDetails,
  startGetUserDetails,
  stopGetUserDetails,
  resetCreateAccountError,
  setCreateAccountError,
  saveCreateAccount,
  startCreateAccountLoading,
  stopCreateAccountLoading,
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

} = AcountSlice.actions;

export default AcountSlice.reducer;

