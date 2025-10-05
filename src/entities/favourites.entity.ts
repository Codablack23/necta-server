/* eslint-disable prettier/prettier */
import {
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
    JoinColumn,
    ManyToOne,
    Unique,
} from 'typeorm';
import { UserEntity } from './user.entity';

@Entity({ name: 'favourites' })
@Unique(['sender', 'receiver']) // prevent duplicate favourites
export class FavouriteEntity {

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => UserEntity, (user) => user.sent_favourites)
    @JoinColumn()
    sender: UserEntity; 
    
    @ManyToOne(() => UserEntity, (user) => user.received_favourites)
    @JoinColumn()
    receiver: UserEntity;

    @UpdateDateColumn()
    updated_at: Date;

}
