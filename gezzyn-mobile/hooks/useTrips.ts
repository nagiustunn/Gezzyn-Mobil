import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { CreateTripRequest, TripDto } from '@/types/trip';
import type { Response } from '@/lib/response';

export function useMyTrips() {
  return useQuery({
    queryKey: ['trips'],
    queryFn: async () => {
      const { data } = await apiClient.get<Response<TripDto[]>>('/trips');
      return data.data ?? [];
    },
  });
}

export function useTripById(tripId: string) {
  return useQuery({
    queryKey: ['trips', tripId],
    queryFn: async () => {
      const { data } = await apiClient.get<Response<TripDto>>(`/trips/${tripId}`);
      if (!data.data) throw new Error(data.message ?? 'Gezi bulunamadı.');
      return data.data;
    },
    enabled: !!tripId,
  });
}

export function useCreateTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (req: CreateTripRequest) => {
      const { data } = await apiClient.post<Response<TripDto>>('/trips', req);
      if (!data.data) throw new Error(data.message ?? 'Gezi oluşturulamadı.');
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
    },
  });
}

export function useOptimizeRoute(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (travelMode: 'Drive' | 'Walk' | 'Bicycle' = 'Drive') => {
      const { data } = await apiClient.post(
        `/trips/${tripId}/optimize?travelMode=${travelMode}`
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips', tripId] });
    },
  });
}
