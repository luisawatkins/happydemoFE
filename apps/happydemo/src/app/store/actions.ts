/**
 * @author <Omkar Gaikwad>
 * @description Global Actions
 * @copyright Ashok d
 */

import { ThunkAction } from 'redux-thunk';
import { RootState } from '.';
import { NewToast } from '@hd/ui-components';
import { Notification } from '@api-sdk';
import { AnyAction } from 'redux';

export const showNotification =
  (
    notification: Notification
  ): ThunkAction<void, RootState, unknown, AnyAction> =>
    (dispatch) => {
      NewToast(notification.message, notification.type, {
        autoClose: 5000,
        closeOnClick: true,
        draggable: true,
        hideProgressBar: false,
        pauseOnHover: true,
        position: 'top-right',
        progress: undefined,
        theme: 'light',
      });
    };
