import { useTripStore } from '@/store/tripStore';
import * as signalR from '@microsoft/signalr';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

const hubUrl = process.env.EXPO_PUBLIC_SIGNALR_URL || 'http://localhost:5000/hubs/trip';

export function useTripHub(tripId: string, accessToken: string) {
  const connectionRef = useRef<signalR.HubConnection | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [activeMembers, setActiveMembers] = useState<string[]>([]);

  const queryClient = useQueryClient();
  const addActivity = useTripStore((s) => s.addActivity);
  const setTyping = useTripStore((s) => s.setTyping);
  const clearTyping = useTripStore((s) => s.clearTyping);

  useEffect(() => {
    if (!tripId || !accessToken) return;

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(hubUrl, {
        accessTokenFactory: () => accessToken,
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000])
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    connectionRef.current = connection;

    connection.on('PlaceAdded', (placeVisit) => {
      addActivity('system', placeVisit.addedByUserName, `${placeVisit.placeName} eklendi 📍`);
      queryClient.invalidateQueries({ queryKey: ['trips', tripId] });
    });

    connection.on('PlaceRemoved', ({ placeId }: { placeId: string }) => {
      addActivity('system', 'Sistem', `Bir mekan kaldırıldı`);
      queryClient.invalidateQueries({ queryKey: ['trips', tripId] });
    });

    connection.on('RouteOptimized', (result) => {
      addActivity(
        'system',
        'Sistem',
        `Rota optimize edildi 🗺️ — ${(result.totalDistanceMeters / 1000).toFixed(1)}km`
      );
      queryClient.invalidateQueries({ queryKey: ['trips', tripId] });
    });

    connection.on('PlacesReordered', () => {
      addActivity('system', 'Sistem', 'Mekan sırası güncellendi 🔄');
      queryClient.invalidateQueries({ queryKey: ['trips', tripId] });
    });

    connection.on('MemberJoined', ({ userId, userName }: { userId: string; userName: string }) => {
      setActiveMembers((prev) =>
        prev.includes(userName) ? prev : [...prev, userName]
      );
      addActivity(userId, userName, `JAM moduna katıldı 👋`);
    });

    connection.on('MemberLeft', ({ userId, userName }: { userId: string; userName: string }) => {
      setActiveMembers((prev) => prev.filter((m) => m !== userName));
    });

    connection.on('UserTyping', ({ userName }: { userName: string }) => {
      setTyping(userName);
      setTimeout(() => clearTyping(userName), 3000);
    });

    connection.on('MessageReceived', ({
      userId,
      userName,
      message,
    }: {
      userId: string;
      userName: string;
      message: string;
    }) => {
      addActivity(userId, userName, message);
    });

    connection
      .start()
      .then(() => {
        setIsConnected(true);
        connection.invoke('JoinTrip', tripId).catch(console.error);
      })
      .catch((err) => {
        console.error('SignalR connection error:', err);
      });

    connection.onreconnecting(() => setIsConnected(false));
    connection.onreconnected(() => {
      setIsConnected(true);
      connection.invoke('JoinTrip', tripId).catch(console.error);
    });
    connection.onclose(() => setIsConnected(false));

    return () => {
      connection
        .invoke('LeaveTrip', tripId)
        .catch(() => { })
        .finally(() => connection.stop());
    };
  }, [tripId, accessToken]);

  const sendMessage = (message: string) => {
    connectionRef.current
      ?.invoke('SendMessage', tripId, message)
      .catch(console.error);
  };

  const notifyTyping = () => {
    connectionRef.current
      ?.invoke('NotifyTyping', tripId)
      .catch(console.error);
  };

  return {
    isConnected,
    activeMembers,
    sendMessage,
    notifyTyping,
  };
}
