// Onboarding's reminder screen asks the phone for permission before there is
// an account is saved. A yes is put on push_subscriptions right away for the
// guest account (claimGrantedDevice), so someone who leaves at the paywall can
// still be reached; Ready's enablePush claims it again for the saved account.
//
// Metro picks this file on native and notify-permission.ts on web.

import * as Notifications from 'expo-notifications';
import { claimGrantedDevice } from './native-push';

export async function askNotifyPermission(): Promise<boolean> {
  try {
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') ({ status } = await Notifications.requestPermissionsAsync());
    const granted = status === 'granted';
    if (granted) void claimGrantedDevice();
    return granted;
  } catch {
    return false;
  }
}
