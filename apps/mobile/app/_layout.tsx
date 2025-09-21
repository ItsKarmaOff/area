import '../global.css';

import '../translation';

import { Stack } from 'expo-router';
import { AuthProvider } from '~/context/auth';

export default function Layout() {
  return (
    <AuthProvider>
      <Stack />
    </AuthProvider>
  );
}
