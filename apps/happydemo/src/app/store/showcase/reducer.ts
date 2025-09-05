/**
 * @author <Ashok>
 * @description Contact Reducer
 */

import {ErrorDetails, } from '@api-sdk';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UserProfileState {
  allShowCaseErrorDetails?: ErrorDetails;
  allShowCaseLoading: boolean;
  allShowCaseResponse?:any;
  createShowCaseError?:ErrorDetails;
  createShowCaseLoading:boolean;
  createShowCaseResponse?:any;
  deleteShowCaseError?:ErrorDetails;
  deleteShowCaseLoading:boolean;
  deleteShowCaseResponse?:any;
  renameShowCaseError?:ErrorDetails;
  renameShowCaseLoading:boolean;
  renameShowCaseResponse?:any;
  moveShowcaseError?:ErrorDetails;
  moveShowcaseLoading:boolean;
  moveShowcaseResponse?:any;
  getShowcaseDetailsError?:ErrorDetails;
  getShowcaseDetailsLoading:boolean;
  getShowcaseDetailsResponse?:any;
  getAllDemoDetailsError?:ErrorDetails;
  getAllDemoDetailsLoading:boolean;
  getAllDemoDetailsResponse?:any;
  addDemoToShowcaseError?:ErrorDetails;
  addDemoToShowcaseLoading:boolean;
  addDemoToShowcaseResponse?:any;
  deleteShowcaseDemoError?:ErrorDetails;
  deleteShowcaseDemoLoading:boolean;
  deleteShowcaseDemoResponse?:any;
}

const initialState: UserProfileState = {
  allShowCaseLoading: false,
  createShowCaseLoading:false,
  deleteShowCaseLoading: false,
  renameShowCaseLoading: false,
  moveShowcaseLoading: false,
  getShowcaseDetailsLoading: false,
  getAllDemoDetailsLoading: false,
  addDemoToShowcaseLoading: false,
  deleteShowcaseDemoLoading: false,
};

