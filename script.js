// MAC Government Contracting Website JavaScript
// Handles lead form submission, chatbot functionality, and modal interactions

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all components
    initializeLeadForm();
    initializeChatbot();
    initializeModal();
    
    // Smooth scroll for any internal links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});

// Lead Form Handling
function initializeLeadForm() {
    const leadForm = document.getElementById('leadForm');
    const successModal = document.getElementById('successModal');
    
    if (leadForm) {
        leadForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = {
                name: document.getElementById('name').value.trim(),
                email: document.getElementById('email').value.trim(),
                phone: document.getElementById('phone').value.trim(),
                timestamp: new Date().toISOString(),
                source: 'lead_capture_form'
            };
            
            // Validate required fields
            if (!formData.name || !formData.email) {
                alert('Please fill in all required fields.');
                return;
            }
            
            // Validate email format
            if (!isValidEmail(formData.email)) {
                alert('Please enter a valid email address.');
                return;
            }
            
            // Process the form submission
            processLeadSubmission(formData);
            
            // Show success modal
            if (successModal) {
                successModal.style.display = 'block';
            }
            
            // Reset form
            leadForm.reset();
        });
    }
}

// Email validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Process lead submission (in real implementation, this would send to server)
function processLeadSubmission(data) {
    console.log('Lead Form Submission:', data);
    
    // In a real application, you would send this data to your server/CRM
    // For now, we'll just log it and store in localStorage for demonstration
    const leads = JSON.parse(localStorage.getItem('mac_leads') || '[]');
    leads.push(data);
    localStorage.setItem('mac_leads', JSON.stringify(leads));
    
    // You could also send to an external service like:
    // - Google Sheets via API
    // - Email service like EmailJS
    // - CRM integration
    // - Your own backend server
}

