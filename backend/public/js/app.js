// Register PWA Service Worker & handle install prompt
let deferredPrompt = null;

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  document.querySelectorAll('[data-pwa-install]').forEach((el) => {
    el.style.display = 'inline-flex';
  });
  const banner = document.getElementById('pwaBanner');
  if (banner) banner.classList.add('visible');
});

async function triggerPwaInstall() {
  const modal = document.getElementById('pwaModal');
  const autoBox = document.getElementById('pwaAutoInstallBox');
  const inAppBox = document.getElementById('pwaInAppBox');
  const openChromeBtn = document.getElementById('pwaOpenChromeBtn');
  const urlInput = document.getElementById('pwaCurrentUrl');
  const ua = navigator.userAgent || '';
  const isAndroid = /Android/i.test(ua);
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isInApp = /Zalo|FBAN|FBAV|Messenger|Instagram|Line|MicroMessenger|; wv\)/i.test(ua);

  if (urlInput) urlInput.value = window.location.origin;
  if (autoBox) autoBox.style.display = deferredPrompt ? 'flex' : 'none';
  if (inAppBox) inAppBox.style.display = !deferredPrompt && isInApp ? 'block' : 'none';
  if (openChromeBtn) {
    if (isAndroid && isInApp) {
      openChromeBtn.href = `intent://${window.location.host}${window.location.pathname}#Intent;scheme=https;package=com.android.chrome;end`;
      openChromeBtn.style.display = 'inline-flex';
    } else {
      openChromeBtn.style.display = 'none';
    }
  }
  switchPwaTab(isAndroid ? 'android' : isIOS ? 'ios' : 'desktop');
  if (modal) {
    modal.classList.add('open');
    return;
  }
  if (deferredPrompt) {
    await runNativePwaInstall();
  }
}

async function runNativePwaInstall() {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  const autoBox = document.getElementById('pwaAutoInstallBox');
  if (autoBox) autoBox.style.display = 'none';
}

function closePwaModal() {
  const modal = document.getElementById('pwaModal');
  if (modal) modal.classList.remove('open');
}

function switchPwaTab(plat) {
  document.querySelectorAll('.pwa-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.plat === plat);
  });
  ['android', 'ios', 'desktop'].forEach((p) => {
    const el = document.getElementById(`pwaSteps_${p}`);
    if (el) el.style.display = p === plat ? 'flex' : 'none';
  });
}

async function copyPwaUrl() {
  const urlInput = document.getElementById('pwaCurrentUrl');
  const val = urlInput ? urlInput.value : window.location.origin;
  try {
    await navigator.clipboard.writeText(val);
    showToast('Đã sao chép đường dẫn ứng dụng!');
  } catch {
    if (urlInput) { urlInput.select(); document.execCommand('copy'); }
    showToast('Đã sao chép đường dẫn!');
  }
}

function showToast(message, type = 'success') {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.className = `toast show ${type}`;
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    el.className = 'toast';
  }, 3600);
}

async function apiRequest(url, method = 'GET', body = null) {
  const opts = {
    method,
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
  };
  if (body !== null) opts.body = JSON.stringify(body);
  const res = await fetch(url, opts);
  if (res.status === 204) return null;
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.error?.message || `Loi HTTP ${res.status}`);
  }
  return payload.data;
}

function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  const ov = document.getElementById('mobileOverlay');
  if (sb) sb.classList.toggle('open');
  if (ov) ov.classList.toggle('open');
}

function toggleSidebarCollapse() {
  const shell = document.getElementById('appShell');
  if (!shell) return;
  const collapsed = shell.classList.toggle('collapsed');
  try { localStorage.setItem('onboardflow_sidebar_collapsed', collapsed ? '1' : '0'); } catch {}
}

(function restoreUiPrefs() {
  try {
    const shell = document.getElementById('appShell');
    if (shell && localStorage.getItem('onboardflow_sidebar_collapsed') === '1') {
      shell.classList.add('collapsed');
    }
    const savedEmail = localStorage.getItem('onboardflow_remember_email');
    const loginEmail = document.getElementById('loginEmail');
    const rememberBox = document.getElementById('rememberEmail');
    if (savedEmail && loginEmail && !loginEmail.value) {
      loginEmail.value = savedEmail;
      if (rememberBox) rememberBox.checked = true;
    }
  } catch {}
})();

async function logout() {
  await apiRequest('/api/auth/logout', 'POST');
  window.location.href = '/login';
}

function fillDemo(email, password) {
  const emailInput = document.getElementById('loginEmail');
  const passInput = document.getElementById('loginPassword');
  if (emailInput) emailInput.value = email;
  if (passInput) passInput.value = password;
}

