// action.ts

import { ThunkAction } from 'redux-thunk';
import { RootState } from '..';
import { AnyAction } from 'redux';
import {
  ServiceException,
  AccountService,
  UpdateDemoTitle,
  DeleteBlurReq,
} from '@api-sdk';
import {
  resetChapterUpdateError,
  setChapterUpdateError,
  saveChapterUpdate,
  startChapterUpdateLoading,
  stopChapterUpdateLoading,
  startGenerateAudioLoading,
  stopGenerateAudioLoading,
  saveGenerateAudio,
  setGenerateAudioError,
  resetGenerateAudioError,
  saveUpdateCoords,
  setUpdateCoordsError,
  stopUpdateCoordsLoading,
  startUpdateCoordsLoading,
  resetUpdateCoordsError,
  resetUploadLibraryError,
  startUplaodLibraryLoading,
  saveUploadLibrary,
  setUploadLibraryError,
  stopUploadLibraryLoading,
  saveBlurSuccess,
  startSaveBlurLoading,
  stopSaveBlurLoading,
  setBlurError,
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
  resetDeleteBlurError,
} from './reducer';
import { environment } from '../../../environments/environment';
import { error } from 'console';

function getAccountService(accessToken: string) {
  const accountService = new AccountService(
    environment.apiServerUrl,
    accessToken
  );
  return accountService;
}

export const FetchChapterUpdate = (
  AddDemoToShowcaseReq: UpdateDemoTitle,
  id: any,
  access_token: string
): ThunkAction<void, RootState, unknown, AnyAction> =>
  async (dispatch) => {
    try {
      const accountService = getAccountService(access_token);
      dispatch(resetChapterUpdateError({}));
      dispatch(startChapterUpdateLoading({}));
      const workspaceDetails = await accountService.chapterUpdate(AddDemoToShowcaseReq, id);
      dispatch(saveChapterUpdate(workspaceDetails));
    } catch (error: any) {
      if (error instanceof ServiceException) {
        dispatch(setChapterUpdateError(error.getDetails()));
      } else {
        dispatch(setChapterUpdateError(error));
      }
    } finally {
      dispatch(stopChapterUpdateLoading({}));
    }
  };

// export const generateAudio = (
//   data: any,
//   access_token: string
// ): ThunkAction<void, RootState, unknown, AnyAction> =>
//   async (dispatch) => {
//     try {
//       dispatch(resetGenerateAudioError({}));
//       dispatch(startGenerateAudioLoading({}));

//       const response = await fetch(
//         `${environment.apiServerUrl}user/workspace/demo/audio`,
//         {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//             'Authorization': `Bearer ${access_token}`
//           },
//           body: JSON.stringify(data)
//         }
//       );

//       const result = await response.json();

//       if (response.ok) {
//         dispatch(saveGenerateAudio(result));
//       } else {
//         throw new Error(result.message || 'Failed to generate audio');
//       }
//     } catch (error: any) {
//       if (error instanceof ServiceException) {
//         dispatch(setGenerateAudioError(error.getDetails()));
//       } else {
//         dispatch(setGenerateAudioError(error.message || 'An error occurred'));
//       }
//     } finally {
//       dispatch(stopGenerateAudioLoading({}));
//     }
//   };



// actions.ts

