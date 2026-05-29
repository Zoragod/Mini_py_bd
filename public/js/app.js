/* ============================
   TaskFlow — Frontend App Logic
   ============================ */

const API = '/api';

// ─── State ───
let currentTab = 'users';
let usersCache = [];

// ─── Init ───
document.addEventListener('DOMContentLoaded', () => {
  setupTabs();
  loadUsers();
  loadTasks();
});

// ═══════════════════════════
//  NAVIGATION
// ═══════════════════════════

function setupTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      currentTab = tab;

      // Update tab buttons
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Update sections
      document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
      document.getElementById(`section-${tab}`).classList.add('active');
    });
  });
}

// ═══════════════════════════
//  TOASTS
// ═══════════════════════════

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icon = type === 'success' ? '✓' : '✕';
  toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

// ═══════════════════════════
//  MODALS
// ═══════════════════════════

function openModal(modalId) {
  document.getElementById('modal-overlay').classList.add('active');
  document.getElementById(modalId).classList.add('active');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
  document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
  // Reset forms
  document.getElementById('user-form').reset();
  document.getElementById('task-form').reset();
  document.getElementById('user-id').value = '';
  document.getElementById('task-id').value = '';
}

function openUserModal(user = null) {
  const title = document.getElementById('user-modal-title');
  if (user) {
    title.textContent = 'Editar Usuario';
    document.getElementById('user-id').value = user.id;
    document.getElementById('user-name').value = user.name;
    document.getElementById('user-email').value = user.email;
  } else {
    title.textContent = 'Nuevo Usuario';
  }
  openModal('user-modal');
}

function openTaskModal(task = null) {
  populateUserSelect('task-user');
  const title = document.getElementById('task-modal-title');
  if (task) {
    title.textContent = 'Editar Tarea';
    document.getElementById('task-id').value = task.id;
    document.getElementById('task-title').value = task.title;
    document.getElementById('task-description').value = task.description || '';
    // Set user select after a tick so options are populated
    setTimeout(() => {
      document.getElementById('task-user').value = task.userId;
    }, 50);
  } else {
    title.textContent = 'Nueva Tarea';
  }
  openModal('task-modal');
}

// ═══════════════════════════
//  USERS — CRUD
// ═══════════════════════════

async function loadUsers() {
  try {
    const res = await fetch(`${API}/users`);
    const json = await res.json();
    usersCache = json.data || [];
    renderUsers(usersCache);
    updateStats();
    populateUserFilter();
  } catch (err) {
    showToast('Error al cargar usuarios', 'error');
  }
}

function renderUsers(users) {
  const grid = document.getElementById('users-grid');
  const empty = document.getElementById('users-empty');

  if (!users.length) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';
  grid.innerHTML = users.map(user => {
    const initials = user.name.split(' ').map(w => w[0]).join('').slice(0, 2);
    const taskCount = user.tasks ? user.tasks.length : 0;
    const completedCount = user.tasks ? user.tasks.filter(t => t.completed).length : 0;

    return `
      <div class="user-card" id="user-card-${user.id}">
        <div class="user-card-header">
          <div class="user-avatar">${initials}</div>
          <div class="user-info">
            <div class="user-name">${escapeHtml(user.name)}</div>
            <div class="user-email">${escapeHtml(user.email)}</div>
          </div>
        </div>
        <div class="user-card-footer">
          <div class="task-count">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            <span class="count-num">${completedCount}/${taskCount}</span> tareas completadas
          </div>
          <div class="card-actions">
            <button class="btn-icon" onclick='openUserModal(${JSON.stringify({ id: user.id, name: user.name, email: user.email })})' title="Editar" id="btn-edit-user-${user.id}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn-icon danger" onclick="deleteUser(${user.id})" title="Eliminar" id="btn-delete-user-${user.id}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

async function handleUserSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('user-id').value;
  const name = document.getElementById('user-name').value.trim();
  const email = document.getElementById('user-email').value.trim();

  if (!name || !email) return;

  try {
    const isEdit = !!id;
    const url = isEdit ? `${API}/users/${id}` : `${API}/users`;
    const method = isEdit ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email }),
    });

    const json = await res.json();

    if (!res.ok) {
      showToast(json.message || 'Error al guardar', 'error');
      return;
    }

    showToast(isEdit ? 'Usuario actualizado' : 'Usuario creado');
    closeModal();
    loadUsers();
    loadTasks(); // Refresh tasks to update user names
  } catch (err) {
    showToast('Error de conexión', 'error');
  }
}

async function deleteUser(id) {
  if (!confirm('¿Eliminar este usuario? Se eliminarán también todas sus tareas.')) return;

  try {
    const res = await fetch(`${API}/users/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const json = await res.json();
      showToast(json.message || 'Error al eliminar', 'error');
      return;
    }
    showToast('Usuario eliminado');
    loadUsers();
    loadTasks();
  } catch (err) {
    showToast('Error de conexión', 'error');
  }
}

