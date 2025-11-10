// --- 1. Get All Elements ---
const openChatBtn = document.getElementById('open-chat-btn');
const closeChatBtn = document.getElementById('close-chat-btn');
const chatbotPopup = document.getElementById('chatbot-popup');
const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

// --- 2. Event Listeners for Opening/Closing Chat ---
openChatBtn.addEventListener('click', () => {
    chatbotPopup.classList.add('show');
    openChatBtn.style.display = 'none'; // Hide the open button
});

closeChatBtn.addEventListener('click', () => {
    chatbotPopup.classList.remove('show');
    openChatBtn.style.display = 'flex'; // Show the open button
});

// --- 3. Chatbot Logic ---

// Function to add a message to the chat window
function addMessage(message, sender) {
    const messageElement = document.createElement('div');
    messageElement.classList.add('message', `${sender}-message`);
    messageElement.innerHTML = `<p>${message}</p>`; // Use innerHTML to render HTML content
    chatBox.appendChild(messageElement);
    chatBox.scrollTop = chatBox.scrollHeight;
}

// Function to show/hide the typing indicator
function showTypingIndicator(show) {
    let indicator = document.getElementById('typing-indicator');
    if (show) {
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.id = 'typing-indicator';
            indicator.classList.add('message', 'bot-message');
            indicator.innerHTML = `
                <div class="typing-indicator">
                    <span></span><span></span><span></span>
                </div>
            `;
            chatBox.appendChild(indicator);
            chatBox.scrollTop = chatBox.scrollHeight;
        }
    } else {
        if (indicator) {
            indicator.remove();
        }
    }
}

// Function to find a song using the iTunes API
async function findSong(query) {
    const apiUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=1`;
    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();

        if (data.resultCount > 0) {
            const song = data.results[0];
            const artistName = song.artistName;
            const trackName = song.trackName;
            // Get a higher resolution artwork
            const artworkUrl = song.artworkUrl100.replace('100x100', '200x200');
            const trackViewUrl = song.trackViewUrl;

            return `
                <img src="${artworkUrl}" alt="Album Art">
                Found it! Here are the details:<br>
                <b>Title:</b> ${trackName}<br>
                <b>Artist:</b> ${artistName}<br>
                <a href="${trackViewUrl}" target="_blank">Listen on Apple Music</a>
            `;
        } else {
            return `Sorry, I couldn't find any songs matching "${query}". Please be more specific or try another search.`;
        }
    } catch (error) {
        console.error("Error fetching song data:", error);
        return "Oops! Something went wrong with the search. Please check your connection and try again.";
    }
}

// Main function to handle user messages
async function handleUserMessage() {
    const userMessage = userInput.value.trim();
    if (userMessage === "") return;

    addMessage(userMessage, 'user');
    userInput.value = "";

    // Show typing indicator while waiting for the response
    showTypingIndicator(true);

    // Use exponential backoff for retries
    let botResponse;
    try {
        botResponse = await fetchWithBackoff(findSong, [userMessage]);
    } catch (error) {
        botResponse = "I'm having trouble connecting to the search service. Please try again in a moment.";
    }

    // Hide typing indicator
    showTypingIndicator(false);

    // Add the final response
    addMessage(botResponse, 'bot');
}

// --- 4. Chatbot Event Listeners ---
sendBtn.addEventListener('click', handleUserMessage);
userInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        handleUserMessage();
    }
});

// --- 5. Exponential Backoff for API calls ---
// (This makes the API call more robust)
async function fetchWithBackoff(fn, args, maxRetries = 3, baseDelay = 1000) {
    let attempt = 0;
    while (attempt < maxRetries) {
        try {
            return await fn(...args);
        } catch (error) {
            if (attempt === maxRetries - 1) throw error;
            const delay = baseDelay * Math.pow(2, attempt);
            // Do not log retry attempts to the console as errors
            await new Promise(resolve => setTimeout(resolve, delay));
            attempt++;
        }
    }
}