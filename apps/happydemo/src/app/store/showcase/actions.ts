/**
 * @author Ashok
 * @description Workspace actions
 */

import { ThunkAction } from 'redux-thunk';
import { RootState } from '..';
import { AnyAction } from 'redux';
import {
  ServiceException,
  AccountService,
  CreateShowCaseReq,
  UpdateShowcase,
  MoveShowcaseReq,
  AddDemoToShowcaseReq,
} from '@api-sdk';
import {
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
} from './reducer';
import { environment } from '../../../environments/environment';

function getAccountService(accessToken: string) {
  const accountService = new AccountService(
    environment.apiServerUrl,
    accessToken
  );
  return accountService;
}


export const allShowCase = (
  workspaceId: any,
  access_token: string,
  page: number = 1,
  limit: number = 10
): ThunkAction<void, RootState, unknown, AnyAction> => async (dispatch) => {
  try {
    const accountService = getAccountService(access_token);
    dispatch(resetAllShowCaseError({}));
    dispatch(startAllShowCaseLoading({}));
    const contatcDetails = await accountService.getAllShowCase(workspaceId, page, limit);
    dispatch(saveAllShowCase(contatcDetails));
  } catch (error: any) {
    if (error instanceof ServiceException) {
      dispatch(setAllShowCaseError(error.getDetails()));
    } else {
      dispatch(setAllShowCaseError(error));
    }
  } finally {
    dispatch(stopAllShowCaseLoading({}));
  }
};

export const createShowCase =
  (workspaceId: CreateShowCaseReq, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetCreateShowCaseError({}));
        dispatch(startCreateShowCaseLoading({}));
        const contatcDetails = await accountService.createShowCase(workspaceId);
        dispatch(saveCreateShowCase(contatcDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setCreateShowCaseError(error.getDetails()));
        } else {
          dispatch(setCreateShowCaseError(error));
        }
      } finally {
        dispatch(stopCreateShowCaseLoading({}));
      }
    };

export const fetchDeleteShowcase =
  (workspaceId: any, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetDeleteShowCaseError({}));
        dispatch(startDeleteShowCaseLoading({}));
        const contatcDetails = await accountService.deleteShowcase(workspaceId);
        dispatch(saveDeleteShowCase(contatcDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setDeleteShowCaseError(error.getDetails()));
        } else {
          dispatch(setDeleteShowCaseError(error));
        }
      } finally {
        dispatch(stopDeleteShowCaseLoading({}));
      }
    };

export const renameShowCase =
  (UpdateShowcase: UpdateShowcase, id: any, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetRenameShowCaseError({}));
        dispatch(startRenameShowCaseLoading({}));
        const contatcDetails = await accountService.renameShowcase(UpdateShowcase, id);
        dispatch(saveRenameShowCase(contatcDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setRenameShowCaseError(error.getDetails()));
        } else {
          dispatch(setRenameShowCaseError(error));
        }
      } finally {
        dispatch(stopRenameShowCaseLoading({}));
      }
    };

export const fetchmoveShowcase =
  (MoveShowcaseReq: MoveShowcaseReq, id: any, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetMoveShowcaseError({}));
        dispatch(startMoveShowcaseLoading({}));
        const contatcDetails = await accountService.moveShowcase(MoveShowcaseReq, id);
        dispatch(saveMoveShowcase(contatcDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setMoveShowcaseError(error.getDetails()));
        } else {
          dispatch(setMoveShowcaseError(error));
        }
      } finally {
        dispatch(stopMoveShowcaseLoading({}));
      }
    };

export const fetchGetShowcaseDetails =
  (Id: any, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetGetShowcaseDetailsError({}));
        dispatch(startGetShowcaseDetailsLoading({}));
        const contatcDetails = await accountService.GetshowcaseDetails(Id);
        dispatch(saveGetShowcaseDetails(contatcDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setGetShowcaseDetailsError(error.getDetails()));
        } else {
          dispatch(setGetShowcaseDetailsError(error));
        }
      } finally {
        dispatch(stopGetShowcaseDetailsLoading({}));
      }
    };

export const fetchGetAllDemoDetails =
  (Id: any, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetGetAllDemoDetailsError({}));
        dispatch(startGetAllDemoDetailsLoading({}));
        const contatcDetails = await accountService.GetAllDemoDetails(Id);
        dispatch(saveGetAllDemoDetails(contatcDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setGetAllDemoDetailsError(error.getDetails()));
        } else {
          dispatch(setGetAllDemoDetailsError(error));
        }
      } finally {
        dispatch(stopGetAllDemoDetailsLoading({}));
      }
    }

export const addDemoToShowcase =
  (AddDemoToShowcaseReq: AddDemoToShowcaseReq, id: any, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetAddDemoToShowcaseError({}));
        dispatch(startAddDemoToShowcaseLoading({}));
        const contatcDetails = await accountService.addDemoToShowcase(AddDemoToShowcaseReq, id);
        dispatch(saveAddDemoToShowcase(contatcDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setAddDemoToShowcaseError(error.getDetails()));
        } else {
          dispatch(setAddDemoToShowcaseError(error));
        }
      } finally {
        dispatch(stopAddDemoToShowcaseLoading({}));
      }
    }

export const deleteShowcaseDemo =
  (id: any, showcaseId: any, access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetDeleteShowcaseDemoError({}));
        dispatch(startDeleteShowcaseDemoLoading({}));
        const contatcDetails = await accountService.deleteShowcaseDemo(id, showcaseId);
        dispatch(saveDeleteShowcaseDemo(contatcDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setDeleteShowcaseDemoError(error.getDetails()));
        } else {
          dispatch(setDeleteShowcaseDemoError(error));
        }
      } finally {
        dispatch(stopDeleteShowcaseDemoLoading({}));
      }
    }