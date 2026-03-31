/* ================================
   ECA Microservice — script.js
   Users   : POST, GET all, GET /{id}, PUT /{id}, DELETE /{id}
   Notices : POST, GET all, GET /{id}, PUT /{id}, DELETE /{id}
   Files   : POST /upload, GET /, DELETE /{fileName}
   ================================ */

const BASE_URL = "http://localhost:8080";

/* ─────────────── HELPERS ─────────────── */

function setActive(el) {
    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
    el.classList.add('active');
}

function showToast(msg, type) {
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    const t = document.getElementById('toast');
    t.innerHTML = `<span>${icons[type] || 'ℹ️'}</span>${msg}`;
    t.className = `toast show ${type || ''}`;
    clearTimeout(t._t);
    t._t = setTimeout(() => t.className = 'toast', 3200);
}

function updateFileName(input) {
    const name = input.files[0]?.name;
    document.getElementById('uploadName').textContent = name ? '📎 ' + name : '';
}

function dragOver(e) {
    e.preventDefault();
    document.getElementById('uploadZone').classList.add('drag-over');
}
function dragLeave(e) {
    document.getElementById('uploadZone').classList.remove('drag-over');
}
function dropFile(e) {
    e.preventDefault();
    dragLeave(e);
    const fi = document.getElementById('fileInput');
    fi.files = e.dataTransfer.files;
    updateFileName(fi);
}


/* ─────────────────────────────────────────
   USERS  (JPA — id: Long)
   /api/users
───────────────────────────────────────── */

async function saveOrUpdateUser() {
    const id    = document.getElementById('userId').value;
    const name  = document.getElementById('userName').value.trim();
    const email = document.getElementById('userEmail').value.trim();
    const role  = document.getElementById('userRole').value.trim();

    if (!name || !email || !role) {
        showToast('Please fill all user fields.', 'warning');
        return;
    }

    const url    = id ? `${BASE_URL}/api/users/${id}` : `${BASE_URL}/api/users`;
    const method = id ? 'PUT' : 'POST';

    try {
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, role })
        });
        if (!res.ok) { showToast('User request failed.', 'error'); return; }
        const data = await res.json();
        showToast(id ? `User updated: ${data.name}` : `User saved: ${data.name}`, 'success');
        clearUserForm();
        loadUsers();
    } catch (e) {
        showToast('Cannot reach server.', 'error');
    }
}

