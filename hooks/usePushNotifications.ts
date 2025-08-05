import { NYC_TIMEZONE } from '@/context/AppContext';
import { getNextStoreOpening } from '@/utils/time.utils';
import { format } from 'date-fns';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

async function registerForPushNotificationsAsync() {
  let token;
  if (!Device.isDevice) {
    alert('Must use physical device for Push Notifications');
    return;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    alert('Failed to get push token for push notification!');
    return;
  }

  try {
    const pushToken = await Notifications.getExpoPushTokenAsync({
      projectId: process.env.FIREBASE_PROJECT_ID,
    });
    token = pushToken.data;
    console.log('Expo Push Token:', token);
  } catch (e) {
    console.error('Failed to get Expo push token', e);
  }

  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  return token;
}

export const usePushNotifications = () => {
  const [expoPushToken, setExpoPushToken] = useState<string | undefined>('');
  const [notification, setNotification] =
    useState<Notifications.Notification>();

  useEffect(() => {
    registerForPushNotificationsAsync().then((token) =>
      setExpoPushToken(token)
    );

    // Schedule notifications for store openings
    const scheduleNextOpeningNotification = async () => {
      try {
        // Cancel any existing notifications
        await Notifications.cancelAllScheduledNotificationsAsync();

        const nextOpening = getNextStoreOpening(NYC_TIMEZONE);
        if (!nextOpening) return;

        // Schedule notification for 1 hour before opening
        const notificationTime = new Date(
          nextOpening.getTime() - 60 * 60 * 1000
        );

        if (notificationTime > new Date()) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: 'Store Opening Soon',
              body: `The store will open at ${format(
                nextOpening,
                'h:mm a'
              )} (NYC time)`,
              sound: true,
              priority: Notifications.AndroidNotificationPriority.HIGH,
            },
            trigger: {
              channelId: 'store-notifications',
              seconds: Math.floor(
                (notificationTime.getTime() - Date.now()) / 1000
              ),
            },
          });
        }
      } catch (error) {
        console.error('Failed to schedule notification:', error);
      }
    };

    // Create notification channel first (Android only)
    if (Platform.OS === 'android') {
      Notifications.setNotificationChannelAsync('store-notifications', {
        name: 'Store Notifications',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    scheduleNextOpeningNotification();

    // Reschedule when app comes to foreground
    const subscription = Notifications.addNotificationReceivedListener(
      scheduleNextOpeningNotification
    );

    return () => {
      subscription.remove();
    };
  }, []);

  const notificationListener = useRef<Notifications.Subscription | null>(null);
  const responseListener = useRef<Notifications.Subscription | null>(null);

  const router = useRouter();

  useEffect(() => {
    registerForPushNotificationsAsync().then((token) => {
      setExpoPushToken(token);
    });

    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        console.log('Notification Received:', notification);
      });

    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log('Notification Response:', response);
        const data = response.notification.request.content.data;
        if (data?.url) {
          router.push(data.url as any);
        }
      });

    return () => {
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(
          notificationListener.current
        );
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, []);

  return {
    expoPushToken,
  };
};
