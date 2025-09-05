/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * @author <Omkar Gaikwad>
 * @description Account Reducer
 * @copyright Ashok d
 */

import { ErrorDetails } from '@api-sdk';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AcountState {
  demoListError?: ErrorDetails;
  demoListloading: boolean;
  demoListResponse?: any;
  sharedDemoListResponse?: any;
  sharedDemoListloading: boolean; 
  sharedDemoListError?: ErrorDetails;
  deleteDemoResponse?: any;
  deleteDemoLoading: boolean;
  deleteDemoError?: ErrorDetails;
  getDemoStepResponse?: any;
  getDemoStepLoading: boolean;
  getDemoStepError?: ErrorDetails;
  updateDemoNameCatagaryError?: ErrorDetails;
  updateDemoNameCatagaryloading: boolean;
  updateDemoNameCatagaryResponse?: any
  moveDemoError?: ErrorDetails;
  moveDemoloading: boolean;
  moveDemoResponse?: any;
  duplicateDemoError?: ErrorDetails;
  duplicateDemoloading: boolean;
  duplicateDemoResponse?: any;
  demoByStepError?: ErrorDetails;
  demoByStepLoading: boolean;
  demoByStepResponse?: any;
  moveDemoInFolderError?: ErrorDetails;
  moveDemoInFolderLoading: boolean;
  moveDemoInFolderResponse?: any;
  getSharedDemoByStepError?: ErrorDetails;
  getSharedDemoByStepLoading: boolean;
  getSharedDemoByStepResponse?: any;
  replaceDemoStepImageError?: ErrorDetails;
  replaceDemoStepImageLoading: boolean;
  replaceDemoStepImageResponse?: any;
  duplicateImageError?: ErrorDetails;
  duplicateImageLoading: boolean;
  duplicateImageResponse?: any;
  deleteImageError?: ErrorDetails;
  deleteImageLoading: boolean;
  deleteImageResponse?: any;
  getImportHappyDemoError?: ErrorDetails;
  getImportHappyDemoLoading: boolean;
  getImportHappyDemoResponse?: any;
}

const initialState: AcountState = {
  demoListloading: false,
  sharedDemoListloading: false,
  deleteDemoLoading: false,
  getDemoStepLoading: false,
  updateDemoNameCatagaryloading: false,
  moveDemoloading: false,
  duplicateDemoloading: false,
  demoByStepLoading: false,
  moveDemoInFolderLoading: false,
  getSharedDemoByStepLoading: false,
  replaceDemoStepImageLoading: false,
  duplicateImageLoading: false,
  deleteImageLoading: false,
  getImportHappyDemoLoading: false
};

