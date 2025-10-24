const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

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
        const data = await response.json();

        if (data.resultCount > 0) {
            const song = data.results[0];
            const artistName = song.artistName;
            const trackName = song.trackName;
            const artworkUrl = song.artworkUrl100;
            const trackViewUrl = song.trackViewUrl;

            return `
                <img src="${artworkUrl}" alt="Album Art">
                Found it! Here are the details:<br>
                <b>Title:</b> ${trackName}<br>
                <b>Artist:</b> ${artistName}<br>
                <a href="${trackViewUrl}" target="_blank" style="color: #0056b3;">Listen on Apple Music</a>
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

    const botResponse = await findSong(userMessage);

    // Hide typing indicator
    showTypingIndicator(false);

    // Add the final response
    addMessage(botResponse, 'bot');
}

// Event Listeners
sendBtn.addEventListener('click', handleUserMessage);
userInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        handleUserMessage();
    }
});