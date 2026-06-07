import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";
import { DAILY_VERSES } from "@/constants/DailyVerses";

// Configurar cómo se muestran las notificaciones mientras la app está abierta
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  if (!Device.isDevice) {
    console.warn("Las notificaciones solo funcionan en dispositivos físicos.");
    return false;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.warn("Permiso de notificaciones denegado.");
    return false;
  }

  // Canal para Android
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("biblia-daily", {
      name: "Versículo del Día",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#5B42FF",
    });
    await Notifications.setNotificationChannelAsync("biblia-plan", {
      name: "Recordatorio de Lectura",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  return true;
}

/** Cancela todas las notificaciones programadas */
export async function cancelAllNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

/** Programa la notificación diaria del versículo a la hora especificada */
export async function scheduleDailyVerseNotification(hour: number, minute: number) {
  // Cancelar la anterior primero
  await Notifications.cancelScheduledNotificationAsync("daily-verse").catch(() => {});

  // Elegir versículo del día por día del año
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayIndex = Math.floor(diff / 86400000) % DAILY_VERSES.length;
  const verse = DAILY_VERSES[dayIndex];

  await Notifications.scheduleNotificationAsync({
    identifier: "daily-verse",
    content: {
      title: "📖 Versículo del Día",
      body: `"${verse.text.slice(0, 100)}..." — ${verse.ref}`,
      data: { type: "daily-verse" },
      channelId: "biblia-daily",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

/** Programa recordatorio de plan de lectura */
export async function schedulePlanReminder(hour: number, minute: number) {
  await Notifications.cancelScheduledNotificationAsync("plan-reminder").catch(() => {});

  await Notifications.scheduleNotificationAsync({
    identifier: "plan-reminder",
    content: {
      title: "🔥 ¡No rompas tu racha!",
      body: "Tienes una lectura pendiente en tu plan bíblico. ¡Sigue adelante!",
      data: { type: "plan-reminder" },
      channelId: "biblia-plan",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute: minute + 30 > 59 ? minute : minute + 30, // 30 min después del versículo
    },
  });
}

/** Programa ambas notificaciones de una vez */
export async function scheduleAllNotifications(hour: number, minute: number) {
  const granted = await requestNotificationPermissions();
  if (!granted) return false;
  await scheduleDailyVerseNotification(hour, minute);
  await schedulePlanReminder(hour, minute);
  return true;
}
