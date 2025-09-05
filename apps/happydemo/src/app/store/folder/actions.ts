/**
 * @author Omkar Gaikwad
 * @description Account actions
 * @copyright Ashok d
 */

import { ThunkAction } from 'redux-thunk';
import { RootState } from '..';
import { AnyAction } from '@reduxjs/toolkit';
import {
  ServiceException,
  AccountService,
  CreateFolderReq,
  UpdatefoldernameReq,
} from '@api-sdk';
import {
  resetfolderListError,
  setfolderListError,
  savefolderList,
  startfolderListLoading,
  stopfolderListLoading,

  saveSharedfolderList,
  startSharedfolderListLoading,
  stopSharedfolderListLoading,
  saveSharedDemoList,
  startSharedDemoListLoading,
  stopSharedDemoListLoading,


  savePersonalfolderList,
  startPersonalfolderListLoading,
  stopPersonalfolderListLoading,
  savePersonalDemoList,
  startPersonalDemoListLoading,
  stopPersonalDemoListLoading,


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
  resetFolderDemoDetailsError,
  setFolderDemoDetailsError,
  saveFolderDemoDetails,
  startFolderDemoDetailsLoading,
  stopFolderDemoDetailsLoading,
  resetDeleteFolderError,
  setDeleteFolderError,
  saveDeleteFolder,
  startDeleteFolderLoading,
  stopDeleteFolderLoading,
  setSharedfolderListError,
  setSharedDemoListError,
  setPersonalfolderListError,
  setPersonalDemoListError,
} from './reducer';
import { environment } from '../../../environments/environment';
import { start } from 'repl';

function getAccountService(accessToken: string) {
  const accountService = new AccountService(
    environment.apiServerUrl,
    accessToken
  );
  return accountService;
}

export const FetchfolderList = (id: any, token: any, page: number = 1, limit: number = 6, search?: string, startDate?: string, endDate?: string): ThunkAction<void, RootState, unknown, AnyAction> => {
  return async (dispatch) => {
    try {
      dispatch(startfolderListLoading({}));
      const accountService = new AccountService(environment.apiServerUrl, token);
      const response = await accountService.getfolderList(id, { page, limit, search, startDate, endDate });
      // Transform response to maintain compatibility with existing components
      dispatch(savefolderList(response.data));
      dispatch(stopfolderListLoading({}));
    } catch (error: any) {
      dispatch(setfolderListError(error.message));
      dispatch(stopfolderListLoading({}));
    }
  };
};



export const FetchSharedFolderList = (id: any, token: any, page: number = 1, limit: number = 10, search?: string, startDate?: string, endDate?: string): ThunkAction<void, RootState, unknown, AnyAction> => {
  return async (dispatch) => {
    try {
      dispatch(startSharedfolderListLoading({}));
      const accountService = new AccountService(environment.apiServerUrl, token);
      const response = await accountService.getSharedFolderList(id, { page, limit, search, startDate, endDate });
      // Transform response to maintain compatibility with existing components
      dispatch(saveSharedfolderList(response.data));
      dispatch(stopSharedfolderListLoading({}));
    } catch (error: any) {
      dispatch(setSharedfolderListError(error.message));
      dispatch(stopSharedfolderListLoading({}));
    }
  };
};



export const FetchSharedDemoList = (id: any, token: any, page: number = 1, limit: number = 5): ThunkAction<void, RootState, unknown, AnyAction> => {
  return async (dispatch) => {
    try {
      dispatch(startSharedDemoListLoading({}));
      const accountService = new AccountService(environment.apiServerUrl, token);
      const response = await accountService.getSharedDemoList(id, page, limit);
      dispatch(saveSharedDemoList(response));
      dispatch(stopSharedDemoListLoading({}));
    } catch (error: any) {
      dispatch(setSharedDemoListError(error.message));
      dispatch(stopSharedDemoListLoading({}));
    }
  };
};

export const FetchSharedDemoList1 = (
  id: any,
  token: any,
  page: number,
  limit: number,
  search: string,
  startDate?: string,
  endDate?: string
): ThunkAction<void, RootState, unknown, AnyAction> => {
  return async (dispatch) => {
    try {
      dispatch(startSharedDemoListLoading({}));
      const accountService = new AccountService(environment.apiServerUrl, token);
      const response = await accountService.getSharedDemoList1(
        id,
        page,
        limit,
        search,
        startDate,
        endDate
      );
      dispatch(saveSharedDemoList(response));
      dispatch(stopSharedDemoListLoading({}));
    } catch (error: any) {
      dispatch(setSharedDemoListError(error.message));
      dispatch(stopSharedDemoListLoading({}));
    }
  };
};

export const FetchPersonalFolderList = (id: any, token: any, page: number = 1, limit: number = 10, search?: string, startDate?: string, endDate?: string): ThunkAction<void, RootState, unknown, AnyAction> => {
  return async (dispatch) => {
    try {
      dispatch(startPersonalfolderListLoading({}));
      const accountService = new AccountService(environment.apiServerUrl, token);
      const response = await accountService.getPersonalFolderList(id, { page, limit, search, startDate, endDate });
      // Transform response to maintain compatibility with existing components
      dispatch(savePersonalfolderList(response.data));
      dispatch(stopPersonalfolderListLoading({}));
    } catch (error: any) {
      dispatch(setPersonalfolderListError(error.message));
      dispatch(stopPersonalfolderListLoading({}));
    }
  };
};

