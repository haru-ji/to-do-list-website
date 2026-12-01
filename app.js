(() => {
  'use strict';

  const STORAGE_KEY = 'to-do-list.tasks.v1';
  const FILTERS = ['all', 'active', 'completed'];
  const MAX_LENGTH = 160;

  const el = {
    today: document.getElementById('today'),
    form: document.getElementById('composer'),
    input: document.getElementById('taskInput'),
    list: document.getElementById('taskList'),
    template: document.getElementById('taskTemplate'),
    emptyState: document.getElementById('emptyState'),
    emptyTitle: document.getElementById('emptyTitle'),
    emptyText: document.getElementById('emptyText'),
    summary: document.getElementById('summary'),
    itemsLeft: document.getElementById('itemsLeft'),
    clearCompleted: document.getElementById('clearCompleted'),
    progressBar: document.getElementById('progressBar'),
    filterButtons: Array.from(document.querySelectorAll('[data-filter]')),
    counts: {
      all: document.querySelector('[data-count="all"]'),
      active: document.querySelector('[data-count="active"]'),
      completed: document.querySelector('[data-count="completed"]'),
    },
  };

  let tasks = loadTasks();
  let filter = 'all';
  let editingId = null;

  /* ---------------------------------------------------------
     Storage
     --------------------------------------------------------- */

  function uid() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `task-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function normalizeTask(raw) {
    if (!raw || typeof raw !== 'object') return null;

    const text = typeof raw.text === 'string' ? raw.text.trim() : '';
    if (!text) return null;

    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : uid(),
      text: text.slice(0, MAX_LENGTH),
      done: Boolean(raw.done),
    };
  }

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];

      return parsed.map(normalizeTask).filter(Boolean);
    } catch (error) {
      console.warn('Could not read saved tasks:', error);
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.warn('Could not save tasks:', error);
    }
  }

  /* ---------------------------------------------------------
     Rendering
     --------------------------------------------------------- */

  function setDate() {
    try {
      el.today.textContent = new Intl.DateTimeFormat(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }).format(new Date());
    } catch {
      el.today.textContent = new Date().toDateString();
    }
  }

  function createTaskNode(task) {
    const node = el.template.content.firstElementChild.cloneNode(true);
    node.dataset.id = task.id;
    node.classList.toggle('is-done', task.done);

    const toggle = node.querySelector('.task__toggle');
    toggle.checked = task.done;
    toggle.setAttribute(
      'aria-label',
      `${task.done ? 'Mark as not done' : 'Mark as done'}: ${task.text}`
    );

    const body = node.querySelector('.task__body');
    const textEl = node.querySelector('.task__text');
    textEl.textContent = task.text;

    const editButton = node.querySelector('.task__edit');
    editButton.setAttribute('aria-label', `Edit task: ${task.text}`);

    const deleteButton = node.querySelector('.task__delete');
    deleteButton.setAttribute('aria-label', `Delete task: ${task.text}`);

    if (editingId === task.id) {
      node.classList.add('is-editing');
      textEl.hidden = true;
      editButton.hidden = true;
      deleteButton.hidden = true;

      const form = document.createElement('form');
      form.className = 'task__editor';
      form.noValidate = true;

      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'task__input';
      input.value = task.text;
      input.maxLength = MAX_LENGTH;
      input.autocomplete = 'off';
      input.setAttribute('aria-label', 'Edit task text');
      form.append(input);
      body.append(form);

      let finished = false;

      const finish = (commit) => {
        if (finished) return;
        finished = true;

        const value = input.value.trim();
        if (commit && value) {
          task.text = value;
          saveTasks();
        }

        editingId = null;
        render();
      };

      form.addEventListener('submit', (event) => {
        event.preventDefault();
        finish(true);
      });

      input.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          finish(false);
        }
      });

      input.addEventListener('blur', () => finish(true));
    }

    return node;
  }

  function render() {
    const visibleTasks = tasks.filter((task) => {
      if (filter === 'active') return !task.done;
      if (filter === 'completed') return task.done;
      return true;
    });

    el.list.replaceChildren(...visibleTasks.map(createTaskNode));

    const editor = el.list.querySelector('.task__input');
    if (editor) {
      editor.focus();
      editor.setSelectionRange(editor.value.length, editor.value.length);
    }

    const total = tasks.length;
    const completed = tasks.filter((task) => task.done).length;
    const active = total - completed;

    el.counts.all.textContent = total;
    el.counts.active.textContent = active;
    el.counts.completed.textContent = completed;

    el.summary.textContent = total === 0 ? 'a fresh start' : `${completed} of ${total} done`;

    if (total === 0) {
      el.itemsLeft.textContent = 'nothing here yet';
    } else if (active === 0) {
      el.itemsLeft.textContent = 'all done — yay!';
    } else {
      el.itemsLeft.textContent = `${active} ${active === 1 ? 'little task' : 'little tasks'} left`;
    }

    el.clearCompleted.hidden = completed === 0;

    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    el.progressBar.style.width = `${percent}%`;

    el.filterButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    });

    const isEmpty = visibleTasks.length === 0;
    el.emptyState.hidden = !isEmpty;

    if (isEmpty) {
      if (total === 0) {
        el.emptyTitle.textContent = 'A fresh little page';
        el.emptyText.textContent = 'Add your first task above — future you will thank you.';
      } else if (filter === 'completed') {
        el.emptyTitle.textContent = 'No finished tasks yet';
        el.emptyText.textContent = "Check off a task and it'll land right here.";
      } else {
        el.emptyTitle.textContent = 'All done, superstar!';
        el.emptyText.textContent = 'Every task is complete. Go have a little treat.';
      }
    }
  }

  /* ---------------------------------------------------------
     Actions
     --------------------------------------------------------- */

  function addTask(text) {
    tasks.push({ id: uid(), text: text.slice(0, MAX_LENGTH), done: false });

    // Make sure a brand-new task is visible from the "Done" filter.
    if (filter === 'completed') filter = 'all';

    saveTasks();
    render();
  }

  function toggleTask(id, done) {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;

    task.done = done;
    saveTasks();
    render();

    // Keep keyboard focus on the same checkbox after the list re-renders.
    const node = el.list.querySelector(`.task[data-id="${CSS.escape(id)}"] .task__toggle`);
    if (node) node.focus({ preventScroll: true });
  }

  function removeTask(id) {
    tasks = tasks.filter((task) => task.id !== id);
    if (editingId === id) editingId = null;

    saveTasks();
    render();
  }

  function startEditing(id) {
    editingId = id;
    render();
  }

  function clearCompleted() {
    tasks = tasks.filter((task) => !task.done);
    if (editingId && !tasks.some((task) => task.id === editingId)) editingId = null;

    saveTasks();
    render();
  }

  /* ---------------------------------------------------------
     Events
     --------------------------------------------------------- */

  el.form.addEventListener('submit', (event) => {
    event.preventDefault();

    const text = el.input.value.trim();
    if (!text) {
      el.input.setCustomValidity('Please enter a task first.');
      el.input.reportValidity();
      el.input.setCustomValidity('');
      el.input.focus();
      return;
    }

    el.input.setCustomValidity('');
    addTask(text);
    el.input.value = '';
    el.input.focus();
  });

  el.input.addEventListener('input', () => el.input.setCustomValidity(''));

  el.filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const nextFilter = button.dataset.filter;
      if (!FILTERS.includes(nextFilter) || nextFilter === filter) return;

      filter = nextFilter;
      editingId = null;
      render();
    });
  });

  el.list.addEventListener('change', (event) => {
    const toggle = event.target.closest('.task__toggle');
    if (!toggle) return;

    const item = toggle.closest('.task');
    if (!item) return;

    toggleTask(item.dataset.id, toggle.checked);
  });

  el.list.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;

    const item = button.closest('.task');
    if (!item) return;

    if (button.classList.contains('task__delete')) {
      removeTask(item.dataset.id);
    } else if (button.classList.contains('task__edit')) {
      startEditing(item.dataset.id);
    }
  });

  el.clearCompleted.addEventListener('click', clearCompleted);

  // Keep several open tabs in sync.
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return;

    tasks = loadTasks();
    if (editingId && !tasks.some((task) => task.id === editingId)) editingId = null;
    render();
  });

  /* ---------------------------------------------------------
     Init
     --------------------------------------------------------- */

  setDate();
  render();
})();
