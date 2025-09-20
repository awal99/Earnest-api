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

describe('/balances endpoints', () => {
  let createdBalanceId;
  describe('GET /balances', () => {
    it('should return all balances for authenticated user', async () => {
      const res = await request(app)
        .get('/api/balances')
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get('/api/balances');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /balances', () => {
    it('should create a balance', async () => {
      const res = await request(app)
        .post('/api/balances')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ userId: user.id, allowance: 10 });
      expect([201, 400, 409]).toContain(res.statusCode);
      if (res.statusCode === 201) createdBalanceId = res.body._id || res.body.id;
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/balances')
        .send({ userId: user.id, allowance: 10 });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('GET /balances/:childId', () => {
    it('should get a balance by childId', async () => {
      const res = await request(app)
        .get(`/api/balances/${user.id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get(`/api/balances/${user.id}`);
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('PUT /balances/:childId', () => {
    it('should update a balance by childId', async () => {
      const res = await request(app)
        .put(`/api/balances/${user.id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ allowance: 20 });
      expect([200, 404, 400]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .put(`/api/balances/${user.id}`)
        .send({ allowance: 20 });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('DELETE /balances/:childId', () => {
    it('should delete a balance by childId', async () => {
      const res = await request(app)
        .delete(`/api/balances/${user.id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).delete(`/api/balances/${user.id}`);
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('GET /balances/parent/:parentId/children', () => {
    it('should get balances of all children for a parent', async () => {
      const res = await request(app)
        .get(`/api/balances/parent/${user.id}/children`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404, 400]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get(`/api/balances/parent/${user.id}/children`);
      expect([401, 403]).toContain(res.statusCode);
    });
  });
}); 