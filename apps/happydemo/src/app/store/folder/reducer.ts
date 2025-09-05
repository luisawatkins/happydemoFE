/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * @author <Omkar Gaikwad>
 * @description Account Reducer
 * @copyright Ashok d
 */

import { ErrorDetails } from '@api-sdk';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AcountState {
  folderListError?: ErrorDetails;
  folderListloading: boolean;
  folderListResponse?: any;
  //shared
  sharedFolderListError?: ErrorDetails;
  sharedFolderListloading: boolean;
  sharedFolderListResponse?: any;

  sharedDemoListError?: ErrorDetails;
  sharedDemoListloading: boolean;
  sharedDemoListResponse?: any;

  //personal
  personalFolderListError?: ErrorDetails;
  personalFolderListloading: boolean;
  personalFolderListResponse?: any;

  personalDemoListError?: ErrorDetails;
  personalDemoListloading: boolean;
  personalDemoListResponse?: any;

  createFolderError?: ErrorDetails;
  createFolderloading: boolean;
  createFolderResponse?: any;
  updateFolderError?: ErrorDetails;
  updateFolderloading: boolean;
  updateFolderResponse?: any;
  folderDetailsError?: ErrorDetails;
  folderDetailsloading: boolean;
  folderDetailsResponse?: any;
  moveFolderError?: ErrorDetails;
  moveFolderloading: boolean;
  moveFolderResponse?: any;
  folderDemoDetailsError?: ErrorDetails;
  folderDemoDetailsLoading: boolean;
  folderDemoDetailsResponse?: any;
  deleteFolderError?: ErrorDetails;
  deleteFolderloading: boolean;
  deleteFolderResponse?: any;
  error?: string;
}
const initialState: AcountState = {
  folderListloading: false,
  sharedDemoListloading: false,
  personalDemoListloading: false,
  createFolderloading: false,
  updateFolderloading: false,
  folderDetailsloading: false,
  moveFolderloading: false,
  folderDemoDetailsLoading: false,
  personalFolderListloading: false,
  sharedFolderListloading: false,
  deleteFolderloading: false,
  error: undefined
};


