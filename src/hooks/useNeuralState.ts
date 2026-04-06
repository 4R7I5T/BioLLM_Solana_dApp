import { useEffect, useRef, useCallback } from 'react';
import { useNeuralStore } from '../store/neuralStore';
import { api } from '../services/api';
import { CULTURE_POLL_INTERVAL_MS } from '../constants/api';

export function useNeuralState() {
  const store = useNeuralStore();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchCulture = useCallback(async () => {
    try {
      const data = await api.getCultureStatus();
      if (data) {
        store.setCulture({
          machineA: {
            id: data.machine_a?.id ?? 'cl1-2544-149',
            connected: data.machine_a?.connected ?? false,
            channelActivity: data.machine_a?.channel_activity ?? {},
            avgSpikes: data.machine_a?.avg_spikes ?? 0,
            cScore: data.machine_a?.c_score ?? 0,
            responsiveChannels: data.machine_a?.responsive_channels ?? [],
            lastStimTime: data.machine_a?.last_stim_time ?? 0,
          },
          machineB: {
            id: data.machine_b?.id ?? 'cl1-2544-144',
            connected: data.machine_b?.connected ?? false,
            channelActivity: data.machine_b?.channel_activity ?? {},
            avgSpikes: data.machine_b?.avg_spikes ?? 0,
            cScore: data.machine_b?.c_score ?? 0,
            responsiveChannels: data.machine_b?.responsive_channels ?? [],
            lastStimTime: data.machine_b?.last_stim_time ?? 0,
          },
          crossStimActive: data.cross_stim_active ?? false,
        });
      }
    } catch {
      // Culture endpoint may not exist yet - fail silently
    }
  }, []);

  const startPolling = useCallback(() => {
    if (intervalRef.current) return;
    store.setPolling(true);
    fetchCulture();
    intervalRef.current = setInterval(fetchCulture, CULTURE_POLL_INTERVAL_MS);
  }, [fetchCulture]);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    store.setPolling(false);
  }, []);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    ...store,
    fetchCulture,
    startPolling,
    stopPolling,
  };
}
