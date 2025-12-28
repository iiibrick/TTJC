// 全局状态
let currentScreen = 'lock';
let contacts = [];
let chats = [];
let currentChatId = null;
let apiSettings = {
    baseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    modelName: 'gpt-3.5-turbo',
    testSite: 'https://api520.pro/v1'
};

// DOM元素
const lockScreen = document.getElementById('lockScreen');
const homeScreen = document.getElementById('homeScreen');
const chatListScreen = document.getElementById('chatListScreen');
const chatScreen = document.getElementById('chatScreen');
const contactsScreen = document.getElementById('contactsScreen');
const settingsScreen = document.getElementById('settingsScreen');
const chatListContent = document.getElementById('chatListContent');
const unlockBtn = document.getElementById('unlockBtn');
const backgroundUpload = document.getElementById('backgroundUpload');
const addContactModal = document.getElementById('addContactModal');
const createChatModal = document.getElementById('createChatModal');

// 导航按钮
const navChats = document.getElementById('navChats');
const navContacts = document.getElementById('navContacts');
const navChats2 = document.getElementById('navChats2');
const navContacts2 = document.getElementById('navContacts2');

// 返回按钮
const backFromChatList = document.getElementById('backFromChatList');
const backFromChat = document.getElementById('backFromChat');
const backFromContactsList = document.getElementById('backFromContactsList');
const backFromSettings = document.getElementById('backFromSettings');

// 添加联系人相关
const addContactBtn = document.getElementById('addContactBtn');
const cancelContactBtn = document.getElementById('cancelContactBtn');
const saveContactBtn = document.getElementById('saveContactBtn');
const avatarFile = document.getElementById('avatarFile');
const avatarPreview = document.getElementById('avatarPreview');
const avatarUrl = document.getElementById('avatarUrl');

// 创建聊天相关
const addChatBtn = document.getElementById('addChatBtn');
const cancelChatBtn = document.getElementById('cancelChatBtn');
const createChatBtn = document.getElementById('createChatBtn');
const chatContactSelect = document.getElementById('chatContactSelect');

// 聊天相关
const messageInput = document.getElementById('messageInput');
const sendMessageBtn = document.getElementById('sendMessageBtn');
const generateResponseBtn = document.getElementById('generateResponseBtn');
const messagesContainer = document.getElementById('messagesContainer');
const currentChatName = document.getElementById('currentChatName');
const currentChatAvatar = document.getElementById('currentChatAvatar');

// 设置相关
const saveSettingsBtn = document.getElementById('saveSettingsBtn');
const apiBaseUrl = document.getElementById('apiBaseUrl');
const apiKey = document.getElementById('apiKey');
const modelName = document.getElementById('modelName');
const testSite = document.getElementById('testSite');
const testSiteBtn = document.getElementById('testSiteBtn');
const siteStatus = document.getElementById('siteStatus');

// 联系人列表
const contactsList = document.getElementById('contactsList');

// 初始化时间
function updateTime() {
    const now = new Date();
    const timeStr = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
    const dateStr = now.toLocaleDateString('zh-CN', { weekday: 'long', month: 'long', day: 'numeric' });
    
    document.querySelectorAll('.time, #lockTime').forEach(el => el.textContent = timeStr);
    document.getElementById('lockDate').textContent = dateStr;
}

// 初始化
function init() {
    updateTime();
    setInterval(updateTime, 60000);
    
    // 加载保存的数据
    loadData();
    
    // 事件监听器
    unlockBtn.addEventListener('click', unlockPhone);
    backgroundUpload.addEventListener('change', handleBackgroundUpload);
    
    // APP图标点击
    document.querySelectorAll('.app-icon[data-app], .dock-app[data-app]').forEach(icon => {
        icon.addEventListener('click', function() {
            const app = this.getAttribute('data-app');
            openApp(app);
        });
    });
    
    // 返回按钮事件
    backFromChatList.addEventListener('click', () => goBackFromChatList());
    backFromChat.addEventListener('click', () => goBackFromChat());
    backFromContactsList.addEventListener('click', () => goBackFromContactsList());
    backFromSettings.addEventListener('click', () => goBackFromSettings());
    
    // 导航按钮事件
    navChats.addEventListener('click', () => switchToScreen('chatList'));
    navContacts.addEventListener('click', () => switchToScreen('contacts'));
    navChats2.addEventListener('click', () => switchToScreen('chatList'));
    navContacts2.addEventListener('click', () => switchToScreen('contacts'));
    
    // 添加联系人模态框
    addContactBtn.addEventListener('click', () => showModal(addContactModal, true));
    cancelContactBtn.addEventListener('click', () => showModal(addContactModal, false));
    saveContactBtn.addEventListener('click', saveContact);
    
    // 创建聊天模态框
    addChatBtn.addEventListener('click', () => {
        populateContactSelect();
        showModal(createChatModal, true);
    });
    cancelChatBtn.addEventListener('click', () => showModal(createChatModal, false));
    createChatBtn.addEventListener('click', createChat);
    
    // 头像上传
    avatarFile.addEventListener('change', handleAvatarUpload);
    avatarUrl.addEventListener('input', updateAvatarPreview);
    
    // 消息发送
    sendMessageBtn.addEventListener('click', sendMessage);
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
    
    // AI生成回复
    generateResponseBtn.addEventListener('click', generateAIResponse);
    
    // 设置保存和测试
    saveSettingsBtn.addEventListener('click', saveSettings);
    testSiteBtn.addEventListener('click', testSiteConnection);
    
    // 初始渲染
    renderChatList();
    renderContactsList();
}

