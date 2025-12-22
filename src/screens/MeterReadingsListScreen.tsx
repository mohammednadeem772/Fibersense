import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { CustomHeader } from '../components/CustomHeader';
import CustomButton from '../components/CustomButton';
import { STORAGE_KEY } from '../storage/storageKeys';
import { useAlert } from '../components/AlertProvider';



interface MeterReading {
  id: number;
  reading: string;
  location: { lat: number; long: number };
  timestamp: number;
}

const MeterReadingsListScreen: React.FC<{ navigation: any }> = ({
  navigation,
}) => {
  const { showAlert } = useAlert();
  const [readings, setReadings] = useState<MeterReading[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load readings from AsyncStorage
  const loadReadings = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        // const response = await fetch('YOUR_API_ENDPOINT');
        // const data = await response.json();
        const parsedReadings: MeterReading[] = JSON.parse(data);
        setReadings(parsedReadings);
      } else {
        setReadings([]);
      }
    } catch (error) {
      console.error('Error loading readings:', error);
      showAlert('Error', 'Failed to load readings');
    } finally {
      setLoading(false);
    }
  };

  // Load readings when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadReadings();
    }, []),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadReadings();
    setRefreshing(false);
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return `Today at ${date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday at ${date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  };

  const handleAddReading = () => {
    navigation.navigate('MeterScanner');
  };

  const handleCardPress = (reading: MeterReading) => {
    showAlert(
      'Reading Details',
      `Reading: ${reading.reading}\nLocation: ${reading.location.lat.toFixed(
        6,
      )}, ${reading.location.long.toFixed(6)}\nTime: ${formatDate(
        reading.timestamp,
      )}`,
      [
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => handleDeleteReading(reading.id),
        },
        { text: 'Close', style: 'cancel' },
      ],
    );
  };

  const handleDeleteReading = async (id: number) => {
    try {
      const updatedReadings = readings.filter(r => r.id !== id);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedReadings));
      setReadings(updatedReadings);
      showAlert('Success', 'Reading deleted successfully');
    } catch (error) {
      console.error('Error deleting reading:', error);
      showAlert('Error', 'Failed to delete reading');
    }
  };

  const EmptyState = () => (
    <View className="flex-1 justify-center items-center px-8 py-20">
      <View className="bg-slate-300 p-6 rounded-full mb-6">
        <Icon name="speedometer-outline" size={64} color="#000" />
      </View>
      <Text className="text-gray-800 text-2xl font-bold text-center mb-3">
        No Readings Yet
      </Text>
      <Text className="text-gray-500 text-base text-center mb-8 leading-6">
        Start scanning meter readings to track and manage your utility
        consumption efficiently.
      </Text>
      <CustomButton
        title="Scan First Meter"
        onPress={handleAddReading}
        iconPosition="left"
        buttonClassName="bg-black p-4 rounded-lg m-4"
        textClassName="text-white text-center text-lg font-semibold"
      />
    </View>
  );

  const LoadingState = () => (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color="#000" />
      <Text>Loading readings...</Text>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="flex-1 px-5">
          <CustomHeader title="Meter Readings" showBackButton={false} />
          <LoadingState />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <>
      <SafeAreaView className="flex-1 bg-white">
        <CustomHeader
          title="Meter Readings"
          showBackButton={true}
          headerStyle="minimal"
        />

        {/* Stats Card */}
        {/* <View className="mt-4 mb-4 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl p-5 shadow-lg">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-purple-100 text-sm font-semibold mb-1">
                  Total Readings
                </Text>
                <Text className="text-white text-4xl font-bold">
                  {readings.length}
                </Text>
              </View>
              <View className="bg-white/20 p-4 rounded-2xl">
                <Icon name="bar-chart-outline" size={36} color="white" />
              </View>
            </View>
          </View> */}

        {readings.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <ScrollView
              className="flex-1"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 100 }}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              }
            >
              {readings.map((reading, index) => (
                <TouchableOpacity
                  key={reading.id}
                  onPress={() => handleCardPress(reading)}
                  activeOpacity={0.7}
                  className="mb-4"
                >
                  <View className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                    {/* Header */}
                    <View className="flex-row items-center justify-between mb-4">
                      <View className="flex-row items-center flex-1">
                        <View className="bg-slate-100 p-2.5 rounded-xl">
                          <Icon name="speedometer" size={24} color="#000" />
                        </View>
                        <View className="ml-3 flex-1">
                          <Text className="text-gray-500 text-xs font-semibold uppercase tracking-wide">
                            Reading #{index + 1}
                          </Text>
                          <Text className="text-gray-800 text-lg font-bold mt-0.5">
                            {reading.reading}
                          </Text>
                        </View>
                      </View>
                      <Icon name="chevron-forward" size={20} color="#9CA3AF" />
                    </View>

                    {/* Location */}
                    <View className="bg-gray-50 rounded-xl p-3 mb-3">
                      <View className="flex-row items-center mb-2">
                        <Icon name="location" size={16} color="#6B7280" />
                        <Text className="text-gray-600 text-xs font-semibold ml-1 uppercase tracking-wide">
                          Location
                        </Text>
                      </View>
                      <View className="flex-row justify-between">
                        <View className="flex-1 mr-2">
                          <Text className="text-gray-500 text-xs mb-1">
                            Lat
                          </Text>
                          <Text className="text-gray-800 text-sm font-mono font-semibold">
                            {reading.location.lat.toFixed(4)}
                          </Text>
                        </View>
                        <View className="flex-1 ml-2">
                          <Text className="text-gray-500 text-xs mb-1">
                            Long
                          </Text>
                          <Text className="text-gray-800 text-sm font-mono font-semibold">
                            {reading.location.long.toFixed(4)}
                          </Text>
                        </View>
                      </View>
                    </View>

                    {/* Timestamp */}
                    <View className="flex-row items-center">
                      <Icon name="time-outline" size={16} color="#9CA3AF" />
                      <Text className="text-gray-500 text-sm ml-2">
                        {formatDate(reading.timestamp)}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Fixed Add Button */}
            <View className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-gray-200 px-5 py-4">
              <CustomButton
                title="Add New Reading"
                onPress={handleAddReading}
                iconPosition="left"
                buttonClassName="bg-black py-4 rounded-lg mb-4"
                textClassName="text-white text-center text-lg font-semibold"
              />
            </View>
          </>
        )}
      </SafeAreaView>
    </>
  );
};

export default MeterReadingsListScreen;
