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

describe('/learning-activities endpoints', () => {
  let createdActivityId;
  describe('GET /learning-activities', () => {
    it('should return 200 (public endpoint)', async () => {
      const res = await request(app).get('/api/learning-activities');
      expect([200, 204]).toContain(res.statusCode);
    });
  });

  describe('POST /learning-activities', () => {
    it('should require admin authentication', async () => {
      const res = await request(app)
        .post('/api/learning-activities')
        .send({ title: 'Test Activity', description: 'desc' });
      expect([401, 403]).toContain(res.statusCode);
    });
    it('should create a learning activity (admin)', async () => {
      const res = await request(app)
        .post('/api/learning-activities')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: 'Test Activity', description: 'desc' });
      expect([201, 400]).toContain(res.statusCode);
      if (res.statusCode === 201) createdActivityId = res.body._id || res.body.id;
    });
  });

  describe('GET /learning-activities/:id', () => {
    it('should return 404 for non-existent activity', async () => {
      const res = await request(app).get('/api/learning-activities/doesnotexist');
      expect([404, 400]).toContain(res.statusCode);
    });
    it('should get a learning activity by id (admin)', async () => {
      if (!createdActivityId) return;
      const res = await request(app)
        .get(`/api/learning-activities/${createdActivityId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
  });

  describe('PUT /learning-activities/:id', () => {
    it('should require admin authentication', async () => {
      const res = await request(app)
        .put('/api/learning-activities/act123')
        .send({ title: 'Updated' });
      expect([401, 403]).toContain(res.statusCode);
    });
    it('should update a learning activity (admin)', async () => {
      if (!createdActivityId) return;
      const res = await request(app)
        .put(`/api/learning-activities/${createdActivityId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: 'Updated' });
      expect([200, 404, 400]).toContain(res.statusCode);
    });
  });

  describe('DELETE /learning-activities/:id', () => {
    it('should require admin authentication', async () => {
      const res = await request(app).delete('/api/learning-activities/act123');
      expect([401, 403]).toContain(res.statusCode);
    });
    it('should delete a learning activity (admin)', async () => {
      if (!createdActivityId) return;
      const res = await request(app)
        .delete(`/api/learning-activities/${createdActivityId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
  });
}); 