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
  deleteDemoReq,
  UpdateDemoReq,
  MoveDemoFolderReq,
  MoveDemoInFolderReq,
  MoveDemoOutFolderReq,
  ReplaceDemoStepImageReq,
  DuplicateImageReq,
  DeleteImageReq,
} from '@api-sdk';
import {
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
} from './reducer';
import { environment } from '../../../environments/environment';
function getAccountService(accessToken: string) {
  const accountService = new AccountService(
    environment.apiServerUrl,
    accessToken
  );
  return accountService;
}

export const FetchDemoList =
  (id: any, access_token: string, page: number = 1, limit: number = 10): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetDemoListError({}));
        dispatch(startDemoListLoading({}));
        const workspaceDetails = await accountService.getDemoList(id, page, limit);
        dispatch(saveDemoList(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setDemoListError(error.getDetails()));
        } else {
          dispatch(setDemoListError(error));
        }
      } finally {
        dispatch(stopDemoListLoading({}));
      }
    };

    export const FetchDemoList1 =
  (
    id: string,
    access_token: string,
    page: number,
    limit: number,
    search: string,
    startDate?: string,
    endDate?: string
  ): ThunkAction<void, RootState, unknown, AnyAction> =>
  async (dispatch) => {
    try {
      const accountService = getAccountService(access_token);
      dispatch(resetDemoListError({}));
      dispatch(startDemoListLoading({}));

      const workspaceDetails = await accountService.getDemoList1(
        id,
        page,
        limit,
        search,
        startDate,
        endDate
      );

      dispatch(saveDemoList(workspaceDetails));
    } catch (error: any) {
      if (error instanceof ServiceException) {
        dispatch(setDemoListError(error.getDetails()));
      } else {
        dispatch(setDemoListError(error));
      }
    } finally {
      dispatch(stopDemoListLoading({}));
    }
  };
  

export const FetchDemoStep =
  (id: any, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetGetDemoStepError({}));
        dispatch(startGetDemoStepLoading({}));
        const workspaceDetails = await accountService.getDemoStep(id);
        dispatch(saveGetDemoStep(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setGetDemoStepError(error.getDetails()));
        } else {
          dispatch(setGetDemoStepError(error));
        }
      } finally {
        dispatch(stopGetDemoStepLoading({}));
      }
    };
export const FetchDeleteDemo =
  (deleteDemoReq: deleteDemoReq, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetDeleteDemoError({}));
        dispatch(startDeleteDemoLoading({}));
        const workspaceDetails = await accountService.deleteDemo(deleteDemoReq);
        dispatch(saveDeleteDemo(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setDeleteDemoError(error.getDetails()));
        } else {
          dispatch(setDeleteDemoError(error));
        }
      } finally {
        dispatch(stopDeleteDemoLoading({}));
      }
    };

export const FetchUpdateDemoReq =
  (UpdatefoldernameReq: UpdateDemoReq, id: any, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetUpdateDemoNameCatagaryError({}));
        dispatch(startUpdateDemoNameCatagaryLoading({}));
        const workspaceDetails = await accountService.updateDemoNameCatagary(UpdatefoldernameReq, id);
        dispatch(saveUpdateDemoNameCatagary(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setUpdateDemoNameCatagaryError(error.getDetails()));
        } else {
          dispatch(setUpdateDemoNameCatagaryError(error));
        }
      } finally {
        dispatch(stopUpdateDemoNameCatagaryLoading({}));
      }
    };
export const FetchMoveDemoFolderReq =
  (MoveDemoFolderReq: MoveDemoFolderReq, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetMoveDemoError({}));
        dispatch(startMoveDemoLoading({}));
        const workspaceDetails = await accountService.moveDemo(MoveDemoFolderReq);
        dispatch(saveMoveDemo(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setMoveDemoError(error.getDetails()));
        } else {
          dispatch(setMoveDemoError(error));
        }
      } finally {
        dispatch(stopMoveDemoLoading({}));
      }
    };

export const FetchDublicateDemo =
  (id: any, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetDuplicateDemoError({}));
        dispatch(startDuplicateDemoLoading({}));
        const workspaceDetails = await accountService.duplicateDemo(id);
        dispatch(saveDuplicateDemo(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setDuplicateDemoError(error.getDetails()));
        } else {
          dispatch(setDuplicateDemoError(error));
        }
      } finally {
        dispatch(stopDuplicateDemoLoading({}));
      }
    };


export const FetchDemoByStep =
  (id: any, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetDemoByStepError({}));
        dispatch(startDemoByStepLoading({}));
        const workspaceDetails = await accountService.getDemoByStep(id);
        dispatch(saveDemoByStep(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setDemoByStepError(error.getDetails()));
        } else {
          dispatch(setDemoByStepError(error));
        }
      } finally {
        dispatch(stopDemoByStepLoading({}));
      }
    };