// Modal handling
function initializeModal() {
    const modal = document.getElementById('successModal');
    const closeModal = document.getElementById('closeModal');
    
    if (closeModal) {
        closeModal.addEventListener('click', function() {
            modal.style.display = 'none';
        });
    }
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// Chatbot Implementation
function initializeChatbot() {
    const chatbotToggle = document.getElementById('chatbot-toggle');
    const chatbotContainer = document.getElementById('chatbot-container');
    const chatClose = document.getElementById('chat-close');
    const chatMessages = document.getElementById('chat-messages');
    const userInput = document.getElementById('user-input');
    const sendButton = document.getElementById('send-button');
    const quickReplyButtonsContainer = document.getElementById('quick-reply-buttons');
    const inputArea = document.getElementById('input-area');
    const contactForm = document.getElementById('contact-form');
    const submitContactButton = document.getElementById('submit-contact');

    let conversationState = 'start';
    let qualificationAnswers = {};
    let currentQuestionIndex = 0;

    // Chatbot toggle functionality
    if (chatbotToggle) {
        chatbotToggle.addEventListener('click', function() {
            chatbotContainer.classList.toggle('hidden');
            if (!chatbotContainer.classList.contains('hidden')) {
                // Initialize chat if it's the first time opening
                if (chatMessages.children.length === 0) {
                    startNewConversation();
                }
            }
        });
    }

    if (chatClose) {
        chatClose.addEventListener('click', function() {
            chatbotContainer.classList.add('hidden');
        });
    }

    // FAQ data
    const faqs = {
        "What is SAM.gov?": "SAM.gov (System for Award Management) is the primary government system for entities to register to do business with the U.S. government, find contract opportunities, and more.",
        "What is the FAR?": "The Federal Acquisition Regulation (FAR) is the primary regulation for use by all executive agencies in their acquisition of supplies and services with appropriated funds. It's the rulebook for government contracting.",
        "What types of contracts does MAC specialize in?": "MAC specializes in navigating complex government contract types, particularly Firm-Fixed Price (F-F-P), Cost-Reimbursement, Time & Materials (T&M), and Labor Hour (LH) contracts, ensuring you understand the risks and requirements.",
        "How can MAC help with proposal writing?": "MAC provides insider insights on technical proposal writing, helping you avoid common pitfalls like generic submissions and ensuring your proposal directly addresses agency needs.",
        "How can MAC help with pricing?": "MAC offers expert guidance on precise cost proposal documentation, understanding contract types, and avoiding common pricing errors that lead to disqualification or reduced profits.",
        "What about compliance?": "MAC helps you navigate the 'small print' of compliance matrices, Section L, and Section M, ensuring your submissions are fully compliant and avoid outright rejection. We also advise on managing scope in personal services contracts."
    };

    // Qualification questions
    const qualificationQuestions = [
        {
            id: 'goal',
            question: "To help me understand if a consultation with MAC is the right fit, could you tell me your primary goal with government contracting?",
            options: ["Win my first contract", "Improve proposal success", "Ensure compliance", "Manage current contracts", "Other (type below)"]
        },
        {
            id: 'revenue',
            question: "What is the approximate annual revenue of your business?",
            options: ["Under $1M", "$1M - $5M", "$5M - $25M", "Over $25M"]
        },
        {
            id: 'active',
            question: "Are you currently bidding on or actively managing government contracts?",
            options: ["Yes, actively bidding/managing", "No, just exploring/starting out"]
        },
        {
            id: 'area',
            question: "What specific area of government contracting are you seeking assistance with?",
            options: ["Proposal Writing (Technical)", "Cost/Price Proposals", "Contract Compliance", "Negotiation/Strategy", "Post-Award Management", "Other (type below)"]
        }
    ];

    function addMessage(text, sender) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', sender);
        messageElement.textContent = text;
        chatMessages.appendChild(messageElement);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function showQuickReplies(options) {
        quickReplyButtonsContainer.innerHTML = '';
        userInput.classList.add('hidden');
        sendButton.classList.add('hidden');

        options.forEach(option => {
            const button = document.createElement('button');
            button.classList.add('quick-reply-button');
            button.textContent = option;
            button.onclick = () => handleUserInput(option, true);
            quickReplyButtonsContainer.appendChild(button);
        });
        quickReplyButtonsContainer.classList.remove('hidden');
    }

    function hideQuickReplies() {
        quickReplyButtonsContainer.innerHTML = '';
        quickReplyButtonsContainer.classList.add('hidden');
        userInput.classList.remove('hidden');
        sendButton.classList.remove('hidden');
    }

    function handleUserInput(message, isQuickReply = false) {
        if (!isQuickReply && userInput.value.trim() === '') return;

        const userText = isQuickReply ? message : userInput.value.trim();
        addMessage(userText, 'user');
        userInput.value = '';

        switch (conversationState) {
            case 'start':
                if (userText.toLowerCase().includes("question") || userText.toLowerCase().includes("faq")) {
                    conversationState = 'faq_menu';
                    const faqOptions = Object.keys(faqs);
                    addMessage("Great! Here are some common questions I can answer:", 'bot');
                    showQuickReplies(faqOptions.concat(["Something else (type below)", "Back to main menu"]));
                    userInput.classList.remove('hidden');
                    sendButton.classList.remove('hidden');
                } else if (userText.toLowerCase().includes("consultation") || userText.toLowerCase().includes("talk to mac")) {
                    conversationState = 'qualify';
                    currentQuestionIndex = 0;
                    addMessage(qualificationQuestions[currentQuestionIndex].question, 'bot');
                    showQuickReplies(qualificationQuestions[currentQuestionIndex].options);
                } else if (userText.toLowerCase().includes("ebook") || userText.toLowerCase().includes("webinar") || userText.toLowerCase().includes("free guide")) {
                    conversationState = 'start';
                    addMessage("The free ebook 'Avoid the Top 3 Costly Government Contracting Mistakes' comes with a FREE seat to our exclusive webinar 'Mastering Government Submissions: Insider Secrets to Avoid Disqualification & Win More Contracts' (a $1500 value!). Simply fill out the form on the landing page to get both.", 'bot');
                    showQuickReplies(["I have a question about government contracting.", "I'm interested in a consultation with MAC."]);
                } else {
                    addMessage("I'm sorry, I didn't quite understand that. Please choose one of the options below or type 'question' or 'consultation'.", 'bot');
                    showQuickReplies(["I have a question about government contracting.", "I'm interested in a consultation with MAC.", "Tell me more about the free ebook/webinar."]);
                }
                break;

            case 'faq_menu':
                if (faqs[userText]) {
                    addMessage(faqs[userText], 'bot');
                    addMessage("Is there anything else I can help you with?", 'bot');
                    showQuickReplies(Object.keys(faqs).concat(["Something else (type below)", "Back to main menu"]));
                    userInput.classList.remove('hidden');
                    sendButton.classList.remove('hidden');
                } else if (userText.toLowerCase().includes("something else")) {
                    hideQuickReplies();
                    addMessage("Please type your question, and I'll do my best to answer.", 'bot');
                    conversationState = 'faq_free_text';
                } else if (userText.toLowerCase().includes("back to main menu")) {
                    addMessage("No problem! How can I help you now?", 'bot');
                    conversationState = 'start';
                    showQuickReplies(["I have a question about government contracting.", "I'm interested in a consultation with MAC.", "Tell me more about the free ebook/webinar."]);
                } else {
                    addMessage("I can answer questions about SAM.gov, FAR, contract types, proposal writing, pricing, and compliance. Please choose from the options or type 'something else'.", 'bot');
                    showQuickReplies(Object.keys(faqs).concat(["Something else (type below)", "Back to main menu"]));
                    userInput.classList.remove('hidden');
                    sendButton.classList.remove('hidden');
                }
                break;

            case 'faq_free_text':
                addMessage("Thanks for your question. While I can answer common FAQs, for detailed or specific inquiries, it's best to consult directly with MAC. Would you like to request a consultation?", 'bot');
                showQuickReplies(["Yes, request consultation", "No, back to main menu"]);
                conversationState = 'faq_free_text_followup';
                break;

            case 'faq_free_text_followup':
                if (userText.toLowerCase().includes("yes")) {
                    conversationState = 'qualify';
                    currentQuestionIndex = 0;
                    addMessage(qualificationQuestions[currentQuestionIndex].question, 'bot');
                    showQuickReplies(qualificationQuestions[currentQuestionIndex].options);
                } else if (userText.toLowerCase().includes("no")) {
                    addMessage("No problem! How can I help you now?", 'bot');
                    conversationState = 'start';
                    showQuickReplies(["I have a question about government contracting.", "I'm interested in a consultation with MAC.", "Tell me more about the free ebook/webinar."]);
                } else {
                    addMessage("Please choose 'Yes, request consultation' or 'No, back to main menu'.", 'bot');
                    showQuickReplies(["Yes, request consultation", "No, back to main menu"]);
                }
                break;

            case 'qualify':
                qualificationAnswers[qualificationQuestions[currentQuestionIndex].id] = userText;
                currentQuestionIndex++;

                if (currentQuestionIndex < qualificationQuestions.length) {
                    addMessage(qualificationQuestions[currentQuestionIndex].question, 'bot');
                    showQuickReplies(qualificationQuestions[currentQuestionIndex].options);
                } else {
                    hideQuickReplies();
                    evaluateQualification();
                }
                break;

            case 'start_new_conversation':
                if (userText.toLowerCase().includes("start a new conversation")) {
                    startNewConversation();
                }
                break;
        }
    }

    function evaluateQualification() {
        const revenue = qualificationAnswers.revenue;
        const active = qualificationAnswers.active;

        if (revenue === "Under $1M" && active === "No, just exploring/starting out") {
            addMessage("Based on your answers, our free ebook and webinar are likely the best starting point for you to build foundational knowledge. They are packed with valuable insights from MAC's 30 years of experience. Please fill out the form on the landing page to access them!", 'bot');
            addMessage("Would you like to ask another question or go back to the main menu?", 'bot');
            showQuickReplies(["I have a question about government contracting.", "Back to main menu"]);
            conversationState = 'start';
        } else {
            addMessage("Great! Based on your needs, a consultation with MAC would be highly beneficial. MAC provides tailored, insider guidance for businesses like yours.", 'bot');
            addMessage("Please provide your contact details below so we can schedule a call.", 'bot');
            inputArea.classList.add('hidden');
            contactForm.classList.remove('hidden');
            conversationState = 'await_contact_details';
        }
    }

    function submitContactDetails() {
        const name = document.getElementById('contact-name').value;
        const email = document.getElementById('contact-email').value;
        const phone = document.getElementById('contact-phone').value;
        const message = document.getElementById('contact-message').value;

        if (!name || !email) {
            alert('Please provide your name and email.');
            return;
        }

        if (!isValidEmail(email)) {
            alert('Please enter a valid email address.');
            return;
        }

        const consultationData = {
            name,
            email,
            phone,
            message,
            qualificationAnswers,
            timestamp: new Date().toISOString(),
            source: 'chatbot_consultation'
        };

        // Process consultation request
        processConsultationSubmission(consultationData);

        addMessage("Thank you for your request! MAC's team will review your information and get in touch with you shortly.", 'bot');
        contactForm.classList.add('hidden');
        inputArea.classList.remove('hidden');
        userInput.classList.add('hidden');
        sendButton.classList.add('hidden');
        showQuickReplies(["Start a new conversation"]);
        conversationState = 'start_new_conversation';

        // Clear form
        document.getElementById('contact-name').value = '';
        document.getElementById('contact-email').value = '';
        document.getElementById('contact-phone').value = '';
        document.getElementById('contact-message').value = '';
    }

    function processConsultationSubmission(data) {
        console.log("Consultation Request Submitted:", data);
        
        // Store in localStorage for demonstration
        const consultations = JSON.parse(localStorage.getItem('mac_consultations') || '[]');
        consultations.push(data);
        localStorage.setItem('mac_consultations', JSON.stringify(consultations));
        
        // In a real application, you would send this data to your server/CRM
    }

    function startNewConversation() {
        chatMessages.innerHTML = '';
        conversationState = 'start';
        qualificationAnswers = {};
        currentQuestionIndex = 0;
        
        addMessage("Hi there! I'm MAC's AI assistant. How can I help you today?", 'bot');
        showQuickReplies(["I have a question about government contracting.", "I'm interested in a consultation with MAC.", "Tell me more about the free ebook/webinar."]);
    }

    // Event Listeners
    if (sendButton) {
        sendButton.addEventListener('click', () => handleUserInput(userInput.value));
    }

    if (userInput) {
        userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleUserInput(userInput.value);
            }
        });
    }

    if (submitContactButton) {
        submitContactButton.addEventListener('click', submitContactDetails);
    }
}

