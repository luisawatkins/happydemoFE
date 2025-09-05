/**
 * @author Omkar Gaikwad
 * @description Account actions
 * @copyright Ashok d
 */

import { ThunkAction } from 'redux-thunk';
import { RootState } from '..';
import { AnyAction } from 'redux';
import {
    ServiceException,
    AccountService,
} from '@api-sdk';
import {
    savePaymentHistoryDetails,
    setPaymentHistoryError,
    stopPaymentHistoryDetails,
    saveInvoiceDownloadDetails,
    setInvoiceDownloadError,
    stopInvoiceDownloadDetails  ,
    saveInvitedMembersDetails,
    setInvitedMembersError,
    stopInvitedMembersDetails
} from './reducer';
import { environment } from '../../../environments/environment';
function getAccountService(accessToken: string) {
    const accountService = new AccountService(
        environment.apiServerUrl,
        accessToken,
    );
    return accountService;
}


export const FetchPaymentHistoryDetails =
    (access_token: string, id: string, page: number = 1, limit: number = 2): ThunkAction<void, RootState, unknown, AnyAction> =>
        async (dispatch) => {
            try {
                const accountService = getAccountService(access_token);
                const paymentHistoryDetails = await accountService.getSubscriptionHistory(id, page, limit);
                dispatch(savePaymentHistoryDetails(paymentHistoryDetails));
            } catch (error: any) {
                if (error instanceof ServiceException) {
                    dispatch(setPaymentHistoryError(error.getDetails()));
                } else {
                    dispatch(setPaymentHistoryError(error));
                }
            } finally {
                dispatch(stopPaymentHistoryDetails({}));
            }
        };

        export const FetchInvoiceDownloadDetails =
        (access_token: string, id: any): ThunkAction<void, RootState, unknown, AnyAction> =>
            async (dispatch) => {
                try {
                    const accountService = getAccountService(access_token);
                    const invoiceDownloadDetails = await accountService.getInvoiceDownloadDetails(id);
                    dispatch(saveInvoiceDownloadDetails(invoiceDownloadDetails));
                } catch (error: any) {
                    if (error instanceof ServiceException) {
                        dispatch(setInvoiceDownloadError(error.getDetails()));
                    } else {
                        dispatch(setInvoiceDownloadError(error));
                    }
                } finally {
                    dispatch(stopInvoiceDownloadDetails({}));
                }
            };

export const FetchInviteMemberDetails = 
    (access_token: string, workspaceId: any): ThunkAction<void, RootState, unknown, AnyAction> =>
        async (dispatch) => {
            try {
                const accountService = getAccountService(access_token);
                const inviteMemberDetails = await accountService.getInviteMemberDetails(workspaceId);
                console.log("inviteMemberDetails", inviteMemberDetails);
                dispatch(saveInvitedMembersDetails(inviteMemberDetails));
            } catch (error: any) {
                if (error instanceof ServiceException) {
                    dispatch(setInvitedMembersError(error.getDetails()));
                } else {
                    dispatch(setInvitedMembersError(error));
                }
            } finally {
                dispatch(stopInvitedMembersDetails({}));
            }
        };
