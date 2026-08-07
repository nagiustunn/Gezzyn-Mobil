import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/authStore';
import type { AuthResponse, LoginRequest, RegisterRequest } from '@/types/auth';
import type { Response } from '@/lib/response';

export function useLogin() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation({
    mutationFn: async (req: LoginRequest) => {
      const { data } = await apiClient.post<Response<AuthResponse>>('/auth/login', req);
      if (!data.data) throw new Error(data.message ?? 'Giriş başarısız.');
      return data.data;
    },
    onSuccess: (data) => {
      setAuth(data.user, data.accessToken, data.refreshToken);
      router.replace('/(tabs)');
    },
  });
}

export function useRegister() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation({
    mutationFn: async (req: RegisterRequest) => {
      const { data } = await apiClient.post<Response<AuthResponse>>('/auth/register', req);
      if (!data.data) throw new Error(data.message ?? 'Kayıt başarısız.');
      return data.data;
    },
    onSuccess: (data) => {
      setAuth(data.user, data.accessToken, data.refreshToken);
      router.replace('/(tabs)');
    },
  });
}

export function useLogout() {
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);
  const refreshToken = useAuthStore((s) => s.refreshToken);

  return useMutation({
    mutationFn: async () => {
      if (refreshToken) {
        await apiClient.post('/auth/logout', { refreshToken }).catch(() => {});
      }
    },
    onSuccess: () => {
      logout();
      router.replace('/login' as any);
    },
  });
}
