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
   NOTICE MODAL
───────────────────────────────────────── */

function openNoticeModal(n) {
    let overlay = document.getElementById('noticeModal');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'noticeModal';
        overlay.style.cssText = `
            position:fixed;inset:0;z-index:1000;
            display:none;align-items:center;justify-content:center;
            background:rgba(0,0,0,0.65);
            backdrop-filter:blur(8px);
            opacity:0;transition:opacity 0.25s;
        `;
        overlay.innerHTML = `
            <div id="noticeModalBox" style="
                background:rgba(14,18,28,0.97);
                border:1px solid rgba(104,211,145,0.2);
                border-radius:18px;
                padding:36px 36px 28px;
                max-width:520px;width:90%;
                box-shadow:0 24px 64px rgba(0,0,0,0.5);
                transform:scale(0.93) translateY(16px);
                transition:transform 0.3s cubic-bezier(0.16,1,0.3,1);
                position:relative;
            ">
                <div style="display:flex;align-items:flex-start;gap:14px;margin-bottom:20px;">
                    <div style="
                        width:44px;height:44px;border-radius:12px;flex-shrink:0;
                        background:rgba(104,211,145,0.12);border:1px solid rgba(104,211,145,0.25);
                        display:flex;align-items:center;justify-content:center;font-size:20px;
                    ">📋</div>
                    <div style="flex:1;min-width:0;">
                        <div style="font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:rgba(232,237,245,0.35);margin-bottom:6px;">Notice</div>
                        <h3 id="modalNoticeTitle" style="font-family:'Syne',sans-serif;font-size:20px;font-weight:700;color:#e8edf5;line-height:1.3;word-break:break-word;"></h3>
                    </div>
                    <button onclick="closeNoticeModal()" style="
                        width:32px;height:32px;border-radius:8px;border:1px solid rgba(255,255,255,0.08);
                        background:rgba(255,255,255,0.05);color:rgba(232,237,245,0.5);
                        cursor:pointer;font-size:16px;display:flex;align-items:center;justify-content:center;
                        transition:all 0.15s;flex-shrink:0;
                    ">✕</button>
                </div>

                <div style="
                    background:rgba(255,255,255,0.03);
                    border:1px solid rgba(255,255,255,0.06);
                    border-radius:12px;
                    padding:20px;
                    color:rgba(232,237,245,0.8);
                    font-size:15px;
                    line-height:1.75;
                    max-height:320px;
                    overflow-y:auto;
                    white-space:pre-wrap;
                    word-break:break-word;
                " id="modalNoticeContent"></div>

                <div style="
                    margin-top:10px;
                    font-size:10px;
                    font-family:monospace;
                    color:rgba(104,211,145,0.4);
                    letter-spacing:0.5px;
                " id="modalNoticeId"></div>

                <div style="display:flex;gap:10px;margin-top:22px;">
                    <button onclick="closeNoticeModal()" style="
                        flex:1;padding:11px;border-radius:10px;
                        background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);
                        color:rgba(232,237,245,0.6);font-family:'DM Sans',sans-serif;
                        font-size:13px;font-weight:600;cursor:pointer;
                    ">Close</button>
                    <button id="modalEditBtn" style="
                        flex:1;padding:11px;border-radius:10px;
                        background:linear-gradient(135deg,#63b3ed,#4299e1);border:none;
                        color:#fff;font-family:'DM Sans',sans-serif;
                        font-size:13px;font-weight:600;cursor:pointer;
                        box-shadow:0 4px 16px rgba(99,179,237,0.25);
                    ">✏️ Edit Notice</button>
                </div>
            </div>`;
        overlay.addEventListener('click', e => { if (e.target === overlay) closeNoticeModal(); });
        document.body.appendChild(overlay);
    }

    document.getElementById('modalNoticeTitle').textContent   = n.title;
    document.getElementById('modalNoticeContent').textContent = n.content;
    document.getElementById('modalNoticeId').textContent      = 'ID: ' + n.id;
    document.getElementById('modalEditBtn').onclick = () => { closeNoticeModal(); editNotice(n.id); };

    overlay.style.display = 'flex';
    requestAnimationFrame(() => {
        overlay.style.opacity = '1';
        document.getElementById('noticeModalBox').style.transform = 'scale(1) translateY(0)';
    });
    document.body.style.overflow = 'hidden';
}

