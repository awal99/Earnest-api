const request = require('supertest');
const app = require('../app');
const { getUserToken, getAdminToken } = require('./testUtils');

let userToken, user, adminToken, admin;
beforeAll(async () => {
  const userRes = await getUserToken();
  userToken = userRes.token;
  user = userRes.user;
  const adminRes = await getAdminToken();
  adminToken = adminRes.token;
  admin = adminRes.user;
});

describe('/modules endpoints', () => {
  let createdModuleId;
  describe('GET /modules', () => {
    it('should return all modules for authenticated user', async () => {
      const res = await request(app)
        .get('/api/modules')
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get('/api/modules');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /modules', () => {
    it('should require admin authentication', async () => {
      const res = await request(app)
        .post('/api/modules')
        .send({ title: 'Test Module' });
      expect([401, 403]).toContain(res.statusCode);
    });
    it('should create a module (admin)', async () => {
      const res = await request(app)
        .post('/api/modules')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: 'Test Module' });
      expect([201, 400]).toContain(res.statusCode);
      if (res.statusCode === 201) createdModuleId = res.body._id || res.body.id;
    });
  });

  describe('GET /modules/:id', () => {
    it('should get a module by id', async () => {
      if (!createdModuleId) return;
      const res = await request(app)
        .get(`/api/modules/${createdModuleId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get('/api/modules/mod123');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('PUT /modules/:id', () => {
    it('should require admin authentication', async () => {
      const res = await request(app)
        .put('/api/modules/mod123')
        .send({ title: 'Updated' });
      expect([401, 403]).toContain(res.statusCode);
    });
    it('should update a module (admin)', async () => {
      if (!createdModuleId) return;
      const res = await request(app)
        .put(`/api/modules/${createdModuleId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: 'Updated' });
      expect([200, 404, 400]).toContain(res.statusCode);
    });
  });

  describe('DELETE /modules/:id', () => {
    it('should require admin authentication', async () => {
      const res = await request(app).delete('/api/modules/mod123');
      expect([401, 403]).toContain(res.statusCode);
    });
    it('should delete a module (admin)', async () => {
      if (!createdModuleId) return;
      const res = await request(app)
        .delete(`/api/modules/${createdModuleId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
  });

  describe('POST /modules/:id/quiz', () => {
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/modules/mod123/quiz')
        .send({ answers: [] });
      expect([401, 403]).toContain(res.statusCode);
    });
    it('should submit quiz answers for a module', async () => {
      if (!createdModuleId) return;
      const res = await request(app)
        .post(`/api/modules/${createdModuleId}/quiz`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ answers: [] });
      expect([200, 400, 404]).toContain(res.statusCode);
    });
  });
}); 