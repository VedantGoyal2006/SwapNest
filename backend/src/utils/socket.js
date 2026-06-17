import { Server } from 'socket.io';

let io;

export const initSocket = (server, frontendUrl) => {
  io = new Server(server, {
    cors: {
      origin: frontendUrl || 'http://localhost:5173',
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Join room based on User ID so we can send direct notifications
    socket.on('join', (userId) => {
      if (userId) {
        socket.join(userId);
        console.log(`User ${userId} joined room ${userId}`);
      }
    });

    // Leave room on logout/disconnect
    socket.on('leave', (userId) => {
      if (userId) {
        socket.leave(userId);
        console.log(`User ${userId} left room ${userId}`);
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIo = () => {
  return io;
};

// Send real-time notification to a specific user
export const emitNotification = (userId, type, payload) => {
  if (io) {
    io.to(userId.toString()).emit('notification', {
      type,
      ...payload,
      createdAt: new Date(),
    });
    console.log(`Notification of type ${type} sent to user ${userId}`);
  } else {
    console.warn('Socket.io is not initialized yet.');
  }
};

// Broadcast item availability changes to all connected users
export const emitAvailabilityUpdate = (itemId, isAvailable) => {
  if (io) {
    io.emit('item_availability', { itemId, isAvailable });
  }
};
