
// ===================================
// GEMINI AI CHATBOT - JAVASCRIPT
// ===================================

// HTML ELEMENTS
const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");
const sendBtn = document.getElementById("send-btn");

const newChatBtn = document.getElementById("new-chat");
const chatHistory = document.getElementById("chat-history");

const themeToggle = document.getElementById("theme-toggle");
const voiceBtn = document.getElementById("voice-btn");

const sidebar = document.getElementById("sidebar");
const menuBtn = document.getElementById("menu-btn");
const closeSidebarBtn = document.getElementById("close-sidebar");

const welcomeScreen = document.getElementById("welcome-screen");


// ===================================
// CHAT DATA AND STORAGE
// ===================================

let chats = [];

try {
    chats = JSON.parse(localStorage.getItem("geminiChats")) || [];
    if (!Array.isArray(chats)) chats = [];
} catch (error) {
    chats = [];
}

let currentChatId = null;
let isSending = false;

function saveChats() {
    try {
        localStorage.setItem("geminiChats", JSON.stringify(chats));
    } catch (error) {
        console.error("Could not save chat history:", error);
    }
}

function createChat() {
    const chat = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        title: "New Chat",
        messages: []
    };

    chats.unshift(chat);
    currentChatId = chat.id;

    saveChats();
    renderHistory();
    renderMessages();

    return chat;
}

function getCurrentChat() {
    return chats.find(chat => chat.id === currentChatId);
}


// ===================================
// DISPLAY CHAT HISTORY
// ===================================

function renderHistory() {
    chatHistory.innerHTML = "";

    if (chats.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-history";
        empty.textContent = "Your chats will appear here.";
        chatHistory.appendChild(empty);
        return;
    }

    chats.forEach(chat => {
        const item = document.createElement("div");

        item.className = "history-item";
        if (chat.id === currentChatId) {
            item.classList.add("active");
        }

        item.textContent = chat.title;
        item.title = chat.title;

        item.addEventListener("click", () => {
            currentChatId = chat.id;
            renderHistory();
            renderMessages();
            sidebar.classList.remove("open");
        });

        chatHistory.appendChild(item);
    });
}


// ===================================
// DISPLAY MESSAGES
// ===================================

function addMessage(text, sender) {
    const message = document.createElement("div");

    message.classList.add("message", sender);
    message.textContent = text;

    chatBox.appendChild(message);
    chatBox.scrollTop = chatBox.scrollHeight;

    return message;
}

function renderMessages() {
    chatBox.innerHTML = "";

    const chat = getCurrentChat();

    if (!chat || chat.messages.length === 0) {
        const welcome = document.createElement("div");

        welcome.className = "welcome-screen";
        welcome.innerHTML = `
            <div class="welcome-icon">✨</div>
            <h1>How can I help you today?</h1>
            <p>Ask me anything. I'm here to help!</p>
        `;

        chatBox.appendChild(welcome);
        return;
    }

    chat.messages.forEach(message => {
        addMessage(message.text, message.sender);
    });
}


// ===================================
// NEW CHAT
// ===================================

// NEW CHAT
newChatBtn.addEventListener("click", () => {
    currentChatId = null;

    const newChat = createChat();

    chatBox.innerHTML = `
        <div class="welcome-screen">
            <div class="welcome-icon">✨</div>
            <h1>How can I help you today?</h1>
            <p>Ask me anything. I'm here to help!</p>
        </div>
    `;

    renderHistory();
    userInput.value = "";
    userInput.focus();

    sidebar.classList.remove("open");
});


// ===================================
// SEND MESSAGE TO GEMINI
// ===================================

chatForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const message = userInput.value.trim();

    if (!message || isSending) return;

    let chat = getCurrentChat();

    if (!chat) {
        chat = createChat();
    }

    isSending = true;
    sendBtn.disabled = true;

    // Remove welcome screen
    const welcome = chatBox.querySelector(".welcome-screen");
    if (welcome) welcome.remove();

    // Display user message
    chat.messages.push({
        text: message,
        sender: "user"
    });

    if (chat.title === "New Chat") {
        chat.title = message.slice(0, 30);
    }

    addMessage(message, "user");

    userInput.value = "";

    saveChats();
    renderHistory();

    // Typing indicator
    const typing = addMessage("Gemini is thinking...", "bot");
    typing.classList.add("typing");

    try {
        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.reply || "Something went wrong.");
        }

        const reply = data.reply || "No response received.";

        typing.textContent = reply;
        typing.classList.remove("typing");

        chat.messages.push({
            text: reply,
            sender: "bot"
        });

        saveChats();

    } catch (error) {
        typing.textContent = "Sorry! " + error.message;
        typing.classList.remove("typing");

        console.error("Chat error:", error);

    } finally {
        isSending = false;
        sendBtn.disabled = false;
        userInput.focus();
    }
});


// ===================================
// DARK AND LIGHT MODE
// ===================================

const savedTheme = localStorage.getItem("geminiTheme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
}

function updateThemeIcon() {
    themeToggle.textContent =
        document.body.classList.contains("dark-mode") ? "☀️" : "🌙";
}

updateThemeIcon();

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");

    const theme = document.body.classList.contains("dark-mode")
        ? "dark"
        : "light";

    localStorage.setItem("geminiTheme", theme);
    updateThemeIcon();
});


// ===================================
// VOICE INPUT
// ===================================

const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    voiceBtn.addEventListener("click", () => {
        try {
            recognition.start();
        } catch (error) {
            console.log("Voice recognition is already active.");
        }
    });

    recognition.onstart = () => {
        voiceBtn.classList.add("listening");
        voiceBtn.textContent = "🔴";
    };

    recognition.onresult = (event) => {
        const spokenText = event.results[0][0].transcript;
        userInput.value = spokenText;
        userInput.focus();
    };

    recognition.onerror = (event) => {
        console.error("Voice input error:", event.error);
        alert("Voice input failed. Please check microphone permission.");
    };

    recognition.onend = () => {
        voiceBtn.classList.remove("listening");
        voiceBtn.textContent = "🎤";
    };

} else {
    voiceBtn.addEventListener("click", () => {
        alert("Voice input is not supported in this browser. Try Google Chrome.");
    });
}


// ===================================
// MOBILE SIDEBAR
// ===================================

menuBtn.addEventListener("click", () => {
    sidebar.classList.toggle("open");
});

closeSidebarBtn.addEventListener("click", () => {
    sidebar.classList.remove("open");
});


// ===================================
// INITIALIZE CHATBOT
// ===================================

if (chats.length > 0) {
    currentChatId = chats[0].id;
} else {
    createChat();
}

renderHistory();
renderMessages();
