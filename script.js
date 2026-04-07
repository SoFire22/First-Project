document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('task-input');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskList = document.getElementById('task-list');
    const taskCount = document.getElementById('task-count');
    const clearCompletedBtn = document.getElementById('clear-completed');

    // State
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    // Initialize
    function init() {
        renderTasks();
        updateFooter();
    }

    // Save to local storage
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    // Create a unique ID
    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Add task
    function addTask(text) {
        if (!text.trim()) return;

        const newTask = {
            id: generateId(),
            text: text.trim(),
            completed: false,
            createdAt: Date.now()
        };

        tasks.unshift(newTask); // Add to beginning
        saveTasks();
        
        // Optimistic UI update for the new task
        taskInput.value = '';
        renderTasks();
    }

    // Delete task
    function deleteTask(id, element) {
        // Add animation class
        element.classList.add('removing');
        
        // Wait for animation to finish before removing from DOM and state
        setTimeout(() => {
            tasks = tasks.filter(task => task.id !== id);
            saveTasks();
            renderTasks();
        }, 300);
    }

    // Toggle completion
    function toggleTask(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });
        saveTasks();
        renderTasks();
    }

    // Clear completed tasks
    function clearCompleted() {
        // Find elements to animate out
        const completedElements = document.querySelectorAll('.task-item.completed');
        completedElements.forEach(el => el.classList.add('removing'));

        setTimeout(() => {
            tasks = tasks.filter(task => !task.completed);
            saveTasks();
            renderTasks();
        }, 300);
    }

    // Update footer text
    function updateFooter() {
        const remainingTasks = tasks.filter(t => !t.completed).length;
        const total = tasks.length;
        
        if (total === 0) {
            taskCount.textContent = 'No tasks yet';
        } else {
            taskCount.textContent = `${remainingTasks} task${remainingTasks !== 1 ? 's' : ''} remaining`;
        }
    }

    // Render tasks to DOM
    function renderTasks() {
        taskList.innerHTML = '';

        if (tasks.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            emptyState.textContent = 'You have no tasks! Relax or add a new one.';
            taskList.appendChild(emptyState);
            updateFooter();
            return;
        }

        tasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.dataset.id = task.id;

            li.innerHTML = `
                <div class="task-content">
                    <label class="checkbox-wrapper" for="check-${task.id}">
                        <input type="checkbox" id="check-${task.id}" ${task.completed ? 'checked' : ''}>
                        <span class="checkmark"></span>
                    </label>
                    <span class="task-text">${escapeHtml(task.text)}</span>
                </div>
                <button class="delete-btn" aria-label="Delete task">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            `;

            // Event Listeners for the created elements
            const checkbox = li.querySelector('input[type="checkbox"]');
            checkbox.addEventListener('change', () => toggleTask(task.id));

            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => deleteTask(task.id, li));

            taskList.appendChild(li);
        });

        updateFooter();
    }

    // Utility: Prevent XSS in task titles
    function escapeHtml(unsafe) {
        return unsafe
             .replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
    }

    // Event Listeners map
    addTaskBtn.addEventListener('click', () => {
        addTask(taskInput.value);
    });

    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask(taskInput.value);
        }
    });

    clearCompletedBtn.addEventListener('click', clearCompleted);

    // Initial render
    init();
});
