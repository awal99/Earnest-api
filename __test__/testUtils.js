const request = require('supertest');
const app = require('../app');

function uniqueEmail(prefix = 'user') {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}@example.com`;
}

function uniqueUsername(prefix = 'user') {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
}

async function registerAndLogin(role = 'parent', extra = {}) {
  const email = uniqueEmail(role);
  const username = uniqueUsername(role);
  const password = 'Password123!';
  const registerRes = await request(app)
    .post('/api/users/register')
    .send({
      email,
      password,
      role,
      username,
      ...extra
    });
  if (![200, 201].includes(registerRes.statusCode)) {
    throw new Error(`Failed to register: ${registerRes.statusCode} ${registerRes.text}`);
  }
  const loginRes = await request(app)
    .post('/api/users/login')
    .send({ email, password });
  if (loginRes.statusCode !== 200) {
    throw new Error(`Failed to login: ${loginRes.statusCode} ${loginRes.text}`);
  }
  return {
    token: loginRes.body.token,
    user: loginRes.body.user,
    email,
    password,
    username
  };
}

async function getUserToken() {
  const { token, user } = await registerAndLogin('parent');
  return { token, user };
}

async function getAdminToken() {
  const { token, user } = await registerAndLogin('admin', { firstName: 'Admin', lastName: 'User' });
  return { token, user };
}

module.exports = {
  registerAndLogin,
  getUserToken,
  getAdminToken,
  uniqueEmail,
  uniqueUsername
}; 