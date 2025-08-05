import { useAppContext } from '@/context/AppContext';
import {
  generateNext30Days,
  generateTimeSlots,
  isStoreOpenAt,
} from '@/utils/time.utils';
import { format } from 'date-fns';
import React, { useMemo, useState } from 'react';
import {
  Button,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export const DateTimePickerModal: React.FC<Props> = ({ visible, onClose }) => {
  const { timezone, setAppointment } = useAppContext();
  const [step, setStep] = useState<'date' | 'time'>('date');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const dates = useMemo(() => generateNext30Days(timezone), [timezone]);

  const availableSlots = useMemo(() => {
    if (!selectedDate) return [];
    const allSlots = generateTimeSlots(selectedDate, timezone);
    return allSlots.filter((slot) => isStoreOpenAt(slot));
  }, [selectedDate, timezone]);

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setStep('time');
  };

  const handleTimeSelect = (time: Date) => {
    setAppointment(time);
    onClose();
    resetState();
  };

  const resetState = () => {
    setStep('date');
    setSelectedDate(null);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <Button
          title={step === 'time' ? '< Back to Dates' : 'Close'}
          onPress={step === 'time' ? () => resetState() : onClose}
        />
        {step === 'date' && (
          <>
            <Text style={styles.title}>Select a Date</Text>
            <FlatList
              data={dates}
              keyExtractor={(item) => item.toISOString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.item}
                  onPress={() => handleDateSelect(item)}
                >
                  <Text>{format(item, 'EEEE, MMMM do')}</Text>
                </TouchableOpacity>
              )}
            />
          </>
        )}
        {step === 'time' && (
          <>
            <Text style={styles.title}>
              Select a Time for {format(selectedDate!, 'MMMM do')}
            </Text>
            <FlatList
              data={availableSlots}
              keyExtractor={(item) => item.toISOString()}
              numColumns={3}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.timeSlot}
                  onPress={() => handleTimeSelect(item)}
                >
                  <Text>{format(item, 'hh:mm a')}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={{ textAlign: 'center', marginTop: 20 }}>
                  No available slots for this day.
                </Text>
              }
            />
          </>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginVertical: 15,
    textAlign: 'center',
  },
  item: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  timeSlot: {
    flex: 1,
    padding: 15,
    margin: 5,
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 5,
    alignItems: 'center',
  },
});
