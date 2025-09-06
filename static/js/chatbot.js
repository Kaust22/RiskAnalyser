// Risk Predictor - Chatbot JavaScript

class RiskPredictorChatbot {
    constructor() {
        this.chatMessages = null;
        this.chatInput = null;
        this.sendButton = null;
        this.toggleButton = null;
        this.chatContainer = null;
        this.isMinimized = false;
        this.isTyping = false;
        this.messageHistory = [];
        
        this.init();
    }

    /**
     * Initialize chatbot functionality
     */
    init() {
        this.chatMessages = document.getElementById('chatMessages');
        this.chatInput = document.getElementById('chatInput');
        this.sendButton = document.getElementById('sendChatBtn');
        this.toggleButton = document.getElementById('toggleChat');
        this.chatContainer = document.getElementById('chatbotContainer');

        if (this.chatInput && this.sendButton) {
            this.bindEvents();
            this.setupWelcomeMessage();
        }
    }

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Send button click
        this.sendButton.addEventListener('click', () => {
            this.handleSendMessage();
        });

        // Enter key press
        this.chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.handleSendMessage();
            }
        });

        // Input field focus/blur events
        this.chatInput.addEventListener('focus', () => {
            this.chatInput.parentNode.classList.add('focused');
        });

        this.chatInput.addEventListener('blur', () => {
            this.chatInput.parentNode.classList.remove('focused');
        });

        // Toggle chat minimize/maximize
        if (this.toggleButton) {
            this.toggleButton.addEventListener('click', () => {
                this.toggleChat();
            });
        }

        // Auto-resize textarea
        this.chatInput.addEventListener('input', () => {
            this.autoResizeInput();
        });

        // Prevent form submission
        const chatForm = this.chatInput.closest('form');
        if (chatForm) {
            chatForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleSendMessage();
            });
        }
    }

    /**
     * Setup welcome message
     */
    setupWelcomeMessage() {
        // The welcome message is already in the HTML, so we just need to scroll to bottom
        this.scrollToBottom();
    }

    /**
     * Handle sending a message
     */
    async handleSendMessage() {
        const message = this.chatInput.value.trim();
        
        if (!message || this.isTyping) {
            return;
        }

        // Clear input
        this.chatInput.value = '';
        this.autoResizeInput();

        // Add user message to chat
        this.addMessage(message, 'user');

        // Show typing indicator
        this.showTypingIndicator();

        try {
            // Send message to API
            const response = await this.sendMessageToAPI(message);
            
            // Remove typing indicator
            this.hideTypingIndicator();
            
            // Add bot response
            this.addMessage(response, 'bot');
            
        } catch (error) {
            console.error('Chat error:', error);
            this.hideTypingIndicator();
            this.addMessage(
                "I'm sorry, I'm having trouble responding right now. Please try again later or contact your counselor for immediate assistance.",
                'bot',
                'error'
            );
        }
    }

    /**
     * Send message to API
     */
    async sendMessageToAPI(message) {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                history: this.messageHistory.slice(-5) // Send last 5 messages for context
            })
        });

        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.error || 'Failed to get response');
        }

        // Store message in history
        this.messageHistory.push(
            { role: 'user', content: message },
            { role: 'assistant', content: result.response }
        );

        return result.response;
    }

    /**
     * Add message to chat
     */
    addMessage(content, sender, type = 'normal') {
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${sender}-message`;
        
        if (type === 'error') {
            messageDiv.classList.add('error-message');
        }

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        
        if (sender === 'bot') {
            avatar.innerHTML = '<i class="fas fa-robot"></i>';
        } else {
            avatar.innerHTML = '<i class="fas fa-user"></i>';
        }

        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        
        // Handle markdown-like formatting
        const formattedContent = this.formatMessage(content);
        messageContent.innerHTML = formattedContent;

        messageDiv.appendChild(avatar);
        messageDiv.appendChild(messageContent);

        // Add timestamp
        const timestamp = document.createElement('div');
        timestamp.className = 'message-timestamp';
        timestamp.textContent = new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
        });
        messageContent.appendChild(timestamp);

        // Add message with animation
        messageDiv.style.opacity = '0';
        messageDiv.style.transform = 'translateY(20px)';
        this.chatMessages.appendChild(messageDiv);

        // Animate in
        setTimeout(() => {
            messageDiv.style.transition = 'all 0.3s ease';
            messageDiv.style.opacity = '1';
            messageDiv.style.transform = 'translateY(0)';
        }, 50);

        this.scrollToBottom();
        return messageDiv;
    }

    /**
     * Format message content
     */
    formatMessage(content) {
        // Convert line breaks to <br>
        content = content.replace(/\n/g, '<br>');
        
        // Convert **bold** to <strong>
        content = content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        
        // Convert *italic* to <em>
        content = content.replace(/\*(.*?)\*/g, '<em>$1</em>');
        
        // Convert URLs to links
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        content = content.replace(urlRegex, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
        
        // Convert bullet points
        content = content.replace(/^- (.+)/gm, '• $1');
        
        return content;
    }

    /**
     * Show typing indicator
     */
    showTypingIndicator() {
        if (this.isTyping) return;
        
        this.isTyping = true;
        this.sendButton.disabled = true;
        this.sendButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';

        const typingDiv = document.createElement('div');
        typingDiv.className = 'chat-message bot-message typing-indicator';
        typingDiv.id = 'typing-indicator';

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = '<i class="fas fa-robot"></i>';

        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        messageContent.innerHTML = `
            <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
        `;

        typingDiv.appendChild(avatar);
        typingDiv.appendChild(messageContent);
        this.chatMessages.appendChild(typingDiv);

        this.scrollToBottom();
    }

    /**
     * Hide typing indicator
     */
    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }

        this.isTyping = false;
        this.sendButton.disabled = false;
        this.sendButton.innerHTML = '<i class="fas fa-paper-plane"></i>';
    }

    /**
     * Toggle chat minimize/maximize
     */
    toggleChat() {
        if (!this.chatContainer || !this.toggleButton) return;

        this.isMinimized = !this.isMinimized;
        
        if (this.isMinimized) {
            this.chatContainer.style.display = 'none';
            this.toggleButton.innerHTML = '<i class="fas fa-plus"></i>';
            this.toggleButton.title = 'Expand chat';
        } else {
            this.chatContainer.style.display = 'flex';
            this.toggleButton.innerHTML = '<i class="fas fa-minus"></i>';
            this.toggleButton.title = 'Minimize chat';
        }
    }

    /**
     * Auto-resize input field
     */
    autoResizeInput() {
        if (!this.chatInput) return;

        this.chatInput.style.height = 'auto';
        this.chatInput.style.height = Math.min(this.chatInput.scrollHeight, 120) + 'px';
    }

    /**
     * Scroll chat to bottom
     */
    scrollToBottom() {
        if (!this.chatMessages) return;

        setTimeout(() => {
            this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
        }, 100);
    }

    /**
     * Clear chat history
     */
    clearChat() {
        if (!this.chatMessages) return;

        // Keep only the welcome message
        const welcomeMessage = this.chatMessages.querySelector('.bot-message');
        this.chatMessages.innerHTML = '';
        
        if (welcomeMessage) {
            this.chatMessages.appendChild(welcomeMessage);
        }

        this.messageHistory = [];
    }

    /**
     * Add quick response buttons
     */
    addQuickResponses(responses) {
        const quickResponsesDiv = document.createElement('div');
        quickResponsesDiv.className = 'quick-responses';
        
        responses.forEach(response => {
            const button = document.createElement('button');
            button.className = 'quick-response-btn';
            button.textContent = response;
            button.addEventListener('click', () => {
                this.chatInput.value = response;
                this.handleSendMessage();
                quickResponsesDiv.remove();
            });
            quickResponsesDiv.appendChild(button);
        });

        this.chatMessages.appendChild(quickResponsesDiv);
        this.scrollToBottom();
    }

    /**
     * Show suggested questions for first-time users
     */
    showSuggestedQuestions() {
        const suggestions = [
            "How can I improve my student's attendance?",
            "What intervention strategies work best?",
            "How do I interpret the risk score?",
            "What support resources are available?",
            "How often should I check the dashboard?"
        ];

        setTimeout(() => {
            this.addMessage(
                "Here are some questions I can help you with:",
                'bot'
            );
            this.addQuickResponses(suggestions);
        }, 2000);
    }

    /**
     * Handle special commands
     */
    handleSpecialCommands(message) {
        const command = message.toLowerCase().trim();
        
        switch (command) {
            case '/clear':
                this.clearChat();
                this.addMessage("Chat history cleared. How can I help you?", 'bot');
                return true;
                
            case '/help':
                this.addMessage(
                    "I'm here to help you with student support and counseling questions. You can ask me about:\n\n" +
                    "• Risk assessment interpretation\n" +
                    "• Intervention strategies\n" +
                    "• Student support resources\n" +
                    "• Academic counseling advice\n" +
                    "• Family engagement tips\n\n" +
                    "Type '/clear' to clear the chat or just ask me anything!",
                    'bot'
                );
                return true;
                
            case '/suggestions':
                this.showSuggestedQuestions();
                return true;
                
            default:
                return false;
        }
    }
}

// CSS for chatbot components
const chatbotCSS = `
.chat-input-container.focused {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.message-timestamp {
    font-size: 0.75rem;
    color: var(--text-light);
    margin-top: var(--spacing-xs);
    text-align: right;
}

.user-message .message-timestamp {
    text-align: left;
}

.typing-indicator .message-content {
    background: var(--bg-secondary) !important;
    color: var(--text-secondary) !important;
}

.typing-dots {
    display: flex;
    gap: 4px;
    align-items: center;
    padding: var(--spacing-sm);
}

.typing-dots span {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--primary-color);
    animation: typingDot 1.4s infinite;
}

.typing-dots span:nth-child(1) {
    animation-delay: 0s;
}

.typing-dots span:nth-child(2) {
    animation-delay: 0.2s;
}

.typing-dots span:nth-child(3) {
    animation-delay: 0.4s;
}

@keyframes typingDot {
    0%, 60%, 100% {
        transform: scale(1);
        opacity: 0.5;
    }
    30% {
        transform: scale(1.2);
        opacity: 1;
    }
}

.quick-responses {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-sm);
    padding: var(--spacing-md);
    margin: var(--spacing-sm) 0;
}

