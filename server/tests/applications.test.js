const mongoose = require('mongoose');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const Application = require('../models/Application');
const User = require('../models/User');

process.env.JWT_SECRET = 'test-secret';

let mongod;
let user;
let headers;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});
beforeEach(async () => {
  await Application.deleteMany({});
  await User.deleteMany({});
  user = await User.create({ name: 'Test Student', email: 'test@example.com', password: 'secret123' });
  const token = jwt.sign({ id: user._id, name: user.name, email: user.email }, 'test-secret');
  headers = { Authorization: `Bearer ${token}` };
});

const sample = { company: 'Frigga Cloud', role: 'Developer Intern', status: 'Applied' };

test('creates an application', async () => {
  const res = await request(app).post('/api/applications').set(headers).send(sample);
  expect(res.status).toBe(201);
  expect(res.body.company).toBe('Frigga Cloud');
  expect(res.body.owner).toBe(user._id.toString());
});

test('rejects an application without a company', async () => {
  const res = await request(app).post('/api/applications').set(headers).send({ role: 'Intern' });
  expect(res.status).toBe(400);
  expect(res.body.message).toMatch(/Company is required/);
});

test('rejects an invalid status', async () => {
  const res = await request(app).post('/api/applications').set(headers).send({ ...sample, status: 'Maybe' });
  expect(res.status).toBe(400);
});

test('lists applications and filters by status', async () => {
  await Application.create([
    { ...sample, owner: user._id },
    { ...sample, owner: user._id, company: 'Amazon', status: 'Interview' },
  ]);
  const all = await request(app).get('/api/applications').set(headers);
  expect(all.body).toHaveLength(2);
  const filtered = await request(app).get('/api/applications?status=Interview').set(headers);
  expect(filtered.body).toHaveLength(1);
  expect(filtered.body[0].company).toBe('Amazon');
});

test('updates the status', async () => {
  const created = await Application.create({ ...sample, owner: user._id });
  const res = await request(app).put(`/api/applications/${created._id}`).set(headers).send({ status: 'Offer' });
  expect(res.status).toBe(200);
  expect(res.body.status).toBe('Offer');
});

test('deletes an application and then returns 404', async () => {
  const created = await Application.create({ ...sample, owner: user._id });
  expect((await request(app).delete(`/api/applications/${created._id}`).set(headers)).status).toBe(200);
  expect((await request(app).get(`/api/applications/${created._id}`).set(headers)).status).toBe(404);
});

test('returns 400 for a malformed id', async () => {
  expect((await request(app).get('/api/applications/not-an-id').set(headers)).status).toBe(400);
});

test('returns stats per status', async () => {
  await Application.create([
    { ...sample, owner: user._id },
    { ...sample, owner: user._id, status: 'Offer' },
  ]);
  const res = await request(app).get('/api/applications/stats').set(headers);
  expect(res.body.total).toBe(2);
  expect(res.body.byStatus.Offer).toBe(1);
});

test('rejects applications requests without authentication', async () => {
  const res = await request(app).get('/api/applications');
  expect(res.status).toBe(401);
});

test('signs up a user directly', async () => {
  await User.deleteMany({});
  const res = await request(app).post('/api/auth/signup').send({
    name: 'Madh Vel', email: 'madh@example.com', password: 'secret123',
  });
  expect(res.status).toBe(201);
  expect(res.body.user.email).toBe('madh@example.com');
  expect(res.body.token).toBeTruthy();
});
