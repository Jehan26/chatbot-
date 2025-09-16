document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.getElementById('menu-btn');
  const dropdownMenu = document.getElementById('dropdown-menu');
  const chatArea = document.getElementById('chat-area');
  const messageInput = document.getElementById('message-input');
  const sendBtn = document.getElementById('send-btn');
  const darkModeToggle = document.getElementById('dark-mode-toggle');

  // Sound effect
  const messageSound = new Audio('https://actions.google.com/sounds/v1/cartoon/wood_plank_flicks.ogg');

  // Typing indicator
  let typingIndicator = null;

  // Toggle dropdown menu
  menuBtn.addEventListener('click', () => {
    dropdownMenu.classList.toggle('show');
  });

  // Close dropdown if clicked outside
  document.addEventListener('click', (e) => {
    if (!menuBtn.contains(e.target) && !dropdownMenu.contains(e.target)) {
      dropdownMenu.classList.remove('show');
    }
  });

  // Dark/Light mode toggle
  darkModeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    if (document.body.classList.contains('light-mode')) {
      darkModeToggle.textContent = 'Light Mode';
      localStorage.setItem('theme', 'light');
    } else {
      darkModeToggle.textContent = 'Dark Mode';
      localStorage.setItem('theme', 'dark');
    }
  });

  // Load theme from localStorage
  if (localStorage.getItem('theme') === 'light') {
    document.body.classList.add('light-mode');
    darkModeToggle.textContent = 'Light Mode';
  }

  // Show typing indicator
  function showTypingIndicator() {
    if (!typingIndicator) {
      typingIndicator = document.createElement('div');
      typingIndicator.className = 'message bot typing';
      typingIndicator.textContent = 'Bot is typing...';
      chatArea.appendChild(typingIndicator);
      chatArea.scrollTo({ top: chatArea.scrollHeight, behavior: 'smooth' });
    }
  }

  // Remove typing indicator
  function removeTypingIndicator() {
    if (typingIndicator) {
      chatArea.removeChild(typingIndicator);
      typingIndicator = null;
    }
  }

  // Function to add message
  function addMessage(text, sender) {
    removeTypingIndicator();
    const message = document.createElement('div');
    message.classList.add('message', sender);
    message.textContent = text;
    chatArea.appendChild(message);
    // Scroll to bottom smoothly
    chatArea.scrollTo({ top: chatArea.scrollHeight, behavior: 'smooth' });
    // Play sound on new message
    messageSound.play();
  }

  // Save chat history to localStorage
  function saveChatHistory() {
    const messages = [];
    chatArea.querySelectorAll('.message').forEach(msg => {
      messages.push({ text: msg.textContent, sender: msg.classList.contains('user') ? 'user' : 'bot' });
    });
    localStorage.setItem('chatHistory', JSON.stringify(messages));
  }

  // Load chat history from localStorage
  function loadChatHistory() {
    const history = JSON.parse(localStorage.getItem('chatHistory') || '[]');
    chatArea.innerHTML = '';
    history.forEach(msg => {
      const message = document.createElement('div');
      message.classList.add('message', msg.sender);
      message.textContent = msg.text;
      chatArea.appendChild(message);
    });
    chatArea.scrollTo({ top: chatArea.scrollHeight, behavior: 'smooth' });
  }

  // Show chat history on menu click
  document.querySelector('#dropdown-menu li:nth-child(2)').addEventListener('click', () => {
    loadChatHistory();
    dropdownMenu.classList.remove('show');
  });

  // Send message handler
  function sendMessage() {
    const text = messageInput.value.trim();
    if (text === '') return;
    addMessage(text, 'user');
    messageInput.value = '';
    saveChatHistory();
    showTypingIndicator();
    // Simulate bot response after delay
    setTimeout(() => {
      removeTypingIndicator();
      addMessage('This is a bot response.', 'bot');
      saveChatHistory();
    }, 1500);
  }

  // Function to call AI API and get response
  async function fetchBotResponse(userMessage) {
    showTypingIndicator();
    try {
      // Replace with your AI API endpoint and key if needed
      const response = await fetch('https://api.example.com/ai-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // 'Authorization': 'Bearer YOUR_API_KEY', // if needed
        },
        body: JSON.stringify({ message: userMessage }),
      });

      if (!response.ok) {
        throw new Error('API response not ok');
      }

      const data = await response.json();
      removeTypingIndicator();
      if (data && data.reply) {
        addMessage(data.reply, 'bot');
      } else {
        addMessage('⚠️ Sorry, something went wrong.', 'bot');
      }
      saveChatHistory();
    } catch (error) {
      removeTypingIndicator();
      addMessage('⚠️ Sorry, something went wrong.', 'bot');
      saveChatHistory();
      console.error('Error fetching bot response:', error);
    }
  }

  // Updated sendMessage function to use real API
  function sendMessage() {
    const text = messageInput.value.trim();
    if (text === '') return;
    addMessage(text, 'user');
    messageInput.value = '';
    saveChatHistory();
    fetchBotResponse(text);
  }

  // Send on button click
  sendBtn.addEventListener('click', sendMessage);

  // Send on Enter key
  messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      sendMessage();
    }
  });

  // Load chat history on page load
  loadChatHistory();
});