// actions.ts
export const generateTextToSpeech = (
  data: any,
  access_token: string
): ThunkAction<void, RootState, unknown, AnyAction> =>
  async (dispatch) => {
    try {
      dispatch(resetGenerateAudioError({}));
      dispatch(startGenerateAudioLoading({}));

      // First API - Text to Speech conversion
      const ttsResponse = await fetch(
        `${environment.apiServerUrl}user/workspace/demo/text-to-speech`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${access_token}`
          },
          body: JSON.stringify(data)
        }
      );

      const ttsResult = await ttsResponse.json();

      if (!ttsResponse.ok || ttsResult.status !== "success") {
        throw new Error(ttsResult.message || 'Failed to generate audio');
      }

      // Second API - Get the audio file
      const stepId = data.steps[0].stepId;
      const audioResponse = await fetch(
        `${environment.apiServerUrl}user/workspace/demo/audio/${stepId}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${access_token}`
          }
        }
      );

      const audioResult = await audioResponse.json();

      if (!audioResponse.ok || audioResult.status !== "success") {
        throw new Error(audioResult.message || 'Failed to fetch audio file');
      }

      // Combine both responses
      dispatch(saveGenerateAudio({
        status: "success",
        data: {
          audioUrl: audioResult.data.audioUrl,
          audioDuration: audioResult.data.audioDuration,
          stepId: stepId,
          voiceId: data.steps[0].voiceId
        }
      }));

    } catch (error: any) {
      if (error instanceof ServiceException) {
        dispatch(setGenerateAudioError(error.getDetails()));
      } else {
        dispatch(setGenerateAudioError(error.message || 'An error occurred'));
      }
    } finally {
      dispatch(stopGenerateAudioLoading({}));
    }
  };

export const saveFinalAudio = (
  demoId: string,
  steps: [],
  access_token: string
): ThunkAction<void, RootState, unknown, AnyAction> =>
  async () => {
    try {

      const saveAudio = await fetch(
        `${environment.apiServerUrl}user/workspace/demo/audio`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${access_token}`
          },
          body: JSON.stringify({
            demoId,
            steps
          })
        }
      );
      console.log(saveAudio);

    } catch (error: any) {
      throw error;
    }
  }

export const updateStepCoordinates = (
  stepData: {
    stepId: string;
    xcoordinate?: number;
    ycoordinate?: number;
    position?: string;
    show_navigation?: boolean;
    show_text?: boolean;
    hotspot_transparency?: number;
    elementContent?: string;
    is_hotspot_enabled?: boolean;
    demo_id?: string;
  },
  demoId: string,
  access_token: string
): ThunkAction<void, RootState, unknown, AnyAction> =>
  async (dispatch) => {
    try {
      dispatch(resetUpdateCoordsError({}));
      dispatch(startUpdateCoordsLoading({}));

      // Prepare the payload in the format expected by the API
      const payload = {
        stepId: stepData.stepId,
        demo_id: demoId,
        xcoordinate: stepData.xcoordinate,
        ycoordinate: stepData.ycoordinate,
        position: stepData.position,
        show_navigation: stepData.show_navigation,
        show_text: stepData.show_text,
        hotspot_transparency: stepData.hotspot_transparency,
        elementContent: stepData.elementContent,
        is_hotspot_enabled: stepData.is_hotspot_enabled
      };

      const response = await fetch(
        `${environment.apiServerUrl}user/workspace/demo/step/${demoId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${access_token}`
          },
          body: JSON.stringify(payload)
        }
      );

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Failed to update coordinates');
      }


      dispatch(saveUpdateCoords(result));


      return result;
    } catch (error: any) {
      console.error('Error updating coordinates:', error);
      const errorMessage = error instanceof ServiceException
        ? error.getDetails()
        : error.message || 'An error occurred';
      dispatch(setUpdateCoordsError(errorMessage));
      throw error;
    } finally {
      dispatch(stopUpdateCoordsLoading({}));
    }
  };

export const defaultUpload = (
  workspaceId: string,
  access_token: string
): ThunkAction<void, RootState, unknown, AnyAction> =>
  async (dispatch) => {
    try {
      dispatch(resetUploadLibraryError({}));
      dispatch(startUplaodLibraryLoading({}));
      // Add /api/secure/ to the URL path
      const url = `${environment.apiServerUrl}user/workspace/demo/image/${workspaceId}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${access_token}`
        }
      });

      const result = await response.json();
      if (response.ok) {
        dispatch(saveUploadLibrary(result));
        dispatch(stopUploadLibraryLoading({})); // Add this to stop loading
      } else {
        throw new Error(result.message || 'Failed to get image');
      }

    } catch (error: any) {
      console.error('Error in defaultUpload:', error);
      dispatch(stopUploadLibraryLoading({})); // Add this to stop loading on error
      if (error instanceof ServiceException) {
        dispatch(setUploadLibraryError(error.getDetails()));
      } else {
        dispatch(setUploadLibraryError(error.message || 'An error occurred'));
      }
    }
  };


