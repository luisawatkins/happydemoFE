/**
 * @author <Omkar Gaikwad>
 * @description global store
 * @copyright Ashok d
 */
import { configureStore, ThunkAction, Action } from '@reduxjs/toolkit';
import accountReducer from './account/reducer';
import demoReducer from './demo/reducer';
import folderReducer from './folder/reducer';
import showcaseReducer from './showcase/reducer';
import customizationReducer from './customization/reducer';
import demoEditReducer from './demo-edit/reducer';
import settingReducer from './settings/reducer';
import featureReducer from './feature/reducer';
export const store = configureStore({
  reducer: {
    accountReducer,
    demoReducer,
    folderReducer,
    showcaseReducer,
    customizationReducer,
    demoEditReducer,
    settingReducer,
    featureReducer,
  },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
export type AppThunk<ReturnType = void> = ThunkAction<
  ReturnType,
  RootState,
  unknown,
  Action<string>
>;
