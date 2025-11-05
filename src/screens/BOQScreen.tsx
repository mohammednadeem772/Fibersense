import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { NavigationProps } from '../types';
import { BOQItem } from '../types';

const BOQScreen: React.FC<NavigationProps> = ({ navigation }) => {
  const [selectedTemplate, setSelectedTemplate] = useState<string>('Template 1');
  const [additionalItems, setAdditionalItems] = useState<BOQItem[]>([
    { id: '1', description: '', quantity: 1, unit: '' }
  ]);
  const [routeLength] = useState<number>(28);

  const templates: string[] = ['Template 1', 'Template 2', 'Template 3', 'Template 4'];
  const units: string[] = ['Meters', 'Kilograms', 'Pieces', 'Units', 'Litres'];

  const handleAddItem = (): void => {
    setAdditionalItems(prev => [
      ...prev,
      { id: Date.now().toString(), description: '', quantity: 1, unit: '' }
    ]);
  };

  const updateItem = (id: string, field: keyof BOQItem, value: string | number): void => {
    setAdditionalItems(prev => 
      prev.map(item => 
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const removeItem = (id: string): void => {
    setAdditionalItems(prev => prev.filter(item => item.id !== id));
  };

  return (
    <ScrollView className="flex-1 bg-white">
      {/* Header */}
      <View className="bg-blue-600 px-6 pt-12 pb-6">
        <Text className="text-white text-2xl font-bold text-center">BOQ Items Estimation</Text>
      </View>

      <View className="p-6 space-y-6">
        {/* GPS Info */}
        <View className="bg-blue-50 rounded-lg p-4">
          <Text className="text-lg font-bold text-gray-800 mb-2">GPS</Text>
          <View className="space-y-1">
            <Text className="text-gray-700">Route Length: {routeLength}KM</Text>
            <Text className="text-gray-700">OFC Length: {routeLength}KM + 10% (Buffer)</Text>
          </View>
        </View>

        {/* Template Selection */}
        <View>
          <Text className="text-lg font-bold text-gray-800 mb-3">Select BOQ Item Templates</Text>
          <Text className="text-gray-600 mb-3">Select template</Text>
          
          <View className="flex-row flex-wrap -mx-1">
            {templates.map((template) => (
              <TouchableOpacity
                key={template}
                className={`flex-1 min-w-[45%] mx-1 mb-2 p-3 rounded-lg border ${
                  selectedTemplate === template 
                    ? 'bg-blue-600 border-blue-600' 
                    : 'bg-gray-50 border-gray-300'
                }`}
                onPress={() => setSelectedTemplate(template)}
              >
                <Text className={`text-center font-medium ${
                  selectedTemplate === template ? 'text-white' : 'text-gray-800'
                }`}>
                  {template}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Additional Items */}
        <View>
          <Text className="text-lg font-bold text-gray-800 mb-3">Add Additional Items</Text>
          
          {additionalItems.map((item, index) => (
            <View key={item.id} className="bg-gray-50 rounded-lg p-4 mb-4">
              <Text className="text-gray-700 font-medium mb-3">Item {index + 1}</Text>
              
              {/* Item Description */}
              <View className="mb-3">
                <Text className="text-gray-600 mb-1">Item Description *</Text>
                <TextInput
                  className="bg-white rounded-lg p-3 text-gray-800 border border-gray-300"
                  placeholder="eg: Cable, Router etc."
                  value={item.description}
                  onChangeText={(value) => updateItem(item.id, 'description', value)}
                />
              </View>

              {/* Quantity and Unit */}
              <View className="flex-row space-x-3">
                <View className="flex-1">
                  <Text className="text-gray-600 mb-1">Quantity *</Text>
                  <TextInput
                    className="bg-white rounded-lg p-3 text-gray-800 border border-gray-300"
                    value={item.quantity.toString()}
                    onChangeText={(value) => updateItem(item.id, 'quantity', parseInt(value) || 1)}
                    keyboardType="numeric"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-600 mb-1">Unit *</Text>
                  <TouchableOpacity className="bg-white rounded-lg p-3 border border-gray-300 flex-row justify-between items-center">
                    <Text className="text-gray-800">
                      {item.unit || 'Select Unit'}
                    </Text>
                    <Icon name="chevron-down" size={16} color="#6B7280" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Remove Button for additional items */}
              {additionalItems.length > 1 && (
                <TouchableOpacity 
                  className="flex-row items-center mt-3"
                  onPress={() => removeItem(item.id)}
                >
                  <Icon name="trash-outline" size={18} color="#EF4444" />
                  <Text className="text-red-500 ml-2">Remove Item</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}

          {/* Add Another Item */}
          <TouchableOpacity 
            className="flex-row items-center justify-center py-3 border-2 border-dashed border-gray-300 rounded-lg"
            onPress={handleAddItem}
          >
            <Icon name="add" size={20} color="#6B7280" />
            <Text className="text-gray-600 ml-2">Add another item</Text>
          </TouchableOpacity>
        </View>

        {/* BOQ Summary */}
        <View className="bg-green-50 rounded-lg p-4 border border-green-200">
          <Text className="text-lg font-bold text-gray-800 mb-3">BOQ Items Summary</Text>
          <View className="space-y-2">
            <View className="flex-row items-center">
              <Icon name="checkmark-circle" size={20} color="#10B981" />
              <Text className="text-gray-700 ml-2">OFC Length: {routeLength}KM + 10% (Buffer)</Text>
            </View>
            <View className="flex-row items-center">
              <Icon name="checkmark-circle" size={20} color="#10B981" />
              <Text className="text-gray-700 ml-2">Template Selected: {selectedTemplate}</Text>
            </View>
            {additionalItems.map((item, index) => (
              item.description && (
                <View key={item.id} className="flex-row items-center">
                  <Icon name="checkmark-circle" size={20} color="#10B981" />
                  <Text className="text-gray-700 ml-2">
                    Additional Item: {item.quantity} {item.description}
                  </Text>
                </View>
              )
            ))}
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity className="bg-blue-600 rounded-lg py-4 items-center">
          <Text className="text-white text-lg font-bold">Save & Return</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default BOQScreen;