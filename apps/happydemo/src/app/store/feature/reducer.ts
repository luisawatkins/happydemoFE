import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface FeatureAccessState {
  permissions: Record<string, boolean>;
  permissionDetails: any;
  permissionCount: any;
  featureCountValidation: any;
  demoID:any;
}

const initialState: FeatureAccessState = {
  permissions: {},
  permissionDetails: {},
  permissionCount: {},
  featureCountValidation: {},
  demoID:{},
};

const featureAccessSlice = createSlice({
  name: 'featureAccess',
  initialState,
  reducers: {
    setFeaturePermission(
      state,
      action: PayloadAction<Record<string, boolean>>
    ) {
      state.permissions = action.payload;
    },
    setFeature(state, action: PayloadAction<any>) {
      state.permissionDetails = action.payload;
    },
    setFeatureCount(state, action: PayloadAction<any>) {
      state.permissionCount = action.payload;
    },
    setFeatureCountValidation(state, action: PayloadAction<any>) {
      state.featureCountValidation = action.payload;
    },
    setDemoId(state,action:PayloadAction<any>){
      state.demoID = action.payload;
    }
  },
});

export const {
  setFeaturePermission,
  setFeature,
  setFeatureCount,
  setFeatureCountValidation,
  setDemoId,
} = featureAccessSlice.actions;
export default featureAccessSlice.reducer;
