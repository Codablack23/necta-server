/* eslint-disable prettier/prettier */
import { TypeOrmModuleOptions } from "@nestjs/typeorm"

export function getDBConfig(){
    return {
        database:process.env.DB,
        password:process.env.DB_PASSWORD,
        username:process.env.DB_USERNAME,
        host:process.env.DB_HOST,
        port:+process.env.DB_PORT,
    }
}

export default ()=>{
    const dbConfig:TypeOrmModuleOptions = {
        ...getDBConfig(),
        autoLoadEntities:true,
        type: "mysql",
        charset: "utf8mb4",
        entities: [__dirname + '/../**/*.entity.{js,ts}'],
        // synchronize:process.env.SERVER_ENV === "development",
        synchronize:false,
    }
    return dbConfig
}