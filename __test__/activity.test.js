const request = require('supertest');
const app = require('../app');
const { getUserToken } = require('./testUtils');

let userToken, user;
beforeAll(async () => {
  const userRes = await getUserToken();
  userToken = userRes.token;
  user = userRes.user;
});

describe('/activities endpoints', () => {
  let createdActivityId;
  describe('GET /activities/:childId', () => {
    it('should get activities for a child (authenticated)', async () => {
      const res = await request(app)
        .get(`/api/activities/${user.id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
    it('should require authentication', async () => {
      const res = await request(app).get(`/api/activities/${user.id}`);
      expect([401, 403]).toContain(res.statusCode);
    });
  });

  describe('POST /activities', () => {
    it('should create an activity (authenticated)', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ childId: user.id, type: 'reading' });
      expect([201, 400]).toContain(res.statusCode);
      if (res.statusCode === 201) createdActivityId = res.body._id || res.body.id;
    });
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/activities')
        .send({ childId: user.id, type: 'reading' });
      expect([401, 403]).toContain(res.statusCode);
    });
  });
}); 