function closeNoticeModal() {
    const overlay = document.getElementById('noticeModal');
    if (!overlay) return;
    overlay.style.opacity = '0';
    document.getElementById('noticeModalBox').style.transform = 'scale(0.93) translateY(16px)';
    setTimeout(() => { overlay.style.display = 'none'; }, 250);
    document.body.style.overflow = '';
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeNoticeModal(); });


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
            tr.style.cursor = 'pointer';
            tr.title = 'Click to view full notice';
            tr.innerHTML = `
                <td style="color:var(--notice-color);font-size:11px;font-family:monospace;font-weight:600;max-width:120px">${n.id}</td>
                <td style="font-weight:600">${n.title}</td>
                <td style="color:var(--text-muted);max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${n.content}</td>
                <td>
                    <div class="td-actions">
                        <button class="action-btn edit-btn" onclick="event.stopPropagation();editNotice('${n.id}')">✏️ Edit</button>
                        <button class="action-btn del-btn"  onclick="event.stopPropagation();deleteNotice('${n.id}')">🗑️ Delete</button>
                    </div>
                </td>`;
            tr.addEventListener('click', () => openNoticeModal(n));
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

function getFileIcon(ext) {
    const map = {
        pdf: '📕', png: '🖼️', jpg: '🖼️', jpeg: '🖼️', gif: '🖼️', webp: '🖼️', svg: '🖼️',
        txt: '📝', csv: '📊', json: '📋', xml: '📋', html: '🌐', md: '📝', log: '📝',
        zip: '📦', rar: '📦', mp4: '🎬', mp3: '🎵',
        doc: '📄', docx: '📄', xls: '📊', xlsx: '📊', ppt: '📊', pptx: '📊',
    };
    return map[ext] || '📄';
}

function openFile(encodedFileName) {
    window.open(`${BASE_URL}/api/files/${encodedFileName}`, '_blank');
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
            const ext     = fileName.split('.').pop().toLowerCase();
            const openable = ['png','jpg','jpeg','gif','webp','svg','bmp','pdf',
                'txt','csv','json','xml','html','md','log'].includes(ext);
            const encoded = encodeURIComponent(fileName);

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <span style="display:inline-flex;align-items:center;gap:8px;${openable ? 'cursor:pointer;' : ''}">
                        <span class="badge badge-file">${getFileIcon(ext)}</span>
                        <span
                            ${openable ? `onclick="openFile('${encoded}')" title="Click to open"` : ''}
                            style="${openable ? 'color:var(--accent);text-decoration:underline;text-underline-offset:3px;cursor:pointer;' : ''}"
                        >${fileName}</span>
                        ${openable ? '<span style="font-size:10px;color:var(--text-dim);">↗</span>' : ''}
                    </span>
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



/*
/!* ================================
   ECA Microservice — script.js
   Users   : POST, GET all, GET /{id}, PUT /{id}, DELETE /{id}
   Notices : POST, GET all, GET /{id}, PUT /{id}, DELETE /{id}
   Files   : POST /upload, GET /, DELETE /{fileName}
   ================================ *!/

const BASE_URL = "http://localhost:8080";

/!* ─────────────── HELPERS ─────────────── *!/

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


/!* ─────────────────────────────────────────
   USERS  (JPA — id: Long)
   /api/users
───────────────────────────────────────── *!/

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


/!* ─────────────────────────────────────────
   NOTICES  (MongoDB — id: String)
   /api/notices
───────────────────────────────────────── *!/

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


/!* ─────────────────────────────────────────
   FILES
   POST /api/files/upload  (multipart)
   GET  /api/files         list filenames
   DELETE /api/files/{fileName}
───────────────────────────────────────── *!/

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
}*/
