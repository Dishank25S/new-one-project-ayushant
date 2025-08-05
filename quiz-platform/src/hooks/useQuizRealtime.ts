import { useEffect, useRef, useState } from 'react';

interface QuizRealtimeData {
  type: 'progress_update' | 'time_sync' | 'quiz_state' | 'connection_status';
  data: any;
  timestamp: string;
}

interface UseQuizRealtimeProps {
  quizId: string;
  userId: string;
  enabled?: boolean;
}

export const useQuizRealtime = ({ quizId, userId, enabled = true }: UseQuizRealtimeProps) => {
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected');
  const [lastSyncTime, setLastSyncTime] = useState<Date>(new Date());
  const [isReconnecting, setIsReconnecting] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const heartbeatIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const connect = () => {
    if (!enabled || wsRef.current?.readyState === WebSocket.OPEN) return;

    try {
      setConnectionStatus('connecting');
      
      // In a real implementation, this would connect to your WebSocket server
      // For demo purposes, we'll simulate a WebSocket connection
      console.log(`[Quiz Realtime] Connecting to quiz ${quizId} for user ${userId}`);
      
      // Simulate connection success after a delay
      setTimeout(() => {
        setConnectionStatus('connected');
        setLastSyncTime(new Date());
        startHeartbeat();
      }, 1000);

    } catch (error) {
      console.error('[Quiz Realtime] Connection error:', error);
      setConnectionStatus('error');
      scheduleReconnect();
    }
  };

  const disconnect = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
      heartbeatIntervalRef.current = null;
    }
    
    setConnectionStatus('disconnected');
  };

  const scheduleReconnect = () => {
    if (reconnectTimeoutRef.current) return;
    
    setIsReconnecting(true);
    reconnectTimeoutRef.current = setTimeout(() => {
      setIsReconnecting(false);
      connect();
    }, 3000); // Reconnect after 3 seconds
  };

  const startHeartbeat = () => {
    if (heartbeatIntervalRef.current) return;
    
    heartbeatIntervalRef.current = setInterval(() => {
      // Send heartbeat to maintain connection
      setLastSyncTime(new Date());
      
      // Simulate random connection issues for demo
      if (Math.random() < 0.02) { // 2% chance of connection issue
        setConnectionStatus('error');
        scheduleReconnect();
      }
    }, 30000); // Every 30 seconds
  };

  const sendMessage = (data: QuizRealtimeData) => {
    if (connectionStatus !== 'connected') {
      console.warn('[Quiz Realtime] Cannot send message: not connected');
      return false;
    }

    try {
      // In a real implementation, this would send via WebSocket
      console.log('[Quiz Realtime] Sending message:', data);
      return true;
    } catch (error) {
      console.error('[Quiz Realtime] Send error:', error);
      return false;
    }
  };

  const syncProgress = (progress: {
    currentLevel: number;
    currentQuestionIndex: number;
    answers: Record<string, string[]>;
    timeRemaining: number;
    usedHints: string[];
  }) => {
    return sendMessage({
      type: 'progress_update',
      data: {
        quizId,
        userId,
        progress,
        syncedAt: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  };

  const syncTimeRemaining = (timeRemaining: number) => {
    return sendMessage({
      type: 'time_sync',
      data: {
        quizId,
        userId,
        timeRemaining,
        serverTime: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  };

  useEffect(() => {
    if (enabled) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [enabled, quizId, userId]);

  // Auto-reconnect on visibility change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && connectionStatus === 'disconnected') {
        connect();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [connectionStatus]);

  return {
    connectionStatus,
    lastSyncTime,
    isReconnecting,
    connect,
    disconnect,
    sendMessage,
    syncProgress,
    syncTimeRemaining,
    isConnected: connectionStatus === 'connected'
  };
};
