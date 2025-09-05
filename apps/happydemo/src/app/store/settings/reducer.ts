import { ErrorDetails } from '@api-sdk';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface SettingState {
    getPaymentHistoryResponse?: any;
    getPaymentHistoryError?: ErrorDetails;
    getPaymentHistoryloading: boolean;
    getInvoiceDownload: boolean
    getInvoiceDownloadError?: ErrorDetails;
    getInvoiceDownloadloading: boolean;

    getInvitedMembersResponse?:boolean;
    getInvitedMembersError?: ErrorDetails;
    getInvitedMembersLoading?: boolean;

}


const initialState: SettingState = {
    getPaymentHistoryloading: false,
    getInvoiceDownload :false,
    getInvoiceDownloadloading :false,
    getInvitedMembersLoading: false,
};

export const SettingSlice = createSlice({
    initialState,
    name: 'Setting',
    reducers: {

        savePaymentHistoryDetails: (state, action: PayloadAction<any>) => {  
            state.getPaymentHistoryResponse = action.payload;
        },
        setPaymentHistoryError: (state, action: PayloadAction<ErrorDetails>) => {
            state.getPaymentHistoryError = action.payload;
          },
          stopPaymentHistoryDetails: (state, action: PayloadAction<unknown>) => {
            state.getPaymentHistoryloading = false;
          },
          saveInvoiceDownloadDetails: (state, action: PayloadAction<unknown>) => {
            state.getInvoiceDownload = false;
          },
          setInvoiceDownloadError: (state, action: PayloadAction<ErrorDetails>) => {
            state.getInvoiceDownloadError = action.payload;
          },
          stopInvoiceDownloadDetails: (state, action: PayloadAction<unknown>) => {
            state.getInvoiceDownloadloading = false;
          },
      
        saveInvitedMembersDetails: (state, action: PayloadAction<any>) => {
            state.getInvitedMembersResponse = action.payload;
    },

        setInvitedMembersError: (state, action: PayloadAction<ErrorDetails>) => {
            state.getInvitedMembersError = action.payload;
        },
        stopInvitedMembersDetails: (state, action: PayloadAction<unknown>) => {
            state.getInvitedMembersLoading = false;
        },
      }
});

export const {
    savePaymentHistoryDetails,
    setPaymentHistoryError,
    stopPaymentHistoryDetails,
    saveInvoiceDownloadDetails,
    setInvoiceDownloadError,
    stopInvoiceDownloadDetails,
    saveInvitedMembersDetails,
    setInvitedMembersError,
    stopInvitedMembersDetails
    

} = SettingSlice.actions;

export default SettingSlice.reducer;


