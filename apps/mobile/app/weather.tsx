import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, FlatList } from 'react-native';
import { Stack } from 'expo-router';
import { Container } from '~/components/Container';
import { ScreenContent } from '~/components/ScreenContent';

type HourItem = {
  time: string;
  temperature: number | string;
  precipitation: number | string;
};

const CITY_COORDS: Record<string, { lat: number; lon: number }> = {
  Nice: { lat: 43.7, lon: 7.25 },
  'New York': { lat: 40.712784, lon: -74.005941 },
};

export default function Weather() {
  const [city, setCity] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hours, setHours] = useState<HourItem[]>([]);

  useEffect(() => {
    if (!city) return;
    const fetchWeather = async () => {
      setLoading(true);
      setError('');
      setHours([]);
      try {
        const coords = CITY_COORDS[city];
        if (!coords) throw new Error('Unknown city');
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&hourly=temperature_2m,precipitation_probability&timezone=auto`;
        const res = await fetch(url, { headers: { 'User-Agent': 'Expo Weather App' } });
        if (!res.ok) throw new Error('Network response not ok');
        const data = await res.json();
        const times: string[] = data.hourly?.time ?? [];
        const temps: any[] = data.hourly?.temperature_2m ?? [];
        const precs: any[] = data.hourly?.precipitation_probability ?? [];

        const list: HourItem[] = [];
        for (let i = 0; i < Math.min(24, times.length); i++) {
          list.push({
            time: times[i],
            temperature:
              typeof temps[i] === 'number' ? Math.round(temps[i] * 10) / 10 : (temps[i] ?? 'N/A'),
            precipitation: typeof precs[i] === 'number' ? precs[i] : (precs[i] ?? 'N/A'),
          });
        }
        setHours(list);
      } catch (e: any) {
        setError(e.message || 'Failed to fetch');
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [city]);

  return (
    <>
      <Stack.Screen options={{ title: 'Weather' }} />
      <Container>
        <ScreenContent title="Weather">
          <View className="my-4">
            <Text className="mb-2">Choose a city</Text>
            <View className="flex-row space-x-2">
              {Object.keys(CITY_COORDS).map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setCity(c)}
                  className={`rounded-md px-4 py-2 ${city === c ? 'bg-indigo-500' : 'bg-gray-200'}`}>
                  <Text className={`${city === c ? 'text-white' : 'text-black'}`}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {loading && <ActivityIndicator size="large" color="#3b82f6" />}

          {error ? <Text className="text-red-500">{error}</Text> : null}

          {!loading && hours.length > 0 && (
            <FlatList
              data={hours}
              keyExtractor={(item) => item.time}
              renderItem={({ item }) => (
                <View className="flex-row justify-between border-b border-gray-200 py-2">
                  <Text>{new Date(item.time).toLocaleString()}</Text>
                  <Text>
                    {typeof item.temperature === 'number'
                      ? `${item.temperature} °C`
                      : item.temperature}
                  </Text>
                  <Text>
                    {typeof item.precipitation === 'number'
                      ? `${item.precipitation}%`
                      : item.precipitation}
                  </Text>
                </View>
              )}
            />
          )}

          {!loading && !city && <Text>Select a city to see forecast.</Text>}
        </ScreenContent>
      </Container>
    </>
  );
}
