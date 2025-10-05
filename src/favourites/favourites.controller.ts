import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Request,
  Delete,
} from '@nestjs/common';
import { FavouritesService } from './favourites.service';
import { CreateFavouriteDto } from './dto/create-favourite.dto';
import { AuthRequest } from 'src/types';

@Controller('favourites')
export class FavouritesController {
  constructor(private readonly favouritesService: FavouritesService) {}

  @Post()
  create(
    @Body() createFavouriteDto: CreateFavouriteDto,
    @Request() req: AuthRequest,
  ) {
    return this.favouritesService.create(req.user.id, createFavouriteDto);
  }

  @Get()
  findAll(@Request() req: AuthRequest) {
    return this.favouritesService.findAll(req.user.id);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.favouritesService.remove(req.user.id, id);
  }
}
