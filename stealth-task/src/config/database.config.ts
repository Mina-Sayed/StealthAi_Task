import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { User, Referral } from '../entities';

export const getDatabaseConfig = (configService: ConfigService): TypeOrmModuleOptions => {
  const isProduction = configService.get('NODE_ENV') === 'production';
  
  // Support for full DATABASE_URL (Railway/Heroku style)
  const databaseUrl = configService.get('DATABASE_URL');
  
  if (databaseUrl) {
    return {
      type: 'postgres',
      url: databaseUrl,
      entities: [User, Referral],
      synchronize: !isProduction,
      logging: configService.get('NODE_ENV') === 'development',
      ssl: isProduction ? { rejectUnauthorized: false } : false,
      extra: {
        application_name: 'nestjs-affiliate-system',
      },
    };
  }
  
  // Individual connection parameters
  return {
    type: 'postgres',
    host: configService.get('DB_HOST', 'localhost'),
    port: parseInt(configService.get('DB_PORT', '5432')),
    username: configService.get('DB_USERNAME', 'postgres'),
    password: configService.get('DB_PASSWORD'),
    database: configService.get('DB_NAME', 'postgres'),
    entities: [User, Referral],
    synchronize: !isProduction,
    logging: configService.get('NODE_ENV') === 'development',
    ssl: isProduction || configService.get('DB_HOST')?.includes('.rlwy.net') || configService.get('DB_HOST')?.includes('supabase.co')
      ? { rejectUnauthorized: false } 
      : false,
    extra: {
      application_name: 'nestjs-affiliate-system',
    },
  };
};
