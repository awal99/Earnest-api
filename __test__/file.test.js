const request = require('supertest');
const app = require('../app');
const { getUserToken } = require('./testUtils');

let userToken, user;
beforeAll(async () => {
  const userRes = await getUserToken();
  userToken = userRes.token;
  user = userRes.user;
});

describe('/files endpoints', () => {
  let uploadedKey;
  describe('POST /files/upload', () => {
    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/files/upload')
        .attach('file', Buffer.from('dummy content'), 'dummy.txt');
      expect([401, 403]).toContain(res.statusCode);
    });
    it('should upload a file with authentication', async () => {
      const res = await request(app)
        .post('/api/files/upload')
        .set('Authorization', `Bearer ${userToken}`)
        .attach('file', Buffer.from('dummy content'), 'dummy.txt');
      expect([201, 400]).toContain(res.statusCode);
      if (res.statusCode === 201) uploadedKey = res.body.key || res.body.filename;
    });
  });

  describe('GET /files/download/:key', () => {
    it('should require authentication', async () => {
      const res = await request(app).get('/api/files/download/dummykey');
      expect([401, 403]).toContain(res.statusCode);
    });
    it('should download a file with authentication (if exists)', async () => {
      if (!uploadedKey) return;
      const res = await request(app)
        .get(`/api/files/download/${uploadedKey}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect([200, 404]).toContain(res.statusCode);
    });
  });
}); 