export const AcountSlice = createSlice({
  initialState,
  name: 'Account',
  reducers: {
    resetDemoListError: (state, action: PayloadAction<unknown>) => {
      state.demoListError = undefined;
    },
    setDemoListError: (state, action: PayloadAction<ErrorDetails>) => {
      state.demoListError = action.payload;
    },



    saveDemoList: (state, action: PayloadAction<any>) => {
      state.demoListResponse = action.payload;
    },
    startDemoListLoading: (state, action: PayloadAction<unknown>) => {
      state.demoListloading = true;
    },
    stopDemoListLoading: (state, action: PayloadAction<unknown>) => {
      state.demoListloading = false;
    },

    //----------------------------------Shared Demo----------------------------------

    saveSharedDemoList: (state, action: PayloadAction<any>) => {
      state.sharedDemoListResponse = action.payload;
    },
    startSharedDemoListLoading: (state, action: PayloadAction<unknown>) => {
      state.sharedDemoListloading = true;
    },
    stopSharedDemoListLoading: (state, action: PayloadAction<unknown>) => {
      state.sharedDemoListloading = false;
    },





    resetDeleteDemoError: (state, action: PayloadAction<unknown>) => {
      state.deleteDemoError = undefined;
    },
    setDeleteDemoError: (state, action: PayloadAction<ErrorDetails>) => {
      state.deleteDemoError = action.payload;
    },
    saveDeleteDemo: (state, action: PayloadAction<any>) => {
      state.deleteDemoResponse = action.payload;
    },
    startDeleteDemoLoading: (state, action: PayloadAction<unknown>) => {
      state.deleteDemoLoading = true;
    },
    stopDeleteDemoLoading: (state, action: PayloadAction<unknown>) => {
      state.deleteDemoLoading = false;
    },

    resetGetDemoStepError: (state, action: PayloadAction<unknown>) => {
      state.getDemoStepError = undefined;
    },
    setGetDemoStepError: (state, action: PayloadAction<ErrorDetails>) => {
      state.getDemoStepError = action.payload;
    },
    saveGetDemoStep: (state, action: PayloadAction<any>) => {
      state.getDemoStepResponse = action.payload;
    },
    startGetDemoStepLoading: (state, action: PayloadAction<unknown>) => {
      state.getDemoStepLoading = true;
    },
    stopGetDemoStepLoading: (state, action: PayloadAction<unknown>) => {
      state.getDemoStepLoading = false;
    },

    resetUpdateDemoNameCatagaryError: (state, action: PayloadAction<unknown>) => {
      state.updateDemoNameCatagaryError = undefined;
    },
    setUpdateDemoNameCatagaryError: (state, action: PayloadAction<ErrorDetails>) => {
      state.updateDemoNameCatagaryError = action.payload;
    },
    saveUpdateDemoNameCatagary: (state, action: PayloadAction<any>) => {
      state.updateDemoNameCatagaryResponse = action.payload;
    },
    startUpdateDemoNameCatagaryLoading: (state, action: PayloadAction<unknown>) => {
      state.updateDemoNameCatagaryloading = true;
    },
    stopUpdateDemoNameCatagaryLoading: (state, action: PayloadAction<unknown>) => {
      state.updateDemoNameCatagaryloading = false;
    },


    resetMoveDemoError: (state, action: PayloadAction<unknown>) => {
      state.moveDemoError = undefined;
    },
    setMoveDemoError: (state, action: PayloadAction<ErrorDetails>) => {
      state.moveDemoError = action.payload;
    },
    saveMoveDemo: (state, action: PayloadAction<any>) => {
      state.moveDemoResponse = action.payload;
    },
    startMoveDemoLoading: (state, action: PayloadAction<unknown>) => {
      state.moveDemoloading = true;
    },
    stopMoveDemoLoading: (state, action: PayloadAction<unknown>) => {
      state.moveDemoloading = false;
    },

    resetDuplicateDemoError: (state, action: PayloadAction<unknown>) => {
      state.duplicateDemoError = undefined;
    },
    setDuplicateDemoError: (state, action: PayloadAction<ErrorDetails>) => {
      state.duplicateDemoError = action.payload;
    },
    saveDuplicateDemo: (state, action: PayloadAction<any>) => {
      state.duplicateDemoResponse = action.payload;
    },
    startDuplicateDemoLoading: (state, action: PayloadAction<unknown>) => {
      state.duplicateDemoloading = true;
    },
    stopDuplicateDemoLoading: (state, action: PayloadAction<unknown>) => {
      state.duplicateDemoloading = false;
    },

    resetDemoByStepError: (state, action: PayloadAction<unknown>) => {
      state.demoByStepError = undefined;
    },
    setDemoByStepError: (state, action: PayloadAction<ErrorDetails>) => {
      state.demoByStepError = action.payload;
    },
    saveDemoByStep: (state, action: PayloadAction<any>) => {
      state.demoByStepResponse = action.payload;
    },
    startDemoByStepLoading: (state, action: PayloadAction<unknown>) => {
      state.demoByStepLoading = true;
    },
    stopDemoByStepLoading: (state, action: PayloadAction<unknown>) => {
      state.demoByStepLoading = false;
    },

    resetMoveDemoInFolderError: (state, action: PayloadAction<unknown>) => {
      state.moveDemoInFolderError = undefined;
    },
    setMoveDemoInFolderError: (state, action: PayloadAction<ErrorDetails>) => {
      state.moveDemoInFolderError = action.payload;
    },
    saveMoveDemoInFolder: (state, action: PayloadAction<any>) => {
      state.moveDemoInFolderResponse = action.payload;
    },
    startMoveDemoInFolderLoading: (state, action: PayloadAction<unknown>) => {
      state.moveDemoInFolderLoading = true;
    },
    stopMoveDemoInFolderLoading: (state, action: PayloadAction<unknown>) => {
      state.moveDemoInFolderLoading = false;
    },

    resetGetSharedDemoByStepError: (state, action: PayloadAction<unknown>) => {
      state.getSharedDemoByStepError = undefined;
    },
    setGetSharedDemoByStepError: (state, action: PayloadAction<ErrorDetails>) => {
      state.getSharedDemoByStepError = action.payload;
    },
    saveGetSharedDemoByStep: (state, action: PayloadAction<any>) => {
      state.getSharedDemoByStepResponse = action.payload;
    },
    startGetSharedDemoByStepLoading: (state, action: PayloadAction<unknown>) => {
      state.getSharedDemoByStepLoading = true;
    },
    stopGetSharedDemoByStepLoading: (state, action: PayloadAction<unknown>) => {
      state.getSharedDemoByStepLoading = false;
    },

    resetReplaceDemoStepImageError: (state, action: PayloadAction<unknown>) => {
      state.replaceDemoStepImageError = undefined;
    },
    setReplaceDemoStepImageError: (state, action: PayloadAction<ErrorDetails>) => {
      state.replaceDemoStepImageError = action.payload;
    },
    saveReplaceDemoStepImage: (state, action: PayloadAction<any>) => {
      state.replaceDemoStepImageResponse = action.payload;
    },
    startReplaceDemoStepImageLoading: (state, action: PayloadAction<unknown>) => {
      state.replaceDemoStepImageLoading = true;
    },
    stopReplaceDemoStepImageLoading: (state, action: PayloadAction<unknown>) => {
      state.replaceDemoStepImageLoading = false;
    },

    resetDuplicateImageError: (state, action: PayloadAction<unknown>) => {
      state.duplicateImageError = undefined;
    },
    setDuplicateImageError: (state, action: PayloadAction<ErrorDetails>) => {
      state.duplicateImageError = action.payload;
    },
    saveDuplicateImage: (state, action: PayloadAction<any>) => {
      state.duplicateImageResponse = action.payload;
    },
    startDuplicateImageLoading: (state, action: PayloadAction<unknown>) => {
      state.duplicateImageLoading = true;
    },
    stopDuplicateImageLoading: (state, action: PayloadAction<unknown>) => {
      state.duplicateImageLoading = false;
    },

    resetDeleteImageError: (state, action: PayloadAction<unknown>) => {
      state.deleteImageError = undefined;
    },
    setDeleteImageError: (state, action: PayloadAction<ErrorDetails>) => {
      state.deleteImageError = action.payload;
    },
    saveDeleteImage: (state, action: PayloadAction<any>) => {
      state.deleteImageResponse = action.payload;
    },
    startDeleteImageLoading: (state, action: PayloadAction<unknown>) => {
      state.deleteImageLoading = true;
    },
    stopDeleteImageLoading: (state, action: PayloadAction<unknown>) => {
      state.deleteImageLoading = false;
    },

    resetGetImportHappyDemoError: (state, action: PayloadAction<unknown>) => {
      state.getImportHappyDemoError = undefined;
    },
    setGetImportHappyDemoError: (state, action: PayloadAction<ErrorDetails>) => {
      state.getImportHappyDemoError = action.payload;
    },
    saveGetImportHappyDemo: (state, action: PayloadAction<any>) => {
      state.getImportHappyDemoResponse = action.payload;
    },
    startGetImportHappyDemoLoading: (state, action: PayloadAction<unknown>) => {
      state.getImportHappyDemoLoading = true;
    },
    stopGetImportHappyDemoLoading: (state, action: PayloadAction<unknown>) => {
      state.getImportHappyDemoLoading = false;
    },
  },
});