export const AcountSlice = createSlice({
  initialState,
  name: 'Account',
  reducers: {
    resetfolderListError: (state, action: PayloadAction<unknown>) => {
      state.folderListError = undefined;
    },
    setfolderListError: (state, action: PayloadAction<ErrorDetails>) => {
      state.folderListError = action.payload;
      // state.folderListError = { message: action.payload?.message || "Something went wrong" };

    },
    savefolderList: (state, action: PayloadAction<any>) => {
      state.folderListResponse = action.payload;
    },
    startfolderListLoading: (state, action: PayloadAction<unknown>) => {
      state.folderListloading = true;
    },
    stopfolderListLoading: (state, action: PayloadAction<unknown>) => {
      state.folderListloading = false;
    },

    //new shared folder actions
    saveSharedfolderList: (state, action: PayloadAction<any>) => {
      state.sharedFolderListResponse = action.payload;
    },
    startSharedfolderListLoading: (state, action: PayloadAction<unknown>) => {
      state.sharedFolderListloading = true;
    },
    stopSharedfolderListLoading: (state, action: PayloadAction<unknown>) => {
      state.sharedFolderListloading = false;
    },
    setSharedfolderListError: (state, action: PayloadAction<ErrorDetails>) => {
      state.sharedFolderListError = action.payload;
    },

    //shared Demo
    saveSharedDemoList: (state, action: PayloadAction<any>) => {
      state.sharedDemoListResponse = action.payload;
    },
    startSharedDemoListLoading: (state, action: PayloadAction<unknown>) => {
      state.sharedDemoListloading = true;
    },
    stopSharedDemoListLoading: (state, action: PayloadAction<unknown>) => {
      state.sharedDemoListloading = false;
    },
    setSharedDemoListError: (state, action: PayloadAction<ErrorDetails>) => {
      state.sharedDemoListError = action.payload;
    },

    //personal folder
    savePersonalfolderList: (state, action: PayloadAction<any>) => {
      state.personalFolderListResponse = action.payload;
    },
    startPersonalfolderListLoading: (state, action: PayloadAction<unknown>) => {
      state.personalFolderListloading = true;
    },
    stopPersonalfolderListLoading: (state, action: PayloadAction<unknown>) => {
      state.personalFolderListloading = false;
    },
    setPersonalfolderListError: (state, action: PayloadAction<ErrorDetails>) => {
      state.personalFolderListError = action.payload;
    },

    //Personal Demo
    savePersonalDemoList: (state, action: PayloadAction<any>) => {
      state.personalDemoListResponse = action.payload;
    },
    startPersonalDemoListLoading: (state, action: PayloadAction<unknown>) => {
      state.personalDemoListloading = true;
    },
    stopPersonalDemoListLoading: (state, action: PayloadAction<unknown>) => {
      state.personalDemoListloading = false;
    },
    setPersonalDemoListError: (state, action: PayloadAction<ErrorDetails>) => {
      state.personalDemoListError = action.payload;
    },
    resetCreateFolderError: (state, action: PayloadAction<unknown>) => {
      state.createFolderError = undefined;
    },
    setCreateFolderError: (state, action: PayloadAction<ErrorDetails>) => {
      state.createFolderError = action.payload;
    },
    saveCreateFolder: (state, action: PayloadAction<any>) => {
      state.createFolderResponse = action.payload;
    },
    startCreateFolderLoading: (state, action: PayloadAction<unknown>) => {
      state.createFolderloading = true;
    },
    stopCreateFolderLoading: (state, action: PayloadAction<unknown>) => {
      state.createFolderloading = false;
    },

    resetUpdateFolderError: (state, action: PayloadAction<unknown>) => {
      state.updateFolderError = undefined;
    },
    setUpdateFolderError: (state, action: PayloadAction<ErrorDetails>) => {
      state.updateFolderError = action.payload;
    },
    saveUpdateFolder: (state, action: PayloadAction<any>) => {
      state.updateFolderResponse = action.payload;
    },
    startUpdateFolderLoading: (state, action: PayloadAction<unknown>) => {
      state.updateFolderloading = true;
    },
    stopUpdateFolderLoading: (state, action: PayloadAction<unknown>) => {
      state.updateFolderloading = false;
    },

    resetFolderDetailsError: (state, action: PayloadAction<unknown>) => {
      state.folderDetailsError = undefined;
    },
    setFolderDetailsError: (state, action: PayloadAction<ErrorDetails>) => {
      state.folderDetailsError = action.payload;
    },
    saveFolderDetails: (state, action: PayloadAction<any>) => {
      state.folderDetailsResponse = action.payload;
    },
    startFolderDetailsLoading: (state, action: PayloadAction<unknown>) => {
      state.folderDetailsloading = true;
    },
    stopFolderDetailsLoading: (state, action: PayloadAction<unknown>) => {
      state.folderDetailsloading = false;
    },

    resetMoveFolderError: (state, action: PayloadAction<unknown>) => {
      state.moveFolderError = undefined;
    },
    setMoveFolderError: (state, action: PayloadAction<ErrorDetails>) => {
      state.moveFolderError = action.payload;
    },
    saveMoveFolder: (state, action: PayloadAction<any>) => {
      state.moveFolderResponse = action.payload;
    },
    startMoveFolderLoading: (state, action: PayloadAction<unknown>) => {
      state.moveFolderloading = true;
    },
    stopMoveFolderLoading: (state, action: PayloadAction<unknown>) => {
      state.moveFolderloading = false;
    },

    resetFolderDemoDetailsError: (state, action: PayloadAction<unknown>) => {
      state.folderDemoDetailsError = undefined;
    },
    setFolderDemoDetailsError: (state, action: PayloadAction<ErrorDetails>) => {
      state.folderDemoDetailsError = action.payload;
    },
    saveFolderDemoDetails: (state, action: PayloadAction<any>) => {
      state.folderDemoDetailsResponse = action.payload;
    },
    startFolderDemoDetailsLoading: (state, action: PayloadAction<unknown>) => {
      state.folderDemoDetailsLoading = true;
    },
    stopFolderDemoDetailsLoading: (state, action: PayloadAction<unknown>) => {
      state.folderDemoDetailsLoading = false;
    },

    resetDeleteFolderError: (state, action: PayloadAction<unknown>) => {
      state.deleteFolderError = undefined;
    },
    setDeleteFolderError: (state, action: PayloadAction<ErrorDetails>) => {
      state.deleteFolderError = action.payload;
    },
    saveDeleteFolder: (state, action: PayloadAction<any>) => {
      state.deleteFolderResponse = action.payload;
    },
    startDeleteFolderLoading: (state, action: PayloadAction<unknown>) => {
      state.deleteFolderloading = true;
    },
    stopDeleteFolderLoading: (state, action: PayloadAction<unknown>) => {
      state.deleteFolderloading = false;
    },

    // saveMoveDemoInFolder: (state, action) => {
    //   const { sourceFolderId, targetFolderId } = action.payload;

    //   state.folderListResponse = state.folderListResponse?.map((folder: any) => {
    //     if (folder.id === sourceFolderId) {
    //       return { ...folder, demo_count: (folder.demo_count || 0) - 1 };
    //     }
    //     if (folder.id === targetFolderId) {
    //       return { ...folder, demo_count: (folder.demo_count || 0) + 1 };
    //     }
    //     return folder;
    //   });
    // },


    //     saveDeleteDemo: (state, action) => {
    //       const { folderId } = action.payload;

    //       state.folderListResponse = state.folderListResponse.map((folder: any) =>
    //         folder.id === folderId
    //           ? { ...folder, demo_count: (folder.demo_count || 0) - 1 }
    //           : folder
    //       );
    //     },

    //     saveDemo: (state, action) => {
    //       const { folderId } = action.payload;

    //       state.folderListResponse = state.folderListResponse.map((folder: any) =>
    //         folder.id === folderId
    //           ? { ...folder, demo_count: (folder.demo_count || 0) + 1 }
    //           : folder
    //       );
    //     },

    //     saveDemoFailure: (state, action) => {
    //   state.error = action.payload?.message || String(action.payload);
    // }


  },


});

