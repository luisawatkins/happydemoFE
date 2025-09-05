import { ThunkAction } from 'redux-thunk';
import { AnyAction } from 'redux';
import { RootState } from '..';
import { FeatureAccessService, ServiceException } from '@api-sdk';
import {
  setFeature,
  setFeatureCount,
  setFeaturePermission,
  setFeatureCountValidation,
} from './reducer';
import { environment } from 'apps/happydemo/src/environments/environment';

interface UserDetails {
  user_id: string;
  demo_quota_allocated: number;
  demo_quota_consumption: number;
  voiceover_quota_allocated: number;
  voiceover_quota_consumption: number;
  workspace_quota_allocated: number;
  workspace_quota_consumption: number;
  created_at: string;
  updated_at: string;
}

interface Feature {
  plan_id: string;
  feature_key: string;
  status: boolean;
}

interface FeatureAccessResponse {
  user_details: UserDetails;
  feature_list: Feature[];
}

function getFeatureService(accessToken: string) {
  return new FeatureAccessService(environment.apiServerUrl, accessToken);
}

export const FetchFeatureAccess =
  (accessToken: string): ThunkAction<void, RootState, unknown, AnyAction> =>
  async (dispatch, getState) => {
    try {
      const service = getFeatureService(accessToken);
      const response: FeatureAccessResponse = await service.getFeatureAccess();
      const accessMap = response.feature_list.reduce<Record<string, boolean>>(
        (acc, feature) => {
          acc[feature.feature_key] = feature.status;
          return acc;
        },
        {}
      );

      const featureKeysWithValue = response.feature_list
        .map((feature: any) => {
          let value: number | string | null = null;

          switch (feature.feature_key) {
            case 'demo_quota':
              value = response.user_details.demo_quota_allocated;
              break;
            case 'workspace_qouta':
              value = response.user_details.workspace_quota_allocated;
              break;
            case 'voiceover_credits':
              value = response.user_details.voiceover_quota_allocated;
              break;
            default:
              value = null; // for non-quota features
          }

          return value !== null ? { key: feature.feature_key, value } : null;
        })
        .filter((item) => item !== null);

      dispatch(setFeature(response));
      dispatch(setFeaturePermission(accessMap));
      dispatch(setFeatureCount(featureKeysWithValue));

      const state = getState();
      const userDetails = response.user_details;

      const quotaValidationConfig: Record<
        string,
        (userDetails: any) => number
      > = {
        demo_quota: (userDetails) => userDetails.demo_quota_consumption || 0,
        workspace_qouta: (userDetails) =>
          userDetails.workspace_quota_consumption || 0,
        voiceover_credits: (userDetails) =>
          userDetails.voiceover_quota_consumption || 0,
      };

      const validationResult: Record<
        string,
        { quota: number; used: number; valid: boolean }
      > = {};

      response.feature_list.forEach((feature) => {
        const quotaKey = feature.feature_key;

        const usageExtractor = quotaValidationConfig[quotaKey];
        if (usageExtractor) {
          const used = usageExtractor(userDetails);
          const quota =
            quotaKey === 'demo_quota'
              ? userDetails.demo_quota_allocated
              : quotaKey === 'workspace_qouta'
              ? userDetails.workspace_quota_allocated
              : quotaKey === 'voiceover_credits'
              ? userDetails.voiceover_quota_allocated
              : 0;

          validationResult[quotaKey] = {
            quota,
            used,
            valid: quota > used,
          };
        }
      });

      dispatch(setFeatureCountValidation(validationResult));
    } catch (error: any) {
      if (error instanceof ServiceException) {
        console.error('Feature access error:', error.getDetails());
      } else {
        console.error('Unexpected error:', error);
      }
    }
  };