export const {
  resetDemoListError,
  setDemoListError,
  saveDemoList,
  startDemoListLoading,
  stopDemoListLoading,
  resetDeleteDemoError,
  setDeleteDemoError,
  saveDeleteDemo,
  startDeleteDemoLoading,
  stopDeleteDemoLoading,
saveSharedDemoList,
  startSharedDemoListLoading,
  stopSharedDemoListLoading,
  resetGetDemoStepError,
  setGetDemoStepError,
  saveGetDemoStep,
  startGetDemoStepLoading,
  stopGetDemoStepLoading,
  resetUpdateDemoNameCatagaryError,
  setUpdateDemoNameCatagaryError,
  saveUpdateDemoNameCatagary,
  startUpdateDemoNameCatagaryLoading,
  stopUpdateDemoNameCatagaryLoading,
  resetMoveDemoError,
  setMoveDemoError,
  saveMoveDemo,
  startMoveDemoLoading,
  stopMoveDemoLoading,
  resetDuplicateDemoError,
  setDuplicateDemoError,
  saveDuplicateDemo,
  startDuplicateDemoLoading,
  stopDuplicateDemoLoading,
  resetDemoByStepError,
  setDemoByStepError,
  saveDemoByStep,
  startDemoByStepLoading,
  stopDemoByStepLoading,
  resetMoveDemoInFolderError,
  setMoveDemoInFolderError,
  saveMoveDemoInFolder,
  startMoveDemoInFolderLoading,
  stopMoveDemoInFolderLoading,
  resetGetSharedDemoByStepError,
  setGetSharedDemoByStepError,
  saveGetSharedDemoByStep,
  startGetSharedDemoByStepLoading,
  stopGetSharedDemoByStepLoading,
  resetReplaceDemoStepImageError,
  setReplaceDemoStepImageError,
  saveReplaceDemoStepImage,
  startReplaceDemoStepImageLoading,
  stopReplaceDemoStepImageLoading,
  resetDuplicateImageError,
  setDuplicateImageError,
  saveDuplicateImage,
  startDuplicateImageLoading,
  stopDuplicateImageLoading,
  resetDeleteImageError,
  setDeleteImageError,
  saveDeleteImage,
  startDeleteImageLoading,
  stopDeleteImageLoading,
  resetGetImportHappyDemoError,
  setGetImportHappyDemoError,
  saveGetImportHappyDemo,
  startGetImportHappyDemoLoading,
  stopGetImportHappyDemoLoading
} = AcountSlice.actions;

export default AcountSlice.reducer;
