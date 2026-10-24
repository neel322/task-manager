const API_URL = '/api/tasks';
let allTasks = [];
let statusFilter = 'all';
let priorityFilter = 'all';

async function checkConnection() {
  const container = document.getElementById('connectionStatus');
  const dot = document.getElementById('connectionDot');
  const text = document.getElementById('connectionText');
  if (!container || !dot || !text) return;

  try {
    const res = await fetch('/api/health');
    if (res.ok) {
      container.className = 'flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200/60 transition-colors';
      dot.className = 'w-2 h-2 rounded-full bg-emerald-500 animate-pulse';
      text.textContent = 'Connected';
    } else {
      throw new Error('Database down');
    }
  } catch (err) {
    container.className = 'flex items-center gap-2 text-xs font-semibold text-rose-700 bg-rose-50 px-3 py-1.5 rounded-full border border-rose-200/60 transition-colors';
    dot.className = 'w-2 h-2 rounded-full bg-rose-500';
    text.textContent = 'Disconnected';
  }
}

// Check on boot, then re-check every 30 seconds
checkConnection();
setInterval(checkConnection, 30000);

async function updateConnectionStatus() {
  const container = document.getElementById('connectionStatus');
  const dot = document.getElementById('connectionDot');
  const text = document.getElementById('connectionText');
  if (!container || !dot || !text) return;

  try {
    const res = await fetch('/api/health');
    if (!res.ok) throw new Error('DB Unhealthy');
    
    container.className = 'flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200/60 transition-colors';
    dot.className = 'w-2 h-2 rounded-full bg-emerald-500 animate-pulse';
    text.textContent = 'Connected';
  } catch (err) {
    container.className = 'flex items-center gap-2 text-xs font-semibold text-rose-700 bg-rose-50 px-3 py-1.5 rounded-full border border-rose-200/60 transition-colors';
    dot.className = 'w-2 h-2 rounded-full bg-rose-500';
    text.textContent = 'Disconnected';
  }
}

// Ping on page load and every 5 seconds
updateConnectionStatus();
setInterval(updateConnectionStatus, 5000);

