import { describe, it, expect } from 'vitest';
import request from 'supertest';
import './setup.js';
import app from '../src/app.js';
import { User } from '../src/models/User.js';

describe('Authentication API', () => {
  it('registers a new user successfully and hashes the password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Baker',
        email: 'baker@example.com',
        password: 'Password123!',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('baker@example.com');
    expect(res.body.user.name).toBe('Test Baker');
    expect(res.body.user.passwordHash).toBeUndefined();

    // Verify in database that password is not plain text
    const saved = await User.findOne({ email: 'baker@example.com' }).select('+passwordHash');
    expect(saved).not.toBeNull();
    expect(saved.passwordHash).not.toBe('Password123!');
  });

  it('rejects duplicate email registration with 409', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Baker',
        email: 'baker@example.com',
        password: 'Password123!',
      });

    const duplicateRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Duplicate Baker',
        email: 'baker@example.com',
        password: 'AnotherPassword123!',
      });

    expect(duplicateRes.status).toBe(409);
    expect(duplicateRes.body.success).toBe(false);
  });

  it('logs in an existing user with valid credentials', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Baker',
        email: 'baker@example.com',
        password: 'Password123!',
      });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'baker@example.com',
        password: 'Password123!',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
  });

  it('rejects login with incorrect password', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Baker',
        email: 'baker@example.com',
        password: 'Password123!',
      });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'baker@example.com',
        password: 'WrongPassword!',
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('returns current user with /api/auth/me using Bearer token', async () => {
    const regRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Baker',
        email: 'baker@example.com',
        password: 'Password123!',
      });

    const token = regRes.body.token;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.success).toBe(true);
    expect(meRes.body.user.email).toBe('baker@example.com');
  });
});
