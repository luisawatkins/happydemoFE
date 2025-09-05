import { ThunkAction } from 'redux-thunk';
import { RootState } from '..';
import { AnyAction } from 'redux';
import { AccountService } from '@api-sdk';
import { environment } from '../../../environments/environment';
import { cacheService } from '../../services/cacheService';
import {
  startfolderListLoading,
  stopfolderListLoading,
  savefolderList,
  setfolderListError,
  startSharedDemoListLoading,
  stopSharedDemoListLoading,
  saveSharedDemoList,
  setSharedDemoListError,
  startPersonalDemoListLoading,
  stopPersonalDemoListLoading,
  savePersonalDemoList,
  setPersonalDemoListError
} from './reducer';

const CACHE_KEYS = {
  FOLDER_LIST: 'folder_list',
  SHARED_DEMO_LIST: 'shared_demo_list',
  PERSONAL_DEMO_LIST: 'personal_demo_list'
};

const getCacheKey = (baseKey: string, id: string, page: number) => 
  `${baseKey}_${id}_${page}`;

export const fetchFolderListWithCache = (
  id: string,
  token: string,
  page: number = 1,
  limit: number = 10,
  search?: string,
  startDate?: string,
  endDate?: string
): ThunkAction<void, RootState, unknown, AnyAction> => {
  return async (dispatch) => {
    try {
      dispatch(startfolderListLoading({}));

      // Try to get from cache first
      const cacheKey = getCacheKey(CACHE_KEYS.FOLDER_LIST, id, page);
      const cachedData = cacheService.getCache(cacheKey);

      if (cachedData) {
        dispatch(savefolderList(cachedData));
        dispatch(stopfolderListLoading({}));
        return;
      }

      // If not in cache, fetch from API
      const accountService = new AccountService(environment.apiServerUrl, token);
      const response = await accountService.getfolderList(id, { page, limit, search, startDate, endDate });

      // Cache the transformed response data
      cacheService.setCache(cacheKey, response.data);

      // Transform response to maintain compatibility with existing components
      dispatch(savefolderList(response.data));
      dispatch(stopfolderListLoading({}));
    } catch (error: any) {
      dispatch(setfolderListError(error.message));
      dispatch(stopfolderListLoading({}));
    }
  };
};

export const fetchSharedDemoListWithCache = (
  id: string,
  token: string,
  page: number = 1,
  limit: number = 5
): ThunkAction<void, RootState, unknown, AnyAction> => {
  return async (dispatch) => {
    try {
      dispatch(startSharedDemoListLoading({}));

      // Try to get from cache first
      const cacheKey = getCacheKey(CACHE_KEYS.SHARED_DEMO_LIST, id, page);
      const cachedData = cacheService.getCache(cacheKey);

      if (cachedData) {
        dispatch(saveSharedDemoList(cachedData));
        dispatch(stopSharedDemoListLoading({}));
        return;
      }

      // If not in cache, fetch from API
      const accountService = new AccountService(environment.apiServerUrl, token);
      const response = await accountService.getSharedDemoList(id, page, limit);

      // Cache the response
      cacheService.setCache(cacheKey, response);

      dispatch(saveSharedDemoList(response));
      dispatch(stopSharedDemoListLoading({}));
    } catch (error: any) {
      dispatch(setSharedDemoListError(error.message));
      dispatch(stopSharedDemoListLoading({}));
    }
  };
};

export const fetchPersonalDemoListWithCache = (
  id: string,
  token: string,
  page: number = 1,
  limit: number = 5
): ThunkAction<void, RootState, unknown, AnyAction> => {
  return async (dispatch) => {
    try {
      dispatch(startPersonalDemoListLoading({}));

      // Try to get from cache first
      const cacheKey = getCacheKey(CACHE_KEYS.PERSONAL_DEMO_LIST, id, page);
      const cachedData = cacheService.getCache(cacheKey);

      if (cachedData) {
        dispatch(savePersonalDemoList(cachedData));
        dispatch(stopPersonalDemoListLoading({}));
        return;
      }

      // If not in cache, fetch from API
      const accountService = new AccountService(environment.apiServerUrl, token);
      const response = await accountService.getPersonalDemoList(id, page, limit);

      // Cache the response
      cacheService.setCache(cacheKey, response);

      dispatch(savePersonalDemoList(response));
      dispatch(stopPersonalDemoListLoading({}));
    } catch (error: any) {
      dispatch(setPersonalDemoListError(error.message));
      dispatch(stopPersonalDemoListLoading({}));
    }
  };
};
