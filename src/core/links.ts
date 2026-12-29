import * as WebBrowser from 'expo-web-browser';
import { Alert, Linking } from 'react-native';

/** Opens a link with the app that handles it: phone, mail, LinkedIn, PayPal, Telegram… or the browser. */
export async function openLink(url: string): Promise<void> {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('No app can open this link', url);
  }
}

/** Opens a web page on top of the app (dashboards, API docs): closing it goes back to where the user was. */
export async function openInApp(url: string): Promise<void> {
  try {
    await WebBrowser.openBrowserAsync(url);
  } catch {
    await openLink(url);
  }
}
