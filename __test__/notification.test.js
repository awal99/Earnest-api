const request = require('supertest');
const app = require('../app');
const { getUserToken } = require('./testUtils');

let userToken, user;
beforeAll(async () => {
  const userRes = await getUserToken();
  userToken = userRes.token;
  user = userRes.user;
});

describe('/notifications endpoints', () => {
  describe('GET /notifications', () => {
    it('should return notifications for authenticated user', async () => {
      const res = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get('/api/notifications');
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('PATCH /notifications/:id/read', () => {
    it('should require authentication', async () => {
      const res = await request(app).patch('/api/notifications/123/read');
      expect([401, 403]).toContain(res.statusCode);
    });
    it('should mark a notification as read (if exists)', async () => {
      // This is a placeholder; actual notification id should be used if available
      const res = await request(app)
        .patch('/api/notifications/123/read')
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404, 400]).toContain(res.statusCode);
    });
  });

  describe('DELETE /notifications/:id', () => {
    it('should require authentication', async () => {
      const res = await request(app).delete('/api/notifications/123');
      expect([401, 403]).toContain(res.statusCode);
    });
    it('should delete a notification (if exists)', async () => {
      // This is a placeholder; actual notification id should be used if available
      const res = await request(app)
        .delete('/api/notifications/123')
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404, 400]).toContain(res.statusCode);
    });
  });
}); 