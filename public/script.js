// ============================================
// WellBeing Companion — Client Script
// ============================================

const chatMessages = document.getElementById('chatMessages');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const welcomeScreen = document.getElementById('welcomeScreen');
const newChatBtn = document.getElementById('newChatBtn');
const themeToggle = document.getElementById('themeToggle');
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.getElementById('sidebar');
const historyList = document.getElementById('historyList');

// ---- State ----
let isLoading = false;
let currentChatId = null;      // ID of the active chat
let currentMessages = [];       // Messages in the active chat

const STORAGE_KEY = 'wb-chat-history';

// ---- Chat History Storage ----
function loadAllChats() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
        return [];
    }
}

function saveAllChats(chats) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
}

function saveChatToHistory() {
    // Only save if there are actual messages
    if (currentMessages.length === 0) return;

    const chats = loadAllChats();

    // Generate title from first user message
    const firstUserMsg = currentMessages.find(m => m.role === 'user');
    const title = firstUserMsg
        ? firstUserMsg.text.substring(0, 60) + (firstUserMsg.text.length > 60 ? '…' : '')
        : 'New conversation';

    const existingIndex = chats.findIndex(c => c.id === currentChatId);

    const chatData = {
        id: currentChatId,
        title,
        messages: currentMessages,
        updatedAt: Date.now(),
        createdAt: existingIndex >= 0 ? chats[existingIndex].createdAt : Date.now()
    };

    if (existingIndex >= 0) {
        chats[existingIndex] = chatData;
    } else {
        chats.unshift(chatData); // newest first
    }

    saveAllChats(chats);
    renderHistory();
}

function deleteChat(chatId) {
    let chats = loadAllChats();
    chats = chats.filter(c => c.id !== chatId);
    saveAllChats(chats);

    // If we deleted the active chat, start a new one
    if (currentChatId === chatId) {
        startNewChat();
    }

    renderHistory();
}

function loadChat(chatId) {
    // Save current chat first if it has messages
    if (currentMessages.length > 0 && currentChatId !== chatId) {
        saveChatToHistory();
    }

    const chats = loadAllChats();
    const chat = chats.find(c => c.id === chatId);
    if (!chat) return;

    currentChatId = chat.id;
    currentMessages = chat.messages;

    // Render messages
    chatMessages.innerHTML = '';
    welcomeScreen.style.display = 'none';

    for (const msg of currentMessages) {
        appendMessageToDOM(msg.role, msg.text);
    }

    scrollToBottom();
    renderHistory();

    // Close sidebar on mobile
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
}

function generateId() {
    return 'chat_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8);
}