// 解锁手机
function unlockPhone() {
    lockScreen.classList.add('hidden');
    homeScreen.classList.remove('hidden');
    currentScreen = 'home';
}

// 上传锁屏背景
function handleBackgroundUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            lockScreen.style.backgroundImage = `url(${event.target.result})`;
        };
        reader.readAsDataURL(file);
    }
}

// 打开APP
function openApp(app) {
    homeScreen.classList.add('hidden');
    
    if (app === 'chat') {
        switchToScreen('chatList');
    } else if (app === 'settings') {
        settingsScreen.classList.add('active');
        currentScreen = 'settings';
        // 加载保存的设置
        apiBaseUrl.value = apiSettings.baseUrl;
        apiKey.value = apiSettings.apiKey;
        modelName.value = apiSettings.modelName;
        testSite.value = apiSettings.testSite;
    }
}

// 切换界面
function switchToScreen(screen) {
    // 隐藏所有界面
    chatListScreen.classList.remove('active');
    chatScreen.classList.remove('active');
    contactsScreen.classList.remove('active');
    settingsScreen.classList.remove('active');
    
    // 更新导航栏状态
    if (screen === 'chatList') {
        chatListScreen.classList.add('active');
        navChats.classList.add('active');
        navChats2.classList.add('active');
        navContacts.classList.remove('active');
        navContacts2.classList.remove('active');
        renderChatList();
    } else if (screen === 'contacts') {
        contactsScreen.classList.add('active');
        navChats.classList.remove('active');
        navChats2.classList.remove('active');
        navContacts.classList.add('active');
        navContacts2.classList.add('active');
        renderContactsList();
    }
    
    currentScreen = screen;
}

// 返回按钮处理
function goBackFromChatList() {
    chatListScreen.classList.remove('active');
    homeScreen.classList.remove('hidden');
    currentScreen = 'home';
}

function goBackFromChat() {
    chatScreen.classList.remove('active');
    chatListScreen.classList.add('active');
    currentScreen = 'chatList';
}

function goBackFromContactsList() {
    contactsScreen.classList.remove('active');
    homeScreen.classList.remove('hidden');
    currentScreen = 'home';
}

function goBackFromSettings() {
    settingsScreen.classList.remove('active');
    homeScreen.classList.remove('hidden');
    currentScreen = 'home';
}

// 显示/隐藏模态框
function showModal(modal, show) {
    modal.style.display = show ? 'flex' : 'none';
    
    if (!show) {
        // 如果是添加联系人模态框，重置表单
        if (modal === addContactModal) {
            document.getElementById('contactName').value = '';
            document.getElementById('contactNickname').value = '';
            document.getElementById('contactRole').value = '';
            document.getElementById('contactUserRole').value = '';
            avatarUrl.value = '';
            avatarPreview.innerHTML = '<i class="fas fa-user"></i>';
            avatarPreview.style.backgroundImage = '';
        }
        // 如果是创建聊天模态框，重置选择
        else if (modal === createChatModal) {
            chatContactSelect.selectedIndex = 0;
        }
    }
}

// 处理头像上传
function handleAvatarUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            avatarPreview.innerHTML = `<img src="${event.target.result}" alt="头像">`;
            avatarUrl.value = event.target.result;
        };
        reader.readAsDataURL(file);
    }
}

// 更新头像预览
function updateAvatarPreview() {
    const url = avatarUrl.value;
    if (url) {
        avatarPreview.innerHTML = `<img src="${url}" alt="头像" onerror="this.onerror=null; this.parentElement.innerHTML='<i class=\\'fas fa-user\\'></i>'">`;
    } else {
        avatarPreview.innerHTML = '<i class="fas fa-user"></i>';
        avatarPreview.style.backgroundImage = '';
    }
}

