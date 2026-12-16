process.env.NODE_ENV = 'test';
process.env.PORT = '3000';
process.env.DATABASE_URL =
  'postgresql://test_user:test_password@localhost:5432/test_db';
process.env.JWT_SECRET = 'test_jwt_secret_with_enough_entropy_for_tests';
process.env.JWT_EXPIRES_IN = '1h';
process.env.FRONTEND_URL = 'http://localhost:5173';
