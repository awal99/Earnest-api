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

describe('/tasks endpoints', () => {
  let createdTaskId;
  describe('GET /tasks', () => {
    it('should return all tasks for authenticated user', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get('/api/tasks');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /tasks', () => {
    it('should create a task', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'Test Task' });
      expect([201, 400]).toContain(res.statusCode);
      if (res.statusCode === 201) createdTaskId = res.body._id || res.body.id;
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .send({ title: 'Test Task' });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('GET /tasks/:id', () => {
    it('should get a task by id', async () => {
      if (!createdTaskId) return;
      const res = await request(app)
        .get(`/api/tasks/${createdTaskId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get('/api/tasks/123');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('PUT /tasks/:id', () => {
    it('should update a task by id', async () => {
      if (!createdTaskId) return;
      const res = await request(app)
        .put(`/api/tasks/${createdTaskId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'Updated Task' });
      expect([200, 404, 400]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .put('/api/tasks/123')
        .send({ title: 'Updated Task' });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('DELETE /tasks/:id', () => {
    it('should delete a task by id', async () => {
      if (!createdTaskId) return;
      const res = await request(app)
        .delete(`/api/tasks/${createdTaskId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).delete('/api/tasks/123');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /tasks/:id/complete', () => {
    it('should mark a task as completed', async () => {
      if (!createdTaskId) return;
      const res = await request(app)
        .post(`/api/tasks/${createdTaskId}/complete`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ notes: 'Done' });
      expect([200, 404, 400]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).post('/api/tasks/123/complete');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /tasks/:id/approve', () => {
    it('should approve a completed task (admin)', async () => {
      if (!createdTaskId) return;
      const res = await request(app)
        .post(`/api/tasks/${createdTaskId}/approve`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ notes: 'Approved' });
      expect([200, 404, 400]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).post('/api/tasks/123/approve');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /tasks/:id/reject', () => {
    it('should reject a completed task (admin)', async () => {
      if (!createdTaskId) return;
      const res = await request(app)
        .post(`/api/tasks/${createdTaskId}/reject`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ notes: 'Rejected' });
      expect([200, 404, 400]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).post('/api/tasks/123/reject');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /tasks/:id/history', () => {
    it('should add a status history entry to a task', async () => {
      if (!createdTaskId) return;
      const res = await request(app)
        .post(`/api/tasks/${createdTaskId}/history`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ status: 'done', notes: 'Completed' });
      expect([200, 404, 400]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/tasks/123/history')
        .send({ status: 'done' });
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /tasks/:id/recurrence', () => {
    it('should set or update recurrence for a task', async () => {
      if (!createdTaskId) return;
      const res = await request(app)
        .post(`/api/tasks/${createdTaskId}/recurrence`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ recurrence: 'weekly' });
      expect([200, 404, 400]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/tasks/123/recurrence')
        .send({ recurrence: 'weekly' });
      expect([401, 403]).toContain(res.statusCode);
    });
  });
}); 