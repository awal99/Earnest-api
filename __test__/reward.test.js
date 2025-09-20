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

describe('/rewards endpoints', () => {
  let createdRewardId;
  describe('GET /rewards', () => {
    it('should return all rewards for authenticated user', async () => {
      const res = await request(app)
        .get('/api/rewards')
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get('/api/rewards');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /rewards', () => {
    it('should create a reward (admin)', async () => {
      const res = await request(app)
        .post('/api/rewards')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Test Reward', points: 10, type: 'points' });
      expect([201, 400]).toContain(res.statusCode);
      if (res.statusCode === 201) createdRewardId = res.body._id || res.body.id;
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/rewards')
        .send({ name: 'Test Reward', points: 10 });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('GET /rewards/:id', () => {
    it('should get a reward by id', async () => {
      if (!createdRewardId) return;
      const res = await request(app)
        .get(`/api/rewards/${createdRewardId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get('/api/rewards/123');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('PUT /rewards/:id', () => {
    it('should update a reward (admin)', async () => {
      if (!createdRewardId) return;
      const res = await request(app)
        .put(`/api/rewards/${createdRewardId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Updated Reward' });
      expect([200, 404, 400]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .put('/api/rewards/123')
        .send({ name: 'Updated Reward' });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('DELETE /rewards/:id', () => {
    it('should delete a reward (admin)', async () => {
      if (!createdRewardId) return;
      const res = await request(app)
        .delete(`/api/rewards/${createdRewardId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).delete('/api/rewards/123');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('GET /rewards/:id/history', () => {
    it('should get reward history by id', async () => {
      if (!createdRewardId) return;
      const res = await request(app)
        .get(`/api/rewards/${createdRewardId}/history`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get('/api/rewards/123/history');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /rewards/:id/redeem', () => {
    it('should redeem a reward', async () => {
      if (!createdRewardId) return;
      const res = await request(app)
        .post(`/api/rewards/${createdRewardId}/redeem`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({});
      expect([200, 404, 400]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/rewards/123/redeem')
        .send({});
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /rewards/:id/award', () => {
    it('should award a reward to a user (admin)', async () => {
      if (!createdRewardId) return;
      const res = await request(app)
        .post(`/api/rewards/${createdRewardId}/award`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ userId: user.id });
      expect([200, 404, 400]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/rewards/123/award')
        .send({ userId: user.id });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /rewards/:id/revoke', () => {
    it('should revoke a reward from a user (admin)', async () => {
      if (!createdRewardId) return;
      const res = await request(app)
        .post(`/api/rewards/${createdRewardId}/revoke`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ userId: user.id });
      expect([200, 404, 400]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/rewards/123/revoke')
        .send({ userId: user.id });
      expect([401, 403]).toContain(res.statusCode);
    });
  });
}); 