import { Server, Socket } from 'socket.io';
let io: Server;
export function initSocket(server: Server) {
  io = server;
  io.on('connection', (socket: Socket) => {
    console.log('Socket connected:', socket.id);
    socket.on('joinProject', (projectId: string) => {
      socket.join(`project_${projectId}`);
    });
    socket.on('joinUser', (userId: string) => {
      socket.join(`user_${userId}`);
    });
    socket.on('disconnect', () => {
      console.log('Socket disconnected:', socket.id);
    });
  });
}
export function emitToProject(projectId: number, event: string, payload: any) {
  if (!io) return;
  io.to(`project_${projectId}`).emit(event, payload);
}
export function emitToUser(userId: number, event: string, payload: any) {
  if (!io) return;
  io.to(`user_${userId}`).emit(event, payload);
}
