import { Bounce, toast as rToast, ToastOptions } from 'react-toastify';
export const NewToast = (
  message: string,
  type: 'error' | 'success' | 'info' | 'warn',
  props?: ToastOptions
) => {
  return rToast[type](message, {...props, transition: Bounce, bodyClassName: 'tosatbody'});
};