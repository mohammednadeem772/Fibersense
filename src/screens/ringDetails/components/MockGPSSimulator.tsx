// components/MockGPSSimulator.tsx
// Simulates realistic GPS movement for testing
import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useAlert } from '../../../components/AlertProvider';

interface Route {
  name: string;
  points: Array<{ lat: number; lng: number }>;
  description: string;
}

const MOCK_ROUTES: Route[] = [
  {
    name: 'Short Walk (200m)',
    description: 'Simple straight line, 10 points',
    points: [
      { lat: 13.0827, lng: 80.2707 },
      { lat: 13.0828, lng: 80.2708 },
      { lat: 13.0829, lng: 80.2709 },
      { lat: 13.0830, lng: 80.2710 },
      { lat: 13.0831, lng: 80.2711 },
      { lat: 13.0832, lng: 80.2712 },
      { lat: 13.0833, lng: 80.2713 },
      { lat: 13.0834, lng: 80.2714 },
      { lat: 13.0835, lng: 80.2715 },
      { lat: 13.0836, lng: 80.2716 },
    ],
  },
  {
    name: 'Square Route (400m)',
    description: 'Walk around a block',
    points: [
      { lat: 13.0827, lng: 80.2707 }, // Start
      { lat: 13.0830, lng: 80.2707 }, // North
      { lat: 13.0833, lng: 80.2707 },
      { lat: 13.0836, lng: 80.2707 }, // Corner 1
      { lat: 13.0836, lng: 80.2710 }, // East
      { lat: 13.0836, lng: 80.2713 },
      { lat: 13.0836, lng: 80.2716 }, // Corner 2
      { lat: 13.0833, lng: 80.2716 }, // South
      { lat: 13.0830, lng: 80.2716 },
      { lat: 13.0827, lng: 80.2716 }, // Corner 3
      { lat: 13.0827, lng: 80.2713 }, // West
      { lat: 13.0827, lng: 80.2710 },
      { lat: 13.0827, lng: 80.2707 }, // Back to start
    ],
  },
  {
    name: 'Circular Route (600m)',
    description: 'Circle around a park',
    points: generateCircle(13.0831, 80.2711, 0.0005, 16),
  },
  {
    name: 'Long Walk (1km)',
    description: 'Extended route with turns',
    points: [
      { lat: 13.0827, lng: 80.2707 },
      { lat: 13.0829, lng: 80.2708 },
      { lat: 13.0831, lng: 80.2709 },
      { lat: 13.0833, lng: 80.2710 },
      { lat: 13.0835, lng: 80.2711 },
      { lat: 13.0837, lng: 80.2712 },
      { lat: 13.0839, lng: 80.2713 },
      { lat: 13.0841, lng: 80.2714 },
      { lat: 13.0841, lng: 80.2716 }, // Turn
      { lat: 13.0841, lng: 80.2718 },
      { lat: 13.0841, lng: 80.2720 },
      { lat: 13.0839, lng: 80.2721 }, // Turn
      { lat: 13.0837, lng: 80.2722 },
      { lat: 13.0835, lng: 80.2723 },
      { lat: 13.0833, lng: 80.2724 },
      { lat: 13.0831, lng: 80.2725 },
      { lat: 13.0829, lng: 80.2726 },
      { lat: 13.0827, lng: 80.2727 },
    ],
  },
];

function generateCircle(
  centerLat: number,
  centerLng: number,
  radius: number,
  points: number
): Array<{ lat: number; lng: number }> {
  const circle = [];
  for (let i = 0; i <= points; i++) {
    const angle = (i / points) * 2 * Math.PI;
    circle.push({
      lat: centerLat + radius * Math.cos(angle),
      lng: centerLng + radius * Math.sin(angle),
    });
  }
  return circle;
}

interface MockGPSSimulatorProps {
  onSimulationStart?: () => void;
  onSimulationStop?: () => void;
}

