import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';
let socket = null;

export const initiateSocketConnection = (userId) => {
  if (socket) return socket;
  
  socket = io(SOCKET_URL);
  console.log('Driver socket connected successfully.');
  
  if (userId) {
    socket.emit('join_room', userId);
  }
  
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    console.log('Driver socket disconnected.');
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;
export default socket;