// 填充联系人下拉选项
function populateContactSelect() {
    chatContactSelect.innerHTML = '';
    
    if (contacts.length === 0) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = '暂无联系人，请先添加联系人';
        option.disabled = true;
        chatContactSelect.appendChild(option);
        return;
    }
    
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = '请选择联系人';
    defaultOption.disabled = true;
    defaultOption.selected = true;
    chatContactSelect.appendChild(defaultOption);
    
    contacts.forEach(contact => {
        const option = document.createElement('option');
        option.value = contact.id;
        option.textContent = contact.name;
        chatContactSelect.appendChild(option);
    });
}

// 保存联系人
function saveContact() {
    const name = document.getElementById('contactName').value.trim();
    const nickname = document.getElementById('contactNickname').value.trim();
    const role = document.getElementById('contactRole').value.trim();
    const userRole = document.getElementById('contactUserRole').value.trim();
    const avatar = avatarUrl.value.trim();
    
    if (!name || !nickname) {
        alert('请至少填写名字和昵称');
        return;
    }
    
    const contact = {
        id: Date.now(),
        name,
        nickname: nickname || name,
        role,
        userRole,
        avatar,
        messages: []
    };
    
    contacts.push(contact);
    saveData();
    renderContactsList();
    showModal(addContactModal, false);
}

// 创建聊天
function createChat() {
    const contactId = parseInt(chatContactSelect.value);
    
    if (!contactId) {
        alert('请选择联系人');
        return;
    }
    
    const contact = contacts.find(c => c.id === contactId);
    if (!contact) {
        alert('联系人不存在');
        return;
    }
    
    // 检查是否已有该联系人的聊天
    const existingChat = chats.find(c => c.contactId === contactId);
    if (existingChat) {
        // 如果已有聊天，直接打开
        openChat(existingChat);
        showModal(createChatModal, false);
        return;
    }
    
    // 创建聊天
    const chat = {
        id: Date.now(),
        name: contact.nickname,
        avatar: contact.avatar,
        lastMessage: '新聊天',
        timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
        contactId: contact.id
    };
    
    chats.push(chat);
    saveData();
    renderChatList();
    openChat(chat);
    showModal(createChatModal, false);
}

// 渲染聊天列表
function renderChatList() {
    chatListContent.innerHTML = '';
    
    if (chats.length === 0) {
        // 显示空白界面和提示
        chatListContent.innerHTML = `
            <div class="empty-chat-content">
                <i class="fas fa-comments"></i>
                <h3>暂时没有聊天</h3>
                <p>点击右上角"+"创建聊天</p>
            </div>
        `;
        return;
    }
    
    // 创建聊天列表容器
    const chatListContainer = document.createElement('div');
    chatListContainer.className = 'chat-list';
    
    // 添加聊天项
    chats.forEach(chat => {
        const contact = contacts.find(c => c.id === chat.contactId);
        const lastMessage = contact && contact.messages.length > 0 
            ? contact.messages[contact.messages.length - 1].text 
            : '新聊天';
            
        const chatElement = document.createElement('div');
        chatElement.className = 'chat-item';
        chatElement.dataset.chatId = chat.id;
        chatElement.innerHTML = `
            <div class="chat-avatar" style="${chat.avatar ? `background-image: url('${chat.avatar}'); background-size: cover;` : ''}">
                ${chat.avatar ? '' : '<i class="fas fa-user"></i>'}
            </div>
            <div class="chat-info">
                <div class="chat-name-row">
                    <div class="chat-name">${chat.name}</div>
                    <div class="chat-time">${chat.timestamp}</div>
                </div>
                <div class="chat-preview">${lastMessage.substring(0, 20)}${lastMessage.length > 20 ? '...' : ''}</div>
            </div>
        `;
        
        chatElement.addEventListener('click', () => {
            openChat(chat);
        });
        
        chatListContainer.appendChild(chatElement);
    });
    
    chatListContent.appendChild(chatListContainer);
}

// 渲染联系人列表
function renderContactsList() {
    contactsList.innerHTML = '';
    
    if (contacts.length === 0) {
        contactsList.innerHTML = '<div style="text-align: center; padding: 40px; color: #999;">暂无联系人</div>';
        return;
    }
    
    contacts.forEach(contact => {
        const contactElement = document.createElement('div');
        contactElement.className = 'contact-item';
        contactElement.innerHTML = `
            <div class="contact-avatar" style="${contact.avatar ? `background-image: url('${contact.avatar}'); background-size: cover;` : ''}">
                ${contact.avatar ? '' : '<i class="fas fa-user"></i>'}
            </div>
            <div class="contact-name">${contact.name}</div>
        `;
        
        contactElement.addEventListener('click', () => {
            // 创建或打开与这个联系人的聊天
            openChatWithContact(contact);
        });
        
        contactsList.appendChild(contactElement);
    });
}

