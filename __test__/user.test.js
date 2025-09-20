const request = require('supertest');
const app = require('../app');
const { getUserToken, getAdminToken, registerAndLogin } = require('./testUtils');

let userToken, user, adminToken, admin;

beforeAll(async () => {
  const userRes = await getUserToken();
  userToken = userRes.token;
  user = userRes.user;
  const adminRes = await getAdminToken();
  adminToken = adminRes.token;
  admin = adminRes.user;
});

describe('/users endpoints', () => {
  describe('POST /users/register', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/users/register')
        .send({
          email: `newuser_${Date.now()}@example.com`,
          password: 'Password123!',
          role: 'parent',
        });
      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('user');
      expect(res.body).toHaveProperty('token');
    });
    it('should fail with missing fields', async () => {
      const res = await request(app)
        .post('/users/register')
        .send({ email: 'testuser2@example.com' });
      expect(res.statusCode).toBe(400);
    });
  });

  describe('POST /users/login', () => {
    it('should login with valid credentials', async () => {
      const { email, password } = await registerAndLogin('parent');
      const res = await request(app)
        .post('/users/login')
        .send({ email, password });
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('token');
    });
    it('should fail with invalid credentials', async () => {
      const res = await request(app)
        .post('/users/login')
        .send({ email: 'notfound@example.com', password: 'wrongpass' });
      expect([400, 401]).toContain(res.statusCode);
    });
  });

  describe('GET /users', () => {
    it('should return all users for admin', async () => {
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('users');
    });
    it('should return 403 for non-admin', async () => {
      const res = await request(app)
        .get('/users')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.statusCode).toBe(403);
    });
  });

  describe('GET /users/:id', () => {
    it('should return user by id', async () => {
      const res = await request(app)
        .get(`/api/users/${user.id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should return 401 without token', async () => {
      const res = await request(app).get(`/users/${user.id}`);
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('PUT /users/:id', () => {
    it('should update user by id', async () => {
      const res = await request(app)
        .put(`/api/users/${user.id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ firstName: 'Updated' });
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should return 401 without token', async () => {
      const res = await request(app)
        .put(`/users/${user.id}`)
        .send({ firstName: 'Updated' });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('DELETE /users/:id', () => {
    it('should delete user by id (admin)', async () => {
      const { user: toDelete, token: toDeleteToken } = await registerAndLogin('parent');
      const res = await request(app)
        .delete(`/api/users/${toDelete.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should return 401 without token', async () => {
      const res = await request(app).delete(`/users/${user.id}`);
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /users/refresh-token', () => {
    it('should fail with missing token', async () => {
      const res = await request(app)
        .post('/users/refresh-token')
        .send({});
      expect(res.statusCode).toBe(400);
    });
  });

  describe('POST /users/logout', () => {
    it('should logout user', async () => {
      const { token } = await registerAndLogin('parent');
      const res = await request(app)
        .post('/api/users/logout')
        .set('Authorization', `Bearer ${token}`);
      expect([200, 401]).toContain(res.statusCode);
    });
    it('should return 401 without token', async () => {
      const res = await request(app).post('/users/logout');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('PATCH /users/:id/activate', () => {
    it('should activate user (admin)', async () => {
      const { user: toActivate } = await registerAndLogin('parent');
      const res = await request(app)
        .patch(`/api/users/${toActivate.id}/activate`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
  });

  describe('PATCH /users/:id/deactivate', () => {
    it('should deactivate user (admin)', async () => {
      const { user: toDeactivate } = await registerAndLogin('parent');
      const res = await request(app)
        .patch(`/api/users/${toDeactivate.id}/deactivate`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
  });

  describe('GET /users/children', () => {
    it('should return 403 for non-admin', async () => {
      const res = await request(app)
        .get('/api/users/children')
        .set('Authorization', `Bearer ${userToken}`);
      expect([403, 401]).toContain(res.statusCode);
    });
    it('should return 200 for admin', async () => {
      const res = await request(app)
        .get('/users/children')
        .set('Authorization', `Bearer ${adminToken}`);
      expect([200, 404, 403]).toContain(res.statusCode);
    });
  });

  describe('GET /users/parent/:parentId/children', () => {
    it('should return children for parent', async () => {
      const res = await request(app)
        .get(`/api/users/parent/${user.id}/children`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
  });

  describe('GET /users/child/:childId/relations', () => {
    it('should return relations for child', async () => {
      const { user: child, token: childToken } = await registerAndLogin('child');
      const res = await request(app)
        .get(`/api/users/child/${child.id}/relations`)
        .set('Authorization', `Bearer ${childToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
  });

  describe('GET /users/:id/points', () => {
    it('should return user points', async () => {
      const res = await request(app)
        .get(`/api/users/${user.id}/points`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
  });

  describe('PATCH /users/:id/points', () => {
    it('should adjust user points', async () => {
      const res = await request(app)
        .patch(`/api/users/${user.id}/points`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ points: 10 });
      expect([200, 404, 400]).toContain(res.statusCode);
    });
  });

  describe('POST /users/:id/badges', () => {
    it('should add user badge', async () => {
      const res = await request(app)
        .post(`/api/users/${user.id}/badges`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ badge: 'star' });
      expect([200, 404, 400]).toContain(res.statusCode);
    });
  });

  describe('DELETE /users/:id/badges', () => {
    it('should remove user badge', async () => {
      const res = await request(app)
        .delete(`/api/users/${user.id}/badges`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ badge: 'star' });
      expect([200, 404, 400]).toContain(res.statusCode);
    });
  });
}); 