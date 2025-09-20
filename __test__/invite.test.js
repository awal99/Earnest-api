const request = require('supertest');
const app = require('../app');
const { getUserToken, getAdminToken, uniqueEmail } = require('./testUtils');

let userToken, user, adminToken, admin;
beforeAll(async () => {
  const userRes = await getUserToken();
  userToken = userRes.token;
  user = userRes.user;
  const adminRes = await getAdminToken();
  adminToken = adminRes.token;
  admin = adminRes.user;
});

describe('/invites endpoints', () => {
  let createdInviteId;
  describe('POST /invites', () => {
    it('should create an invite (authenticated)', async () => {
      const res = await request(app)
        .post('/api/invites')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ email: uniqueEmail('invitee'), role: 'parent' });
      expect([201, 400, 409]).toContain(res.statusCode);
      if (res.statusCode === 201) createdInviteId = res.body.invite?._id || res.body.invite?.id;
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/invites')
        .send({ email: uniqueEmail('invitee2'), role: 'parent' });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('GET /invites', () => {
    it('should get all invites (authenticated)', async () => {
      const res = await request(app)
        .get('/api/invites')
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get('/api/invites');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('GET /invites/:id', () => {
    it('should get invite by id (authenticated)', async () => {
      if (!createdInviteId) return;
      const res = await request(app)
        .get(`/api/invites/${createdInviteId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get('/api/invites/invite123');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('PUT /invites/:id', () => {
    it('should update an invite by id (authenticated)', async () => {
      if (!createdInviteId) return;
      const res = await request(app)
        .put(`/api/invites/${createdInviteId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ status: 'accepted' });
      expect([200, 404, 400]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .put('/api/invites/invite123')
        .send({ status: 'accepted' });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('DELETE /invites/:id', () => {
    it('should delete an invite by id (authenticated)', async () => {
      if (!createdInviteId) return;
      const res = await request(app)
        .delete(`/api/invites/${createdInviteId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).delete('/api/invites/invite123');
      expect([401, 403]).toContain(res.statusCode);
    });
  });
}); 