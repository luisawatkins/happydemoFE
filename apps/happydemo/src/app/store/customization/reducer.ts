/**
 * @author <Ashok>
 * @description Contact Reducer
 */

import { ErrorDetails, } from '@api-sdk';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { set } from 'date-fns';

interface UserProfileState {
  defaultctaErrorDetails?: ErrorDetails;
  defaultctaLoading: boolean;
  defaultctaResponse?: any;
  defaultHospotErrorDetails?: ErrorDetails;
  defaultHospotLoading: boolean;
  defaultHospotResponse?: any;
  updateDefaultHospotErrorDetails?: ErrorDetails;
  updateDefaultHospotLoading: boolean;
  updateDefaultHospotResponse?: any;
  updateDefaultCTAError?: ErrorDetails;
  updateDefaultCTALoading: boolean;
  updateDefaultCTAResponse?: any;
  getBrandingErrorDetails?: ErrorDetails;
  getBrandingLoading: boolean;
  getBrandingResponse?: any;
  updateBrandingErrorDetails?: ErrorDetails;
  updateBrandingLoading: boolean;
  updateBrandingResponse?: any;
  getGeneralSettingsErrorDetails?: ErrorDetails;
  getGeneralSettingsLoading: boolean;
  getGeneralSettingsResponse?: any;
  updateGeneralSettingsErrorDetails?: ErrorDetails;
  updateGeneralSettingsLoading: boolean;
  updateGeneralSettingsResponse?: any;
  updateDemoStepHospotError?: ErrorDetails;
  updateDemoStepHospotLoading: boolean;
  updateDemoStepHospotResponse?: any;

}

const initialState: UserProfileState = {
  defaultctaLoading: false,
  defaultHospotLoading: false,
  updateDefaultHospotLoading: false,
  updateDefaultCTALoading: false,
  getBrandingLoading: false,
  updateBrandingLoading: false,
  getGeneralSettingsLoading: false,
  updateGeneralSettingsLoading: false,
  updateDemoStepHospotLoading: false,
};

