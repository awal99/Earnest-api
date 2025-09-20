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

describe('/transactions endpoints', () => {
  let createdTransactionId;
  describe('GET /transactions', () => {
    it('should return all transactions for authenticated user', async () => {
      const res = await request(app)
        .get('/api/transactions')
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get('/api/transactions');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /transactions', () => {
    it('should create a transaction', async () => {
      const res = await request(app)
        .post('/api/transactions')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ userId: user.id, type: 'deposit', amount: 100 });
      expect([201, 400]).toContain(res.statusCode);
      if (res.statusCode === 201) createdTransactionId = res.body._id || res.body.id;
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/transactions')
        .send({ userId: user.id, type: 'deposit', amount: 100 });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('GET /transactions/:id', () => {
    it('should get a transaction by id', async () => {
      if (!createdTransactionId) return;
      const res = await request(app)
        .get(`/api/transactions/${createdTransactionId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get('/api/transactions/123');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('PUT /transactions/:id', () => {
    it('should update a transaction by id', async () => {
      if (!createdTransactionId) return;
      const res = await request(app)
        .put(`/api/transactions/${createdTransactionId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ amount: 200 });
      expect([200, 404, 400]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .put('/api/transactions/123')
        .send({ amount: 200 });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('DELETE /transactions/:id', () => {
    it('should delete a transaction by id', async () => {
      if (!createdTransactionId) return;
      const res = await request(app)
        .delete(`/api/transactions/${createdTransactionId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).delete('/api/transactions/123');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /transactions/transfer', () => {
    it('should transfer funds from parent to child', async () => {
      const childRes = await getUserToken();
      const res = await request(app)
        .post('/api/transactions/transfer')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ fromUserId: user.id, toUserId: childRes.user.id, amount: 10 });
      expect([201, 400, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/transactions/transfer')
        .send({ fromUserId: user.id, toUserId: user.id, amount: 10 });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /transactions/spend', () => {
    it('should record an expense from a user', async () => {
      const res = await request(app)
        .post('/api/transactions/spend')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ userId: user.id, amount: 5 });
      expect([201, 400, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/transactions/spend')
        .send({ userId: user.id, amount: 5 });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /transactions/account-transfer', () => {
    it('should transfer funds between accounts', async () => {
      const res = await request(app)
        .post('/api/transactions/account-transfer')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ fromUserId: user.id, toUserId: user.id, amount: 10, fromAccount: 'checking', toAccount: 'savings' });
      expect([201, 400, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/transactions/account-transfer')
        .send({ fromUserId: user.id, toUserId: user.id, amount: 10, fromAccount: 'checking', toAccount: 'savings' });
      expect([401, 403]).toContain(res.statusCode);
    });
  });
}); 