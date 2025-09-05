// reducer.ts

import { ErrorDetails } from '@api-sdk';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { reset } from 'canvas-confetti';
import { start } from 'repl';


interface AccountState {
  chapterUpdateError?: ErrorDetails;
  chapterUpdateloading: boolean;
  chapterUpdateResponse?: any;
  generateAudioError?: ErrorDetails;
  generateAudioLoading: boolean;
  generateAudioResponse?: any;
  updateCoordsError?: ErrorDetails;
  updateCoordsLoading: boolean;
  updateCoordsResponse?: any;
  uploadLibraryError?: ErrorDetails;
  uploadLibraryResponse?: any;
  updateLibraryLoading: boolean;
  updateBlurLoading: boolean;
  saveBlurResponse?: any;
  blurError?: ErrorDetails
  saveAudioResponse?: any;
  updateGetBlurLoading: boolean;
  saveGetBlurRegionResponse?: any;
  getBlurRegionError?: ErrorDetails;
  deleteBlurLoading: boolean;
  deleteBlurResponse?: any;
  deleteBlurError?: ErrorDetails;
}

const initialState: AccountState = {
  chapterUpdateloading: false,
  generateAudioLoading: false,
  updateCoordsLoading: false,
  updateLibraryLoading: false,
  updateBlurLoading: false,
  updateGetBlurLoading: false,
  deleteBlurLoading: false
};

export const AccountSlice = createSlice({
  initialState,
  name: 'Account',
  reducers: {

    //Update coordinates reducers
    resetUpdateCoordsError: (state, action: PayloadAction<unknown>) => {
      state.updateCoordsError = undefined;
    },
    setUpdateCoordsError: (state, action: PayloadAction<ErrorDetails>) => {
      state.updateCoordsError = action.payload;
    },
    saveUpdateCoords: (state, action: PayloadAction<any>) => {
      state.updateCoordsResponse = action.payload;
    },
    startUpdateCoordsLoading: (state, action: PayloadAction<unknown>) => {
      state.updateCoordsLoading = true;
    },
    stopUpdateCoordsLoading: (state, action: PayloadAction<unknown>) => {
      state.updateCoordsLoading = false;
    },

    // Existing chapter update reducers
    resetChapterUpdateError: (state, action: PayloadAction<unknown>) => {
      state.chapterUpdateError = undefined;
    },
    setChapterUpdateError: (state, action: PayloadAction<ErrorDetails>) => {
      state.chapterUpdateError = action.payload;
    },
    saveChapterUpdate: (state, action: PayloadAction<any>) => {
      state.chapterUpdateResponse = action.payload;
    },
    startChapterUpdateLoading: (state, action: PayloadAction<unknown>) => {
      state.chapterUpdateloading = true;
    },
    stopChapterUpdateLoading: (state, action: PayloadAction<unknown>) => {
      state.chapterUpdateloading = false;
    },

    // New audio generation reducers
    resetGenerateAudioError: (state, action: PayloadAction<unknown>) => {
      state.generateAudioError = undefined;
    },
    setGenerateAudioError: (state, action: PayloadAction<ErrorDetails>) => {
      state.generateAudioError = action.payload;
    },
    saveGenerateAudio: (state, action: PayloadAction<any>) => {
      state.generateAudioResponse = action.payload;
    },
    startGenerateAudioLoading: (state, action: PayloadAction<unknown>) => {
      state.generateAudioLoading = true;
    },
    stopGenerateAudioLoading: (state, action: PayloadAction<unknown>) => {
      state.generateAudioLoading = false;
    },

    // Uplaod library reducers
    resetUploadLibraryError: (state, action: PayloadAction<unknown>) => {
      state.uploadLibraryError = undefined;
    },
    setUploadLibraryError: (state, action: PayloadAction<ErrorDetails>) => {
      state.uploadLibraryError = action.payload;
    },
    saveUploadLibrary: (state, action: PayloadAction<any>) => {
      state.uploadLibraryResponse = action.payload;
    },
    startUplaodLibraryLoading: (state, action: PayloadAction<unknown>) => {
      state.updateLibraryLoading = true;
    },
    stopUploadLibraryLoading: (state, action: PayloadAction<unknown>) => {
      state.updateLibraryLoading = false;
    },

    //Blur Effect reducer
    startSaveBlurLoading: (state, action: PayloadAction<unknown>) => {
      state.updateBlurLoading = true;
    },
    stopSaveBlurLoading: (state, action: PayloadAction<unknown>) => {
      state.updateBlurLoading = false;
    },
    saveBlurSuccess: (state, action: PayloadAction<unknown>) => {
      state.saveBlurResponse = action.payload;
    },
    setBlurError: (state, action: PayloadAction<unknown>) => {
      state.blurError = undefined;
    },
    saveAudioData: (state, action: PayloadAction<unknown>) => {
      state.saveAudioResponse = action.payload;
    },
    resetGetBlurRegionError: (state, action: PayloadAction<unknown>) => {
      state.blurError = undefined;
    },
    startGetBlurRegionLoading: (state, action: PayloadAction<unknown>) => {
      state.updateGetBlurLoading = true;
    },
    saveGetBlurRegion: (state, action: PayloadAction<any>) => {
      state.saveGetBlurRegionResponse = action.payload;
    },
    setGetBlurRegionError: (state, action: PayloadAction<ErrorDetails>) => {
      state.getBlurRegionError = action.payload;
    },
    stopGetBlurRegionLoading: (state, action: PayloadAction<unknown>) => {
      state.updateGetBlurLoading = false;
    },

   
    startDeleteBlurLoading: (state, action: PayloadAction<unknown>) => {
      state.deleteBlurLoading = true;
    },
    stopDeleteBlurLoading: (state, action: PayloadAction<unknown>) => {
      state.deleteBlurLoading = false;
    },
    saveDeleteBlurSuccess: (state, action: PayloadAction<unknown>) => {
      state.deleteBlurResponse = action.payload;
    },
    setDeleteBlurError: (state, action: PayloadAction<ErrorDetails>) => {
      state.deleteBlurError = action.payload;
    },
    resetDeleteBlurError: (state, action: PayloadAction<unknown>) => {
      state.deleteBlurError = undefined;
    }
  },
});

export const {
  // Existing exports
  resetChapterUpdateError,
  setChapterUpdateError,
  saveChapterUpdate,
  startChapterUpdateLoading,
  stopChapterUpdateLoading,
  // New exports for audio generation
  resetGenerateAudioError,
  setGenerateAudioError,
  saveGenerateAudio,
  startGenerateAudioLoading,
  stopGenerateAudioLoading,
  // New exports for update coordinates
  resetUpdateCoordsError,
  setUpdateCoordsError,
  saveUpdateCoords,
  startUpdateCoordsLoading,
  stopUpdateCoordsLoading,
  // New exports for upload library
  resetUploadLibraryError,
  setUploadLibraryError,
  saveUploadLibrary,
  startUplaodLibraryLoading,
  stopUploadLibraryLoading,
  //Blur exports
  startSaveBlurLoading,
  stopSaveBlurLoading,
  saveBlurSuccess,
  setBlurError,
  //audio export
  saveAudioData,

  resetGetBlurRegionError,
  startGetBlurRegionLoading,
  saveGetBlurRegion,
  setGetBlurRegionError,
  stopGetBlurRegionLoading,

  startDeleteBlurLoading,
  stopDeleteBlurLoading,
  saveDeleteBlurSuccess,
  setDeleteBlurError,
  resetDeleteBlurError



} = AccountSlice.actions;

export default AccountSlice.reducer;