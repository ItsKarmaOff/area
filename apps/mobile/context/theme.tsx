import React, { createContext, useContext, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useColorScheme, View } from 'react-native';

type ThemeContextType = {
  colorScheme: 'light' | 'dark';
  isDark: boolean;
};

const ThemeContext = createContext<ThemeContextType>({
  colorScheme: 'light',
  isDark: false,
});

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: React.ReactNode;
  forceLightMode?: boolean;
}

export function ThemeProvider({ children, forceLightMode = true }: ThemeProviderProps) {
  const systemColorScheme = useColorScheme();

  // Force light mode if specified, otherwise use system preference
  const colorScheme = forceLightMode ? 'light' : (systemColorScheme ?? 'light');
  const isDark = colorScheme === 'dark';

  useEffect(() => {
    // Set system UI style
    SystemUI.setBackgroundColorAsync(colorScheme === 'light' ? '#ffffff' : '#0a0a0a');
  }, [colorScheme]);

  return (
    <ThemeContext.Provider value={{ colorScheme, isDark }}>
      <View className={colorScheme} style={{ flex: 1 }}>
        {children}
        <StatusBar style={colorScheme === 'light' ? 'dark' : 'light'} />
      </View>
    </ThemeContext.Provider>
  );
}
