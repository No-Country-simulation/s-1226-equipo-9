process.env.NODE_ENV = 'test';
process.env.PORT = '3000';
process.env.DATABASE_URL =
  'postgresql://test_user:test_password@localhost:5432/test_db';
process.env.JWT_SECRET = 'test_jwt_secret_with_enough_entropy_for_tests';
process.env.JWT_EXPIRES_IN = '1h';
process.env.FRONTEND_URL = 'http://localhost:5173';
process.env.TRUST_PROXY = '0';
process.env.CORS_ORIGINS = '';
process.env.RATE_LIMIT_API_MAX = '1000';
process.env.RATE_LIMIT_LOGIN_MAX = '1000';
process.env.RATE_LIMIT_REGISTER_MAX = '1000';
process.env.RATE_LIMIT_FORGOT_MAX = '1000';
process.env.RATE_LIMIT_RESET_MAX = '1000';
