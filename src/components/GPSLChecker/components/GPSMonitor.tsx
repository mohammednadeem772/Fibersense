import React, { useEffect, useState } from 'react';
import { useGPS } from '../hooks/useGPS';
import { GPSWarning } from './GPSWarning';

interface GPSMonitorProps {
  children: React.ReactNode;
  onPermissionChange?: (hasPermission: boolean, isEnabled: boolean) => void;
  showWarning?: boolean;
  warningAutoHide?: number;
  requireHighAccuracy?: boolean;
  checkInterval?: number;
}

export const GPSMonitor: React.FC<GPSMonitorProps> = ({
  children,
  onPermissionChange,
  showWarning = true,
  warningAutoHide = 10000,
  requireHighAccuracy = false,
  checkInterval = 5000,
}) => {
  const {
    hasPermission,
    isLocationEnabled,
    isLoading,
    error,
    requestPermission,
    checkPermission,
    openSettings,
    openLocationSettings,
  } = useGPS({
    autoCheck: true,
    requestOnMount: false,
    highAccuracy: requireHighAccuracy,
    watchPosition: false,
  });

  const [showPermissionWarning, setShowPermissionWarning] = useState(false);
  const [showServiceWarning, setShowServiceWarning] = useState(false);
  const [showErrorWarning, setShowErrorWarning] = useState(false);

  useEffect(() => {
    if (onPermissionChange) {
      onPermissionChange(hasPermission, isLocationEnabled);
    }

    if (!hasPermission && !isLoading) {
      setShowPermissionWarning(true);
      setShowServiceWarning(false);
      setShowErrorWarning(false);
    } else if (hasPermission && !isLocationEnabled && !isLoading) {
      setShowPermissionWarning(false);
      setShowServiceWarning(true);
      setShowErrorWarning(false);
    } else if (error && !isLoading) {
      setShowPermissionWarning(false);
      setShowServiceWarning(false);
      setShowErrorWarning(true);
    } else {
      setShowPermissionWarning(false);
      setShowServiceWarning(false);
      setShowErrorWarning(false);
    }
  }, [hasPermission, isLocationEnabled, error, isLoading, onPermissionChange]);

  useEffect(() => {
    if (checkInterval > 0) {
      const interval = setInterval(() => {
        checkPermission();
      }, checkInterval);

      return () => clearInterval(interval);
    }
  }, [checkInterval, checkPermission]);

  return (
    <>
      {children}

      {showWarning && showPermissionWarning && (
        <GPSWarning
          isVisible={true}
          hasPermission={hasPermission}
          isLocationEnabled={isLocationEnabled}
          isLoading={isLoading}
          onRequestPermission={requestPermission}
          onCheckPermission={checkPermission}
          onOpenSettings={openSettings}
          onOpenLocationSettings={openLocationSettings}
          onDismiss={() => setShowPermissionWarning(false)}
          warningType="permission"
          autoHideDuration={warningAutoHide}
        />
      )}

      {showWarning && showServiceWarning && (
        <GPSWarning
          isVisible={true}
          hasPermission={hasPermission}
          isLocationEnabled={isLocationEnabled}
          isLoading={isLoading}
          onRequestPermission={requestPermission}
          onCheckPermission={checkPermission}
          onOpenSettings={openSettings}
          onOpenLocationSettings={openLocationSettings}
          onDismiss={() => setShowServiceWarning(false)}
          warningType="service"
          autoHideDuration={warningAutoHide}
        />
      )}

      {showWarning && showErrorWarning && (
        <GPSWarning
          isVisible={true}
          hasPermission={hasPermission}
          isLocationEnabled={isLocationEnabled}
          isLoading={isLoading}
          onRequestPermission={requestPermission}
          onCheckPermission={checkPermission}
          onOpenSettings={openSettings}
          onOpenLocationSettings={openLocationSettings}
          onDismiss={() => setShowErrorWarning(false)}
          warningType="error"
          title="Location Error"
          message={error || 'Unable to access location services.'}
          autoHideDuration={warningAutoHide}
        />
      )}
    </>
  );
};