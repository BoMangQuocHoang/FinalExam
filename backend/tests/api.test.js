const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const { createApp } = require('../src/app');
const { seedDatabase } = require('../src/config/seed');
const env = require('../src/config/env');

let server;
let baseUrl;
let adminToken;
let empAToken;
let empBToken;
let sampleTask;
let unpublishedTask;
let sampleMentor;

async function req(path, { method = 'GET', token = null, body = null } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  return { status: res.status, json, headers: res.headers };
}

test.before(async () => {
  const testUri = process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017/onboardflow_test';
  await mongoose.connect(testUri);
  await seedDatabase({ reset: true });

  const app = createApp();
  server = app.listen(0);
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;

  const adminLogin = await req('/api/auth/login', {
    method: 'POST',
    body: { email: 'admin@onboardflow.local', password: env.demoAdminPassword },
  });
  assert.equal(adminLogin.status, 200);
  adminToken = adminLogin.json.data.token;

  const empALogin = await req('/api/auth/login', {
    method: 'POST',
    body: { email: 'an.nguyen@onboardflow.local', password: env.demoEmployeePassword },
  });
  empAToken = empALogin.json.data.token;

  const empBLogin = await req('/api/auth/login', {
    method: 'POST',
    body: { email: 'binh.tran@onboardflow.local', password: env.demoEmployeePassword },
  });
  empBToken = empBLogin.json.data.token;

  const tasksRes = await req('/api/tasks', { token: adminToken });
  sampleTask = tasksRes.json.data.find((t) => t.isPublished && t.category === 'CULTURE');
  unpublishedTask = tasksRes.json.data.find((t) => !t.isPublished);

  const mentorsRes = await req('/api/mentors', { token: adminToken });
  sampleMentor = mentorsRes.json.data[0];
});

test.after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('401 on missing or invalid token and 400 on malformed ObjectId / validation', async () => {
  const unauth = await req('/api/tasks');
  assert.equal(unauth.status, 401);

  const badId = await req('/api/tasks/not-an-id', { token: empAToken });
  assert.equal(badId.status, 400);

  const notFound = await req('/api/tasks/64f000000000000000000099', { token: empAToken });
  assert.equal(notFound.status, 404);

  const hidden = await req(`/api/tasks/${unpublishedTask._id}`, { token: empAToken });
  assert.equal(hidden.status, 404);

  const badTask = await req('/api/tasks', {
    method: 'POST',
    token: adminToken,
    body: { title: '', category: 'SETUP', dueDays: -1, mentorId: sampleMentor._id },
  });
  assert.equal(badTask.status, 400);
});

test('Role & ownership isolation (403) between Employee and Admin', async () => {
  const empCreateTask = await req('/api/tasks', {
    method: 'POST',
    token: empAToken,
    body: {
      title: 'Unauthorized',
      category: 'SETUP',
      description: 'Test',
      dueDays: 1,
      mentorId: sampleMentor._id,
    },
  });
  assert.equal(empCreateTask.status, 403);

  const draftRes = await req('/api/submissions', {
    method: 'POST',
    token: empAToken,
    body: {
      taskId: sampleTask._id,
      evidenceNote: 'Draft note',
      employeeConfirmed: false,
    },
  });
  assert.equal(draftRes.status, 201);
  const draftId = draftRes.json.data._id;

  // Employee B cannot read, edit, or delete Employee A's submission
  const bRead = await req(`/api/submissions/${draftId}`, { token: empBToken });
  assert.equal(bRead.status, 403);
  const bDel = await req(`/api/submissions/${draftId}`, { method: 'DELETE', token: empBToken });
  assert.equal(bDel.status, 403);

  // Admin cannot read private DRAFT
  const adminReadDraft = await req(`/api/submissions/${draftId}`, { token: adminToken });
  assert.equal(adminReadDraft.status, 403);

  // Duplicate active DRAFT for same task returns 409
  const dup = await req('/api/submissions', {
    method: 'POST',
    token: empAToken,
    body: { taskId: sampleTask._id, evidenceNote: 'Dup' },
  });
  assert.equal(dup.status, 409);

  // Submit requires confirmation -> 400
  const badSubmit = await req(`/api/submissions/${draftId}/submit`, {
    method: 'PUT',
    token: empAToken,
    body: {},
  });
  assert.equal(badSubmit.status, 400);

  // Update DRAFT + submit -> SUBMITTED
  const upd = await req(`/api/submissions/${draftId}`, {
    method: 'PUT',
    token: empAToken,
    body: { evidenceNote: 'Completed coffee 1-1', employeeConfirmed: true },
  });
  assert.equal(upd.status, 200);

  const submitted = await req(`/api/submissions/${draftId}/submit`, {
    method: 'PUT',
    token: empAToken,
    body: {},
  });
  assert.equal(submitted.status, 200);
  assert.equal(submitted.json.data.status, 'SUBMITTED');

  // Cannot edit or delete SUBMITTED -> 409
  const editSubmitted = await req(`/api/submissions/${draftId}`, {
    method: 'PUT',
    token: empAToken,
    body: { evidenceNote: 'Changed' },
  });
  assert.equal(editSubmitted.status, 409);

  const delSubmitted = await req(`/api/submissions/${draftId}`, {
    method: 'DELETE',
    token: empAToken,
  });
  assert.equal(delSubmitted.status, 409);

  // Cannot delete task with submissions -> 409
  const delTask = await req(`/api/tasks/${sampleTask._id}`, {
    method: 'DELETE',
    token: adminToken,
  });
  assert.equal(delTask.status, 409);

  // Admin approves submission -> APPROVED
  const approved = await req(`/api/submissions/${draftId}/review`, {
    method: 'PUT',
    token: adminToken,
    body: { decision: 'APPROVED', reviewNote: 'Hop le' },
  });
  assert.equal(approved.status, 200);
  assert.equal(approved.json.data.status, 'APPROVED');

  // Re-reviewing an APPROVED submission -> 409
  const reReview = await req(`/api/submissions/${draftId}/review`, {
    method: 'PUT',
    token: adminToken,
    body: { decision: 'REJECTED', reviewNote: 'Test' },
  });
  assert.equal(reReview.status, 409);
});