// ═══════════════════════════
//  TASKS — CRUD
// ═══════════════════════════

async function loadTasks() {
  try {
    const filterUserId = document.getElementById('filter-user').value;
    const query = filterUserId ? `?userId=${filterUserId}` : '';
    const res = await fetch(`${API}/tasks${query}`);
    const json = await res.json();
    renderTasks(json.data || []);
    updateStats();
  } catch (err) {
    showToast('Error al cargar tareas', 'error');
  }
}

function renderTasks(tasks) {
  const list = document.getElementById('tasks-list');
  const empty = document.getElementById('tasks-empty');

  if (!tasks.length) {
    list.innerHTML = '';
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';
  list.innerHTML = tasks.map(task => {
    const userName = task.user ? task.user.name : 'Sin asignar';
    const userInitial = userName[0] || '?';
    const completedClass = task.completed ? 'completed' : '';
    const checkIcon = task.completed
      ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg>'
      : '';

    return `
      <div class="task-item ${completedClass}" id="task-item-${task.id}">
        <button class="task-checkbox" onclick="toggleTask(${task.id})" title="Marcar como ${task.completed ? 'pendiente' : 'completada'}" id="btn-toggle-task-${task.id}">
          ${checkIcon}
        </button>
        <div class="task-content">
          <div class="task-title">${escapeHtml(task.title)}</div>
          ${task.description ? `<div class="task-desc">${escapeHtml(task.description)}</div>` : ''}
        </div>
        <div class="task-meta">
          <div class="task-user-badge">
            <span class="mini-avatar">${escapeHtml(userInitial)}</span>
            ${escapeHtml(userName)}
          </div>
          <div class="task-actions">
            <button class="btn-icon" onclick='openTaskModal(${JSON.stringify({ id: task.id, title: task.title, description: task.description, userId: task.userId })})' title="Editar" id="btn-edit-task-${task.id}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn-icon danger" onclick="deleteTask(${task.id})" title="Eliminar" id="btn-delete-task-${task.id}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

async function handleTaskSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('task-id').value;
  const title = document.getElementById('task-title').value.trim();
  const description = document.getElementById('task-description').value.trim();
  const userId = document.getElementById('task-user').value;

  if (!title || !userId) return;

  try {
    const isEdit = !!id;
    const url = isEdit ? `${API}/tasks/${id}` : `${API}/tasks`;
    const method = isEdit ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description: description || null, userId: parseInt(userId) }),
    });

    const json = await res.json();

    if (!res.ok) {
      showToast(json.message || 'Error al guardar', 'error');
      return;
    }

    showToast(isEdit ? 'Tarea actualizada' : 'Tarea creada');
    closeModal();
    loadTasks();
    loadUsers(); // Refresh user task counts
  } catch (err) {
    showToast('Error de conexión', 'error');
  }
}

async function toggleTask(id) {
  try {
    const res = await fetch(`${API}/tasks/${id}/toggle`, { method: 'PATCH' });
    if (!res.ok) {
      showToast('Error al actualizar tarea', 'error');
      return;
    }
    loadTasks();
    loadUsers(); // Update task counts
  } catch (err) {
    showToast('Error de conexión', 'error');
  }
}

async function deleteTask(id) {
  if (!confirm('¿Eliminar esta tarea?')) return;

  try {
    const res = await fetch(`${API}/tasks/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      showToast('Error al eliminar', 'error');
      return;
    }
    showToast('Tarea eliminada');
    loadTasks();
    loadUsers();
  } catch (err) {
    showToast('Error de conexión', 'error');
  }
}

// ═══════════════════════════
//  HELPERS
// ═══════════════════════════

function populateUserSelect(selectId) {
  const select = document.getElementById(selectId);
  const currentValue = select.value;
  // Keep first option
  select.innerHTML = '<option value="">Selecciona un usuario</option>';
  usersCache.forEach(user => {
    const opt = document.createElement('option');
    opt.value = user.id;
    opt.textContent = user.name;
    select.appendChild(opt);
  });
  if (currentValue) select.value = currentValue;
}

function populateUserFilter() {
  const filter = document.getElementById('filter-user');
  const currentValue = filter.value;
  filter.innerHTML = '<option value="">Todos los usuarios</option>';
  usersCache.forEach(user => {
    const opt = document.createElement('option');
    opt.value = user.id;
    opt.textContent = user.name;
    filter.appendChild(opt);
  });
  if (currentValue) filter.value = currentValue;
}

async function updateStats() {
  try {
    const [usersRes, tasksRes] = await Promise.all([
      fetch(`${API}/users`),
      fetch(`${API}/tasks`),
    ]);
    const usersJson = await usersRes.json();
    const tasksJson = await tasksRes.json();
    const userCount = (usersJson.data || []).length;
    const taskCount = (tasksJson.data || []).length;

    document.querySelector('#stat-users .stat-number').textContent = userCount;
    document.querySelector('#stat-tasks .stat-number').textContent = taskCount;
  } catch (err) {
    // Silent fail for stats
  }
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
