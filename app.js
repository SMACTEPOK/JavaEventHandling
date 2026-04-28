(function() {
    // ---- DOM references ----
    const taskListEl = document.getElementById('taskList');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const searchInput = document.getElementById('searchInput');
    const taskTitleInput = document.getElementById('taskTitleInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const charCountSpan = document.getElementById('charCount');
    const charRemainingSpan = document.getElementById('charRemaining');
    const clearCompletedBtn = document.getElementById('clearCompletedBtn');
    const resetExamplesBtn = document.getElementById('resetExamplesBtn');
    const totalSpan = document.getElementById('totalCount');
    const activeSpan = document.getElementById('activeCount');
    const completedSpan = document.getElementById('completedCount');

    // ---- Application state ----
    let tasks = [];
    let currentFilter = 'all';
    let currentSearchTerm = '';
    let selectedTaskId = null;
    let activeDropdown = null;
    let dropdownCloseHandler = null;

    // Inline editing state
    let activeEditTaskId = null;
    let activeEditInput = null;
    let activeEditOriginalText = '';

    // ---- Notification system (черга, 4 типи, авто/ручне закриття) ----
    const notifContainer = document.getElementById('notificationContainer');
    let notifQueue = [];
    let notifActive = false;

    function showNotification(type, message) {
        notifQueue.push({ type, message });
        processQueue();
    }

    function processQueue() {
        if (notifActive || notifQueue.length === 0) return;
        notifActive = true;
        const { type, message } = notifQueue.shift();
        createNotif(type, message);
    }

    function createNotif(type, msg) {
        const el = document.createElement('div');
        el.className = `notification notification-${type}`;
        el.innerHTML = `<div class="notification-content">${escapeHtml(msg)}</div><button class="notification-close">&times;</button>`;
        notifContainer.appendChild(el);
        const closeBtn = el.querySelector('.notification-close');
        let timeout = setTimeout(() => closeNotif(el), 3000);
        closeBtn.addEventListener('click', () => {
            clearTimeout(timeout);
            closeNotif(el);
        });
        function closeNotif(notif) {
            if (!notif.parentNode) return;
            notif.classList.add('notification-fade-out');
            setTimeout(() => {
                if (notif.parentNode) notif.remove();
                notifActive = false;
                processQueue();
            }, 250);
        }
    }

    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }

    // ---- Менеджер нотифікацій (підписка на CustomEvent) ----
    function initNotificationManager() {
        document.addEventListener('tasks:changed', (e) => {
            const { action, task, tasks: clearedTasks } = e.detail;
            let type = 'info';
            let message = '';
            switch (action) {
                case 'added':
                    type = 'success';
                    message = `Задачу додано: ${escapeHtml(task.text.slice(0, 40))}`;
                    break;
                case 'deleted':
                    type = 'info';
                    message = `Видалено: ${escapeHtml(task.text.slice(0, 40))}`;
                    break;
                case 'toggled':
                    type = 'info';
                    const status = task.completed ? 'виконано' : 'активовано';
                    message = `Задачу "${escapeHtml(task.text.slice(0, 30))}" ${status}`;
                    break;
                case 'edited':
                    type = 'success';
                    message = 'Задачу оновлено';
                    break;
                case 'cleared':
                    type = 'success';
                    message = `Очищено ${clearedTasks.length} виконаних задач`;
                    break;
                case 'reset':
                    type = 'info';
                    message = 'Завантажено 12 прикладів задач';
                    break;
                default: return;
            }
            showNotification(type, message);
        });
    }

    // ---- Початковий набір прикладів (12 задач) ----
    function getExampleTasks() {
        return [
            { id: 1, text: 'Ознайомитись з делегуванням подій', completed: false },
            { id: 2, text: 'Налаштувати середовище розробки', completed: true },
            { id: 3, text: 'Написати звіт з лабораторної роботи №7', completed: false },
            { id: 4, text: 'Переглянути відео про Event Bubbling', completed: true },
            { id: 5, text: 'Створити Issue на GitHub для проєкту', completed: false },
            { id: 6, text: 'Підготувати презентацію до захисту', completed: false },
            { id: 7, text: 'Задокументувати всі функції додатку', completed: true },
            { id: 8, text: 'Виправити помилки в стилях для мобільних пристроїв', completed: false },
            { id: 9, text: 'Додати підтримку темної теми (вже є)', completed: true },
            { id: 10, text: 'Провести code review з наставником', completed: false },
            { id: 11, text: 'Оптимізувати продуктивність рендеру', completed: false },
            { id: 12, text: 'Зробити резервне копіювання даних', completed: true }
        ];
    }

    function resetToExamples() {
        tasks = getExampleTasks();
        selectedTaskId = null;
        saveTasks();
        render();
        document.dispatchEvent(new CustomEvent('tasks:changed', { 
            detail: { action: 'reset', tasks: tasks }, 
            bubbles: true 
        }));
    }

    // ---- LocalStorage (з try/catch) ----
    function saveTasks() {
        localStorage.setItem('taskManagerTasks', JSON.stringify(tasks));
    }

    function loadTasks() {
        const stored = localStorage.getItem('taskManagerTasks');
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    tasks = parsed;
                    return;
                }
            } catch (e) {
                console.warn('Помилка парсингу localStorage, використовую приклади', e);
            }
        }
        tasks = getExampleTasks();
        saveTasks();
    }

    function generateId() {
        if (tasks.length === 0) return 1;
        let max = tasks[0].id;
        for (let i = 1; i < tasks.length; i++) {
            if (tasks[i].id > max) max = tasks[i].id;
        }
        return max + 1;
    }

    // ---- Cancel any active inline edit ----
    function cancelActiveEdit() {
        if (activeEditInput) {
            const span = document.createElement('span');
            span.className = 'task-text';
            span.textContent = activeEditOriginalText;
            activeEditInput.replaceWith(span);
            activeEditTaskId = null;
            activeEditInput = null;
            activeEditOriginalText = '';
        }
    }

    // ---- Stats and CustomEvent ----
    function getStats() {
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        return { total, active: total - completed, completed };
    }

    function updateStatsUI() {
        const stats = getStats();
        totalSpan.textContent = stats.total;
        activeSpan.textContent = stats.active;
        completedSpan.textContent = stats.completed;
        document.dispatchEvent(new CustomEvent('stats:updated', { detail: stats, bubbles: true }));
    }

    function initStatsListener() {
        document.addEventListener('stats:updated', (e) => {
            const { total, active, completed } = e.detail;
            totalSpan.textContent = total;
            activeSpan.textContent = active;
            completedSpan.textContent = completed;
        });
    }

    // ---- Filter & render (з автоматичним скиданням selectedTaskId) ----
    function getFilteredTasks() {
        let filtered = [...tasks];
        if (currentFilter === 'active') filtered = filtered.filter(t => !t.completed);
        if (currentFilter === 'completed') filtered = filtered.filter(t => t.completed);
        if (currentSearchTerm.trim()) {
            const term = currentSearchTerm.toLowerCase();
            filtered = filtered.filter(t => t.text.toLowerCase().includes(term));
        }
        return filtered;
    }

    function render() {
        cancelActiveEdit();
        const filtered = getFilteredTasks();
        if (filtered.length === 0) {
            taskListEl.innerHTML = '<div style="padding:40px; text-align:center; color:#71767b;">Немає задач</div>';
            updateStatsUI();
            return;
        }
        let html = '';
        for (const task of filtered) {
            const isSelected = (selectedTaskId === task.id);
            const completedClass = task.completed ? 'completed' : '';
            const selectedClass = isSelected ? 'selected' : '';
            html += `
                <li class="task-item ${completedClass} ${selectedClass}" data-id="${task.id}">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                    <span class="task-text">${escapeHtml(task.text)}</span>
                    <div class="task-actions">
                        <button class="edit-btn" title="Редагувати">Edit</button>
                        <button class="delete-btn" title="Видалити">Del</button>
                        <button class="more-btn" title="Додаткові опції">...</button>
                    </div>
                </li>
            `;
        }
        taskListEl.innerHTML = html;
        updateStatsUI();
    }

    // ---- CRUD + CustomEvent ----
    function addTask(text) {
        const trimmed = text.trim();
        if (!trimmed) {
            showNotification('error', 'Текст задачі не може бути порожнім');
            return false;
        }
        if (trimmed.length > 100) {
            showNotification('warning', 'Максимум 100 символів');
            return false;
        }
        const newTask = { id: generateId(), text: trimmed, completed: false };
        tasks.push(newTask);
        saveTasks();
        document.dispatchEvent(new CustomEvent('tasks:changed', { detail: { action: 'added', task: newTask }, bubbles: true }));
        render();
        return true;
    }

    function deleteTask(id) {
        const task = tasks.find(t => t.id === id);
        if (!task) return;
        tasks = tasks.filter(t => t.id !== id);
        if (selectedTaskId === id) selectedTaskId = null;
        saveTasks();
        document.dispatchEvent(new CustomEvent('tasks:changed', { detail: { action: 'deleted', task: task }, bubbles: true }));
        render();
    }

    function toggleTask(id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            saveTasks();
            document.dispatchEvent(new CustomEvent('tasks:changed', { detail: { action: 'toggled', task: task }, bubbles: true }));
            render();
        }
    }

    function updateTaskText(id, newText) {
        const trimmed = newText.trim();
        if (!trimmed) {
            showNotification('error', 'Текст не може бути порожнім');
            return false;
        }
        if (trimmed.length > 100) {
            showNotification('warning', 'Максимум 100 символів');
            return false;
        }
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.text = trimmed;
            saveTasks();
            document.dispatchEvent(new CustomEvent('tasks:changed', { detail: { action: 'edited', task: task }, bubbles: true }));
            render();
            return true;
        }
        return false;
    }

    function clearCompleted() {
        const completedTasks = tasks.filter(t => t.completed);
        if (completedTasks.length === 0) {
            showNotification('warning', 'Немає виконаних задач');
            return;
        }
        tasks = tasks.filter(t => !t.completed);
        if (selectedTaskId && !tasks.find(t => t.id === selectedTaskId)) selectedTaskId = null;
        saveTasks();
        document.dispatchEvent(new CustomEvent('tasks:changed', { detail: { action: 'cleared', tasks: completedTasks }, bubbles: true }));
        render();
    }

    // ---- Inline editing (з блокуванням кнопок) ----
    function disableTaskButtons(taskItem, disabled) {
        const btns = taskItem.querySelectorAll('.edit-btn, .delete-btn, .more-btn');
        btns.forEach(btn => btn.disabled = disabled);
    }

    function finishEdit(save) {
        const input = activeEditInput;
        const taskId = activeEditTaskId;
        const originalText = activeEditOriginalText;
        const taskItem = activeEditInput ? activeEditInput.closest('.task-item') : null;

        activeEditTaskId = null;
        activeEditInput = null;
        activeEditOriginalText = '';

        if (!input || !taskId) return;

        if (taskItem) disableTaskButtons(taskItem, false);

        if (save) {
            const newVal = input.value.trim();
            if (newVal === '') {
                showNotification('error', 'Текст задачі не може бути порожнім');
                const span = document.createElement('span');
                span.className = 'task-text';
                span.textContent = originalText;
                input.replaceWith(span);
            } else if (newVal !== originalText) {
                updateTaskText(taskId, newVal);
            } else {
                const span = document.createElement('span');
                span.className = 'task-text';
                span.textContent = originalText;
                input.replaceWith(span);
            }
        } else {
            const span = document.createElement('span');
            span.className = 'task-text';
            span.textContent = originalText;
            input.replaceWith(span);
        }
    }

    function startInlineEdit(taskItem, taskId, currentText) {
        if (activeEditInput) return;
        const textSpan = taskItem.querySelector('.task-text');
        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentText;
        input.maxLength = 100;
        input.className = 'edit-input';
        textSpan.replaceWith(input);
        input.focus();
        input.select();

        activeEditTaskId = taskId;
        activeEditInput = input;
        activeEditOriginalText = currentText;

        disableTaskButtons(taskItem, true);

        input.addEventListener('blur', () => finishEdit(true));
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                input.blur();
            } else if (e.key === 'Escape') {
                finishEdit(false);
            }
        });
    }

    // ---- Dropdown (закриття при кліку поза та Escape) ----
    function closeDropdown() {
        if (activeDropdown) {
            activeDropdown.remove();
            activeDropdown = null;
        }
        if (dropdownCloseHandler) {
            document.removeEventListener('click', dropdownCloseHandler);
            dropdownCloseHandler = null;
        }
    }

    function showDropdown(taskId, triggerBtn) {
        closeDropdown();
        const rect = triggerBtn.getBoundingClientRect();
        const dropdown = document.createElement('div');
        dropdown.className = 'dropdown';
        dropdown.innerHTML = `
            <button class="dropdown-item" data-action="priority-low">Пріоритет: низький</button>
            <button class="dropdown-item" data-action="priority-medium">Пріоритет: середній</button>
            <button class="dropdown-item" data-action="priority-high">Пріоритет: високий</button>
            <button class="dropdown-item danger" data-action="delete">Видалити задачу</button>
        `;
        document.body.appendChild(dropdown);
        const dh = dropdown.offsetHeight;
        let top = rect.bottom + 5;
        if (top + dh > window.innerHeight - 10) top = rect.top - dh - 5;
        if (top < 5) top = 5;
        const dw = dropdown.offsetWidth;
        let left = rect.right - dw;
        if (left < 5) left = 5;
        if (left + dw > window.innerWidth - 5) left = window.innerWidth - dw - 5;
        dropdown.style.top = top + 'px';
        dropdown.style.left = left + 'px';
        activeDropdown = dropdown;

        function handler(e) {
            const item = e.target.closest('.dropdown-item');
            if (!item) return;
            e.stopPropagation();
            const action = item.dataset.action;
            if (action === 'delete') {
                deleteTask(taskId);
            } else if (action.startsWith('priority-')) {
                const prio = action.split('-')[1];
                const prioMap = { low: 'низький', medium: 'середній', high: 'високий' };
                showNotification('info', `Пріоритет: ${prioMap[prio]} (демо)`);
            }
            closeDropdown();
        }
        dropdown.addEventListener('click', handler);
        dropdownCloseHandler = (e) => {
            if (!dropdown.contains(e.target) && !triggerBtn.contains(e.target)) closeDropdown();
        };
        setTimeout(() => document.addEventListener('click', dropdownCloseHandler), 0);
    }

    // ---- Event Delegation (головний обробник) ----
    taskListEl.addEventListener('click', (e) => {
        if (activeEditInput) return;

        const taskItem = e.target.closest('.task-item');
        if (!taskItem) return;
        const taskId = parseInt(taskItem.dataset.id, 10);

        if (!e.target.closest('.task-actions') && !e.target.classList.contains('task-checkbox')) {
            if (selectedTaskId === taskId) {
                selectedTaskId = null;
                taskItem.classList.remove('selected');
            } else {
                document.querySelectorAll('.task-item').forEach(el => el.classList.remove('selected'));
                selectedTaskId = taskId;
                taskItem.classList.add('selected');
            }
        }

        if (e.target.classList.contains('task-checkbox')) {
            e.stopPropagation();
            toggleTask(taskId);
            return;
        }
        if (e.target.classList.contains('delete-btn') || e.target.closest('.delete-btn')) {
            e.stopPropagation();
            deleteTask(taskId);
            return;
        }
        if (e.target.classList.contains('edit-btn') || e.target.closest('.edit-btn')) {
            e.stopPropagation();
            const task = tasks.find(t => t.id === taskId);
            if (task) startInlineEdit(taskItem, taskId, task.text);
            return;
        }
        if (e.target.classList.contains('more-btn') || e.target.closest('.more-btn')) {
            e.stopPropagation();
            const btn = e.target.closest('.more-btn');
            showDropdown(taskId, btn);
            return;
        }
    });

    // ---- Фільтри (скидання selectedTaskId) ----
    document.querySelector('.filters').addEventListener('click', (e) => {
        const btn = e.target.closest('.filter-btn');
        if (!btn) return;
        const filter = btn.dataset.filter;
        if (!filter) return;
        currentFilter = filter;
        selectedTaskId = null;
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        render();
        showNotification('info', `Фільтр: ${filter === 'all' ? 'Всі' : filter === 'active' ? 'Активні' : 'Виконані'}`);
    });

    // ---- Пошук (скидання selectedTaskId) ----
    searchInput.addEventListener('input', (e) => {
        currentSearchTerm = e.target.value;
        selectedTaskId = null;
        render();
    });

    // ---- Додавання задачі ----
    function handleAdd() {
        const val = taskTitleInput.value;
        if (addTask(val)) {
            taskTitleInput.value = '';
            updateCharCount();
        }
    }
    addTaskBtn.addEventListener('click', handleAdd);
    taskTitleInput.addEventListener('input', updateCharCount);
    taskTitleInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAdd();
        }
    });
    function updateCharCount() {
        const len = taskTitleInput.value.length;
        const remaining = Math.max(0, 100 - len);
        charCountSpan.textContent = len;
        charRemainingSpan.textContent = remaining;
        const overLimit = len > 100;
        charCountSpan.style.color = overLimit ? '#f91880' : '#71767b';
        addTaskBtn.disabled = (len === 0 || overLimit);
    }

    clearCompletedBtn.addEventListener('click', () => clearCompleted());
    resetExamplesBtn.addEventListener('click', () => resetToExamples());

    // ---- Keyboard shortcuts ----
    document.addEventListener('keydown', (e) => {
        const isEditable = (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA' || document.activeElement.isContentEditable));
        if (e.ctrlKey && e.key === 'n') {
            e.preventDefault();
            if (!isEditable) taskTitleInput.focus();
            showNotification('info', 'Фокус на полі нової задачі (Ctrl+N)');
        }
        if (e.ctrlKey && e.key === 'f') {
            e.preventDefault();
            if (!isEditable) searchInput.focus();
            showNotification('info', 'Фокус на пошуку (Ctrl+F)');
        }
        if (e.key === 'Delete' && selectedTaskId !== null && !isEditable) {
            e.preventDefault();
            deleteTask(selectedTaskId);
            selectedTaskId = null;
        }
        if (e.key === 'Escape') {
            closeDropdown();
            if (activeEditInput) finishEdit(false);
        }
    });

    // ---- CustomEvent для статистики (демо) ----
    document.addEventListener('stats:updated', (e) => console.log('[CustomEvent] Статистика оновлена:', e.detail));

    // ---- Initialization ----
    loadTasks();
    initStatsListener();
    initNotificationManager();
    render();
    updateCharCount();
    closeDropdown();
})();