export const userProfileSlice = createSlice({
  initialState,
  name: 'contact',
  reducers: {
    resetDefaultCTAError: (state, action: PayloadAction<unknown>) => {
      state.defaultctaErrorDetails = undefined;
    },
    setDefaultCTAError: (state, action: PayloadAction<ErrorDetails>) => {
      state.defaultctaErrorDetails = action.payload;
    },
    saveDefaultCTA: (state, action: PayloadAction<any>) => {
      state.defaultctaResponse = action.payload;
    },
    startDefaultCTALoading: (state, action: PayloadAction<unknown>) => {
      state.defaultctaLoading = true;
    },
    stopDefaultCTALoading: (state, action: PayloadAction<unknown>) => {
      state.defaultctaLoading = false;
    },

    resetDefaultHospotError: (state, action: PayloadAction<unknown>) => {
      state.defaultHospotErrorDetails = undefined;
    },
    setDefaultHospotError: (state, action: PayloadAction<ErrorDetails>) => {
      state.defaultHospotErrorDetails = action.payload;
    },
    saveDefaultHospot: (state, action: PayloadAction<any>) => {
      state.defaultHospotResponse = action.payload;
    },
    startDefaultHospotLoading: (state, action: PayloadAction<unknown>) => {
      state.defaultHospotLoading = true;
    },
    stopDefaultHospotLoading: (state, action: PayloadAction<unknown>) => {
      state.defaultHospotLoading = false;
    },

    resetUpdateDefaultHospotError: (state, action: PayloadAction<unknown>) => {
      state.updateDefaultHospotErrorDetails = undefined;
    },
    setUpdateDefaultHospotError: (state, action: PayloadAction<ErrorDetails>) => {
      state.updateDefaultHospotErrorDetails = action.payload;
    },
    saveUpdateDefaultHospot: (state, action: PayloadAction<any>) => {
      state.updateDefaultHospotResponse = action.payload;
    },
    startUpdateDefaultHospotLoading: (state, action: PayloadAction<unknown>) => {
      state.updateDefaultHospotLoading = true;
    },
    stopUpdateDefaultHospotLoading: (state, action: PayloadAction<unknown>) => {
      state.updateDefaultHospotLoading = false;
    },


    resetUpdateDefaultCTAError: (state, action: PayloadAction<unknown>) => {
      state.updateDefaultCTAError = undefined;
    },
    setUpdateDefaultCTAError: (state, action: PayloadAction<ErrorDetails>) => {
      state.updateDefaultCTAError = action.payload;
    },
    saveUpdateDefaultCTA: (state, action: PayloadAction<any>) => {
      state.updateDefaultCTAResponse = action.payload;
    },
    startUpdateDefaultCTALoading: (state, action: PayloadAction<unknown>) => {
      state.updateDefaultCTALoading = true;
    },
    stopUpdateDefaultCTALoading: (state, action: PayloadAction<unknown>) => {
      state.updateDefaultCTALoading = false;
    },

    resetUpdateBrandingError: (state, action: PayloadAction<unknown>) => {
      state.updateBrandingErrorDetails = undefined;
    },
    setUpdateBrandingError: (state, action: PayloadAction<ErrorDetails>) => {
      state.updateBrandingErrorDetails = action.payload;
    },
    saveUpdateBranding: (state, action: PayloadAction<any>) => {
      state.updateBrandingResponse = action.payload;
    },
    startUpdateBrandingLoading: (state, action: PayloadAction<unknown>) => {
      state.updateBrandingLoading = true;
    },
    stopUpdateBrandingLoading: (state, action: PayloadAction<unknown>) => {
      state.updateBrandingLoading = false;
    },

    resetGetBrandingError: (state, action: PayloadAction<unknown>) => {
      state.getBrandingErrorDetails = undefined;
    },
    setGetBrandingError: (state, action: PayloadAction<ErrorDetails>) => {
      state.getBrandingErrorDetails = action.payload;
    },
    saveGetBranding: (state, action: PayloadAction<any>) => {
      state.getBrandingResponse = action.payload;
    },
    startGetBrandingLoading: (state, action: PayloadAction<unknown>) => {
      state.getBrandingLoading = true;
    },
    stopGetBrandingLoading: (state, action: PayloadAction<unknown>) => {
      state.getBrandingLoading = false;
    },

    resetGetGeneralSettingsError: (state, action: PayloadAction<unknown>) => {
      state.getGeneralSettingsErrorDetails = undefined;
    },
    setGetGeneralSettingsError: (state, action: PayloadAction<ErrorDetails>) => {
      state.getGeneralSettingsErrorDetails = action.payload;
    },
    saveGetGeneralSettings: (state, action: PayloadAction<any>) => {
      state.getGeneralSettingsResponse = action.payload;
    },
    startGetGeneralSettingsLoading: (state, action: PayloadAction<unknown>) => {
      state.getGeneralSettingsLoading = true;
    },
    stopGetGeneralSettingsLoading: (state, action: PayloadAction<unknown>) => {
      state.getGeneralSettingsLoading = false;
    },

    resetUpdateGeneralSettingsError: (state, action: PayloadAction<unknown>) => {
      state.updateGeneralSettingsErrorDetails = undefined;
    },
    setUpdateGeneralSettingsError: (state, action: PayloadAction<ErrorDetails>) => {
      state.updateGeneralSettingsErrorDetails = action.payload;
    },
    saveUpdateGeneralSettings: (state, action: PayloadAction<any>) => {
      state.updateGeneralSettingsResponse = action.payload;
    },
    startUpdateGeneralSettingsLoading: (state, action: PayloadAction<unknown>) => {
      state.updateGeneralSettingsLoading = true;
    },
    stopUpdateGeneralSettingsLoading: (state, action: PayloadAction<unknown>) => {
      state.updateGeneralSettingsLoading = false;
    },

    resetUpdateDemoStepHospotError: (state, action: PayloadAction<ErrorDetails>) => {
      state.updateDemoStepHospotError = undefined;
    },
    startUpdateDemoSteptHospotLoading: (state, action: PayloadAction<unknown>) => {
      state.updateDemoStepHospotLoading = true;
    },
    saveUpdateDemoStepHotspot: (state, action: PayloadAction<any>) => {
      state.updateDemoStepHospotResponse = action.payload;
    },
    stopUpdateDemoSteptHospotLoading: (state, action: PayloadAction<unknown>) => {
      state.updateDemoStepHospotLoading = false;
    },
    setUpdateDemoStepHospotError: (state, action: PayloadAction<ErrorDetails>) => {
      state.updateDemoStepHospotError = action.payload;
    },
  },
});

export const {
  resetDefaultHospotError,
  setDefaultHospotError,
  saveDefaultHospot,
  startDefaultHospotLoading,
  stopDefaultHospotLoading,
  setDefaultCTAError,
  resetDefaultCTAError,
  startDefaultCTALoading,
  stopDefaultCTALoading,
  saveDefaultCTA,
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
  resetUpdateDemoStepHospotError,
  startUpdateDemoSteptHospotLoading,
  saveUpdateDemoStepHotspot,
  stopUpdateDemoSteptHospotLoading,
  setUpdateDemoStepHospotError,
} = userProfileSlice.actions;

export default userProfileSlice.reducer;