function selectRegDepartment(btn, deptName) {
  const input = document.getElementById('regDept');
  if (input) input.value = deptName;
  document.querySelectorAll('.dept-option').forEach((el) => el.classList.remove('selected'));
  if (btn) btn.classList.add('selected');
}

function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const showing = input.type === 'text';
  input.type = showing ? 'password' : 'text';
  if (btn) btn.textContent = showing ? 'Hiện' : 'Ẩn';
}

function setAuthError(msg) {
  const box = document.getElementById('authError');
  if (!box) return;
  box.textContent = msg || '';
  box.style.display = msg ? 'block' : 'none';
}

function switchAuthTab(tab) {
  const isReg = tab === 'register';
  const fLogin = document.getElementById('formLogin');
  const fReg = document.getElementById('formRegister');
  const tLogin = document.getElementById('tabLogin');
  const tReg = document.getElementById('tabRegister');
  const title = document.getElementById('authCardTitle');
  const sub = document.getElementById('authCardSub');
  setAuthError('');
  if (fLogin) fLogin.style.display = isReg ? 'none' : '';
  if (fReg) fReg.style.display = isReg ? '' : 'none';
  if (tLogin) { tLogin.classList.toggle('active', !isReg); tLogin.setAttribute('aria-selected', String(!isReg)); }
  if (tReg) { tReg.classList.toggle('active', isReg); tReg.setAttribute('aria-selected', String(isReg)); }
  if (title) title.textContent = isReg ? 'Tạo tài khoản nhân viên' : 'Đăng nhập';
  if (sub) {
    sub.textContent = isReg
      ? 'Nhập thông tin cơ bản để bắt đầu lộ trình hội nhập.'
      : 'Nhập email công ty và mật khẩu để truy cập không gian làm việc.';
  }
}

async function handleRegisterSubmit(e) {
  e.preventDefault();
  setAuthError('');
  const btn = document.getElementById('btnRegSubmit') || e.target.querySelector('button[type="submit"]');
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  if (!name || !email || password.length < 6) {
    setAuthError('Vui lòng nhập đầy đủ họ tên, email và mật khẩu từ 6 ký tự.');
    return;
  }
  btn.disabled = true;
  btn.classList.add('is-loading');
  try {
    await apiRequest('/api/auth/register', 'POST', {
      name,
      email,
      department: document.getElementById('regDept').value,
      jobTitle: document.getElementById('regTitle').value,
      password,
    });
    showToast('Đăng ký tài khoản thành công.');
    window.location.href = '/my-onboarding';
  } catch (err) {
    setAuthError(err.message);
    btn.disabled = false;
    btn.classList.remove('is-loading');
  }
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  setAuthError('');
  const btn = document.getElementById('btnLoginSubmit') || e.target.querySelector('button[type="submit"]');
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  if (!email || !password) {
    setAuthError('Vui lòng nhập đầy đủ email và mật khẩu.');
    return;
  }
  btn.disabled = true;
  btn.classList.add('is-loading');
  try {
    const remember = document.getElementById('rememberEmail')?.checked;
    try {
      if (remember) localStorage.setItem('onboardflow_remember_email', email);
      else localStorage.removeItem('onboardflow_remember_email');
    } catch {}
    const data = await apiRequest('/api/auth/login', 'POST', { email, password });
    window.location.href = data.user.role === 'ADMIN' ? '/dashboard' : '/my-onboarding';
  } catch (err) {
    setAuthError(err.message);
    btn.disabled = false;
    btn.classList.remove('is-loading');
  }
}

async function handleTaskSave(e, taskId) {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;
  try {
    const payload = {
      title: form.title.value,
      category: form.category.value,
      dueDays: Number(form.dueDays.value),
      mentorId: form.mentorId.value,
      description: form.description.value,
      isPublished: form.isPublished.checked,
    };
    if (taskId) {
      await apiRequest(`/api/tasks/${taskId}`, 'PUT', payload);
      showToast('Da cap nhat nhiem vu!');
    } else {
      await apiRequest('/api/tasks', 'POST', payload);
      showToast('Da tao nhiem vu moi!');
    }
    setTimeout(() => { window.location.href = '/tasks'; }, 500);
  } catch (err) {
    showToast(err.message, 'error');
    btn.disabled = false;
  }
}

