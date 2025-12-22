import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { NavigationProps } from '../types';
import { BOQItem } from '../types';
import CustomButton from '../components/CustomButton';
import { CustomHeader } from '../components/CustomHeader';
import { useAlert } from '../components/AlertProvider';

// Dummy API response types
interface GPSData {
  routeLength: number;
  ofcLength: number;
  bufferPercentage: number;
}

interface Template {
  id: number;
  name: string;
}

interface Unit {
  id: number;
  name: string;
}

// Dummy API functions
const fetchGPSData = async (): Promise<GPSData> => {
  // Simulate API call
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        routeLength: 28,
        ofcLength: 28,
        bufferPercentage: 10,
      });
    }, 500);
  });
};

const fetchTemplates = async (): Promise<Template[]> => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve([
        { id: 1, name: 'Template 1' },
        { id: 2, name: 'Template 2' },
        { id: 3, name: 'Template 3' },
        { id: 4, name: 'Template 4' },
      ]);
    }, 500);
  });
};

const fetchUnits = async (): Promise<Unit[]> => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve([
        { id: 1, name: 'Meters' },
        { id: 2, name: 'Kilograms' },
        { id: 3, name: 'Pieces' },
        { id: 4, name: 'Units' },
        { id: 5, name: 'Litres' },
      ]);
    }, 500);
  });
};

