import { create } from 'zustand';

interface ToastState {
  message: string | null;
  type: 'success' | 'error';
  timeoutId: ReturnType<typeof setTimeout> | null;
  showToast: (message: string, type?: 'success' | 'error') => void;
  clearToast: () => void;
}

export const useToastStore = create<ToastState>((set, get) => ({
  message: null,
  type: 'success',
  timeoutId: null,
  showToast: (message, type = 'success') => {
    const currentTimeout = get().timeoutId;
    if (currentTimeout) {
      clearTimeout(currentTimeout);
    }

    const newTimeout = setTimeout(() => {
      set({ message: null, timeoutId: null });
    }, 4000);

    set({ message, type, timeoutId: newTimeout });
  },
  clearToast: () => {
    const currentTimeout = get().timeoutId;
    if (currentTimeout) {
      clearTimeout(currentTimeout);
    }
    set({ message: null, timeoutId: null });
  },
}));