export const FetchMoveDemoInFolder =
  (MoveDemoInFolderReq: MoveDemoInFolderReq, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetMoveDemoInFolderError({}));
        dispatch(startMoveDemoInFolderLoading({}));
        const workspaceDetails = await accountService.moveDemoInFolder(MoveDemoInFolderReq);
        dispatch(saveMoveDemoInFolder(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setMoveDemoInFolderError(error.getDetails()));
        } else {
          dispatch(setMoveDemoInFolderError(error));
        }
      } finally {
        dispatch(stopMoveDemoInFolderLoading({}));
      }
    };


export const FetchMoveDemoDefaultToFolder =
  (MoveDemoDefaultToFolderReq: MoveDemoInFolderReq, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetMoveDemoInFolderError({}));
        dispatch(startMoveDemoInFolderLoading({}));
        const workspaceDetails = await accountService.moveDemoDefaultToFolder(MoveDemoDefaultToFolderReq);
        dispatch(saveMoveDemoInFolder(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setMoveDemoInFolderError(error.getDetails()));
        } else {
          dispatch(setMoveDemoInFolderError(error));
        }
      } finally {
        dispatch(stopMoveDemoInFolderLoading({}));
      }
    };

export const moveDemoOutOfFolder =
  (moveDemoOutOfFolder: MoveDemoOutFolderReq, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetMoveDemoInFolderError({}));
        dispatch(startMoveDemoInFolderLoading({}));
        const workspaceDetails = await accountService.moveDemoOutFolder(moveDemoOutOfFolder);
        dispatch(saveMoveDemoInFolder(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setMoveDemoInFolderError(error.getDetails()));
        } else {
          dispatch(setMoveDemoInFolderError(error));
        }
      } finally {
        dispatch(stopMoveDemoInFolderLoading({}));
      }
    };



export const FetchSharedDemoByStep =
  (id: any, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetGetSharedDemoByStepError({}));
        dispatch(startGetSharedDemoByStepLoading({}));
        const workspaceDetails = await accountService.getSharedDemoByStep(id);
        console.log('workspaceDetails', workspaceDetails)
        dispatch(saveGetSharedDemoByStep(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setGetSharedDemoByStepError(error.getDetails()));
        } else {
          dispatch(setGetSharedDemoByStepError(error));
        }
      } finally {
        dispatch(stopGetSharedDemoByStepLoading({}));
      }
    };

export const FetchReplaceDemoStepImage =
  (ReplaceDemoStepImageReq: ReplaceDemoStepImageReq, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetReplaceDemoStepImageError({}));
        dispatch(startReplaceDemoStepImageLoading({}));
        const workspaceDetails = await accountService.replaceDemoStepImage(ReplaceDemoStepImageReq);
        dispatch(saveReplaceDemoStepImage(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setReplaceDemoStepImageError(error.getDetails()));
        } else {
          dispatch(setReplaceDemoStepImageError(error));
        }
      } finally {
        dispatch(stopReplaceDemoStepImageLoading({}));
      }
    };

export const FetchDuplicateImage =
  (DuplicateImageReq: DuplicateImageReq, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetDuplicateImageError({}));
        dispatch(startDuplicateImageLoading({}));
        const workspaceDetails = await accountService.duplicateImage(DuplicateImageReq);
        dispatch(saveDuplicateImage(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setDuplicateImageError(error.getDetails()));
        } else {
          dispatch(setDuplicateImageError(error));
        }
      } finally {
        dispatch(stopDuplicateImageLoading({}));
      }
    };

export const FetchDeleteImage =
  (DeleteImageReq: DeleteImageReq, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetDeleteImageError({}));
        dispatch(startDeleteImageLoading({}));
        const workspaceDetails = await accountService.deleteImage(DeleteImageReq);
        dispatch(saveDeleteImage(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setDeleteImageError(error.getDetails()));
        } else {
          dispatch(setDeleteImageError(error));
        }
      } finally {
        dispatch(stopDeleteImageLoading({}));
      }
    };

export const FetchGetImportHappyDemo =
  (id: any, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetGetImportHappyDemoError({}));
        dispatch(startGetImportHappyDemoLoading({}));
        const workspaceDetails = await accountService.getImportHappyDemo(id);
        dispatch(saveGetImportHappyDemo(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setGetImportHappyDemoError(error.getDetails()));
        } else {
          dispatch(setGetImportHappyDemoError(error));
        }
      } finally {
        dispatch(stopGetImportHappyDemoLoading({}));
      }
    };