export const FetchPersonalDemoList = (id: any, token: any, page: number = 1, limit: number = 5): ThunkAction<void, RootState, unknown, AnyAction> => {
  return async (dispatch) => {
    try {
      dispatch(startPersonalDemoListLoading({}));
      const accountService = new AccountService(environment.apiServerUrl, token);
      const response = await accountService.getPersonalDemoList(id, page, limit);
      dispatch(savePersonalDemoList(response));
      dispatch(stopPersonalDemoListLoading({}));
    } catch (error: any) {
      dispatch(setPersonalDemoListError(error.message));
      dispatch(stopPersonalDemoListLoading({}));
    }
  };
};

export const FetchPersonalDemoList1 = (
  id: any,
  token: any,
  page: number,
  limit: number,
  search: string,
  startDate?: string,
  endDate?: string
): ThunkAction<void, RootState, unknown, AnyAction> => {
  return async (dispatch) => {
    try {
      dispatch(startPersonalDemoListLoading({}));
      const accountService = new AccountService(environment.apiServerUrl, token);
      const response = await accountService.getPersonalDemoList1(
        id,
        page,
        limit,
        search,
        startDate,
        endDate
      );
      dispatch(savePersonalDemoList(response));
      dispatch(stopPersonalDemoListLoading({}));
    } catch (error: any) {
      dispatch(setPersonalDemoListError(error.message));
      dispatch(stopPersonalDemoListLoading({}));
    }
  };
};


export const FetchfolderGrid = (id: any, token: any, page: number = 1, limit: number = 10, search?: string, startDate?: string, endDate?: string): ThunkAction<void, RootState, unknown, AnyAction> => {
  return async (dispatch) => {
    try {
      dispatch(startfolderListLoading({}));
      const accountService = new AccountService(environment.apiServerUrl, token);
      const response = await accountService.getfolderGrid(id, { page, limit, search, startDate, endDate });
      // Transform response to maintain compatibility with existing components
      dispatch(savefolderList(response.data));
      dispatch(stopfolderListLoading({}));
    } catch (error: any) {
      dispatch(setfolderListError(error.message));
      dispatch(stopfolderListLoading({}));
    }
  };
};

export const createFolderRequest =
  (CreateFolderReq: CreateFolderReq, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetCreateFolderError({}));
        dispatch(startCreateFolderLoading({}));
        const workspaceDetails = await accountService.createFolder(CreateFolderReq);
        dispatch(saveCreateFolder(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setCreateFolderError(error.getDetails()));
        } else {
          dispatch(setCreateFolderError(error));
        }
      } finally {
        dispatch(stopCreateFolderLoading({}));
      }
    };

export const updateFolderRequest =
  (UpdatefoldernameReq: UpdatefoldernameReq, id: any, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetUpdateFolderError({}));
        dispatch(startUpdateFolderLoading({}));
        const workspaceDetails = await accountService.updateFolderName(UpdatefoldernameReq, id);
        dispatch(saveUpdateFolder(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setUpdateFolderError(error.getDetails()));
        } else {
          dispatch(setUpdateFolderError(error));
        }
      } finally {
        dispatch(stopUpdateFolderLoading({}));
      }
    };


export const getFolderDetailsRequest =
  (id: any, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetFolderDetailsError({}));
        dispatch(startFolderDetailsLoading({}));
        const workspaceDetails = await accountService.getFolderDetails(id);
        dispatch(saveFolderDetails(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setFolderDetailsError(error.getDetails()));
        } else {
          dispatch(setFolderDetailsError(error));
        }
      } finally {
        dispatch(stopFolderDetailsLoading({}));
      }
    };

export const moveFolderRequest =
  (UpdatefoldernameReq: UpdatefoldernameReq, id: any, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetMoveFolderError({}));
        dispatch(startMoveFolderLoading({}));
        const workspaceDetails = await accountService.moveFolder(UpdatefoldernameReq, id);
        dispatch(saveMoveFolder(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setMoveFolderError(error.getDetails()));
        } else {
          dispatch(setMoveFolderError(error));
        }
      } finally {
        dispatch(stopMoveFolderLoading({}));
      }
    };

export const getFolderDemoDetailsRequest =
  (id: any, categoryType: string, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetFolderDemoDetailsError({}));
        dispatch(startFolderDemoDetailsLoading({}));
        const workspaceDetails = await accountService.getFolderDemoDetails(id, categoryType);
        dispatch(saveFolderDemoDetails(workspaceDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setFolderDemoDetailsError(error.getDetails()));
        } else {
          dispatch(setFolderDemoDetailsError(error));
        }
      } finally {
        dispatch(stopFolderDemoDetailsLoading({}));
      }
    };

export const FetchDeletefolder = (
  id: string,
  access_token: string
): ThunkAction<void, RootState, unknown, AnyAction> => async (dispatch) => {
  try {
    dispatch(resetDeleteFolderError({}));
    dispatch(startDeleteFolderLoading({}));

    const accountService = getAccountService(access_token);
    const { success, message } = await accountService.deleteFolder(id);

    if (success) {
      dispatch(saveDeleteFolder({ success, message }));
    } else {
      dispatch(setDeleteFolderError({
        message,
        code: message.includes('contains demos') ? 'HAS_DEMOS' : 'NOT_FOUND'
      }));
    }
  } catch (error: any) {
    dispatch(setDeleteFolderError({
      message: error.message || 'Request failed',
      code: 'NETWORK_ERROR'
    }));
  } finally {
    dispatch(stopDeleteFolderLoading({}));
  }
};