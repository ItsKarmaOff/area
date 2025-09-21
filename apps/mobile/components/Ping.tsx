import { useState } from 'react';
import { View, Text } from 'react-native';

import { Button } from '~/components/Button';
import { ErrorBox } from '~/components/ErrorBox';
import { fetchJSON, Methods } from '~/services/fetch';

type PingStatus = 'idle' | 'loading' | 'ok' | 'error'; // @TEMP -> Pas de serveur et port non ouvert en destination == Reste en loading tout le temps
type TargetState = { status: PingStatus; error?: any };

export const Ping = () => {
  const [state, setState] = useState<{ api: TargetState; google: TargetState }>({
    api: { status: 'idle' },
    google: { status: 'idle' },
  });

  const handlePingApi = async () => {
    setState((s) => ({ ...s, api: { status: 'loading' } }));
    try {
      await fetchJSON<any>({ method: Methods.GET, path: '/alive' });
      setState((s) => ({ ...s, api: { status: 'ok' } }));
    } catch (err: any) {
      setState((s) => ({ ...s, api: { status: 'error', error: err } }));
    }
  };

  const handlePingGoogle = async () => {
    setState((s) => ({ ...s, google: { status: 'loading' } }));
    try {
      const res = await fetch('https://www.google.com/generate_204', { method: 'GET' });
      if (res.ok) setState((s) => ({ ...s, google: { status: 'ok' } }));
      else {
        const text = await res.text().catch(() => null);
        setState((s) => ({
          ...s,
          google: {
            status: 'error',
            error: {
              message: `Google responded ${res.status}`,
              status: res.status,
              statusText: res.statusText,
              url: 'https://www.google.com/generate_204',
              method: 'GET',
              data: text,
            },
          },
        }));
      }
    } catch (err: any) {
      setState((s) => ({
        ...s,
        google: {
          status: 'error',
          error: {
            message: String(err?.message ?? err),
            url: 'https://www.google.com/generate_204',
            method: 'GET',
            original: err,
          },
        },
      }));
    }
  };

  const currentError = state.api.error ?? state.google.error ?? null;

  const clearError = () => {
    if (state.api.error) setState((s) => ({ ...s, api: { status: 'idle' } }));
    else if (state.google.error) setState((s) => ({ ...s, google: { status: 'idle' } }));
  };

  return (
    <View>
      <View className="m-4 flex-col items-center">
        <View className="flex-row">
          <View className="flex-1">
            <Button
              title={state.api.status === 'loading' ? 'Pinging...' : 'Ping API'}
              onPress={handlePingApi}
              disabled={state.api.status === 'loading'}
            />
          </View>
          <View className="w-2" />
          <View className="flex-1">
            <Button
              title={state.google.status === 'loading' ? 'Pinging...' : 'Ping Google'}
              onPress={handlePingGoogle}
              disabled={state.google.status === 'loading'}
            />
          </View>
        </View>

        <View className="mt-2">
          {state.api.status !== 'idle' ? (
            <Text
              className={`text-sm ${state.api.status === 'ok' ? 'text-green-600' : state.api.status === 'error' ? 'text-red-600' : 'text-gray-700'}`}>
              API:{' '}
              {state.api.status === 'loading'
                ? 'Pinging...'
                : state.api.status === 'ok'
                  ? 'OK'
                  : 'Error'}
            </Text>
          ) : null}

          {state.google.status !== 'idle' ? (
            <Text
              className={`text-sm ${state.google.status === 'ok' ? 'text-green-600' : state.google.status === 'error' ? 'text-red-600' : 'text-gray-700'}`}>
              Google:{' '}
              {state.google.status === 'loading'
                ? 'Pinging...'
                : state.google.status === 'ok'
                  ? 'OK'
                  : 'Error'}
            </Text>
          ) : null}
        </View>

        <ErrorBox error={currentError} onClear={clearError} />
      </View>
    </View>
  );
};

export default Ping;
