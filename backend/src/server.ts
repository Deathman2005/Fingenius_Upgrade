import { createApp } from './app';
import { connectDB } from './config/database';
import { config } from './config/environment';

async function bootstrap() {
  try {
    console.log('[Server] Connecting to MongoDB...');
    await connectDB();

    const app = createApp();

    const server = app.listen(config.port, () => {
      console.log(`===============================================`);
      console.log(` FinGenius Backend Server Running!`);
      console.log(` Port:     ${config.port}`);
      console.log(` Mode:     ${config.nodeEnv}`);
      console.log(` Frontend: ${config.frontendUrl}`);
      console.log(` Health:   http://localhost:${config.port}/api/health`);
      console.log(`===============================================`);
    });

    // Graceful shutdown handling
    const handleShutdown = (signal: string) => {
      console.log(`[Server] Received ${signal}. Gracefully closing HTTP server...`);
      server.close(() => {
        console.log('[Server] HTTP server closed. Process exiting.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => handleShutdown('SIGTERM'));
    process.on('SIGINT', () => handleShutdown('SIGINT'));
  } catch (error) {
    console.error('[Server] Fatal startup error:', error);
    process.exit(1);
  }
}

bootstrap();
