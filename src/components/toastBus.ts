export type ToastType = 'success' | 'error' | 'info';

export type ShowToastOptions = {
  title: string;
  message?: string;
  type?: ToastType;
  duration?: number;
};

let externalShowToast: ((options: ShowToastOptions) => void) | null = null;

export const setToastHandler = (handler: (options: ShowToastOptions) => void) => {
  externalShowToast = handler;
};

export const showToast = (options: ShowToastOptions) => {
  externalShowToast?.(options);
};
