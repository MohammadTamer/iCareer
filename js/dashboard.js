document.addEventListener('DOMContentLoaded', () => {
    // 1. Auth Guard
    const sessionData = localStorage.getItem('active_session');
    if (!sessionData) {
        window.location.href = 'login.html';
        return;
    }

    const user = JSON.parse(sessionData);

    // 2. Populate User Data
    const userNameDisplay = document.getElementById('userNameDisplay');
    const userEmailDisplay = document.getElementById('userEmailDisplay');
    const userAvatar = document.getElementById('userAvatar');

    if (userNameDisplay) userNameDisplay.textContent = user.name;
    if (userEmailDisplay) userEmailDisplay.textContent = user.email;
    if (userAvatar) userAvatar.textContent = user.name.charAt(0).toUpperCase();

    // 3. Logout Handler
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('active_session');
            window.location.href = 'login.html';
        });
    }

    // 4. Theme Switcher (Shared with script.js logic)
    initTheme();

    // 5. Prompt Library Logic
    initPromptLibrary();
});

function initTheme() {
    const themeBtn = document.getElementById('themeToggleBtn');
    const savedTheme = localStorage.getItem('theme') || 
        (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

    document.documentElement.setAttribute('data-theme', savedTheme);

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }
}

/* ==========================================
   Prompt Library Logic
   ========================================== */
function initPromptLibrary() {
    const addBtn = document.getElementById('addPromptBtn');
    const modal = document.getElementById('promptModal');
    const closeBtns = document.querySelectorAll('.close-modal-trigger');
    const form = document.getElementById('promptForm');
    const grid = document.getElementById('promptsGrid');

    let prompts = JSON.parse(localStorage.getItem('ai_prompts')) || [];

    // Open Modal
    addBtn.addEventListener('click', () => {
        form.reset();
        document.getElementById('promptId').value = '';
        document.getElementById('modalTitle').textContent = 'Add New Prompt';
        modal.classList.add('is-open');
    });

    // Close Modal
    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modal.classList.remove('is-open');
        });
    });

    // Form Submit (Save / Update)
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const id = document.getElementById('promptId').value;
        const title = document.getElementById('promptTitle').value.trim();
        const category = document.getElementById('promptCategory').value;
        const content = document.getElementById('promptContent').value.trim();

        if (id) {
            // Update existing
            const index = prompts.findIndex(p => p.id === id);
            if (index > -1) {
                prompts[index] = { ...prompts[index], title, category, content };
            }
        } else {
            // Create new
            prompts.push({
                id: Date.now().toString(),
                title,
                category,
                content,
                createdAt: new Date().toISOString()
            });
        }

        savePrompts();
        renderPrompts();
        modal.classList.remove('is-open');
    });

    function savePrompts() {
        localStorage.setItem('ai_prompts', JSON.stringify(prompts));
    }

    function renderPrompts() {
        grid.innerHTML = '';
        if (prompts.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"/><path d="M16 12l-4-4-4 4M12 8v8"/>
                    </svg>
                    <p>No prompts yet. Create your first one!</p>
                </div>
            `;
            return;
        }

        prompts.forEach(prompt => {
            const card = document.createElement('div');
            card.className = 'prompt-card';
            card.innerHTML = `
                <div class="prompt-card-header">
                    <span class="prompt-category category-${prompt.category.toLowerCase()}">${prompt.category}</span>
                    <div class="prompt-actions">
                        <button class="btn-icon edit-btn" data-id="${prompt.id}" title="Edit">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                        </button>
                        <button class="btn-icon delete-btn" data-id="${prompt.id}" title="Delete">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                        </button>
                    </div>
                </div>
                <h3 class="prompt-title">${prompt.title}</h3>
                <p class="prompt-preview">${prompt.content}</p>
                <div class="prompt-footer">
                    <button class="btn-secondary copy-btn" data-content="${prompt.content.replace(/"/g, '&quot;')}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 14px; height: 14px; margin-right: 4px;">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                        </svg>
                        Copy
                    </button>
                </div>
            `;
            grid.appendChild(card);
        });

        attachCardEvents();
    }

    function attachCardEvents() {
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                if (confirm('Are you sure you want to delete this prompt?')) {
                    prompts = prompts.filter(p => p.id !== id);
                    savePrompts();
                    renderPrompts();
                }
            });
        });

        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                const prompt = prompts.find(p => p.id === id);
                if (prompt) {
                    document.getElementById('promptId').value = prompt.id;
                    document.getElementById('promptTitle').value = prompt.title;
                    document.getElementById('promptCategory').value = prompt.category;
                    document.getElementById('promptContent').value = prompt.content;
                    document.getElementById('modalTitle').textContent = 'Edit Prompt';
                    modal.classList.add('is-open');
                }
            });
        });

        document.querySelectorAll('.copy-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const content = e.currentTarget.getAttribute('data-content');
                navigator.clipboard.writeText(content).then(() => {
                    const originalText = e.currentTarget.innerHTML;
                    e.currentTarget.innerHTML = `
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 14px; height: 14px; margin-right: 4px;">
                            <polyline points="20 6 9 17 4 12"/>
                        </svg>
                        Copied!
                    `;
                    setTimeout(() => {
                        e.currentTarget.innerHTML = originalText;
                    }, 2000);
                });
            });
        });
    }

    // Initial render
    renderPrompts();
}
