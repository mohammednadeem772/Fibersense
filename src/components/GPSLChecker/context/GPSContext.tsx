// context/GPSContext.tsx
import React, { createContext, useContext, ReactNode } from 'react';
import { useGPS, UseGPSReturn } from '../hooks/useGPS';

interface GPSContextValue extends UseGPSReturn {
  // Add any additional context-specific methods here
}

const GPSContext = createContext<UseGPSReturn | undefined>(undefined);

interface GPSProviderProps {
  children: ReactNode;
  options?: Parameters<typeof useGPS>[0];
}

export const GPSProvider: React.FC<GPSProviderProps> = ({
  children,
  options,
}) => {
  const gps = useGPS(options);
  const value: GPSContextValue = {
    ...gps,
  };

  return <GPSContext.Provider value={value}>{children}</GPSContext.Provider>;
};

export const useGPSContext = (): UseGPSReturn => {
  const context = useContext(GPSContext);
  if (context === undefined) {
    throw new Error('useGPSContext must be used within a GPSProvider');
  }
  return context;
};