async function deleteTask(id) {
  if (!confirm('Xac nhan xoa nhiem vu nay?')) return;
  try {
    await apiRequest(`/api/tasks/${id}`, 'DELETE');
    showToast('Da xoa nhiem vu.');
    window.location.reload();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function handleMentorCreate(e) {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;
  try {
    await apiRequest('/api/mentors', 'POST', {
      name: form.name.value,
      email: form.email.value,
      department: form.department.value,
      title: form.title.value,
      specialty: form.specialty.value,
      avatarUrl: form.avatarUrl.value,
    });
    showToast('Da them nguoi huong dan!');
    window.location.reload();
  } catch (err) {
    showToast(err.message, 'error');
    btn.disabled = false;
  }
}

async function deleteMentor(id) {
  if (!confirm('Xac nhan xoa nguoi huong dan nay?')) return;
  try {
    await apiRequest(`/api/mentors/${id}`, 'DELETE');
    showToast('Da xoa nguoi huong dan.');
    window.location.reload();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function reviewSubmission(id, decision) {
  const noteEl = document.getElementById('reviewNote');
  const reviewNote = noteEl ? noteEl.value.trim() : '';
  if (decision === 'REJECTED' && !reviewNote) {
    showToast('Vui long nhap ly do khi tu choi / yeu cau lam lai.', 'error');
    return;
  }
  try {
    await apiRequest(`/api/submissions/${id}/review`, 'PUT', { decision, reviewNote });
    showToast(decision === 'APPROVED' ? 'Da nghiem thu dat!' : 'Da gui yeu cau bo sung.');
    window.location.reload();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function answerQuestion(e, id) {
  e.preventDefault();
  const input = e.target.querySelector('textarea, input');
  try {
    await apiRequest(`/api/questions/${id}`, 'PUT', { answer: input.value });
    showToast('Da gui cau tra loi!');
    window.location.reload();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// Employee Web (/my-onboarding) helpers for cross-platform verification
async function uploadFile(file, inputId, statusId) {
  const statusEl = document.getElementById(statusId);
  if (statusEl) statusEl.textContent = 'Đang tải tệp lên...';
  try {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', {
      method: 'POST',
      credentials: 'same-origin',
      body: fd,
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(payload?.error?.message || `Lỗi upload ${res.status}`);
    const input = document.getElementById(inputId);
    if (input) input.value = payload.data.url;
    if (statusEl) statusEl.textContent = `Đã tải lên: ${payload.data.originalName}`;
    showToast('Tải tệp minh chứng thành công!');
  } catch (err) {
    if (statusEl) statusEl.textContent = err.message;
    showToast(err.message, 'error');
  }
}

function uploadFileToInput(fileInput, inputId, statusId) {
  const file = fileInput.files && fileInput.files[0];
  if (file) uploadFile(file, inputId, statusId);
}

function handleDropUpload(e, inputId, statusId) {
  e.preventDefault();
  e.currentTarget.classList.remove('dragover');
  const file = e.dataTransfer?.files?.[0];
  if (file) uploadFile(file, inputId, statusId);
}

function openCelebrationModal(taskTitle) {
  const modal = document.getElementById('celebrationModal');
  const text = document.getElementById('celebrationText');
  if (text && taskTitle) {
    text.textContent = `Bạn đã gửi minh chứng cho nhiệm vụ "${taskTitle}". HR/Mentor sẽ nghiệm thu trong thời gian sớm nhất.`;
  }
  if (modal) modal.classList.add('open');
}

function closeCelebrationModal(reload = false) {
  const modal = document.getElementById('celebrationModal');
  if (modal) modal.classList.remove('open');
  if (reload) window.location.reload();
}

function goBackSafe(fallbackUrl = '/dashboard') {
  if (document.referrer && document.referrer.startsWith(window.location.origin) && window.history.length > 1) {
    window.history.back();
  } else {
    window.location.href = fallbackUrl;
  }
}

function toggleTaskEvidenceForm(taskId) {
  const form = document.getElementById(`evForm_${taskId}`);
  if (!form) return;
  const open = form.style.display === 'none';
  form.style.display = open ? 'block' : 'none';
  if (open) form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

async function createOrSubmitWebEvidence(e, taskId, taskTitle = '') {
  e.preventDefault();
  const form = e.target;
  const action = e.submitter?.value || 'submit';
  const note = form.evidenceNote.value.trim();
  if (action === 'submit' && !note) {
    showToast('Vui lòng nhập mô tả sản phẩm / minh chứng trước khi gửi.', 'error');
    return;
  }
  if (action === 'submit' && !form.employeeConfirmed.checked) {
    showToast('Vui lòng tích xác nhận đã hoàn thành nhiệm vụ.', 'error');
    return;
  }
  const btns = form.querySelectorAll('button[type="submit"]');
  btns.forEach((b) => { b.disabled = true; });
  try {
    const sub = await apiRequest('/api/submissions', 'POST', {
      taskId,
      evidenceNote: note,
      evidenceUrl: form.evidenceUrl.value.trim(),
      employeeConfirmed: form.employeeConfirmed.checked,
    });
    if (action === 'submit') {
      await apiRequest(`/api/submissions/${sub._id}/submit`, 'PUT', {});
      openCelebrationModal(taskTitle);
      return;
    }
    showToast('Đã lưu bản nháp minh chứng!');
    window.location.reload();
  } catch (err) {
    showToast(err.message, 'error');
    btns.forEach((b) => { b.disabled = false; });
  }
}

async function submitExistingDraft(id, taskTitle = '') {
  try {
    await apiRequest(`/api/submissions/${id}/submit`, 'PUT', {});
    openCelebrationModal(taskTitle);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function deleteDraftSubmission(id) {
  if (!confirm('Xác nhận xóa bản nháp minh chứng này?')) return;
  try {
    await apiRequest(`/api/submissions/${id}`, 'DELETE');
    showToast('Đã xóa bản nháp.');
    window.location.reload();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function createWebQuestion(e) {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;
  try {
    await apiRequest('/api/questions', 'POST', {
      taskId: form.taskId.value || null,
      question: form.question.value.trim(),
    });
    showToast('Đã gửi câu hỏi tới Mentor / HR!');
    window.location.reload();
  } catch (err) {
    showToast(err.message, 'error');
    btn.disabled = false;
  }
}

// Admin: Employees, Documents, Departments CRUD
async function handleEmployeeCreate(e) {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;
  try {
    await apiRequest('/api/users', 'POST', {
      name: form.name.value,
      email: form.email.value,
      department: form.department.value,
      jobTitle: form.jobTitle.value,
      password: form.password.value,
      avatarUrl: form.avatarUrl.value,
    });
    showToast('Đã thêm nhân viên mới!');
    window.location.reload();
  } catch (err) {
    showToast(err.message, 'error');
    btn.disabled = false;
  }
}

async function promptEditEmployee(id, currentName, currentDept, currentTitle) {
  const name = prompt('Cập nhật họ tên nhân viên:', currentName);
  if (name === null) return;
  const department = prompt('Cập nhật phòng ban:', currentDept);
  if (department === null) return;
  const jobTitle = prompt('Cập nhật chức danh:', currentTitle);
  if (jobTitle === null) return;
  try {
    await apiRequest(`/api/users/${id}`, 'PUT', { name, department, jobTitle });
    showToast('Đã cập nhật thông tin nhân viên!');
    window.location.reload();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function deleteEmployee(id) {
  if (!confirm('Xác nhận xóa nhân viên này?')) return;
  try {
    await apiRequest(`/api/users/${id}`, 'DELETE');
    showToast('Đã xóa nhân viên.');
    window.location.reload();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function handleDocumentCreate(e) {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;
  try {
    await apiRequest('/api/documents', 'POST', {
      title: form.title.value,
      category: form.category.value,
      department: form.department.value,
      summary: form.summary.value,
      fileUrl: form.fileUrl.value,
    });
    showToast('Đã lưu tài liệu hội nhập!');
    window.location.reload();
  } catch (err) {
    showToast(err.message, 'error');
    btn.disabled = false;
  }
}

async function deleteDocument(id) {
  if (!confirm('Xác nhận xóa tài liệu này?')) return;
  try {
    await apiRequest(`/api/documents/${id}`, 'DELETE');
    showToast('Đã xóa tài liệu.');
    window.location.reload();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function handleDepartmentCreate(e) {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;
  try {
    await apiRequest('/api/departments', 'POST', {
      name: form.name.value,
      code: form.code.value,
      managerName: form.managerName.value,
      description: form.description.value,
    });
    showToast('Đã tạo phòng ban mới!');
    window.location.reload();
  } catch (err) {
    showToast(err.message, 'error');
    btn.disabled = false;
  }
}

async function deleteDepartment(id) {
  if (!confirm('Xác nhận xóa phòng ban này?')) return;
  try {
    await apiRequest(`/api/departments/${id}`, 'DELETE');
    showToast('Đã xóa phòng ban.');
    window.location.reload();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function submitExistingDraft(subId) {
  try {
    await apiRequest(`/api/submissions/${subId}/submit`, 'PUT', {});
    showToast('Da gui minh chung!');
    window.location.reload();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function deleteExistingDraft(subId) {
  if (!confirm('Xoa ban nhap minh chung nay?')) return;
  try {
    await apiRequest(`/api/submissions/${subId}`, 'DELETE');
    showToast('Da xoa ban nhap.');
    window.location.reload();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function askWebQuestion(e) {
  e.preventDefault();
  const form = e.target;
  try {
    await apiRequest('/api/questions', 'POST', {
      taskId: form.taskId.value || null,
      question: form.question.value,
    });
    showToast('Da gui cau hoi cho Mentor/HR!');
    window.location.reload();
  } catch (err) {
    showToast(err.message, 'error');
  }
}
