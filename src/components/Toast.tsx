import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { SvgIcon } from './SvgIcon';
import { setToastHandler, showToast, ShowToastOptions, ToastType } from './toastBus';

type ToastState = {
  id: number;
  title: string;
  message?: string;
  type: ToastType;
};

type ToastContextValue = {
  showToast: (options: ShowToastOptions) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const toastStyles = {
  success: {
    bg: '#059669',
    icon: 'check',
  },
  error: {
    bg: '#DC2626',
    icon: 'alert-circle',
  },
  info: {
    bg: '#111827',
    icon: 'info',
  },
};

export const ToastProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<ToastState | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((options: ShowToastOptions) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    setToast({
      id: Date.now(),
      title: options.title,
      message: options.message,
      type: options.type || 'info',
    });

    timeoutRef.current = setTimeout(() => {
      setToast(null);
    }, options.duration || 2600);
  }, []);

  setToastHandler(show);

  const value = useMemo(() => ({ showToast: show }), [show]);
  const style = toast ? toastStyles[toast.type] : toastStyles.info;

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <View
          pointerEvents="none"
          style={[styles.overlay, { top: Math.max(insets.top + 12, 24) }]}
        >
          <Animated.View
            key={toast.id}
            entering={FadeInUp.duration(180)}
            exiting={FadeOutUp.duration(140)}
            style={[styles.toast, { backgroundColor: style.bg }]}
          >
            <View style={styles.iconWrap}>
              <SvgIcon name={style.icon} size={18} color="#FFFFFF" />
            </View>
            <View style={styles.copy}>
              <Text style={styles.title} numberOfLines={1}>
                {toast.title}
              </Text>
              {toast.message ? (
                <Text style={styles.message} numberOfLines={2}>
                  {toast.message}
                </Text>
              ) : null}
            </View>
          </Animated.View>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    return { showToast };
  }
  return context;
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 1000,
    elevation: 1000,
  },
  toast: {
    minHeight: 58,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  message: {
    color: 'rgba(255,255,255,0.86)',
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
});
