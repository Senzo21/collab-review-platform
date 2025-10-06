import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import dotenv from 'dotenv';
import cors from 'cors';
import routes from './routes';
import { initSocket } from './sockets/socket';
import { errorHandler } from './middleware/error.middleware';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use('/api', routes);
app.use(errorHandler);

const port = process.env.PORT || 3000;
const server = http.createServer(app);
const io = new SocketIOServer(server, { cors: { origin: '*' } });
initSocket(io);
server.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
