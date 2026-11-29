import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, type TypeOrmModuleOptions } from '@nestjs/typeorm';
import configMapping from './common/configurations/config-mapping';
import { envSchema } from './common/configurations/env-schema-validation';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envSchema,
      load: [configMapping],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService): TypeOrmModuleOptions => ({
        type: 'postgres',
        url: configService.getOrThrow<string>('postgressUri'),
        autoLoadEntities: true,
        synchronize: configService.getOrThrow<string>('nodeEnv') === 'development',
      }),
    }),
  ],
  controllers: [],
  providers: [],
})
export class CoreModule {}
