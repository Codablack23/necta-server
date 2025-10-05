import { Module } from '@nestjs/common';
import { FavouritesService } from './favourites.service';
import { FavouritesController } from './favourites.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FavouriteEntity } from 'src/entities/favourites.entity';
import { UserEntity } from 'src/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([FavouriteEntity, UserEntity])],
  controllers: [FavouritesController],
  providers: [FavouritesService],
})
export class FavouritesModule {}