// 打开与联系人的聊天
function openChatWithContact(contact) {
    // 查找是否已有该联系人的聊天
    let chat = chats.find(c => c.contactId === contact.id);
    
    if (!chat) {
        // 创建新聊天
        chat = {
            id: Date.now(),
            name: contact.nickname,
            avatar: contact.avatar,
            lastMessage: '新聊天',
            timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
            contactId: contact.id
        };
        chats.push(chat);
        saveData();
        renderChatList();
    }
    
    openChat(chat);
}

// 打开聊天界面
function openChat(chat) {
    currentChatId = chat.contactId;
    
    // 更新聊天界面信息
    const contact = contacts.find(c => c.id === chat.contactId);
    currentChatName.textContent = contact ? contact.nickname : chat.name;
    
    if (chat.avatar) {
        currentChatAvatar.innerHTML = `<img src="${chat.avatar}" alt="头像" onerror="this.onerror=null; this.parentElement.innerHTML='<i class=\\'fas fa-user\\'></i>'">`;
        currentChatAvatar.style.backgroundImage = `url('${chat.avatar}')`;
    } else {
        currentChatAvatar.innerHTML = '<i class="fas fa-user"></i>';
        currentChatAvatar.style.backgroundImage = '';
    }
    
    // 切换到聊天界面
    chatListScreen.classList.remove('active');
    chatScreen.classList.add('active');
    currentScreen = 'chat';
    
    // 渲染消息
    renderMessages();
    
    // 滚动到底部
    setTimeout(() => {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }, 100);
}

// 发送消息
function sendMessage() {
    const messageText = messageInput.value.trim();
    if (!messageText || !currentChatId) return;
    
    // 找到当前联系人
    const contact = contacts.find(c => c.id === currentChatId);
    if (!contact) return;
    
    // 添加用户消息
    const userMessage = {
        id: Date.now(),
        text: messageText,
        sender: 'user',
        timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
    };
    
    contact.messages.push(userMessage);
    saveData();
    
    // 清空输入框
    messageInput.value = '';
    
    // 更新聊天列表中的最后一条消息
    const chat = chats.find(c => c.contactId === currentChatId);
    if (chat) {
        chat.lastMessage = messageText.substring(0, 20) + (messageText.length > 20 ? '...' : '');
        chat.timestamp = userMessage.timestamp;
        saveData();
        renderChatList();
    }
    
    // 渲染消息
    renderMessages();
    
    // 滚动到底部
    setTimeout(() => {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }, 100);
}

// 生成AI回复
async function generateAIResponse() {
    if (!currentChatId) return;
    
    // 找到当前联系人
    const contact = contacts.find(c => c.id === currentChatId);
    if (!contact) return;
    
    // 检查是否有未回复的用户消息
    const unreadMessages = contact.messages.filter(msg => !msg.aiResponded && msg.sender === 'user');
    if (unreadMessages.length === 0) {
        alert('没有新的消息需要回复');
        return;
    }
    
    // 构建对话历史
    const messages = contact.messages.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.text
    }));
    
    // 添加系统提示
    const systemPrompt = `你正在扮演${contact.name}。${contact.role}。用户是${contact.userRole}。请以${contact.name}的身份回复用户。`;
    
    // 尝试使用测试站点
    try {
        const response = await callTestAPI(systemPrompt, messages);
        
        // 添加AI回复
        const aiMessage = {
            id: Date.now() + 1,
            text: response,
            sender: 'ai',
            timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
            aiResponded: true
        };
        
        contact.messages.push(aiMessage);
        
        // 标记用户消息为已回复
        unreadMessages.forEach(msg => {
            msg.aiResponded = true;
        });
        
        saveData();
        renderMessages();
        
        // 更新聊天列表中的最后一条消息
        const chat = chats.find(c => c.contactId === currentChatId);
        if (chat) {
            chat.lastMessage = response.substring(0, 20) + (response.length > 20 ? '...' : '');
            chat.timestamp = aiMessage.timestamp;
            saveData();
            renderChatList();
        }
        
        // 滚动到底部
        setTimeout(() => {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }, 100);
        
    } catch (error) {
        console.error('API调用失败:', error);
        
        // 使用模拟回复作为备选
        const aiMessage = {
            id: Date.now() + 1,
            text: `这是${contact.name}的回复。根据角色设定：${contact.role.substring(0, 100)}...`,
            sender: 'ai',
            timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
            aiResponded: true
        };
        
        contact.messages.push(aiMessage);
        
        // 标记用户消息为已回复
        unreadMessages.forEach(msg => {
            msg.aiResponded = true;
        });
        
        saveData();
        renderMessages();
        
        // 更新聊天列表中的最后一条消息
        const chat = chats.find(c => c.contactId === currentChatId);
        if (chat) {
            chat.lastMessage = aiMessage.text.substring(0, 20) + (aiMessage.text.length > 20 ? '...' : '');
            chat.timestamp = aiMessage.timestamp;
            saveData();
            renderChatList();
        }
        
        // 滚动到底部
        setTimeout(() => {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }, 100);
    }
}