const MockGPSSimulator: React.FC<MockGPSSimulatorProps> = ({
  onSimulationStart,
  onSimulationStop,
}) => {
  const { showAlert } = useAlert();
  const [isSimulating, setIsSimulating] = useState(false);
  const [currentRoute, setCurrentRoute] = useState<Route | null>(null);
  const [currentPointIndex, setCurrentPointIndex] = useState(0);
  const [speed, setSpeed] = useState<'slow' | 'normal' | 'fast'>('normal');
  const [logs, setLogs] = useState<string[]>([]);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [`[${timestamp}] ${message}`, ...prev.slice(0, 9)]);
    console.log('🎭 Mock GPS:', message);
  };

  const getSpeedInterval = () => {
    switch (speed) {
      case 'slow': return 3000; // 3 seconds per point (slow walk)
      case 'normal': return 2000; // 2 seconds per point (normal walk)
      case 'fast': return 1000; // 1 second per point (fast walk/jog)
    }
  };

  const simulateGPSUpdate = (lat: number, lng: number, index: number, total: number) => {
    // Add realistic accuracy variation (5-15m)
    const accuracy = 5 + Math.random() * 10;
    
    addLog(
      `📍 Point ${index + 1}/${total}: ${lat.toFixed(6)}, ${lng.toFixed(6)} (±${accuracy.toFixed(0)}m)`
    );

    // This simulates what a real GPS would report
    // Your tracking hooks will pick this up via Geolocation.watchPosition
    console.log('Mock GPS position:', { lat, lng, accuracy });
    
    // Note: We can't directly inject into Geolocation API
    // This is for demonstration - in real testing, use ADB commands
  };

  const startSimulation = (route: Route) => {
    if (isSimulating) {
      stopSimulation();
      return;
    }

    setCurrentRoute(route);
    setCurrentPointIndex(0);
    setIsSimulating(true);
    onSimulationStart?.();

    addLog(`🚀 Starting simulation: ${route.name}`);
    addLog(`📊 Total points: ${route.points.length}`);
    addLog(`⏱️ Speed: ${speed} (${getSpeedInterval()}ms per point)`);

    let index = 0;

    // Send first point immediately
    const firstPoint = route.points[0];
    simulateGPSUpdate(firstPoint.lat, firstPoint.lng, 0, route.points.length);

    // Start interval for subsequent points
    intervalRef.current = setInterval(() => {
      index++;
      
      if (index >= route.points.length) {
        addLog('✅ Simulation complete!');
        stopSimulation();
        return;
      }

      const point = route.points[index];
      setCurrentPointIndex(index);
      simulateGPSUpdate(point.lat, point.lng, index, route.points.length);
    }, getSpeedInterval());
  };

  const stopSimulation = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    setIsSimulating(false);
    setCurrentRoute(null);
    setCurrentPointIndex(0);
    onSimulationStop?.();
    
    addLog('🛑 Simulation stopped');
  };

  const generateADBCommands = (route: Route) => {
    const commands = route.points
      .map((point, i) => `# Point ${i + 1}\nadb emu geo fix ${point.lng} ${point.lat}\nsleep ${getSpeedInterval() / 1000}`)
      .join('\n\n');

    showAlert(
      'ADB Commands',
      'Copy these commands to simulate this route:\n\n' + commands.substring(0, 200) + '...',
      [
        { text: 'OK' }
      ]
    );

    console.log('📋 ADB Commands for route:', route.name);
    console.log(commands);
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return (
    <View className="bg-purple-50 border-2 border-purple-400 rounded-lg m-2 p-3">
      {/* Header */}
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-lg font-bold text-purple-900">🎭 Mock GPS Simulator</Text>
        {isSimulating && (
          <View className="bg-green-500 px-2 py-1 rounded-full">
            <Text className="text-white text-xs font-bold">SIMULATING</Text>
          </View>
        )}
      </View>

      {/* Speed Control */}
      <View className="mb-3">
        <Text className="text-xs font-bold text-gray-700 mb-2">Walking Speed:</Text>
        <View className="flex-row gap-2">
          <TouchableOpacity
            onPress={() => setSpeed('slow')}
            disabled={isSimulating}
            className={`flex-1 p-2 rounded ${
              speed === 'slow' ? 'bg-purple-600' : 'bg-purple-300'
            } ${isSimulating ? 'opacity-50' : ''}`}
          >
            <Text className={`text-center text-xs font-bold ${
              speed === 'slow' ? 'text-white' : 'text-purple-900'
            }`}>
              🐌 Slow{'\n'}3s/point
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSpeed('normal')}
            disabled={isSimulating}
            className={`flex-1 p-2 rounded ${
              speed === 'normal' ? 'bg-purple-600' : 'bg-purple-300'
            } ${isSimulating ? 'opacity-50' : ''}`}
          >
            <Text className={`text-center text-xs font-bold ${
              speed === 'normal' ? 'text-white' : 'text-purple-900'
            }`}>
              🚶 Normal{'\n'}2s/point
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSpeed('fast')}
            disabled={isSimulating}
            className={`flex-1 p-2 rounded ${
              speed === 'fast' ? 'bg-purple-600' : 'bg-purple-300'
            } ${isSimulating ? 'opacity-50' : ''}`}
          >
            <Text className={`text-center text-xs font-bold ${
              speed === 'fast' ? 'text-white' : 'text-purple-900'
            }`}>
              🏃 Fast{'\n'}1s/point
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Current Progress */}
      {isSimulating && currentRoute && (
        <View className="bg-white p-2 rounded mb-3 border border-purple-200">
          <Text className="text-xs font-bold text-gray-700 mb-1">
            Current: {currentRoute.name}
          </Text>
          <Text className="text-xs text-gray-600 mb-2">
            Point {currentPointIndex + 1} of {currentRoute.points.length}
          </Text>
          <View className="bg-gray-200 h-2 rounded-full overflow-hidden">
            <View
              className="bg-purple-600 h-full"
              style={{
                width: `${((currentPointIndex + 1) / currentRoute.points.length) * 100}%`,
              }}
            />
          </View>
        </View>
      )}

      {/* Route Selection */}
      <Text className="text-xs font-bold text-gray-700 mb-2">Select Route:</Text>
      <ScrollView className="max-h-48 mb-3">
        {MOCK_ROUTES.map((route, index) => (
          <View key={index} className="mb-2">
            <TouchableOpacity
              onPress={() => startSimulation(route)}
              disabled={isSimulating && currentRoute?.name !== route.name}
              className={`p-3 rounded-lg border-2 ${
                isSimulating && currentRoute?.name === route.name
                  ? 'bg-red-500 border-red-600'
                  : 'bg-white border-purple-200'
              } ${isSimulating && currentRoute?.name !== route.name ? 'opacity-50' : ''}`}
            >
              <View className="flex-row items-center justify-between mb-1">
                <Text className={`font-bold text-sm ${
                  isSimulating && currentRoute?.name === route.name
                    ? 'text-white'
                    : 'text-gray-900'
                }`}>
                  {route.name}
                </Text>
                <Text className={`text-xs font-bold ${
                  isSimulating && currentRoute?.name === route.name
                    ? 'text-white'
                    : 'text-purple-600'
                }`}>
                  {route.points.length} points
                </Text>
              </View>
              <Text className={`text-xs ${
                isSimulating && currentRoute?.name === route.name
                  ? 'text-white'
                  : 'text-gray-600'
              }`}>
                {route.description}
              </Text>
              {isSimulating && currentRoute?.name === route.name && (
                <Text className="text-white text-xs font-bold mt-2">
                  🛑 Tap to STOP
                </Text>
              )}
            </TouchableOpacity>
            
            {!isSimulating && (
              <TouchableOpacity
                onPress={() => generateADBCommands(route)}
                className="bg-blue-100 p-2 rounded-b-lg border-t border-blue-200"
              >
                <Text className="text-blue-700 text-xs font-bold text-center">
                  📋 Generate ADB Commands
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </ScrollView>

      {/* Logs */}
      <View className="mb-2">
        <Text className="text-xs font-bold text-gray-700">Activity Log:</Text>
      </View>
      <ScrollView className="bg-white p-2 rounded border border-purple-200 max-h-24">
        {logs.length === 0 ? (
          <Text className="text-xs text-gray-400 italic">No activity yet</Text>
        ) : (
          logs.map((log, index) => (
            <Text key={index} className="text-xs text-gray-700 mb-1 font-mono">
              {log}
            </Text>
          ))
        )}
      </ScrollView>

      {/* Instructions */}
      <View className="bg-orange-50 p-2 rounded mt-3 border border-orange-200">
        <Text className="text-xs font-bold text-orange-900 mb-1">⚠️ How to Actually Simulate GPS:</Text>
        <Text className="text-xs text-orange-800">
          1. Tap "Generate ADB Commands" for a route{'\n'}
          2. Run commands in terminal while app is open{'\n'}
          3. Or use Android Studio Extended Controls{'\n'}
          4. This component shows what WOULD happen{'\n'}
          5. Real GPS injection needs ADB/Extended Controls
        </Text>
      </View>
    </View>
  );
};

export default MockGPSSimulator;