async function loadUsers() {
    try {
        const res   = await fetch(`${BASE_URL}/api/users`);
        const users = await res.json();

        const tbody = document.getElementById('userTableBody');
        const wrap  = document.getElementById('userTableWrap');
        const empty = document.getElementById('userEmpty');
        tbody.innerHTML = '';

        if (!users.length) {
            wrap.style.display  = 'none';
            empty.style.display = 'block';
            return;
        }

        users.forEach(u => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="color:var(--accent);font-weight:700">#${u.id}</td>
                <td>${u.name}</td>
                <td style="color:var(--text-muted)">${u.email}</td>
                <td><span class="badge badge-role">${u.role}</span></td>
                <td>
                    <div class="td-actions">
                        <button class="action-btn edit-btn" onclick="editUser(${u.id})">✏️ Edit</button>
                        <button class="action-btn del-btn"  onclick="deleteUser(${u.id})">🗑️ Delete</button>
                    </div>
                </td>`;
            tbody.appendChild(tr);
        });

        empty.style.display = 'none';
        wrap.style.display  = 'block';
    } catch (e) {
        showToast('Failed to load users.', 'error');
    }
}

async function editUser(id) {
    try {
        const res = await fetch(`${BASE_URL}/api/users/${id}`);
        if (!res.ok) { showToast('User not found.', 'error'); return; }
        const u = await res.json();

        document.getElementById('userId').value    = u.id;
        document.getElementById('userName').value  = u.name;
        document.getElementById('userEmail').value = u.email;
        document.getElementById('userRole').value  = u.role;

        document.getElementById('saveUserBtnText').textContent  = 'Update User';
        document.getElementById('cancelUserBtn').style.display  = 'inline-flex';
        document.getElementById('userEditBanner').style.display = 'flex';
        document.getElementById('editingUserName').textContent  = u.name;

        document.getElementById('users-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (e) {
        showToast('Failed to load user.', 'error');
    }
}

async function deleteUser(id) {
    if (!confirm(`Delete user #${id}? This cannot be undone.`)) return;
    try {
        const res = await fetch(`${BASE_URL}/api/users/${id}`, { method: 'DELETE' });
        const msg = await res.text();
        if (res.ok) { showToast(msg || 'User deleted.', 'success'); loadUsers(); }
        else         showToast('Delete failed.', 'error');
    } catch (e) {
        showToast('Cannot reach server.', 'error');
    }
}

function clearUserForm() {
    document.getElementById('userId').value    = '';
    document.getElementById('userName').value  = '';
    document.getElementById('userEmail').value = '';
    document.getElementById('userRole').value  = '';
    document.getElementById('saveUserBtnText').textContent  = 'Save User';
    document.getElementById('cancelUserBtn').style.display  = 'none';
    document.getElementById('userEditBanner').style.display = 'none';
}


/* ─────────────────────────────────────────
   NOTICES  (MongoDB — id: String)
   /api/notices
───────────────────────────────────────── */

async function saveOrUpdateNotice() {
    const id      = document.getElementById('noticeId').value;
    const title   = document.getElementById('noticeTitle').value.trim();
    const content = document.getElementById('noticeContent').value.trim();

    if (!title || !content) {
        showToast('Please fill all notice fields.', 'warning');
        return;
    }

    const url    = id ? `${BASE_URL}/api/notices/${id}` : `${BASE_URL}/api/notices`;
    const method = id ? 'PUT' : 'POST';

    try {
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, content })
        });
        if (!res.ok) { showToast('Notice request failed.', 'error'); return; }
        const data = await res.json();
        showToast(id ? `Notice updated: ${data.title}` : `Notice saved: ${data.title}`, 'success');
        clearNoticeForm();
        loadNotices();
    } catch (e) {
        showToast('Cannot reach server.', 'error');
    }
}

