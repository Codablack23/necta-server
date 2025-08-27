/* eslint-disable prettier/prettier */
import { WebSocketGateway } from '@nestjs/websockets';

@WebSocketGateway()
export class SocketsGateway {
  constructor() {}
}
