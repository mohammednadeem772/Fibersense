import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { logoutUser } from '../redux/slices/authSlice';
import { NavigationProps } from '../types';
import { RootState } from '../redux/store';
import Icon from 'react-native-vector-icons/Feather';
import IonIcon from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../redux/hook';
import { StackActions } from '@react-navigation/native';

// --- Interface Definitions (Important for type safety) ---
interface MenuItem {
  icon: string;
  label: string;
  screen?: string;
  action?: () => void;
  iconSet?: 'Feather' | 'Ionicons';
}

// Helper Component for a cleaner menu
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
// -------------------------------------------------------------

const ProfileScreen: React.FC<NavigationProps> = ({ navigation }) => {
  // Access user data from Redux state
  const user = useAppSelector((state: RootState) => state.auth.user);
  console.log('user', user);
  const dispatch = useAppDispatch();

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      navigation.reset({
        index: 0,
        routes: [{ name: 'Auth' }],
      });
    } catch (err) {
      console.log('❌ logout failed:', err);
      navigation.dispatch(StackActions.replace('Auth'));
    }
  };

  // Menu items mapped to corresponding screens as per your previous requests
  const menuItems: MenuItem[] = [
    // Settings -> SettingsPermission (Permissions)
    { icon: 'sliders', label: 'Permissions', screen: 'SettingsPermission' },
    // My Surveys -> BlockOverview
    {
      icon: 'map',
      iconSet: 'Feather',
      label: 'My Surveys',
      screen: 'BlockOverview',
    },
    // Meter Scan
    { icon: 'scan', label: 'Meter Scan', screen: 'MeterReadingsList' },
    // Files Management
    { icon: 'folder', label: 'Files Management', screen: 'FileManagement' },
    // General App Settings (If distinct from Permissions)
    { icon: 'settings', label: 'App Settings', screen: 'Settings' },
    // Help Center
    { icon: 'help-circle', label: 'Help Center', screen: 'HelpCenter' },
    // Sign Out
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

  // Determine if the user is authenticated (name is not 'Guest User')
  const isAuthenticated = user?.firstName !== 'Guest User';

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 px-4 pt-8">
        {/* 1. Header Section: Profile Picture, Name, Contact */}
        <View className="flex-row items-center mb-8 px-2">
          {/* Profile Initials (since no profilePic is available in login data) */}
          <View className="w-20 h-20 rounded-full mr-4 border-2 border-gray-200 bg-blue-100 justify-center items-center overflow-hidden">
            <Text className="text-3xl font-bold text-blue-800">
              {getInitials(user?.firstName || '')}
            </Text>
          </View>

          {/* User Details - Using Redux state data */}
          <View className="flex-1">
            <Text className="text-lg font-bold text-gray-900">{`${user?.firstName} ${user?.lastName}`}</Text>
            <Text className="text-gray-600">{user?.email}</Text>
            {/* Display phone if available in the user object */}
            {user?.phone && (
              <Text className="text-gray-600">{user?.phone}</Text>
            )}
          </View>
        </View>

        {/* 2. Edit Profile Button */}
        {isAuthenticated && (
          <TouchableOpacity
            className="flex-row items-center justify-center bg-black py-3 px-6 rounded-full mb-8 self-center min-w-[50%]"
            onPress={() => navigation.navigate('EditProfile' as any)} // Assuming an 'EditProfile' screen exists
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

        {/* 3. Dynamic Menu Items */}
        <View className="space-y-3 mb-8">
          {menuItems.map((item, index) =>
            // Hide Sign Out if not authenticated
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
