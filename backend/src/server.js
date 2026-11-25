import app from './app.js';
import { connectDB } from './config/db.js';
import { config } from './config/env.js';

const startServer = async () => {
  try {
    await connectDB();

    app.listen(config.port, () => {
      console.log(`===============================================`);
      console.log(`🍲 Recipe Sharing Platform Backend API`);
      console.log(`🚀 Server listening on http://localhost:${config.port}`);
      console.log(`📡 Environment: ${config.nodeEnv}`);
      console.log(`❤️  Health check: http://localhost:${config.port}/api/health`);
      console.log(`===============================================`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
