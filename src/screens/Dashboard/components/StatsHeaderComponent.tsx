// components/StatsHeaderComponent.tsx
import React from 'react';
import { View } from 'react-native';
import { DashboardData } from '../../../interfaces';
import StatCard from '../../../components/StatCard';

interface StatsHeaderProps {
  stats: DashboardData;
}

const StatsHeaderComponent: React.FC<StatsHeaderProps> = ({ stats }) => (
  <View className="bg-white px-6 pt-6 pb-4 shadow-sm border-b border-gray-100">
    <View className="flex-row flex-wrap justify-between gap-4">
      {stats.map((stat, index) => (
        <StatCard
          key={stat.key || index}
          value={stat.value}
          label={stat.label}
          icon={stat.icon}
          className={stat.className}
          variant={stat.variant}
        />
      ))}
    </View>
  </View>
);

export default StatsHeaderComponent;
