require('dotenv').config();

const isProd = process.env.NODE_ENV === 'production';

if (isProd && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET must be set in production');
}

module.exports = {
  port: Number(process.env.PORT) || 3000,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/onboardflow',
  jwtSecret: process.env.JWT_SECRET || 'dev-onboardflow-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  demoAdminPassword: process.env.DEMO_ADMIN_PASSWORD || 'Admin@123',
  demoEmployeePassword: process.env.DEMO_EMPLOYEE_PASSWORD || 'Employee@123',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  isProd,
};
