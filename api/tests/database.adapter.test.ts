import { describe, expect, it } from 'vitest';

import { isNeonDatabaseUrl } from '../src/config/database.js';

describe('isNeonDatabaseUrl', () => {
  it.each([
    'postgresql://user:password@ep-cool-name-123456.us-east-2.aws.neon.tech/db?sslmode=require',
    'postgresql://user:password@neon.tech/db',
    'postgres://user:password@NEON.TECH/db',
  ])('detecta una URL de Neon: %s', (url) => {
    expect(isNeonDatabaseUrl(url)).toBe(true);
  });

  it.each([
    'postgresql://pethealth:pethealth@localhost:5433/pet_health_tracker',
    'postgresql://user:password@127.0.0.1:5432/db',
    'postgresql://user:password@postgres:5432/db',
    'postgresql://user:password@db.example.com/db',
    'postgresql://user:password@neon.tech.example.com/db',
  ])('no detecta Neon en una URL local o de otro host: %s', (url) => {
    expect(isNeonDatabaseUrl(url)).toBe(false);
  });

  it('devuelve false para una URL inválida', () => {
    expect(isNeonDatabaseUrl('no-es-una-url')).toBe(false);
  });
});