export const {
  // saveDeleteDemo,
  // saveDemo,
  resetFolderDemoDetailsError,
  setFolderDemoDetailsError,
  saveFolderDemoDetails,
  startFolderDemoDetailsLoading,
  stopFolderDemoDetailsLoading,
  resetfolderListError,
  setfolderListError,
  savefolderList,
  startfolderListLoading,
  stopfolderListLoading,
  resetCreateFolderError,
  setCreateFolderError,
  saveCreateFolder,
  startCreateFolderLoading,
  stopCreateFolderLoading,
  resetUpdateFolderError,
  setUpdateFolderError,
  saveUpdateFolder,
  startUpdateFolderLoading,
  stopUpdateFolderLoading,
  resetFolderDetailsError,
  setFolderDetailsError,
  saveFolderDetails,
  startFolderDetailsLoading,
  stopFolderDetailsLoading,
  resetMoveFolderError,
  setMoveFolderError,
  saveMoveFolder,
  startMoveFolderLoading,
  stopMoveFolderLoading,
  resetDeleteFolderError,
  setDeleteFolderError,
  saveDeleteFolder,
  startDeleteFolderLoading,
  stopDeleteFolderLoading,
  saveSharedfolderList,
  startSharedfolderListLoading,
  stopSharedfolderListLoading,
  setSharedfolderListError,
  saveSharedDemoList,
  startSharedDemoListLoading,
  stopSharedDemoListLoading,
  setSharedDemoListError,
  savePersonalfolderList,
  startPersonalfolderListLoading,
  stopPersonalfolderListLoading,
  setPersonalfolderListError,
  savePersonalDemoList,
  startPersonalDemoListLoading,
  stopPersonalDemoListLoading,
  setPersonalDemoListError,
  // saveMoveDemoInFolder
} = AcountSlice.actions;

export default AcountSlice.reducer;