.quick-response-btn {
    background: var(--bg-card);
    border: 2px solid var(--primary-color);
    color: var(--primary-color);
    padding: var(--spacing-sm) var(--spacing-md);
    border-radius: var(--radius-md);
    font-size: 0.875rem;
    cursor: pointer;
    transition: var(--transition-fast);
}

.quick-response-btn:hover {
    background: var(--primary-color);
    color: var(--text-white);
}

.error-message .message-content {
    background: rgba(244, 67, 54, 0.1) !important;
    border-left: 4px solid var(--danger-color);
    color: var(--danger-color) !important;
}

.chat-message {
    animation: slideInMessage 0.3s ease;
}

@keyframes slideInMessage {
    0% {
        opacity: 0;
        transform: translateY(20px);
    }
    100% {
        opacity: 1;
        transform: translateY(0);
    }
}

/* Custom scrollbar for chat messages */
.chat-messages::-webkit-scrollbar {
    width: 6px;
}

.chat-messages::-webkit-scrollbar-track {
    background: var(--bg-secondary);
    border-radius: 3px;
}

.chat-messages::-webkit-scrollbar-thumb {
    background: var(--primary-color);
    border-radius: 3px;
}

.chat-messages::-webkit-scrollbar-thumb:hover {
    background: var(--primary-dark);
}

/* Responsive chat adjustments */
@media (max-width: 768px) {
    .chatbot-container {
        height: 350px;
    }
    
    .quick-responses {
        flex-direction: column;
    }
    
    .quick-response-btn {
        width: 100%;
        text-align: center;
    }
}
`;

// Inject chatbot CSS
const chatbotStyle = document.createElement('style');
chatbotStyle.textContent = chatbotCSS;
document.head.appendChild(chatbotStyle);

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize chatbot
    window.riskPredictorChatbot = new RiskPredictorChatbot();
    
    // Show suggested questions after a delay for new users
    setTimeout(() => {
        if (window.riskPredictorChatbot && !localStorage.getItem('chatbot_used')) {
            window.riskPredictorChatbot.showSuggestedQuestions();
            localStorage.setItem('chatbot_used', 'true');
        }
    }, 5000);
});

// Export for global access
window.RiskPredictorChatbot = RiskPredictorChatbot;
