import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

interface AppContextData {
  timezone: string;
  setTimezone: (tz: string) => void;
  selectedAppointment: Date | null;
  setAppointment: (date: Date | null) => void;
  isReady: boolean;
}

export const LOCAL_TIMEZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;
export const NYC_TIMEZONE = 'America/New_York';

const AppContext = createContext<AppContextData>({} as AppContextData);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [timezone, setTimezoneState] = useState(NYC_TIMEZONE);
  const [selectedAppointment, setAppointment] = useState<Date | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const loadState = async () => {
      try {
        const savedTimezone = await AsyncStorage.getItem('user-timezone');
        if (savedTimezone) {
          setTimezoneState(savedTimezone);
        }
      } catch (e) {
        console.error('Failed to load state from storage', e);
      } finally {
        setIsReady(true);
      }
    };
    loadState();
  }, []);

  const setTimezone = async (tz: string) => {
    try {
      await AsyncStorage.setItem('user-timezone', tz);
      setTimezoneState(tz);
    } catch (e) {
      console.error('Failed to save timezone', e);
    }
  };

  return (
    <AppContext.Provider
      value={{
        timezone,
        setTimezone,
        selectedAppointment,
        setAppointment,
        isReady,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  return useContext(AppContext);
};
