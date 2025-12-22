import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { logoutUser, resetAuth } from '../redux/slices/authSlice';
import { NavigationProps } from '../types';
import { RootState, store } from '../redux/store';
import Icon from 'react-native-vector-icons/Feather';
import IonIcon from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../redux/hook';
import { useAlert } from '../components/AlertProvider';

// --- Interface Definitions ---
interface MenuItem {
  icon: string;
  label: string;
  screen?: string;
  action?: () => void;
  iconSet?: 'Feather' | 'Ionicons';
}

interface MenuItemProps {
  item: MenuItem;
  onPress: (item: MenuItem) => void;
}

const MenuItemComponent: React.FC<MenuItemProps> = ({ item, onPress }) => {
  const IconComponent = item.iconSet === 'Ionicons' ? IonIcon : Icon;

  return (
    <TouchableOpacity
      className="flex-row items-center bg-gray-100 p-4 rounded-lg mb-2"
      onPress={() => onPress(item)}
    >
      <IconComponent
        name={item.icon}
        size={24}
        color="#333"
        style={{ marginRight: 16 }}
      />
      <Text className="text-lg text-gray-800 flex-1">{item.label}</Text>
      {item.screen && (
        <IonIcon name="chevron-forward-outline" size={20} color="#666" />
      )}
    </TouchableOpacity>
  );
};

const ProfileScreen: React.FC<NavigationProps> = ({ navigation }) => {
  const { showAlert } = useAlert();
  const user = useAppSelector((state: RootState) => state.auth.user);
  const dispatch = useAppDispatch();

  // Add this improved logout handler to ProfileScreen.tsx

  // Update the logout handler in ProfileScreen.tsx

const handleLogout = async () => {
  showAlert(
    'Logout',
    'Are you sure you want to logout?',
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            // Dispatch logout action
            await dispatch(logoutUser()).unwrap();
            
            // Success - navigation will happen automatically via AppNavigator
            console.log('✅ Logout successful');
          } catch (err: any) {
            console.log('⚠️ Logout had errors:', err);
            
            // Check if we're still authenticated
            const currentAuthState = store.getState().auth.isAuthenticated;
            
            if (!currentAuthState) {
              // Auth state was cleared successfully despite the error
              console.log('✅ Auth state cleared, navigation will proceed');
            } else {
              // Something went really wrong - force logout
              console.error('❌ Auth state not cleared, forcing reset');
              dispatch(resetAuth());
            }
          }
        },
      },
    ],
    { cancelable: true }
  );
};

  // Menu items
  const menuItems: MenuItem[] = [
    { icon: 'sliders', label: 'Permissions', screen: 'SettingsPermission' },
    {
      icon: 'map',
      iconSet: 'Feather',
      label: 'My Surveys',
      screen: 'BlockOverview',
    },
    { icon: 'scan', label: 'Meter Scan', screen: 'MeterReadingsList' },
    { icon: 'folder', label: 'Files Management', screen: 'FileManagement' },
    { icon: 'settings', label: 'App Settings', screen: 'Settings' },
    { icon: 'help-circle', label: 'Help Center', screen: 'HelpCenter' },
    { icon: 'log-out', label: 'Sign Out', action: handleLogout },
  ];

  const handleMenuPress = (item: MenuItem): void => {
    if (item.action) {
      item.action();
    } else if (item.screen) {
      navigation.navigate(item.screen as any);
    }
  };

  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  const isAuthenticated = user?.firstName !== 'Guest User';

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 px-4 pt-8">
        {/* Header Section */}
        <View className="flex-row items-center mb-8 px-2">
          <View className="w-20 h-20 rounded-full mr-4 border-2 border-gray-200 bg-blue-100 justify-center items-center overflow-hidden">
            <Text className="text-3xl font-bold text-blue-800">
              {getInitials(user?.firstName || '')}
            </Text>
          </View>

          <View className="flex-1">
            <Text className="text-lg font-bold text-gray-900">{`${user?.firstName} ${user?.lastName}`}</Text>
            <Text className="text-gray-600">{user?.email}</Text>
            {user?.phone && (
              <Text className="text-gray-600">{user?.phone}</Text>
            )}
          </View>
        </View>

        {/* Edit Profile Button */}
        {isAuthenticated && (
          <TouchableOpacity
            className="flex-row items-center justify-center bg-black py-3 px-6 rounded-full mb-8 self-center min-w-[50%]"
            onPress={() => navigation.navigate('EditProfile' as any)}
          >
            <Icon
              name="edit"
              size={20}
              color="white"
              style={{ marginRight: 8 }}
            />
            <Text className="text-white text-lg font-semibold">
              Edit Profile
            </Text>
          </TouchableOpacity>
        )}

        {/* Menu Items */}
        <View className="space-y-3 mb-8">
          {menuItems.map((item, index) =>
            !isAuthenticated && item.label === 'Sign Out' ? null : (
              <MenuItemComponent
                key={index}
                item={item}
                onPress={handleMenuPress}
              />
            ),
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileScreen;
