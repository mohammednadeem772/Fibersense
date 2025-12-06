import React from 'react';
import { View, Text, Image } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { ProgressBar } from './ProgressBar';
import { StatusBadge } from './StatusBadge';
import { StatBox } from './StatBox';
import { InfoRow } from './InfoRow';
import {
  getStatusColor,
  getProgressColor,
  calculateProgress,
} from '../utils/helper';
import CustomButton from './CustomButton';

type CardVariant = 'info' | 'view' | 'route' | 'summary';

interface CardData {
  name: string;
  status: 'Assigned' | 'In Progress' | 'Completed' | 'Review' | 'Not Started';
  dueDate?: string;
  gps?: { completed: number; total: number };
  distance?: { covered: number; total: number };
  totalGPs?: number;
  totalDistance?: number;
  distanceCovered?: number;
  images?: number;
  videos?: number;
  boq?: number;
  startDate?: string;
  lastUpdated?: string;
}

interface DynamicCardProps {
  variant: CardVariant;
  data: CardData;
  onPress?: () => void;
  borderColor?: string;
}

export const DynamicCard: React.FC<DynamicCardProps> = ({
  variant,
  data,
  onPress,
  borderColor = 'border-gray-300',
}) => {
  console.log("Data-status",data.status)
  const statusColor = getStatusColor(data.status);
  const progressColor = getProgressColor(data.status);
  const isInProgress = data.status === 'In Progress';

  // Calculate progress values
  const gpsProgress = data.gps
    ? calculateProgress(data.gps.completed, data.gps.total)
    : 0;

  const distanceProgress = data.gps
    ? calculateProgress(data.distance!.covered, data.distance!.total)
    : calculateProgress(data.distanceCovered || 0, data.totalDistance || 0);

  // Determine if button should show
  const showButton = variant === 'view' || variant === 'route';

  // Get button text based on variant
  const getButtonText = () => {
    if (variant === 'route') {
      return isInProgress ? 'Resume Survey' : 'Start Survey';
    }
    return 'View Block';
  };

  // Get button color
  const buttonColor =
    variant === 'route' && isInProgress ? 'bg-blue-600' : 'bg-black';

  // Render header icon
  const renderHeaderIcon = () => {
    if (variant === 'route') {
      return (
        <Image
          source={require('../assets/icons/ring-pin.png')}
          style={{ width: 22, height: 22 }}
        />
      );
    }
    return <Icon name="location-outline" size={20} color="#333" />;
  };

  // Render title
  const renderTitle = () => {
    const title = variant === 'route' ? data.name : `Block: ${data.name}`;
    return (
      <Text className="text-lg font-bold text-gray-950 ml-2">{title}</Text>
    );
  };

  return (
    <View className={`bg-white rounded-2xl p-4 mx-2 my-4 pb-4 shadow-lg border ${borderColor} shadow-sm`}>
      {/* Header - Only for non-summary variants */}
      {variant !== 'summary' && (
        <View className="flex-row justify-between items-start mb-4">
          <View className="flex-row items-center">
            {renderHeaderIcon()}
            {renderTitle()}
          </View>
          <StatusBadge status={data.status} colorClass={statusColor} />
        </View>
      )}

      {/* Summary variant: Date Info */}
      {variant === 'summary' && (
        <View className="mb-3">
          <View className="flex-row items-center mb-1">
            <Text className="text-xs text-gray-950">Start Date: </Text>
            <Text className="text-xs text-blue-600 font-medium">
              {data.startDate}
            </Text>
          </View>
          <View className="flex-row items-center">
            <Text className="text-xs text-gray-950">Last Updated: </Text>
            <Text className="text-xs text-blue-600 font-medium">
              {data.lastUpdated}
            </Text>
          </View>
        </View>
      )}

      {/* Summary variant: Stats Grid */}
      {variant === 'summary' && (
        <View className="flex-row justify-between mb-3 pb-3 border-b border-gray-200">
          <View>
            <Text className="text-xs text-gray-950 mb-1">Total GPs:</Text>
            <Text className="text-base font-bold text-gray-950">
              {data.totalGPs || data.gps?.total || 0}
            </Text>
          </View>
          <View>
            <Text className="text-xs text-gray-950 mb-1">Total Distance:</Text>
            <Text className="text-base font-bold text-green-600">
              {data.totalDistance || data.distance?.total || 0} KM
            </Text>
          </View>
        </View>
      )}

      {/* Summary variant: Media & BOQ Stats */}
      {variant === 'summary' && (
        <View className="flex-row justify-between mb-3 pb-3 border-b border-gray-200">
          <View className="flex-row items-center">
            <Icon name="image-outline" size={16} color="#6B7280" />
            <Text className="text-xs text-gray-950 ml-1">
              Images:{' '}
              <Text className="font-bold text-gray-950">
                {data.images || 0}
              </Text>
            </Text>
          </View>
          <View className="flex-row items-center">
            <Icon name="videocam-outline" size={16} color="#6B7280" />
            <Text className="text-xs text-gray-950 ml-1">
              Videos:{' '}
              <Text className="font-bold text-gray-950">
                {data.videos || 0}
              </Text>
            </Text>
          </View>
          <View className="flex-row items-center">
            <Image
              source={require('../assets/icons/boq-box.png')}
              style={{ width: 16, height: 16 }}
            />
            <Text className="text-xs text-gray-950 ml-1">
              BOQ:{' '}
              <Text className="font-bold text-gray-950">{data.boq || 0}</Text>
            </Text>
          </View>
        </View>
      )}

      {/* Due Date (Block variants only) */}
      {data.dueDate &&
        variant !== 'view' &&
        variant !== 'route' &&
        variant !== 'summary' && (
          <View className="flex-row items-center mb-4">
            <Icon name="calendar-outline" size={16} color="#6B7280" />
            <Text className="text-sm text-gray-950 ml-1">
              Due Date: {data.dueDate}
            </Text>
          </View>
        )}

      {/* Due Date & GP Stats Row (View variant only) */}
      {variant === 'view' && data.gps && (
        <View className="flex-row justify-between items-center mb-3">
          <View className="flex-row items-center">
            <Icon name="calendar-outline" size={16} color="#6B7280" />
            <Text className="text-sm text-gray-950 ml-1">
              Due Date: {data.dueDate}
            </Text>
          </View>
        </View>
      )}

      {/* Stats Row for Route variant */}
      {variant === 'route' && (
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-sm text-gray-950">
            Total GPs:{' '}
            <Text className="font-bold text-blue-600">{data.totalGPs}</Text>
          </Text>
          <Text className="text-sm text-gray-950">
            Total Distance:{' '}
            <Text className="font-bold text-green-600">
              {data.totalDistance} KM
            </Text>
          </Text>
        </View>
      )}

      {/* Gram Panchayats Progress (Info, View, and Summary variants) */}
      {data.gps && variant !== 'route' && (
        <View className="mb-3">
          {variant === 'summary' ? (
            <>
              <View className="flex-row justify-between mb-1">
                <Text className="text-sm text-gray-700 font-medium">
                  Gram Panchayats
                </Text>
                <Text className="text-sm text-gray-950 font-bold">
                  {data.gps.completed} / {data.gps.total} GPs
                </Text>
              </View>
              <ProgressBar progress={gpsProgress} colorClass="bg-orange-500" />
            </>
          ) : variant === 'info' ? (
            <>
              <InfoRow
                label="Gram Panchayats"
                value={`${data.gps.completed} / ${data.gps.total} GPs`}
              />
              <View className="mt-2">
                <ProgressBar
                  progress={gpsProgress}
                  colorClass={progressColor}
                />
              </View>
            </>
          ) : (
            <>
              <Text className="text-sm text-gray-950 mb-1">
                Gram Panchayats
              </Text>
              <ProgressBar progress={gpsProgress} colorClass={progressColor} />
            </>
          )}
        </View>
      )}

      {/* In Progress Details for Route variant */}
      {variant === 'route' && isInProgress && data.images !== undefined && (
        <View className="flex-row justify-between items-center mb-3">
          <View className="flex-row">
            <View className="flex-row items-center mr-4">
              <Icon name="image-outline" size={14} color="#6B7280" />
              <Text className="text-sm text-gray-950 ml-1">
                Images:{' '}
                <Text className="font-bold text-gray-950">{data.images}</Text>
              </Text>
            </View>
            <View className="flex-row items-center">
              <Icon name="videocam-outline" size={14} color="#6B7280" />
              <Text className="text-sm text-gray-950 ml-1">
                Videos:{' '}
                <Text className="font-bold text-gray-950">{data.videos}</Text>
              </Text>
            </View>
          </View>
          <View className="flex-row items-center">
            <Image
              source={require('../assets/icons/boq-box.png')}
              style={{ width: 16, height: 16 }}
            />
            <Text className="text-sm text-gray-950 ml-1">
              BOQ: <Text className="font-bold text-gray-950">{data.boq}</Text>
            </Text>
          </View>
        </View>
      )}

      {/* Distance Covered */}
      {variant !== 'summary' && (
        <View className={variant === 'info' ? 'mb-4' : 'mb-3'}>
          {variant === 'info' ? (
            <>
              <InfoRow
                label="Distance Covered"
                value={`${data.distance!.covered} / ${
                  data.distance!.total
                } KMs`}
              />
              <View className="mt-2">
                <ProgressBar
                  progress={distanceProgress}
                  colorClass="bg-green-500"
                />
              </View>
            </>
          ) : variant === 'view' ? (
            <>
              <View className="flex-row justify-between mb-3">
                <Text className="text-sm text-gray-950">Distance Covered</Text>
                <Text className="text-sm text-gray-950 font-medium">
                  {data.distance!.covered} / {data.distance!.total} KMs
                </Text>
              </View>
              <ProgressBar
                progress={distanceProgress}
                colorClass="bg-green-500"
              />
            </>
          ) : (
            <>
              <InfoRow
                label="Distance Covered"
                value={`${data.distanceCovered} / ${data.totalDistance} KMs`}
              />
              {isInProgress && (
                <View className="mt-2">
                  <ProgressBar
                    progress={distanceProgress}
                    colorClass="bg-blue-600"
                  />
                </View>
              )}
            </>
          )}
        </View>
      )}

      {/* Distance Progress for Summary variant */}
      {variant === 'summary' && (
        <View>
          <View className="flex-row justify-between mb-1">
            <Text className="text-sm text-gray-700 font-medium">
              Distance Covered
            </Text>
            <Text className="text-sm text-gray-950 font-bold">
              {data.distance?.covered || data.distanceCovered || 0} /{' '}
              {data.distance?.total || data.totalDistance || 0} KMs
            </Text>
          </View>
          <ProgressBar progress={distanceProgress} colorClass="bg-green-500" />
        </View>
      )}

      {/* Stats Boxes (Block variants only, not summary) */}
      {data.gps && variant !== 'route' && variant !== 'summary' && (
        <View className="flex-row justify-between items-center mb-4">
          <View className="flex-1 mr-2">
            <StatBox
              value={data.gps.total}
              label="Total GPs"
              bgColor="bg-blue-50"
              textColor="text-blue-700"
              borderColor="border-blue-100"
            />
          </View>
          <View className="flex-1 ml-2">
            <StatBox
              value={`${data.distance!.total} KM`}
              label="Total Distance"
              bgColor="bg-green-50"
              textColor="text-green-700"
              borderColor="border-green-100"
            />
          </View>
        </View>
      )}

      {/* Action Button */}
      {showButton && onPress && (
        <CustomButton
          title={getButtonText()}
          onPress={onPress}
          iconPosition="left"
          buttonClassName={`py-3.5 rounded-xl ${buttonColor}`}
          textClassName="text-white text-center text-lg font-semibold"
        />
      )}
    </View>
  );
};