export const userProfileSlice = createSlice({
  initialState,
  name: 'contact',
  reducers: {
    resetAllShowCaseError: (state, action: PayloadAction<unknown>) => {
      state.allShowCaseErrorDetails = undefined;
    },
    setAllShowCaseError: (state, action: PayloadAction<ErrorDetails>) => {
      state.allShowCaseErrorDetails = action.payload;
    },
    saveAllShowCase: (state, action: PayloadAction<any>) => {
      state.allShowCaseResponse = action.payload;
    },
    startAllShowCaseLoading: (state, action: PayloadAction<unknown>) => {
      state.allShowCaseLoading = true;
    },
    stopAllShowCaseLoading: (state, action: PayloadAction<unknown>) => {
      state.allShowCaseLoading = false;
    },

    resetCreateShowCaseError: (state, action: PayloadAction<unknown>) => {
      state.createShowCaseError = undefined;
    },
    setCreateShowCaseError: (state, action: PayloadAction<ErrorDetails>) => {
      state.createShowCaseError = action.payload;
    },
    saveCreateShowCase: (state, action: PayloadAction<any>) => {
      state.createShowCaseResponse = action.payload;
    },
    startCreateShowCaseLoading: (state, action: PayloadAction<unknown>) => {
      state.createShowCaseLoading = true;
    },
    stopCreateShowCaseLoading: (state, action: PayloadAction<unknown>) => {
      state.createShowCaseLoading = false;
    },

    resetDeleteShowCaseError: (state, action: PayloadAction<unknown>) => {
      state.deleteShowCaseError = undefined;
    },
    setDeleteShowCaseError: (state, action: PayloadAction<ErrorDetails>) => {
      state.deleteShowCaseError = action.payload;
    },
    saveDeleteShowCase: (state, action: PayloadAction<any>) => {
      state.deleteShowCaseResponse = action.payload;
    },
    startDeleteShowCaseLoading: (state, action: PayloadAction<unknown>) => {
      state.deleteShowCaseLoading = true;
    },
    stopDeleteShowCaseLoading: (state, action: PayloadAction<unknown>) => {
      state.deleteShowCaseLoading = false;
    },

    resetRenameShowCaseError: (state, action: PayloadAction<unknown>) => {
      state.renameShowCaseError = undefined;
    },
    setRenameShowCaseError: (state, action: PayloadAction<ErrorDetails>) => {
      state.renameShowCaseError = action.payload;
    },
    saveRenameShowCase: (state, action: PayloadAction<any>) => {
      state.renameShowCaseResponse = action.payload;
    },
    startRenameShowCaseLoading: (state, action: PayloadAction<unknown>) => {
      state.renameShowCaseLoading = true;
    },
    stopRenameShowCaseLoading: (state, action: PayloadAction<unknown>) => {
      state.renameShowCaseLoading = false;
    },

    resetMoveShowcaseError: (state, action: PayloadAction<unknown>) => {
      state.moveShowcaseError = undefined;
    },
    setMoveShowcaseError: (state, action: PayloadAction<ErrorDetails>) => {
      state.moveShowcaseError = action.payload;
    },
    saveMoveShowcase: (state, action: PayloadAction<any>) => {
      state.moveShowcaseResponse = action.payload;
    },
    startMoveShowcaseLoading: (state, action: PayloadAction<unknown>) => {
      state.moveShowcaseLoading = true;
    },
    stopMoveShowcaseLoading: (state, action: PayloadAction<unknown>) => {
      state.moveShowcaseLoading = false;
    },

    resetGetShowcaseDetailsError: (state, action: PayloadAction<unknown>) => {
      state.getShowcaseDetailsError = undefined;
    },
    setGetShowcaseDetailsError: (state, action: PayloadAction<ErrorDetails>) => {
      state.getShowcaseDetailsError = action.payload;
    },
    saveGetShowcaseDetails: (state, action: PayloadAction<any>) => {
      state.getShowcaseDetailsResponse = action.payload;
    },
    startGetShowcaseDetailsLoading: (state, action: PayloadAction<unknown>) => {
      state.getShowcaseDetailsLoading = true;
    },
    stopGetShowcaseDetailsLoading: (state, action: PayloadAction<unknown>) => {
      state.getShowcaseDetailsLoading = false;
    },

    resetGetAllDemoDetailsError: (state, action: PayloadAction<unknown>) => {
      state.getAllDemoDetailsError = undefined;
    },
    setGetAllDemoDetailsError: (state, action: PayloadAction<ErrorDetails>) => {
      state.getAllDemoDetailsError = action.payload;
    },
    saveGetAllDemoDetails: (state, action: PayloadAction<any>) => {
      state.getAllDemoDetailsResponse = action.payload;
    },
    startGetAllDemoDetailsLoading: (state, action: PayloadAction<unknown>) => {
      state.getAllDemoDetailsLoading = true;
    },
    stopGetAllDemoDetailsLoading: (state, action: PayloadAction<unknown>) => {
      state.getAllDemoDetailsLoading = false;
    },

    resetAddDemoToShowcaseError: (state, action: PayloadAction<unknown>) => {
      state.addDemoToShowcaseError = undefined;
    },
    setAddDemoToShowcaseError: (state, action: PayloadAction<ErrorDetails>) => {
      state.addDemoToShowcaseError = action.payload;
    },
    saveAddDemoToShowcase: (state, action: PayloadAction<any>) => {
      state.addDemoToShowcaseResponse = action.payload;
    },
    startAddDemoToShowcaseLoading: (state, action: PayloadAction<unknown>) => {
      state.addDemoToShowcaseLoading = true;
    },
    stopAddDemoToShowcaseLoading: (state, action: PayloadAction<unknown>) => {
      state.addDemoToShowcaseLoading = false;
    },

    resetDeleteShowcaseDemoError: (state, action: PayloadAction<unknown>) => {
      state.deleteShowcaseDemoError = undefined;
    },
    setDeleteShowcaseDemoError: (state, action: PayloadAction<ErrorDetails>) => {
      state.deleteShowcaseDemoError = action.payload;
    },
    saveDeleteShowcaseDemo: (state, action: PayloadAction<any>) => {
      state.deleteShowcaseDemoResponse = action.payload;
    },
    startDeleteShowcaseDemoLoading: (state, action: PayloadAction<unknown>) => {
      state.deleteShowcaseDemoLoading = true;
    },
    stopDeleteShowcaseDemoLoading: (state, action: PayloadAction<unknown>) => {
      state.deleteShowcaseDemoLoading = false;
    },
  },
});

export const {
  setAllShowCaseError,
  resetAllShowCaseError,
  startAllShowCaseLoading,
  stopAllShowCaseLoading,
  saveAllShowCase,
  resetCreateShowCaseError,
  setCreateShowCaseError,
  saveCreateShowCase,
  startCreateShowCaseLoading,
  stopCreateShowCaseLoading,
  resetDeleteShowCaseError,
  setDeleteShowCaseError,
  saveDeleteShowCase,
  startDeleteShowCaseLoading,
  stopDeleteShowCaseLoading,
  resetRenameShowCaseError,
  setRenameShowCaseError,
  saveRenameShowCase,
  startRenameShowCaseLoading,
  stopRenameShowCaseLoading,
  resetMoveShowcaseError,
  setMoveShowcaseError,
  saveMoveShowcase,
  startMoveShowcaseLoading,
  stopMoveShowcaseLoading,
  resetGetShowcaseDetailsError,
  setGetShowcaseDetailsError,
  saveGetShowcaseDetails,
  startGetShowcaseDetailsLoading,
  stopGetShowcaseDetailsLoading,
  resetGetAllDemoDetailsError,
  setGetAllDemoDetailsError,
  saveGetAllDemoDetails,
  startGetAllDemoDetailsLoading,
  stopGetAllDemoDetailsLoading,
  resetAddDemoToShowcaseError,
  setAddDemoToShowcaseError,
  saveAddDemoToShowcase,
  startAddDemoToShowcaseLoading,
  stopAddDemoToShowcaseLoading,
  resetDeleteShowcaseDemoError,
  setDeleteShowcaseDemoError,
  saveDeleteShowcaseDemo,
  startDeleteShowcaseDemoLoading,
  stopDeleteShowcaseDemoLoading,
} = userProfileSlice.actions;

export default userProfileSlice.reducer;
