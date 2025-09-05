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
  UpdateCustomizationReq,
  UpdateDefaultcta,
  GetBrandingReq,
  GeneralSettings,
  UpdateDemoStepHotspotReq,
} from '@api-sdk';
import {
  setDefaultCTAError,
  resetDefaultCTAError,
  startDefaultCTALoading,
  stopDefaultCTALoading,
  saveDefaultCTA,
  resetDefaultHospotError,
  setDefaultHospotError,
  saveDefaultHospot,
  startDefaultHospotLoading,
  stopDefaultHospotLoading,
  resetUpdateDefaultHospotError,
  setUpdateDefaultHospotError,
  saveUpdateDefaultHospot,
  startUpdateDefaultHospotLoading,
  stopUpdateDefaultHospotLoading,
  resetUpdateDefaultCTAError,
  setUpdateDefaultCTAError,
  saveUpdateDefaultCTA,
  startUpdateDefaultCTALoading,
  stopUpdateDefaultCTALoading,
  resetUpdateBrandingError,
  setUpdateBrandingError,
  saveUpdateBranding,
  startUpdateBrandingLoading,
  stopUpdateBrandingLoading,
  resetGetBrandingError,
  setGetBrandingError,
  saveGetBranding,
  startGetBrandingLoading,
  stopGetBrandingLoading,
  resetGetGeneralSettingsError,
  setGetGeneralSettingsError,
  saveGetGeneralSettings,
  startGetGeneralSettingsLoading,
  stopGetGeneralSettingsLoading,
  resetUpdateGeneralSettingsError,
  setUpdateGeneralSettingsError,
  saveUpdateGeneralSettings,
  startUpdateGeneralSettingsLoading,
  stopUpdateGeneralSettingsLoading,
  startUpdateDemoSteptHospotLoading,
  resetUpdateDemoStepHospotError,
  saveUpdateDemoStepHotspot,
  stopUpdateDemoSteptHospotLoading,
  setUpdateDemoStepHospotError,
} from './reducer';
import { environment } from '../../../environments/environment';

function getAccountService(accessToken: string) {
  const accountService = new AccountService(
    environment.apiServerUrl,
    accessToken
  );
  return accountService;
}


export const defaultCTA =
  (access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetDefaultCTAError({}));
        dispatch(startDefaultCTALoading({}));
        const contatcDetails = await accountService.getDefaultCTA();
        dispatch(saveDefaultCTA(contatcDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setDefaultCTAError(error.getDetails()));
        } else {
          dispatch(setDefaultCTAError(error));
        }
      } finally {
        dispatch(stopDefaultCTALoading({}));
      }
    };

export const defaultHospot =
  (access_token: string, workSpaceId: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetDefaultHospotError({}));
        dispatch(startDefaultHospotLoading({}));
        const contatcDetails = await accountService.getDefaultHotspot(workSpaceId);
        dispatch(saveDefaultHospot(contatcDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setDefaultHospotError(error.getDetails()));
        } else {
          dispatch(setDefaultHospotError(error));
        }
      } finally {
        dispatch(stopDefaultHospotLoading({}));
      }
    };

export const updateDefaultHospot =
  (access_token: string, UpdateCustomizationReq: UpdateCustomizationReq, workSpaceId: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetUpdateDefaultHospotError({}));
        dispatch(startUpdateDefaultHospotLoading({}));

        const contatcDetails = await accountService.updateDefaultHotspot(UpdateCustomizationReq,workSpaceId);
        dispatch(saveUpdateDefaultHospot(contatcDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setUpdateDefaultHospotError(error.getDetails()));
        } else {
          dispatch(setUpdateDefaultHospotError(error));
        }
      } finally {
        dispatch(stopUpdateDefaultHospotLoading({}));
      }
    }

export const updateDemoSteptHospot =
  (access_token: string, UpdateCustomizationReq: UpdateDemoStepHotspotReq, demo_id: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetUpdateDemoStepHospotError({}));
        dispatch(startUpdateDemoSteptHospotLoading({}));
        const response = await accountService.updateDemoStepHotspot(UpdateCustomizationReq, demo_id);
        dispatch(saveUpdateDemoStepHotspot(response));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setUpdateDemoStepHospotError(error.getDetails()));
        } else {
          dispatch(setUpdateDemoStepHospotError(error));
        }
      } finally {
        dispatch(stopUpdateDemoSteptHospotLoading({}));
      }

    }

export const updateDefaultCTA =
  (access_token: string, updateDefaultCTA: UpdateDefaultcta): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetUpdateDefaultCTAError({}));
        dispatch(startUpdateDefaultCTALoading({}));
        const contatcDetails = await accountService.updateDefaultCTA(updateDefaultCTA);
        dispatch(saveUpdateDefaultCTA(contatcDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setUpdateDefaultCTAError(error.getDetails()));
        } else {
          dispatch(setUpdateDefaultCTAError(error));
        }
      } finally {
        dispatch(stopUpdateDefaultCTALoading({}));
      }
    }

export const updateBranding =
  (access_token: string, updateBranding: GetBrandingReq, workspaceId: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetUpdateBrandingError({}));
        dispatch(startUpdateBrandingLoading({}));
        const contatcDetails = await accountService.updateBranding(updateBranding, workspaceId);
        dispatch(saveUpdateBranding(contatcDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setUpdateBrandingError(error.getDetails()));
        } else {
          dispatch(setUpdateBrandingError(error));
        }
      } finally {
        dispatch(stopUpdateBrandingLoading({}));
      }
    }

export const getBranding =
  (access_token: string, workspaceId: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetGetBrandingError({}));
        dispatch(startGetBrandingLoading({}));
        const contatcDetails = await accountService.getBranding(workspaceId);
        dispatch(saveGetBranding(contatcDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setGetBrandingError(error.getDetails()));
        } else {
          dispatch(setGetBrandingError(error));
        }
      } finally {
        dispatch(stopGetBrandingLoading({}));
      }
    }

export const getGeneralSettings =
  (access_token: string): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetGetGeneralSettingsError({}));
        dispatch(startGetGeneralSettingsLoading({}));
        const contatcDetails = await accountService.getGeneralSettings();
        dispatch(saveGetGeneralSettings(contatcDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setGetGeneralSettingsError(error.getDetails()));
        } else {
          dispatch(setGetGeneralSettingsError(error));
        }
      } finally {
        dispatch(stopGetGeneralSettingsLoading({}));
      }
    }

export const updateGeneralSettings =
  (access_token: string, updateGeneralSettings: GeneralSettings): ThunkAction<void, RootState, unknown, AnyAction> =>
    async (dispatch) => {
      try {
        const accountService = getAccountService(access_token);
        dispatch(resetUpdateGeneralSettingsError({}));
        dispatch(startUpdateGeneralSettingsLoading({}));
        const contatcDetails = await accountService.updateGeneralSettings(updateGeneralSettings);
        dispatch(saveUpdateGeneralSettings(contatcDetails));
      } catch (error: any) {
        if (error instanceof ServiceException) {
          dispatch(setUpdateGeneralSettingsError(error.getDetails()));
        } else {
          dispatch(setUpdateGeneralSettingsError(error));
        }
      } finally {
        dispatch(stopUpdateGeneralSettingsLoading({}));
      }
    }

