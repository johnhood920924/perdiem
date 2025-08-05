// app/(tabs)/index.tsx

import { DateTimePickerModal } from '@/components/DateTimePicker';
import {
  LOCAL_TIMEZONE,
  NYC_TIMEZONE,
  useAppContext,
} from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { getGreeting, isStoreOpenAt } from '@/utils/time.utils';
import { format, zonedTimeToUtc } from 'date-fns-tz';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function HomeScreen() {
  const { timezone, setTimezone, selectedAppointment, isReady } =
    useAppContext();
  const { logout } = useAuth();
  const [isPickerVisible, setPickerVisible] = useState(false);

  if (!isReady) {
    return <ActivityIndicator style={styles.container} size="large" />;
  }

  const isUsingNYCTimezone = timezone === NYC_TIMEZONE;

  const isOpen = selectedAppointment
    ? isStoreOpenAt(selectedAppointment)
    : null;

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>{getGreeting(timezone, 'Your City')}</Text>

      <View style={styles.toggleContainer}>
        <Text style={styles.timezoneLabel}>Your Timezone</Text>
        <Switch
          trackColor={{ false: '#767577', true: '#81b0ff' }}
          thumbColor={isUsingNYCTimezone ? '#f5dd4b' : '#f4f3f4'}
          ios_backgroundColor="#3e3e3e"
          value={isUsingNYCTimezone}
          onValueChange={(value) =>
            setTimezone(value ? NYC_TIMEZONE : LOCAL_TIMEZONE)
          }
        />
        <Text style={styles.timezoneLabel}>NYC Timezone</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Your Appointment</Text>
        {selectedAppointment ? (
          <>
            <Text style={styles.appointmentText}>
              {format(
                zonedTimeToUtc(selectedAppointment, timezone),
                "EEEE, MMMM do, yyyy 'at' hh:mm a",
                {
                  timeZone: timezone,
                }
              )}
            </Text>
            <Text style={styles.timezoneText}>
              (Time shown in {isUsingNYCTimezone ? 'NYC' : 'your local'}{' '}
              timezone)
            </Text>

            {isOpen !== null && (
              <View style={styles.statusContainer}>
                <View
                  style={[
                    styles.statusIndicator,
                    { backgroundColor: isOpen ? '#4CAF50' : '#F44336' },
                  ]}
                />
                <Text>Store is {isOpen ? 'Open' : 'Closed'} at this time</Text>
              </View>
            )}
          </>
        ) : (
          <Text style={styles.appointmentText}>No appointment selected.</Text>
        )}
        <TouchableOpacity
          style={styles.button}
          onPress={() => setPickerVisible(true)}
        >
          <Text style={styles.buttonText}>
            {selectedAppointment
              ? 'Change Appointment'
              : 'Schedule Appointment'}
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>

      <DateTimePickerModal
        visible={isPickerVisible}
        onClose={() => setPickerVisible(false)}
      />
    </View>
  );
}

// Updated styles for a better look
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#f4f4f8',
  },
  greeting: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  toggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },
  timezoneLabel: {
    fontSize: 16,
    marginHorizontal: 10,
    color: '#555',
  },
  card: {
    width: '100%',
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 15,
    color: '#222',
  },
  appointmentText: {
    fontSize: 18,
    textAlign: 'center',
    color: '#444',
  },
  timezoneText: {
    fontSize: 13,
    color: 'gray',
    marginBottom: 20,
    fontStyle: 'italic',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    padding: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
  },
  statusIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  logoutButton: {
    marginTop: 30,
    paddingVertical: 10,
    paddingHorizontal: 25,
    backgroundColor: '#2c2c2e',
    borderRadius: 8,
  },
  logoutButtonText: {
    color: 'white',
    fontSize: 16,
  },
});
