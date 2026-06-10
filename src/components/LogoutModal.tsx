import React from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeIn,
  FadeOut,
  SlideInUp,
  SlideOutDown,
} from 'react-native-reanimated';
import { SvgIcon } from './SvgIcon';
import { useAppTheme } from '../theme/theme';

interface LogoutModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const LogoutModal: React.FC<LogoutModalProps> = ({
  visible,
  onClose,
  onConfirm,
}) => {
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <Animated.View
          entering={SlideInUp.duration(300).damping(15)}
          exiting={SlideOutDown.duration(250)}
          style={[
            styles.modal,
            {
              paddingBottom: insets.bottom + 24,
              backgroundColor: theme.surface,
            },
          ]}
        >
          {/* Indicator */}
          <View style={styles.indicator} />
          
          {/* Icon */}
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: 'rgba(220, 38, 38, 0.1)' },
            ]}
          >
            <SvgIcon name="logout" size={32} color="#DC2626" />
          </View>

          {/* Title and Description */}
          <Text
            style={[
              styles.title,
              { color: theme.text },
            ]}
          >
            Log Out?
          </Text>
          <Text
            style={[
              styles.description,
              { color: theme.textMuted },
            ]}
          >
            Are you sure you want to log out of your account? You will need to log back in to continue using the app.
          </Text>

          {/* Buttons */}
          <View style={styles.buttonsContainer}>
            <Pressable
              style={[
                styles.button,
                styles.cancelButton,
                { backgroundColor: theme.background },
              ]}
              onPress={onClose}
            >
              <Text
                style={[
                  styles.buttonText,
                  { color: theme.text },
                ]}
              >
                Cancel
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.button,
                styles.confirmButton,
              ]}
              onPress={onConfirm}
            >
              <Text
                style={[
                  styles.buttonText,
                  { color: '#FFFFFF' },
                ]}
              >
                Log Out
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modal: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
    width: '100%',
  },
  indicator: {
    width: 40,
    height: 4,
    backgroundColor: '#D1D5DB',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 24,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  confirmButton: {
    backgroundColor: '#DC2626',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