export const uploadDemoImage = (
  newStepData: any,
  access_token: string
): ThunkAction<void, RootState, unknown, AnyAction> =>
  async (dispatch) => {
    try {

      dispatch(resetUploadLibraryError({}));
      dispatch(startUplaodLibraryLoading({}));

      // Add /api/secure/ to the URL path
      const url = `${environment.apiServerUrl}user/demo/edit/uploadstep`;

      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${access_token}`
        },
        body: JSON.stringify(newStepData)
      });

      const result = await response.json();

      if (response.ok) {

        dispatch(stopUploadLibraryLoading({})); // Add this to stop loading
      } else {
        throw new Error(result.message || 'Failed to get image');
      }

    } catch (error: any) {
      console.error('Error in defaultUpload:', error);
      dispatch(stopUploadLibraryLoading({})); // Add this to stop loading on error
      if (error instanceof ServiceException) {
        dispatch(setUploadLibraryError(error.getDetails()));
      } else {
        dispatch(setUploadLibraryError(error.message || 'An error occurred'));
      }
    }
  }


export const saveBlurRegions = (
  demoId: string,
  stepId: string,
  regions: any[],
  access_token: string
): ThunkAction<void, RootState, unknown, AnyAction> =>
  async (dispatch) => {
    try {
      dispatch(startSaveBlurLoading({}));

      const response = await fetch(
        `${environment.apiServerUrl}user/workspace/demo/blur/${stepId}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${access_token}`
          },
          body: JSON.stringify({
            demoId: demoId,
            blurRegions: regions
          })
        }
      );

      const result = await response.json();

      if (response.ok) {
        dispatch(saveBlurSuccess(result));
        dispatch(stopSaveBlurLoading({}));
      }
      else {
        throw new Error(result.message || 'Failed to get blur details');
      }

    } catch (error: any) {
      dispatch(setBlurError(error.getDetails()));
      throw error;
    } finally {
      dispatch(stopSaveBlurLoading({}));
    }
  };


export const getBlurRegions = (
  demoId: string,
  stepId: string,
  access_token: string
): ThunkAction<void, RootState, unknown, AnyAction> =>
  async (dispatch) => {
    try {
      dispatch(resetGetBlurRegionError({}))
      dispatch(startGetBlurRegionLoading({}))
      const url = `${environment.apiServerUrl}user/workspace/demo/blur/${stepId}?demoId=${demoId}`
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${access_token}`
        }
      });
      const result = await response.json();
      // console.log("getBlurRegions data", result);
      if (response.ok) {
        dispatch(saveGetBlurRegion(result));
        dispatch(stopGetBlurRegionLoading({}));
      }
    } catch (error) {
      if (error instanceof ServiceException) {
        dispatch(setGetBlurRegionError(error.getDetails()));
      }

    } finally {
      dispatch(stopGetBlurRegionLoading({}));
    };
  };

export const deleteBlur = (
  stepId: string,
  deleteBlurReq: DeleteBlurReq,
  access_token: string
): ThunkAction<void, RootState, unknown, AnyAction> =>
  async (dispatch) => {
    try {
      const accountService = getAccountService(access_token);
      dispatch(resetDeleteBlurError({}));
      dispatch(startDeleteBlurLoading({}));
      const result = await accountService.deleteBlur(stepId, deleteBlurReq);
      dispatch(saveDeleteBlurSuccess(result));
    } catch (error: any) {
      if (error instanceof ServiceException) {
        dispatch(setDeleteBlurError(error.getDetails()));
      } else {
        dispatch(setDeleteBlurError(error));
      }
    } finally {
      dispatch(stopDeleteBlurLoading({}));
    }
  };