test('Questions Q&A lifecycle & PWA manifest/service worker availability', async () => {
  const qRes = await req('/api/questions', {
    method: 'POST',
    token: empBToken,
    body: { taskId: sampleTask._id, question: 'Lich hop 1-1 dat qua lich nao?' },
  });
  assert.equal(qRes.status, 201);
  const qId = qRes.json.data._id;

  const ansRes = await req(`/api/questions/${qId}`, {
    method: 'PUT',
    token: adminToken,
    body: { answer: 'Dat qua Google Calendar voi mentor nhe.' },
  });
  assert.equal(ansRes.status, 200);
  assert.equal(ansRes.json.data.status, 'ANSWERED');

  const delAnswered = await req(`/api/questions/${qId}`, {
    method: 'DELETE',
    token: empBToken,
  });
  assert.equal(delAnswered.status, 409);

  const dash = await req('/api/dashboard', { token: adminToken });
  assert.equal(dash.status, 200);
  assert.ok(dash.json.data.summary.publishedTasks >= 4);
  assert.equal(
    dash.json.data.progress.completedPct +
      dash.json.data.progress.inProgressPct +
      dash.json.data.progress.pendingPct,
    100
  );
  assert.equal(dash.json.data.taskStatus.length, 3);

  const manifest = await req('/manifest.webmanifest');
  assert.equal(manifest.status, 200);
  assert.equal(manifest.json.short_name, 'OnboardFlow');

  const sw = await req('/sw.js');
  assert.equal(sw.status, 200);
});

test('Employees, Departments, Documents CRUD, CSV export & file upload validation', async () => {
  const deptRes = await req('/api/departments', {
    method: 'POST',
    token: adminToken,
    body: { name: 'Marketing', code: 'MKT', managerName: 'Nguyen Thi Lan' },
  });
  assert.equal(deptRes.status, 201);
  const deptId = deptRes.json.data._id;

  const empRes = await req('/api/users', {
    method: 'POST',
    token: adminToken,
    body: {
      name: 'Nguyen Thi Mai',
      email: 'mai.nguyen@onboardflow.local',
      department: 'Marketing',
      jobTitle: 'Marketing Executive',
    },
  });
  assert.equal(empRes.status, 201);
  const empId = empRes.json.data.id;

  // Cannot delete department while employee belongs to it -> 409
  const delDeptInUse = await req(`/api/departments/${deptId}`, {
    method: 'DELETE',
    token: adminToken,
  });
  assert.equal(delDeptInUse.status, 409);

  const updEmp = await req(`/api/users/${empId}`, {
    method: 'PUT',
    token: adminToken,
    body: { name: 'Nguyen Thi Mai (Updated)', department: 'Engineering', jobTitle: 'Growth' },
  });
  assert.equal(updEmp.status, 200);

  const delEmp = await req(`/api/users/${empId}`, { method: 'DELETE', token: adminToken });
  assert.equal(delEmp.status, 204);

  const delDept = await req(`/api/departments/${deptId}`, { method: 'DELETE', token: adminToken });
  assert.equal(delDept.status, 204);

  const docRes = await req('/api/documents', {
    method: 'POST',
    token: adminToken,
    body: { title: 'Quy dinh bao mat moi', category: 'POLICY', summary: 'Tom tat quy dinh.' },
  });
  assert.equal(docRes.status, 201);
  const delDoc = await req(`/api/documents/${docRes.json.data._id}`, {
    method: 'DELETE',
    token: adminToken,
  });
  assert.equal(delDoc.status, 204);

  // CSV report export
  const csvRes = await fetch(`${baseUrl}/api/reports/export.csv`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(csvRes.status, 200);
  const csvText = await csvRes.text();
  assert.ok(csvText.includes('an.nguyen@onboardflow.local'));

  // File upload rejects disallowed MIME type (.txt -> 400)
  const badForm = new FormData();
  badForm.append('file', new Blob(['hello'], { type: 'text/plain' }), 'evil.txt');
  const badUp = await fetch(`${baseUrl}/api/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: badForm,
  });
  assert.equal(badUp.status, 400);

  // File upload accepts PNG
  const pngForm = new FormData();
  pngForm.append('file', new Blob([new Uint8Array([137, 80, 78, 71])], { type: 'image/png' }), 'proof.png');
  const okUp = await fetch(`${baseUrl}/api/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: pngForm,
  });
  assert.equal(okUp.status, 201);
  const upJson = await okUp.json();
  assert.ok(upJson.data.url.startsWith('/uploads/'));

  // Self-registration always forces EMPLOYEE role & rejects duplicate email
  const regRes = await req('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Le Quoc Huy',
      email: 'huy.le@onboardflow.local',
      password: 'Password@123',
      department: 'Engineering',
      role: 'ADMIN',
    },
  });
  assert.equal(regRes.status, 201);
  assert.equal(regRes.json.data.user.role, 'EMPLOYEE');
  assert.ok(regRes.json.data.token);

  const dupReg = await req('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Dup',
      email: 'huy.le@onboardflow.local',
      password: 'Password@123',
    },
  });
  assert.equal(dupReg.status, 409);
});