function priorityBadge(priority) {
  const clean = String(priority || '').trim().toLowerCase();
  return `<span class="badge-priority badge-${clean}">${clean}</span>`;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatDateTime(isoString) {
  if (!isoString) return null;
  const date = new Date(isoString);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function getDueBadge(dueIso, isCompleted) {
  if (!dueIso) return '';
  const due = new Date(dueIso);
  const now = new Date();
  const diffHours = (due - now) / (1000 * 60 * 60);

  if (isCompleted) {
    return `<span class="badge-due due-future"><i data-lucide="calendar" class="w-3 h-3"></i> Due ${formatDateTime(dueIso)}</span>`;
  }

  if (due < now) {
    return `<span class="badge-due due-overdue"><i data-lucide="alert-triangle" class="w-3 h-3"></i> Overdue (${formatDateTime(dueIso)})</span>`;
  } else if (diffHours <= 24) {
    return `<span class="badge-due due-soon"><i data-lucide="clock" class="w-3 h-3"></i> Due Soon (${formatDateTime(dueIso)})</span>`;
  } else {
    return `<span class="badge-due due-future"><i data-lucide="calendar" class="w-3 h-3"></i> Due ${formatDateTime(dueIso)}</span>`;
  }
}

function showInputError(inputEl, errorEl, message) {
  inputEl.classList.add('border-rose-500', 'focus:ring-rose-500');
  inputEl.classList.remove('border-slate-200', 'focus:ring-slate-900');
  errorEl.textContent = message;
  errorEl.classList.remove('hidden');
}

function clearInputError(inputEl, errorEl) {
  inputEl.classList.remove('border-rose-500', 'focus:ring-rose-500');
  inputEl.classList.add('border-slate-200', 'focus:ring-slate-900');
  errorEl.textContent = '';
  errorEl.classList.add('hidden');
}

function setStatusFilter(type) {
  statusFilter = type;
  ['all', 'pending', 'completed'].forEach((s) => {
    const btn = document.getElementById(`status-${s}`);
    if (btn) btn.classList.toggle('active', s === type);
  });
  renderTasks();
}

function setPriorityFilter(priority) {
  priorityFilter = priority;
  ['all', 'high', 'medium', 'low'].forEach((p) => {
    const btn = document.getElementById(`priority-${p}`);
    if (btn) btn.classList.toggle('active', p === priority);
  });
  renderTasks();
}

async function loadTasks() {
  try {
    const res = await fetch(API_URL);
    allTasks = await res.json();
    renderTasks();
  } catch (err) {
    console.error('Failed to load tasks:', err);
  }
}

function renderTasks() {
  const taskList = document.getElementById('taskList');
  if (!taskList) return;
  taskList.innerHTML = '';

  const now = new Date();
  const pendingTasks = allTasks.filter(t => t.status !== 'completed');
  const completedTasks = allTasks.filter(t => t.status === 'completed');
  const overdueTasks = pendingTasks.filter(t => t.due_date && new Date(t.due_date) < now);

  document.getElementById('count-all').textContent = allTasks.length;
  document.getElementById('count-pending').textContent = pendingTasks.length;
  document.getElementById('count-completed').textContent = completedTasks.length;
  document.getElementById('count-overdue').textContent = overdueTasks.length;

  const filtered = allTasks.filter((t) => {
    const matchesStatus = 
      statusFilter === 'all' ? true :
      statusFilter === 'completed' ? t.status === 'completed' :
      t.status !== 'completed';

    const matchesPriority = 
      priorityFilter === 'all' ? true :
      String(t.priority).toLowerCase().trim() === priorityFilter;

    return matchesStatus && matchesPriority;
  });

  if (!filtered.length) {
    taskList.innerHTML = `
      <div class="text-center py-14 bg-white rounded-2xl border border-slate-200/80 shadow-sm space-y-2">
        <div class="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
          <i data-lucide="clipboard-list" class="w-6 h-6"></i>
        </div>
        <p class="text-sm font-semibold text-slate-700">No tasks found</p>
        <p class="text-xs text-slate-400">Try adjusting your filters or create a new task above.</p>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
    return;
  }

  filtered.forEach((task) => {
    const isCompleted = task.status === 'completed';
    const createdStr = formatDateTime(task.created_at);
    const completedStr = formatDateTime(task.completed_at);
    const dueBadge = getDueBadge(task.due_date, isCompleted);

    const card = document.createElement('div');
    card.className = `task-card p-4 sm:p-5 bg-white border border-slate-200/80 rounded-2xl flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center ${isCompleted ? 'opacity-70 bg-slate-50/50' : ''}`;

    card.innerHTML = `
      <div class="space-y-1.5 w-full">
        <div class="flex items-center gap-3">
          <input 
            type="checkbox" 
            ${isCompleted ? 'checked' : ''} 
            onchange="toggleStatus(${task.id})" 
            class="custom-checkbox flex-shrink-0" 
          />
          <div class="flex flex-wrap items-center gap-2">
            <h3 class="font-bold text-base ${isCompleted ? 'line-through text-slate-400' : 'text-slate-900'}">
              ${escapeHtml(task.title)}
            </h3>
            ${priorityBadge(task.priority)}
            ${dueBadge}
          </div>
        </div>

        <p class="text-sm text-slate-500 ml-8">${escapeHtml(task.description) || '<span class="italic text-slate-300">No description provided</span>'}</p>

        <div class="text-xs text-slate-400 ml-8 flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
          <span>Created: <strong class="text-slate-600 font-medium">${createdStr}</strong></span>
          ${isCompleted && completedStr ? `<span>Completed: <strong class="text-emerald-600 font-medium">${completedStr}</strong></span>` : ''}
        </div>
      </div>

      <div class="flex items-center gap-1.5 self-end sm:self-center ml-8 sm:ml-0 flex-shrink-0">
        ${isCompleted ? `
          <button disabled title="Completed tasks cannot be edited" class="text-xs text-slate-400 px-3 py-1.5 rounded-lg border border-slate-200 cursor-not-allowed bg-slate-50 opacity-60">
            Edit
          </button>
        ` : `
          <button onclick="openEditModal(${task.id})" class="text-xs bg-white hover:bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 font-semibold transition shadow-sm">
            Edit
          </button>
        `}
        <button onclick="deleteTask(${task.id})" class="text-xs bg-rose-50 hover:bg-rose-100 text-rose-600 px-3 py-1.5 rounded-lg border border-rose-200/60 font-semibold transition">
          Delete
        </button>
      </div>
    `;

    taskList.appendChild(card);
  });

  if (window.lucide) {
    lucide.createIcons();
  }
}

async function toggleStatus(id) {
  await fetch(`${API_URL}/${id}/status`, { method: 'PATCH' });
  loadTasks();
}

async function deleteTask(id) {
  if (confirm('Are you sure you want to delete this task?')) {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    loadTasks();
  }
}

function openEditModal(id) {
  const task = allTasks.find(t => t.id === id);
  if (!task) return;

  if (task.status === 'completed') {
    alert('Completed tasks cannot be edited.');
    return;
  }

  const titleInput = document.getElementById('editTitle');
  const titleError = document.getElementById('editTitleError');
  clearInputError(titleInput, titleError);

  document.getElementById('editTaskId').value = id;
  titleInput.value = task.title;
  document.getElementById('editDescription').value = task.description || '';
  document.getElementById('editPriority').value = String(task.priority).toLowerCase().trim();

  // Convert ISO string to format required by datetime-local (YYYY-MM-DDTHH:mm)
  if (task.due_date) {
    const d = new Date(task.due_date);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    document.getElementById('editDueDate').value = d.toISOString().slice(0, 16);
  } else {
    document.getElementById('editDueDate').value = '';
  }

  document.getElementById('editModal').classList.remove('hidden');
}

function closeEditModal() {
  document.getElementById('editModal').classList.add('hidden');
}

document.addEventListener('DOMContentLoaded', () => {
  const taskForm = document.getElementById('taskForm');
  const titleInput = document.getElementById('title');
  const titleError = document.getElementById('titleError');

  titleInput.addEventListener('input', () => {
    if (titleInput.value.trim().length > 0) {
      clearInputError(titleInput, titleError);
    }
  });

  taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const cleanTitle = titleInput.value.trim();

    if (cleanTitle.length === 0) {
      showInputError(titleInput, titleError, 'Task title cannot be blank or contain only spaces.');
      titleInput.focus();
      return;
    }

    clearInputError(titleInput, titleError);

    const description = document.getElementById('description').value.trim();
    const priority = document.getElementById('priority').value;
    
    // Explicitly grab the dueDate element and its raw value
    const dueDateInput = document.getElementById('dueDate');
    const dueDateVal = dueDateInput && dueDateInput.value ? dueDateInput.value : null;

    console.log('Sending to backend:', { title: cleanTitle, due_date: dueDateVal });

    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        title: cleanTitle, 
        description, 
        priority, 
        due_date: dueDateVal 
      })
    });

    if (res.ok) {
      taskForm.reset();
      loadTasks();
    } else {
      const data = await res.json();
      showInputError(titleInput, titleError, data.error || 'Failed to create task.');
    }
  });

  const editForm = document.getElementById('editForm');
  const editTitleInput = document.getElementById('editTitle');
  const editTitleError = document.getElementById('editTitleError');

  editTitleInput.addEventListener('input', () => {
    if (editTitleInput.value.trim().length > 0) {
      clearInputError(editTitleInput, editTitleError);
    }
  });

  editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const cleanTitle = editTitleInput.value.trim();

    if (cleanTitle.length === 0) {
      showInputError(editTitleInput, editTitleError, 'Task title cannot be blank or contain only spaces.');
      editTitleInput.focus();
      return;
    }

    clearInputError(editTitleInput, editTitleError);

    const id = document.getElementById('editTaskId').value;
    const description = document.getElementById('editDescription').value.trim();
    const priority = document.getElementById('editPriority').value;
    
    const editDueDateInput = document.getElementById('editDueDate');
    const editDueDateVal = editDueDateInput && editDueDateInput.value ? editDueDateInput.value : null;

    const currentTask = allTasks.find(t => t.id == id);
    const currentStatus = currentTask ? currentTask.status : 'pending';

    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        title: cleanTitle, 
        description, 
        priority, 
        due_date: editDueDateVal,
        status: currentStatus 
      })
    });

    if (res.ok) {
      closeEditModal();
      loadTasks();
    } else {
      const data = await res.json();
      showInputError(editTitleInput, editTitleError, data.error || 'Failed to update task.');
    }
  });

  loadTasks();
});