import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CustomDropdown from '../components/CustomDropdown';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { useAppDispatch, useAppSelector } from '../redux/hook';
import { loginUser } from '../redux/slices/authSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PERMISSIONS_KEY } from '../storage/storageKeys';
import { useAlert } from '../components/AlertProvider';

const LoginScreen = ({ navigation }: any) => {
  const { showAlert } = useAlert();
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector(state => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userType, setUserType] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      showAlert('Validation', 'Please enter email & password');
      return;
    }

    try {
      const user = await dispatch(
        loginUser({ username: email, password }),
      ).unwrap();
      console.log('✅ user:', user);
      const permissionsJson = await AsyncStorage.getItem(PERMISSIONS_KEY);
      if (permissionsJson) {
        const permissions = JSON.parse(permissionsJson);
        const hasEssentialPermissions =
          permissions.location && permissions.camera && permissions.storage;

        if (hasEssentialPermissions) {
          // Skip to main app if permissions already granted
          navigation.replace('Main');
        } else {
          // Show permission screen
          navigation.navigate('SettingsPermission');
        }
      } else {
        // First time - show permission screen
        navigation.navigate('SettingsPermission');
      }
    } catch (err: any) {
      console.log('❌ login failed:', err);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        className="px-6 py-12"
      >
        <View className="items-center top-2 left-2">
          <Image
            source={require('../assets/icons/app-logo.png')}
            style={{ width: 270, height: 55, resizeMode: 'contain' }}
          />
        </View>

        <Text className="text-3xl font-bold text-black m-2 self-center">
          Login
        </Text>

        <View className="w-full mt-4">
          <CustomDropdown
            label="User Type"
            selectedValue={userType}
            onValueChange={setUserType}
            options={['Surveyor', 'Supervisor', 'Admin']}
          />

          <CustomInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            placeholder="Enter your email"
          />

          <CustomInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Enter your password"
          />

          {error && (
            <Text className="text-red-600 text-sm mb-4 text-center">
              {error}
            </Text>
          )}

          <TouchableOpacity className="self-end mb-12">
            <Text className="text-blue-600 text-base">Forgot Password</Text>
          </TouchableOpacity>

          <CustomButton
            title={loading ? 'Logging in...' : 'Log in'}
            onPress={handleLogin}
            buttonClassName={`py-4 rounded-lg mb-4 ${
              loading ? 'bg-gray-400' : 'bg-black'
            }`}
            textClassName="text-white text-center text-lg font-semibold"
            disabled={loading}
            loading={loading}
          />

          <CustomButton
            title="Sign up"
            onPress={() => {}}
            type="outline"
            buttonClassName="border-2 border-black py-4 rounded-lg"
            textClassName="text-black text-center text-lg font-semibold"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default LoginScreen;
