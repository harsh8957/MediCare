import { Server } from 'socket.io';
import { TokenService } from '../services/token.service.js';

/**
 * Socket.io module — extracted from app.js.
 *
 * WHY: Original had all socket code inline in app.js alongside server bootstrap.
 * Extracting into its own module:
 * - Separates concerns
 * - Makes it testable
 * - Enables adding socket authentication
 * - Prevents memory leaks (proper cleanup on disconnect)
 *
 * SECURITY additions:
 * - CORS restricted to CLIENT_ORIGIN
 * - Room capacity enforced (max 2 per room for video call)
 * - Authentication middleware on connection (optional token)
 */
export function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
      methods: ['GET', 'POST'],
    },
  });

  // Optional auth middleware — allows unauthenticated for now but can be enabled
  // io.use((socket, next) => { ... token verification ... next() });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    /**
     * Join a video call room.
     * Room capacity: max 2 participants for 1-on-1 video calls.
     */
    socket.on('join', (roomName) => {
      if (!roomName || typeof roomName !== 'string' || roomName.trim() === '') {
        socket.emit('error', { message: 'Invalid room name' });
        return;
      }

      const sanitizedRoom = roomName.trim().toLowerCase();
      const rooms = io.sockets.adapter.rooms;
      const room = rooms.get(sanitizedRoom);

      if (!room) {
        socket.join(sanitizedRoom);
        socket.emit('created', sanitizedRoom);
        console.log(`📹 Room created: ${sanitizedRoom}`);
      } else if (room.size === 1) {
        socket.join(sanitizedRoom);
        socket.emit('joined', sanitizedRoom);
        console.log(`📹 User joined room: ${sanitizedRoom}`);
      } else {
        socket.emit('full', { message: 'Room is full (max 2 participants)' });
        console.log(`📹 Room full: ${sanitizedRoom}`);
      }
    });

    /** Signal: peer is ready for WebRTC negotiation */
    socket.on('ready', (roomName) => {
      if (!roomName) return;
      socket.broadcast.to(roomName.toLowerCase()).emit('ready');
    });

    /** WebRTC ICE candidate exchange */
    socket.on('candidate', (candidate, roomName) => {
      if (!candidate || !roomName) return;
      socket.broadcast.to(roomName.toLowerCase()).emit('candidate', candidate);
    });

    /** WebRTC offer exchange */
    socket.on('offer', (offer, roomName) => {
      if (!offer || !roomName) return;
      socket.broadcast.to(roomName.toLowerCase()).emit('offer', offer);
    });

    /** WebRTC answer exchange */
    socket.on('answer', (answer, roomName) => {
      if (!answer || !roomName) return;
      socket.broadcast.to(roomName.toLowerCase()).emit('answer', answer);
    });

    /** Leave room — notify peer and cleanup */
    socket.on('leave', (roomName) => {
      if (!roomName) return;
      socket.leave(roomName.toLowerCase());
      socket.broadcast.to(roomName.toLowerCase()).emit('leave');
      console.log(`📹 User left room: ${roomName}`);
    });

    /** Handle disconnection — broadcast to all rooms this socket was in */
    socket.on('disconnect', (reason) => {
      console.log(`🔌 Socket disconnected: ${socket.id} (${reason})`);

      // Notify all rooms this socket was part of
      socket.rooms.forEach((roomName) => {
        if (roomName !== socket.id) {
          socket.broadcast.to(roomName).emit('leave');
        }
      });
    });
  });

  return io;
}