// ---- Render History in Sidebar ----
function renderHistory() {
    const chats = loadAllChats();

    if (chats.length === 0) {
        historyList.innerHTML = '<div class="history-empty">No chats yet.<br>Start a conversation!</div>';
        return;
    }

    // Group by date: Today, Yesterday, Previous 7 Days, Older
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const yesterdayStart = todayStart - 86400000;
    const weekStart = todayStart - 6 * 86400000;

    const groups = {
        today: [],
        yesterday: [],
        week: [],
        older: []
    };

    for (const chat of chats) {
        const t = chat.updatedAt || chat.createdAt;
        if (t >= todayStart) groups.today.push(chat);
        else if (t >= yesterdayStart) groups.yesterday.push(chat);
        else if (t >= weekStart) groups.week.push(chat);
        else groups.older.push(chat);
    }

    let html = '';

    const chatIcon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
    const deleteIcon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`;

    function renderGroup(label, items) {
        if (items.length === 0) return '';
        let h = `<div class="history-date-group">${label}</div>`;
        for (const chat of items) {
            const isActive = chat.id === currentChatId;
            h += `
        <div class="history-item ${isActive ? 'active' : ''}" data-chat-id="${chat.id}">
          <span class="history-item-icon">${chatIcon}</span>
          <span class="history-item-title">${escapeHtml(chat.title)}</span>
          <button class="history-item-delete" data-delete-id="${chat.id}" title="Delete chat">${deleteIcon}</button>
        </div>`;
        }
        return h;
    }

    html += renderGroup('Today', groups.today);
    html += renderGroup('Yesterday', groups.yesterday);
    html += renderGroup('Previous 7 Days', groups.week);
    html += renderGroup('Older', groups.older);

    historyList.innerHTML = html;

    // Attach click listeners
    historyList.querySelectorAll('.history-item').forEach(item => {
        item.addEventListener('click', (e) => {
            // Don't load chat if delete button was clicked
            if (e.target.closest('.history-item-delete')) return;
            const chatId = item.dataset.chatId;
            loadChat(chatId);
        });
    });

    historyList.querySelectorAll('.history-item-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const chatId = btn.dataset.deleteId;
            deleteChat(chatId);
        });
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ---- Theme ----
function initTheme() {
    const saved = localStorage.getItem('wb-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
}

themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('wb-theme', next);
});

initTheme();

// ---- Sidebar Mobile Toggle ----
let overlay = document.createElement('div');
overlay.className = 'sidebar-overlay';
document.body.appendChild(overlay);

menuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('active');
});

overlay.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
});

// ---- Input Handling ----
messageInput.addEventListener('input', () => {
    messageInput.style.height = 'auto';
    messageInput.style.height = Math.min(messageInput.scrollHeight, 120) + 'px';

    const hasText = messageInput.value.trim().length > 0;
    sendBtn.classList.toggle('active', hasText);
    sendBtn.disabled = !hasText;
});

messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (!isLoading && messageInput.value.trim()) {
            sendMessage();
        }
    }
});

sendBtn.addEventListener('click', () => {
    if (!isLoading && messageInput.value.trim()) {
        sendMessage();
    }
});

// ---- Quick Prompts ----
document.querySelectorAll('.quick-prompt, .feature-card').forEach(btn => {
    btn.addEventListener('click', () => {
        const prompt = btn.dataset.prompt;
        if (prompt && !isLoading) {
            messageInput.value = prompt;
            messageInput.dispatchEvent(new Event('input'));
            sendMessage();
            sidebar.classList.remove('open');
            overlay.classList.remove('active');
        }
    });
});

// ---- New Chat ----
function startNewChat() {
    // Save current chat if it has messages
    if (currentMessages.length > 0) {
        saveChatToHistory();
    }

    currentChatId = generateId();
    currentMessages = [];

    chatMessages.innerHTML = '';
    chatMessages.appendChild(welcomeScreen);
    welcomeScreen.style.display = 'flex';
    messageInput.value = '';
    messageInput.style.height = 'auto';
    sendBtn.classList.remove('active');
    sendBtn.disabled = true;

    renderHistory();
}

newChatBtn.addEventListener('click', () => {
    startNewChat();
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
});

// ---- Send Message ----
async function sendMessage() {
    const text = messageInput.value.trim();
    if (!text || isLoading) return;

    // If this is the very first message, ensure we have a chat ID
    if (!currentChatId) {
        currentChatId = generateId();
    }

    // Hide welcome screen
    welcomeScreen.style.display = 'none';

    // Add user message
    currentMessages.push({ role: 'user', text });
    appendMessageToDOM('user', text);

    // Save immediately so it appears in history
    saveChatToHistory();

    // Clear input
    messageInput.value = '';
    messageInput.style.height = 'auto';
    sendBtn.classList.remove('active');
    sendBtn.disabled = true;

    // Show typing indicator
    const typingEl = showTyping();
    isLoading = true;

    try {
        const response = await fetch('/ai/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text })
        });

        const data = await response.json();
        typingEl.remove();

        if (data.reply) {
            currentMessages.push({ role: 'ai', text: data.reply });
            appendMessageToDOM('ai', data.reply);
        } else if (data.error) {
            const errMsg = '⚠️ Sorry, I encountered an error. Please try again.';
            currentMessages.push({ role: 'ai', text: errMsg });
            appendMessageToDOM('ai', errMsg);
        }
    } catch (err) {
        typingEl.remove();
        const errMsg = '⚠️ Could not connect to the server. Please check your connection.';
        currentMessages.push({ role: 'ai', text: errMsg });
        appendMessageToDOM('ai', errMsg);
    } finally {
        isLoading = false;
        // Save after AI responds
        saveChatToHistory();
    }
}

// ---- Append Message to DOM ----
function appendMessageToDOM(role, text) {
    const msg = document.createElement('div');
    msg.className = `message ${role}`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';

    if (role === 'ai') {
        avatar.innerHTML = '<img src="image1.jpg" alt="AI" class="chat-avatar-img">';
    } else {
        avatar.textContent = '👤';
    }

    const content = document.createElement('div');
    content.className = 'message-content';

    if (role === 'ai') {
        content.innerHTML = formatMarkdown(text);
    } else {
        content.textContent = text;
    }

    msg.appendChild(avatar);
    msg.appendChild(content);
    chatMessages.appendChild(msg);

    scrollToBottom();
}

// ---- Typing Indicator ----
function showTyping() {
    const msg = document.createElement('div');
    msg.className = 'message ai';

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = '<img src="image1.jpg" alt="AI" class="chat-avatar-img">';

    const content = document.createElement('div');
    content.className = 'message-content';
    content.innerHTML = `
    <div class="typing-indicator">
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
    </div>
  `;

    msg.appendChild(avatar);
    msg.appendChild(content);
    chatMessages.appendChild(msg);

    scrollToBottom();
    return msg;
}

// ---- Simple Markdown Formatter ----
function formatMarkdown(text) {
    let html = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    // Bold **text**
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

    // Italic *text*
    html = html.replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, '<em>$1</em>');

    // Numbered lists
    html = html.replace(/^(\d+)\.\s+(.+)$/gm, '<li>$2</li>');
    html = html.replace(/((?:<li>.*<\/li>\s*)+)/g, '<ol>$1</ol>');

    // Bullet lists
    html = html.replace(/^[-•]\s+(.+)$/gm, '<li>$1</li>');
    html = html.replace(/((?:<li>.*<\/li>\s*)+)/g, (match) => {
        if (match.startsWith('<ol>')) return match;
        return `<ul>${match}</ul>`;
    });

    // Paragraphs
    html = html
        .split(/\n{2,}/)
        .map(p => {
            p = p.trim();
            if (!p) return '';
            if (p.startsWith('<ol>') || p.startsWith('<ul>') || p.startsWith('<li>')) return p;
            return `<p>${p.replace(/\n/g, '<br>')}</p>`;
        })
        .join('');

    return html;
}

// ---- Scroll to Bottom ----
function scrollToBottom() {
    requestAnimationFrame(() => {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    });
}

// ---- Initialize ----
function init() {
    currentChatId = generateId();
    currentMessages = [];
    renderHistory();
}

init();