async function loadNotices() {
    try {
        const res     = await fetch(`${BASE_URL}/api/notices`);
        const notices = await res.json();

        const tbody = document.getElementById('noticeTableBody');
        const wrap  = document.getElementById('noticeTableWrap');
        const empty = document.getElementById('noticeEmpty');
        tbody.innerHTML = '';

        if (!notices.length) {
            wrap.style.display  = 'none';
            empty.style.display = 'block';
            return;
        }

        notices.forEach(n => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="color:var(--notice-color);font-size:11px;font-family:monospace;font-weight:600;max-width:120px">${n.id}</td>
                <td style="font-weight:600">${n.title}</td>
                <td style="color:var(--text-muted)">${n.content}</td>
                <td>
                    <div class="td-actions">
                        <button class="action-btn edit-btn" onclick="editNotice('${n.id}')">✏️ Edit</button>
                        <button class="action-btn del-btn"  onclick="deleteNotice('${n.id}')">🗑️ Delete</button>
                    </div>
                </td>`;
            tbody.appendChild(tr);
        });

        empty.style.display = 'none';
        wrap.style.display  = 'block';
    } catch (e) {
        showToast('Failed to load notices.', 'error');
    }
}

async function editNotice(id) {
    try {
        const res = await fetch(`${BASE_URL}/api/notices/${id}`);
        if (!res.ok) { showToast('Notice not found.', 'error'); return; }
        const n = await res.json();

        document.getElementById('noticeId').value      = n.id;
        document.getElementById('noticeTitle').value   = n.title;
        document.getElementById('noticeContent').value = n.content;

        document.getElementById('saveNoticeBtnText').textContent  = 'Update Notice';
        document.getElementById('cancelNoticeBtn').style.display  = 'inline-flex';
        document.getElementById('noticeEditBanner').style.display = 'flex';
        document.getElementById('editingNoticeTitle').textContent = n.title;

        document.getElementById('notices-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (e) {
        showToast('Failed to load notice.', 'error');
    }
}

async function deleteNotice(id) {
    if (!confirm('Delete this notice? This cannot be undone.')) return;
    try {
        const res = await fetch(`${BASE_URL}/api/notices/${id}`, { method: 'DELETE' });
        const msg = await res.text();
        if (res.ok) { showToast(msg || 'Notice deleted.', 'success'); loadNotices(); }
        else         showToast('Delete failed.', 'error');
    } catch (e) {
        showToast('Cannot reach server.', 'error');
    }
}

function clearNoticeForm() {
    document.getElementById('noticeId').value      = '';
    document.getElementById('noticeTitle').value   = '';
    document.getElementById('noticeContent').value = '';
    document.getElementById('saveNoticeBtnText').textContent  = 'Save Notice';
    document.getElementById('cancelNoticeBtn').style.display  = 'none';
    document.getElementById('noticeEditBanner').style.display = 'none';
}


/* ─────────────────────────────────────────
   FILES
   POST /api/files/upload  (multipart)
   GET  /api/files         list filenames
   DELETE /api/files/{fileName}
───────────────────────────────────────── */

async function uploadFile() {
    const fi   = document.getElementById('fileInput');
    const file = fi.files[0];
    if (!file) { showToast('Select a file first.', 'warning'); return; }

    const formData = new FormData();
    formData.append('file', file);

    try {
        const res = await fetch(`${BASE_URL}/api/files/upload`, { method: 'POST', body: formData });
        const msg = await res.text();
        if (res.ok) {
            showToast('File uploaded successfully!', 'success');
            clearFileInput();
            loadFiles();
        } else {
            document.getElementById('uploadMessage').textContent = msg;
            showToast('Upload failed.', 'error');
        }
    } catch (e) {
        showToast('Cannot reach server.', 'error');
    }
}

async function loadFiles() {
    try {
        const res   = await fetch(`${BASE_URL}/api/files`);
        const files = await res.json();

        const tbody = document.getElementById('fileTableBody');
        const wrap  = document.getElementById('fileTableWrap');
        const empty = document.getElementById('fileEmpty');
        tbody.innerHTML = '';

        if (!files.length) {
            wrap.style.display  = 'none';
            empty.style.display = 'block';
            return;
        }

        files.forEach(fileName => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <span class="badge badge-file">📄</span>&nbsp;${fileName}
                </td>
                <td>
                    <div class="td-actions">
                        <button class="action-btn del-btn" onclick="deleteFile('${fileName}')">🗑️ Delete</button>
                    </div>
                </td>`;
            tbody.appendChild(tr);
        });

        empty.style.display = 'none';
        wrap.style.display  = 'block';
    } catch (e) {
        showToast('Failed to load files.', 'error');
    }
}

async function deleteFile(fileName) {
    if (!confirm(`Delete file "${fileName}"? This cannot be undone.`)) return;
    try {
        const res = await fetch(`${BASE_URL}/api/files/${encodeURIComponent(fileName)}`, { method: 'DELETE' });
        const msg = await res.text();
        if (res.ok) { showToast(msg || 'File deleted.', 'success'); loadFiles(); }
        else         showToast('Delete failed.', 'error');
    } catch (e) {
        showToast('Cannot reach server.', 'error');
    }
}

function clearFileInput() {
    const fi = document.getElementById('fileInput');
    fi.value = '';
    document.getElementById('uploadName').textContent    = '';
    document.getElementById('uploadMessage').textContent = '';
}