// Utility function to get stored leads (for demonstration purposes)
function getStoredLeads() {
    return JSON.parse(localStorage.getItem('mac_leads') || '[]');
}

// Utility function to get stored consultations (for demonstration purposes)
function getStoredConsultations() {
    return JSON.parse(localStorage.getItem('mac_consultations') || '[]');
}

// Function to clear stored data (for demonstration purposes)
function clearStoredData() {
    localStorage.removeItem('mac_leads');
    localStorage.removeItem('mac_consultations');
    console.log('Stored data cleared');
}

// Add some basic analytics tracking (optional)
function trackEvent(eventName, eventData) {
    console.log(`Analytics Event: ${eventName}`, eventData);
    
    // In a real application, you would send this to your analytics service:
    // - Google Analytics
    // - Facebook Pixel
    // - Custom analytics solution
}

// Page load analytics
window.addEventListener('load', function() {
    trackEvent('page_load', {
        page: 'landing_page',
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        referrer: document.referrer
    });
});

// Form interaction analytics
document.addEventListener('focusin', function(e) {
    if (e.target.matches('#name, #email, #phone')) {
        trackEvent('form_field_focus', {
            field: e.target.id,
            timestamp: new Date().toISOString()
        });
    }
});

// Chatbot interaction analytics
document.addEventListener('click', function(e) {
    if (e.target.matches('#chatbot-toggle')) {
        trackEvent('chatbot_opened', {
            timestamp: new Date().toISOString()
        });
    }
    
    if (e.target.matches('.quick-reply-button')) {
        trackEvent('chatbot_quick_reply', {
            button_text: e.target.textContent,
            timestamp: new Date().toISOString()
        });
    }
});

// Scroll depth tracking
let maxScroll = 0;
window.addEventListener('scroll', function() {
    const scrollPercent = Math.round((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);
    if (scrollPercent > maxScroll) {
        maxScroll = scrollPercent;
        if (maxScroll === 25 || maxScroll === 50 || maxScroll === 75 || maxScroll === 100) {
            trackEvent('scroll_depth', {
                depth: maxScroll + '%',
                timestamp: new Date().toISOString()
            });
        }
    }
});

console.log('MAC Government Contracting website loaded successfully!');
console.log('Use getStoredLeads() to view captured leads');
console.log('Use getStoredConsultations() to view consultation requests');
console.log('Use clearStoredData() to reset stored data');
