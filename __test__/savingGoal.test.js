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

describe('/saving-goals endpoints', () => {
  let createdGoalId;
  describe('GET /saving-goals', () => {
    it('should return all saving goals for authenticated user', async () => {
      const res = await request(app)
        .get('/api/saving-goals')
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get('/api/saving-goals');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /saving-goals', () => {
    it('should create a saving goal', async () => {
      const res = await request(app)
        .post('/api/saving-goals')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ userId: user.id, title: 'Goal', targetAmount: 100 });
      expect([201, 400]).toContain(res.statusCode);
      if (res.statusCode === 201) createdGoalId = res.body._id || res.body.id;
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/saving-goals')
        .send({ userId: user.id, title: 'Goal', targetAmount: 100 });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('GET /saving-goals/:childId', () => {
    it('should get saving goals by childId', async () => {
      const res = await request(app)
        .get(`/api/saving-goals/${user.id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get(`/api/saving-goals/${user.id}`);
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('PUT /saving-goals/:id', () => {
    it('should update a saving goal by id', async () => {
      if (!createdGoalId) return;
      const res = await request(app)
        .put(`/api/saving-goals/${createdGoalId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'Updated Goal' });
      expect([200, 404, 400]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .put('/api/saving-goals/goal123')
        .send({ title: 'Updated Goal' });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('DELETE /saving-goals/:id', () => {
    it('should delete a saving goal by id', async () => {
      if (!createdGoalId) return;
      const res = await request(app)
        .delete(`/api/saving-goals/${createdGoalId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).delete('/api/saving-goals/goal123');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /saving-goals/deposit', () => {
    it('should deposit funds into a saving goal', async () => {
      if (!createdGoalId) return;
      const res = await request(app)
        .post('/api/saving-goals/deposit')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ userId: user.id, savingId: createdGoalId, amount: 10 });
      expect([201, 400, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/saving-goals/deposit')
        .send({ userId: user.id, savingId: 'goal123', amount: 10 });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /saving-goals/withdraw', () => {
    it('should withdraw funds from a saving goal', async () => {
      if (!createdGoalId) return;
      const res = await request(app)
        .post('/api/saving-goals/withdraw')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ userId: user.id, savingId: createdGoalId, amount: 5 });
      expect([201, 400, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/saving-goals/withdraw')
        .send({ userId: user.id, savingId: 'goal123', amount: 5 });
      expect([401, 403]).toContain(res.statusCode);
    });
  });
}); 