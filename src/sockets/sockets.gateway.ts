/* eslint-disable prettier/prettier */
import { OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit, WebSocketGateway } from '@nestjs/websockets';
import {Server,Socket} from "socket.io"
@WebSocketGateway({cors:true})
export class SocketsGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  
  private server:Server
  
  constructor() {}
  handleDisconnect(client: Socket) {
    console.log(`Socket Disconnected Successfully ${client.id}`)
  }
  handleConnection(client: Socket, ...args: any[]) {
    console.log(`Socket Connected Successfully ${client.id}`)
    console.log({args})
  }
  afterInit(server: Server) {
    this.server = server;
    console.log(`Socket Server Initialized successfully`)
  }
}
