import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { login } from '../store/slices/authSlice';
import { NavigationProps } from '../types';
import { User } from '../types';
import { SafeAreaView } from 'react-native-safe-area-context';
import CustomDropdown from '../components/CustomDropdown';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';

const LoginScreen: React.FC<NavigationProps> = ({ navigation }) => {
  const [email, setEmail] = useState<string>('vivek.sharma@gmail.com');
  const [password, setPassword] = useState<string>('');
  const [userType, setUserType] = useState('Surveyor');

  const dispatch = useDispatch();

  const handleLogin = (): void => {
    const user: User = {
      id: '1',
      name: 'Vivek Sharma',
      email: email,
      type: userType as 'Surveyor' | 'Supervisor' | 'Admin',
      phone: '+91-812 3456 789',
    };

    dispatch(login(user));
    navigation.navigate('SettingsPermission');
  };

  // Refined custom colors based on the provided logo image:
  const LOGO_DARK_GREEN = '#1D7039'; // A refined dark forest green
  const LOGO_GOLD_YELLOW = '#F0C10E'; // A refined gold/mustard yellow

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        className="px-6 py-12"
      >
        {/* 1. Logo Section (SENSETRACK) */}
        {/* Adjusted: Centered, larger text, specific green/yellow colors */}
        <View className="items-center mb-10">
          <Text className="text-4xl font-bold tracking-wider">
            <Text style={{ color: LOGO_DARK_GREEN }}>FIBER</Text>
            <Text style={{ color: LOGO_GOLD_YELLOW }}>SENSE</Text>
          </Text>
        </View>

        {/* 2. Login Title */}
        <Text className="text-3xl font-bold text-black mb-8 self-center">
          Login
        </Text>

        {/* 3. Login Form */}
        <View className="w-full">
          {/* User Type Field (Static Input) */}
          <CustomDropdown
            label="User Type"
            selectedValue={userType}
            onValueChange={setUserType}
            options={['Surveyor', 'Supervisor', 'Admin']}
          />

          {/* Email Field */}
          <CustomInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            placeholder="Enter your email"
          />

          {/* Password Field */}
          <CustomInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Enter your password"
          />

          {/* Forgot Password Link */}
          <TouchableOpacity className="self-end mb-12">
            <Text className="text-blue-600 text-base">Forgot Password</Text>
          </TouchableOpacity>

          {/* 4. Log In Button (Black Background) */}
          <CustomButton
            title="Log in"
            onPress={handleLogin}
            iconPosition="left"
            buttonClassName="bg-black py-4 rounded-lg mb-4"
            textClassName="text-white text-center text-xl font-semibold"
          />
          {/* 5. Sign Up Button (Bordered/Outlined) */}
          <CustomButton
            title="Sign up"
            onPress={() => {}}
            iconPosition="left"
            type="outline"
            buttonClassName="border-2 border-black py-4 rounded-lg"
            textClassName="text-black text-center text-xl font-semibold"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default LoginScreen;
