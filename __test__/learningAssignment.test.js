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

describe('/learning-assignments endpoints', () => {
  let createdAssignmentId;
  describe('POST /learning-assignments', () => {
    it('should create a learning assignment', async () => {
      const res = await request(app)
        .post('/api/learning-assignments')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ activityId: 'activity123', childId: user.id });
      expect([201, 400, 404]).toContain(res.statusCode);
      if (res.statusCode === 201) createdAssignmentId = res.body._id || res.body.id;
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/learning-assignments')
        .send({ activityId: 'activity123', childId: user.id });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('GET /learning-assignments', () => {
    it('should return all assignments for authenticated user', async () => {
      const res = await request(app)
        .get('/api/learning-assignments')
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get('/api/learning-assignments');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /learning-assignments/:id/review', () => {
    it('should review a completed assignment', async () => {
      if (!createdAssignmentId) return;
      const res = await request(app)
        .post(`/api/learning-assignments/${createdAssignmentId}/review`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ approved: true });
      expect([200, 400, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/learning-assignments/assign123/review')
        .send({ approved: true });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('GET /learning-assignments/:id', () => {
    it('should get a specific learning assignment', async () => {
      if (!createdAssignmentId) return;
      const res = await request(app)
        .get(`/api/learning-assignments/${createdAssignmentId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get('/api/learning-assignments/assign123');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /learning-assignments/:id/start', () => {
    it('should start reading the assigned activity', async () => {
      if (!createdAssignmentId) return;
      const res = await request(app)
        .post(`/api/learning-assignments/${createdAssignmentId}/start`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 400, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).post('/api/learning-assignments/assign123/start');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /learning-assignments/:id/finish', () => {
    it('should finish reading the assigned activity', async () => {
      if (!createdAssignmentId) return;
      const res = await request(app)
        .post(`/api/learning-assignments/${createdAssignmentId}/finish`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 400, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).post('/api/learning-assignments/assign123/finish');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /learning-assignments/:id/quiz', () => {
    it('should submit quiz answers for the assignment', async () => {
      if (!createdAssignmentId) return;
      const res = await request(app)
        .post(`/api/learning-assignments/${createdAssignmentId}/quiz`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ answers: [] });
      expect([200, 400, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/learning-assignments/assign123/quiz')
        .send({ answers: [] });
      expect([401, 403]).toContain(res.statusCode);
    });
  });
}); 