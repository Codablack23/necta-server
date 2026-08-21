/* eslint-disable prettier/prettier */
import {
  Controller,
  Get,
  Post, Body, Param,
  Request,
  Patch,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ConversationsService } from './conversations.service';
import { CreateConversationDto, CreateConversationWithMessageDto } from './dto/create-conversation.dto';
import { AuthRequest } from 'src/types';
import { UpdateConversationDto } from './dto/update-conversation.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
import { ApiBearerAuth } from '@nestjs/swagger';
// import { UpdateConversationDto } from './dto/update-conversation.dto';

@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('conversations')
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) { }

  @Post()
  create(@Body() createConversationDto: CreateConversationDto, @Request() req: AuthRequest) {
    return this.conversationsService.create(req.user, createConversationDto);
  }

  @Post("with-message")
  initiateConversation(@Body() createConversationDto: CreateConversationWithMessageDto, @Request() req: AuthRequest) {
    return this.conversationsService.createConversationWithMessage(req.user, createConversationDto);
  }

  @Get()
  findAll(@Request() req: AuthRequest) {
    return this.conversationsService.findAll(req.user.id);
  }
  
  @Get("unread-messages")
  getConversationStats(@Request() req: AuthRequest) {
    return this.conversationsService.getUnreadMessages(req.user.id);
  }

  @Get('support')
  getSupportConversation(@Request() req: AuthRequest) {
    return this.conversationsService.getSupportConversation(req.user.id);
  }   
  @Post('support/close/:id')
  closoeSupportConversation(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.conversationsService.closeSupportConversation(req.user.id,id);
  }  
  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.conversationsService.findOne(req.user.id, id);
  }
  @Get(':id/messages')
  getMessages(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.conversationsService.getMessages(req.user.id, id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Request() req: AuthRequest, @Body() updateConversationDto: UpdateConversationDto) {
    return this.conversationsService.updateConversation(req.user, id, updateConversationDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.conversationsService.deleteConversation(req.user.id, id);
  }

  @Post(":id/messages")
  sendMessage(@Param('id') id: string, @Body() sendMessageDto: SendMessageDto, @Request() req: AuthRequest) {
    return this.conversationsService.sendMessage(req.user, id, sendMessageDto);
  }
}