// 调用测试站点API
async function callTestAPI(systemPrompt, messages) {
    const url = apiSettings.testSite;
    const apiKey = apiSettings.apiKey;
    
    if (!url || !apiKey) {
        throw new Error('API地址或密钥未设置');
    }
    
    const requestBody = {
        model: apiSettings.modelName || 'gpt-3.5-turbo',
        messages: [
            { role: 'system', content: systemPrompt },
            ...messages.slice(-10) // 只发送最近的10条消息
        ],
        temperature: 0.7,
        max_tokens: 1000
    };
    
    const response = await fetch(url + '/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify(requestBody)
    });
    
    if (!response.ok) {
        throw new Error(`API请求失败: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.choices && data.choices[0] && data.choices[0].message) {
        return data.choices[0].message.content;
    } else {
        throw new Error('API返回格式不正确');
    }
}

// 测试站点连接
async function testSiteConnection() {
    const url = testSite.value.trim();
    const key = apiKey.value.trim();
    
    if (!url || !key) {
        siteStatus.textContent = '请先输入API地址和密钥';
        siteStatus.className = 'site-status error';
        return;
    }
    
    siteStatus.textContent = '正在测试连接...';
    siteStatus.className = 'site-status';
    
    try {
        const response = await fetch(url + '/models', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${key}`
            }
        });
        
        if (response.ok) {
            siteStatus.textContent = '连接成功！';
            siteStatus.className = 'site-status connected';
        } else {
            siteStatus.textContent = `连接失败: ${response.status}`;
            siteStatus.className = 'site-status error';
        }
    } catch (error) {
        siteStatus.textContent = `连接错误: ${error.message}`;
        siteStatus.className = 'site-status error';
    }
}

// 渲染消息
function renderMessages() {
    if (!currentChatId) return;
    
    const contact = contacts.find(c => c.id === currentChatId);
    if (!contact) return;
    
    messagesContainer.innerHTML = '';
    
    if (contact.messages.length === 0) {
        messagesContainer.innerHTML = '<div style="text-align: center; padding: 40px; color: #999;">开始聊天吧！</div>';
        return;
    }
    
    contact.messages.forEach(message => {
        const messageElement = document.createElement('div');
        messageElement.className = `message ${message.sender === 'user' ? 'sent' : 'received'}`;
        messageElement.innerHTML = `
            <div class="message-bubble">${message.text}</div>
            <div class="message-time">${message.timestamp}</div>
        `;
        messagesContainer.appendChild(messageElement);
    });
}

// 保存设置
function saveSettings() {
    apiSettings.baseUrl = apiBaseUrl.value.trim() || 'https://api.openai.com/v1';
    apiSettings.apiKey = apiKey.value.trim();
    apiSettings.modelName = modelName.value.trim() || 'gpt-3.5-turbo';
    apiSettings.testSite = testSite.value.trim() || 'https://api520.pro/v1';
    
    saveData();
    alert('设置已保存');
}

// 保存数据到localStorage
function saveData() {
    localStorage.setItem('contacts', JSON.stringify(contacts));
    localStorage.setItem('chats', JSON.stringify(chats));
    localStorage.setItem('apiSettings', JSON.stringify(apiSettings));
}

// 从localStorage加载数据
function loadData() {
    const savedContacts = localStorage.getItem('contacts');
    const savedChats = localStorage.getItem('chats');
    const savedSettings = localStorage.getItem('apiSettings');
    
    if (savedContacts) contacts = JSON.parse(savedContacts);
    if (savedChats) chats = JSON.parse(savedChats);
    if (savedSettings) apiSettings = JSON.parse(savedSettings);
}

// 初始化应用
document.addEventListener('DOMContentLoaded', init);