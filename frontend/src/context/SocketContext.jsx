import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    // Connect to Socket server
    const socketUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';
    const newSocket = io(socketUrl, {
      withCredentials: true,
      autoConnect: true,
    });

    setSocket(newSocket);

    // Clean up connection on unmount
    return () => {
      newSocket.close();
    };
  }, []);

  // Listen for login/logout to join/leave user-specific room channel
  useEffect(() => {
    if (socket && user) {
      // Join room
      socket.emit('join', user._id);

      // Listen for direct notifications
      socket.on('notification', (notif) => {
        setNotifications((prev) => [notif, ...prev]);
        setUnreadCount((c) => c + 1);
        
        // Show browser notification if permission granted
        if (Notification.permission === 'granted') {
          new Notification('SwapNest Alert', {
            body: notif.message,
            icon: '/logo192.png',
          });
        }
      });

      // Request browser notification permissions
      if (Notification.permission === 'default') {
        Notification.requestPermission();
      }
    }

    return () => {
      if (socket && user) {
        socket.emit('leave', user._id);
        socket.off('notification');
      }
    };
  }, [socket, user]);

  const clearUnread = () => {
    setUnreadCount(0);
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        notifications,
        setNotifications,
        unreadCount,
        clearUnread,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
