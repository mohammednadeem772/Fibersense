import React from 'react';
import { Modal, View, Text, TouchableOpacity, Pressable } from 'react-native';
import { AlertButton } from './types';

interface CustomAlertProps {
  visible: boolean;
  title?: string;
  message?: string;
  buttons: AlertButton[];
  onDismiss: () => void;
}

export const CustomAlert: React.FC<CustomAlertProps> = ({
  visible,
  title,
  message,
  buttons,
  onDismiss,
}) => {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <Pressable
        className="flex-1 bg-black/50 justify-center items-center"
        onPress={onDismiss}
      >
        <Pressable
          className="bg-white rounded-2xl p-5 w-[85%] max-w-[400px] shadow-2xl"
          onPress={e => e.stopPropagation()}
        >
          {title && (
            <Text className="text-lg font-semibold text-gray-900 mb-2 text-center">
              {title}
            </Text>
          )}

          {message && (
            <Text className="text-sm text-gray-600 mb-5 text-center leading-5">
              {message}
            </Text>
          )}

          <View className="flex-row gap-3">
            {buttons.map((button, index) => {
              const isCancel = button.style === 'cancel';
              const isDestructive = button.style === 'destructive';

              return (
                <TouchableOpacity
                  key={index}
                  className={`flex-1 py-3 rounded-lg items-center ${
                    isCancel
                      ? 'bg-gray-100'
                      : isDestructive
                      ? 'bg-red-500'
                      : 'bg-blue-500'
                  }`}
                  onPress={() => {
                    button.onPress?.();
                    onDismiss();
                  }}
                >
                  <Text
                    className={`text-base font-semibold ${
                      isCancel ? 'text-gray-600' : 'text-white'
                    }`}
                  >
                    {button.text}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};