const BOQScreen: React.FC<NavigationProps> = ({ navigation }) => {
  const { showAlert } = useAlert();
  const [activeTab, setActiveTab] = useState<'GPS' | 'Block'>('GPS');
  const [gpsData, setGpsData] = useState<GPSData | null>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [showTemplateDropdown, setShowTemplateDropdown] = useState(false);
  const [showUnitModal, setShowUnitModal] = useState(false);
  const [currentItemId, setCurrentItemId] = useState<number>(-1);
  const [additionalItems, setAdditionalItems] = useState<BOQItem[]>([
    { id: 1, description: '', quantity: 1, unit: '' },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useEffect(() => {
    loadInitialData();

    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => setIsKeyboardVisible(true),
    );
    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => setIsKeyboardVisible(false),
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  const loadInitialData = async () => {
    try {
      const [gpsResponse, templatesResponse, unitsResponse] = await Promise.all(
        [fetchGPSData(), fetchTemplates(), fetchUnits()],
      );
      setGpsData(gpsResponse);
      setTemplates(templatesResponse);
      setUnits(unitsResponse);
      if (templatesResponse.length > 0) {
        setSelectedTemplate(templatesResponse[0].name);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      showAlert('Error', 'Failed to load initial data');
    }
  };

  const handleAddItem = (): void => {
    setAdditionalItems(prev => [
      ...prev,
      {
        id: Date.now(), // ✅ Use number instead of string
        description: '',
        quantity: 1,
        unit: '',
      },
    ]);
  };
  const updateItem = (
    id: number,
    field: keyof BOQItem,
    value: string | number,
  ): void => {
    setAdditionalItems(prev =>
      prev.map(item => (item.id === id ? { ...item, [field]: value } : item)),
    );
  };

  const removeItem = (id: number): void => {
    if (additionalItems.length === 1) {
      showAlert('Info', 'At least one item is required');
      return;
    }
    setAdditionalItems(prev => prev.filter(item => item.id !== id));
  };

  const openUnitPicker = (itemId: number) => {
    setCurrentItemId(itemId);
    setShowUnitModal(true);
  };

  const selectUnit = (unitName: number) => {
    updateItem(currentItemId, 'unit', unitName);
    setShowUnitModal(false);
  };

  const completeBoq = async () => {
    // Validation
    const hasEmptyFields = additionalItems.some(
      item => !item.description || !item.unit || item.quantity <= 0,
    );

    if (hasEmptyFields) {
      showAlert('Validation Error', 'Please fill all required fields');
      return;
    }

    try {
      setIsLoading(true);
      // Simulate API call
      await new Promise<void>(resolve => setTimeout(resolve, 1000));

      showAlert('Success!', 'BOQ data saved successfully!', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      console.error('Error completing BOQ:', error);
      showAlert('Error', 'Failed to save BOQ data.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading || !gpsData) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#000" />
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-gray-50"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      {/* Fixed Header */}
      <View className="bg-white border-b border-gray-200">
        <CustomHeader
          title="BOQ Items Estimation"
          showBackButton={true}
          headerStyle="minimal"
        />
      </View>

      <View className="flex-1">
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="p-4">
            {/* Tab Selection */}
            <View className="flex-row mb-4 bg-gray-100 rounded-full p-1">
              <TouchableOpacity
                className={`flex-1 py-3 rounded-full ${
                  activeTab === 'GPS' ? 'bg-blue-600' : 'bg-transparent'
                }`}
                onPress={() => setActiveTab('GPS')}
              >
                <Text
                  className={`text-center font-semibold ${
                    activeTab === 'GPS' ? 'text-white' : 'text-gray-600'
                  }`}
                >
                  GPS
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className={`flex-1 py-3 rounded-full ${
                  activeTab === 'Block' ? 'bg-blue-600' : 'bg-transparent'
                }`}
                onPress={() => setActiveTab('Block')}
              >
                <Text
                  className={`text-center font-semibold ${
                    activeTab === 'Block' ? 'text-white' : 'text-gray-600'
                  }`}
                >
                  Block
                </Text>
              </TouchableOpacity>
            </View>

            {/* GPS Info Card */}
            <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-3">
                <Icon
                  name="navigate-circle-outline"
                  size={24}
                  color="#374151"
                />
                <Text className="ml-2 font-semibold text-gray-800">
                  Route Length: {gpsData.routeLength}KM
                </Text>
              </View>
              <View className="flex-row items-center">
                <Icon name="git-network-outline" size={24} color="#374151" />
                <Text className="ml-2 text-gray-800">
                  OFC Length: {gpsData.ofcLength}KM + {gpsData.bufferPercentage}
                  % <Text className="text-green-600 font-medium">(Buffer)</Text>
                </Text>
              </View>
            </View>

            {/* Template Selection */}
            <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
              <Text className="text-base font-bold text-gray-800 mb-3">
                Select BOQ Item Templates
              </Text>

              <TouchableOpacity
                className="bg-gray-50 border border-gray-300 rounded-xl p-3 flex-row justify-between items-center"
                onPress={() => setShowTemplateDropdown(!showTemplateDropdown)}
              >
                <Text className="text-gray-800">
                  {selectedTemplate || 'Select template'}
                </Text>
                <Icon
                  name={showTemplateDropdown ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color="#6B7280"
                />
              </TouchableOpacity>

              {showTemplateDropdown && (
                <View className="mt-2 bg-white border border-gray-200 rounded-xl overflow-hidden">
                  {templates.map((template, index) => (
                    <TouchableOpacity
                      key={template.id}
                      className={`p-3 ${
                        index !== templates.length - 1
                          ? 'border-b border-gray-200'
                          : ''
                      } ${
                        selectedTemplate === template.name ? 'bg-blue-50' : ''
                      }`}
                      onPress={() => {
                        setSelectedTemplate(template.name);
                        setShowTemplateDropdown(false);
                      }}
                    >
                      <Text
                        className={`${
                          selectedTemplate === template.name
                            ? 'text-blue-600 font-semibold'
                            : 'text-gray-800'
                        }`}
                      >
                        {template.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Additional Items - Scrollable Section */}
            <View
              className="bg-white rounded-2xl p-4 mb-4 shadow-sm"
              style={{ maxHeight: 400 }}
            >
              <Text className="text-base font-bold text-gray-800 mb-3">
                Add Additional Items
              </Text>

              <ScrollView
                showsVerticalScrollIndicator={true}
                nestedScrollEnabled={true}
              >
                {additionalItems.map((item, index) => (
                  <View key={item.id} className="mb-4">
                    {/* Item Description */}
                    <View className="mb-3">
                      <Text className="text-gray-700 font-medium mb-2">
                        Item Description *
                      </Text>
                      <TextInput
                        className="bg-gray-50 border border-gray-300 rounded-xl p-3 text-gray-800"
                        placeholder="e.g: Cable, Router etc."
                        value={item.description}
                        onChangeText={value =>
                          updateItem(item.id, 'description', value)
                        }
                      />
                    </View>

                    {/* Quantity and Unit */}
                    <View className="flex-row mb-3" style={{ gap: 12 }}>
                      <View className="flex-1">
                        <Text className="text-gray-700 font-medium mb-2">
                          Quantity *
                        </Text>
                        <TextInput
                          className="bg-gray-50 border border-gray-300 rounded-xl p-3 text-gray-800"
                          value={item.quantity.toString()}
                          onChangeText={value =>
                            updateItem(
                              item.id,
                              'quantity',
                              parseInt(value) || 1,
                            )
                          }
                          keyboardType="numeric"
                        />
                      </View>
                      <View className="flex-1">
                        <Text className="text-gray-700 font-medium mb-2">
                          Unit *
                        </Text>
                        <TouchableOpacity
                          className="bg-gray-50 border border-gray-300 rounded-xl p-3 flex-row justify-between items-center"
                          onPress={() => openUnitPicker(item.id)}
                        >
                          <Text className="text-gray-800">
                            {item.unit || 'Select Unit'}
                          </Text>
                          <Icon name="chevron-down" size={16} color="#6B7280" />
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Action Buttons */}
                    <View className="flex-row" style={{ gap: 8 }}>
                      <View className="flex-1">
                        <CustomButton
                          title="Add BOQ Item"
                          onPress={handleAddItem}
                          type="primary"
                          buttonClassName="bg-black rounded-xl py-3"
                          textClassName="text-white font-semibold text-center"
                        />
                      </View>
                      <TouchableOpacity
                        className="px-4 bg-gray-100 rounded-xl py-3 items-center justify-center"
                        onPress={() => removeItem(item.id)}
                      >
                        <Icon name="trash-outline" size={20} color="#EF4444" />
                      </TouchableOpacity>
                    </View>

                    {index < additionalItems.length - 1 && (
                      <View className="h-px bg-gray-200 my-4" />
                    )}
                  </View>
                ))}

                {/* Add Another Item Link */}
                <TouchableOpacity
                  className="flex-row items-center justify-center py-3 border border-dashed border-gray-300 rounded-xl mt-2"
                  onPress={handleAddItem}
                >
                  <Icon name="add-circle-outline" size={20} color="#6B7280" />
                  <Text className="text-gray-600 ml-2 font-medium">
                    Add another Item
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </View>

            {/* Spacer for sticky footer */}
            <View style={{ height: isKeyboardVisible ? 0 : 280 }} />
          </View>
        </ScrollView>

        {/* Sticky BOQ Summary and Save Button */}
        <View className="absolute bottom-0 left-0 right-0 bg-gray-50 rounded-t-xl border-t border-gray-200 pt-4 pb-6 px-4">
          {/* BOQ Summary */}
          {!isKeyboardVisible && (
            <>
              <View className="bg-white rounded-2xl p-4 mb-3 shadow-sm border-l-4 border-gray-200 ">
                <Text className="text-base font-bold text-gray-800 mb-3">
                  BOQ Items Summary
                </Text>
                <View className="space-y-2">
                  <View className="flex-row items-start mb-2">
                    <Icon
                      name="git-network-outline"
                      size={20}
                      color="#10B981"
                    />
                    <Text className="text-gray-700 ml-2 flex-1">
                      OFC Length: {gpsData.ofcLength}KM +{' '}
                      {gpsData.bufferPercentage}%{' '}
                      <Text className="text-green-600">(Buffer)</Text>
                    </Text>
                  </View>
                  <View className="flex-row items-start mb-2">
                    <Icon
                      name="document-text-outline"
                      size={20}
                      color="#10B981"
                    />
                    <Text className="text-gray-700 ml-2 flex-1">
                      Template Selected: {selectedTemplate}
                    </Text>
                  </View>
                  {additionalItems.map(
                    item =>
                      item.description && (
                        <View
                          key={item.id}
                          className="flex-row items-start mb-2"
                        >
                          <Icon name="cube-outline" size={20} color="#10B981" />
                          <Text className="text-gray-700 ml-2 flex-1">
                            Additional Item: {item.quantity} {item.description}
                          </Text>
                        </View>
                      ),
                  )}
                </View>
              </View>

              {/* Save Button */}
              <CustomButton
                title={isLoading ? 'Saving...' : 'Save & Return'}
                onPress={completeBoq}
                type="primary"
                disabled={isLoading}
                loading={isLoading}
                buttonClassName="bg-black rounded-xl py-4"
                textClassName="text-white text-base font-bold text-center"
              />
            </>
          )}
        </View>
      </View>

      {/* Unit Selection Modal */}
      <Modal
        visible={showUnitModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowUnitModal(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-4">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-bold text-gray-800">
                Select Unit
              </Text>
              <TouchableOpacity onPress={() => setShowUnitModal(false)}>
                <Icon name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={units}
              keyExtractor={item => `unit-${item.id}`}
              renderItem={({ item }) => (
                <TouchableOpacity
                  className="py-4 border-b border-gray-200"
                  onPress={() => selectUnit(Number(item.name))}
                >
                  <Text className="text-gray-800 text-base">{item.name}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

export default BOQScreen;
