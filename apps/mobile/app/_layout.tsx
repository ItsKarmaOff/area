import { KeyboardProvider } from "react-native-keyboard-controller";
import '../global.css';

import '../translation';

import { Stack } from 'expo-router';
import { AuthProvider } from '~/context/auth';

export default function Layout() {
  return (
    <KeyboardProvider>
      <AuthProvider>
        <Stack />
      </AuthProvider>
    </KeyboardProvider>
  );
}
