// DOM Elements
const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const propertyDisplay = document.getElementById('property-display');
const newChatBtn = document.getElementById('new-chat-btn');
const favoritesBtn = document.getElementById('favorites-btn');
const feedbackBtn = document.getElementById('feedback-btn');
const feedbackModal = document.getElementById('feedback-modal');
const closeModal = document.querySelector('.close');
const stars = document.querySelectorAll('.star');
const submitFeedback = document.getElementById('submit-feedback');

// Chat state
let chatState = {
    currentStep: 'greeting',
    userPreferences: {
        location: null,
        minPrice: null,
        maxPrice: null,
        propertyType: null,
        bedrooms: null,
        amenities: []
    },
    userId: 'user_' + Math.random().toString(36).substr(2, 9), // Generate random user ID for demo
    favorites: []
};

// Initialize chat
function initChat() {
    chatMessages.innerHTML = '';
    chatState.currentStep = 'greeting';
    chatState.userPreferences = {
        location: null,
        minPrice: null,
        maxPrice: null,
        propertyType: null,
        bedrooms: null,
        amenities: []
    };
    
    // Add welcome message
    addBotMessage("👋 Hello! I'm your property recommendation assistant. I can help you find the perfect property based on your preferences. What type of property are you looking for? (apartment, house, condo)");
}

// Add a bot message to the chat
function addBotMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message';
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.innerHTML = message;
    
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Add a user message to the chat
function addUserMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user-message';
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = message;
    
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Process user input based on current chat state
function processUserInput(input) {
    const userMessage = input.trim();
    
    if (!userMessage) return;
    
    addUserMessage(userMessage);
    
    // Process based on current step
    switch (chatState.currentStep) {
        case 'greeting':
            processPropertyType(userMessage);
            break;
        case 'location':
            processLocation(userMessage);
            break;
        case 'price':
            processPrice(userMessage);
            break;
        case 'bedrooms':
            processBedrooms(userMessage);
            break;
        case 'amenities':
            processAmenities(userMessage);
            break;
        case 'confirmation':
            processConfirmation(userMessage);
            break;
        case 'recommendations':
            processFollowUp(userMessage);
            break;
        default:
            processFollowUp(userMessage);
    }
}

// Process property type input
function processPropertyType(input) {
    const propertyTypes = ['apartment', 'house', 'condo'];
    const userInput = input.toLowerCase();
    
    if (propertyTypes.some(type => userInput.includes(type))) {
        for (const type of propertyTypes) {
            if (userInput.includes(type)) {
                chatState.userPreferences.propertyType = type;
                break;
            }
        }
        
        chatState.currentStep = 'location';
        addBotMessage(`Great! You're looking for a ${chatState.userPreferences.propertyType}. What location are you interested in?`);
    } else {
        addBotMessage("I'm sorry, I didn't understand that. Please specify if you're looking for an apartment, house, or condo.");
    }
}

// Process location input
function processLocation(input) {
    chatState.userPreferences.location = input.trim();
    chatState.currentStep = 'price';
    addBotMessage(`${chatState.userPreferences.location} is a great area! What's your price range? Please provide minimum and maximum values (e.g., 200000-400000).`);
}

// Process price range input
function processPrice(input) {
    const priceMatch = input.match(/(\d+)(?:\s*-\s*|\s+to\s+)(\d+)/);
    
    if (priceMatch) {
        chatState.userPreferences.minPrice = parseInt(priceMatch[1]);
        chatState.userPreferences.maxPrice = parseInt(priceMatch[2]);
        
        chatState.currentStep = 'bedrooms';
        addBotMessage(`Thank you! How many bedrooms do you need (minimum)?`);
    } else {
        addBotMessage("I'm sorry, I couldn't understand the price range. Please provide it in the format: minimum-maximum (e.g., 200000-400000).");
    }
}

// Process bedrooms input
function processBedrooms(input) {
    const bedroomsMatch = input.match(/\d+/);
    
    if (bedroomsMatch) {
        chatState.userPreferences.bedrooms = parseInt(bedroomsMatch[0]);
        
        chatState.currentStep = 'amenities';
        addBotMessage(`Got it! What amenities are important to you? (e.g., pool, gym, parking, garden, etc.)`);
    } else {
        addBotMessage("I'm sorry, I couldn't understand the number of bedrooms. Please provide a number (e.g., 2).");
    }
}

// Process amenities input
function processAmenities(input) {
    const amenitiesList = ['pool', 'gym', 'parking', 'garden', 'balcony', 'security', 'laundry', 'pet friendly', 'fireplace', 'garage'];
    const userInput = input.toLowerCase();
    
    const foundAmenities = amenitiesList.filter(amenity => userInput.includes(amenity));
    
    if (foundAmenities.length > 0) {
        chatState.userPreferences.amenities = foundAmenities;
        
        chatState.currentStep = 'confirmation';
        
        let confirmationMessage = "Here's a summary of your preferences:<br>";
        confirmationMessage += `- Property Type: ${chatState.userPreferences.propertyType}<br>`;
        confirmationMessage += `- Location: ${chatState.userPreferences.location}<br>`;
        confirmationMessage += `- Price Range: $${chatState.userPreferences.minPrice} - $${chatState.userPreferences.maxPrice}<br>`;
        confirmationMessage += `- Bedrooms: ${chatState.userPreferences.bedrooms}+<br>`;
        confirmationMessage += `- Amenities: ${chatState.userPreferences.amenities.join(', ')}<br><br>`;
        confirmationMessage += "Would you like to see properties matching these criteria? (yes/no)";
        
        addBotMessage(confirmationMessage);
    } else {
        addBotMessage("I couldn't identify specific amenities. Please mention amenities like pool, gym, parking, garden, etc.");
    }
}

// Process confirmation input
function processConfirmation(input) {
    const userInput = input.toLowerCase();
    
    if (userInput.includes('yes') || userInput.includes('yeah') || userInput.includes('sure')) {
        chatState.currentStep = 'recommendations';
        getPropertyRecommendations();
    } else if (userInput.includes('no') || userInput.includes('nope')) {
        chatState.currentStep = 'greeting';
        addBotMessage("Let's start over. What type of property are you looking for? (apartment, house, condo)");
    } else {
        addBotMessage("Please confirm with 'yes' or 'no' if you want to see properties matching your criteria.");
    }
}

// Process follow-up questions after recommendations
function processFollowUp(input) {
    const userInput = input.toLowerCase();
    
    if (userInput.includes('more info') || userInput.includes('details')) {
        addBotMessage("To get more information about a specific property, please click the 'More Info' button on the property card.");
    } else if (userInput.includes('favorite') || userInput.includes('save')) {
        addBotMessage("To save a property to your favorites, click the heart icon on the property card.");
    } else if (userInput.includes('new search') || userInput.includes('start over')) {
        initChat();
    } else if (userInput.includes('thank')) {
        addBotMessage("You're welcome! Is there anything else I can help you with?");
    } else {
        // Try to understand if user is refining search
        if (userInput.includes('price')) {
            chatState.currentStep = 'price';
            addBotMessage("Let's update your price range. Please provide minimum and maximum values (e.g., 200000-400000).");
        } else if (userInput.includes('location')) {
            chatState.currentStep = 'location';
            addBotMessage("Let's update your preferred location. What area are you interested in?");
        } else if (userInput.includes('bedroom')) {
            chatState.currentStep = 'bedrooms';
            addBotMessage("How many bedrooms do you need (minimum)?");
        } else if (userInput.includes('amenities') || userInput.includes('features')) {
            chatState.currentStep = 'amenities';
            addBotMessage("What amenities are important to you? (e.g., pool, gym, parking, garden, etc.)");
        } else {
            addBotMessage("I'm not sure how to help with that. You can ask about property details, save favorites, or start a new search.");
        }
    }
}

// Get property recommendations based on user preferences
function getPropertyRecommendations() {
    addBotMessage("Searching for properties that match your criteria...");
    
    // In a real application, this would be an API call
    // For demo purposes, we'll simulate an API call with setTimeout
    setTimeout(() => {
        fetch('/api/recommendations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(chatState.userPreferences)
        })
        .then(response => response.json())
        .then(properties => {
            displayPropertyRecommendations(properties);
        })
        .catch(error => {
            console.error('Error fetching recommendations:', error);
            addBotMessage("I'm sorry, there was an error fetching property recommendations. Please try again later.");
        });
    }, 1000);
}

// Display property recommendations
function displayPropertyRecommendations(properties) {
    propertyDisplay.innerHTML = '';
    
    if (properties.length === 0) {
        addBotMessage("I couldn't find any properties matching your criteria. Would you like to broaden your search?");
        return;
    }
    
    addBotMessage(`I found ${properties.length} properties that match your criteria. Take a look below!`);
    
    properties.forEach(property => {
        const propertyCard = document.createElement('div');
        propertyCard.className = 'property-card';
        
        // Use placeholder image if property image is not available
        const imageSrc = property.image || 'https://via.placeholder.com/250x150?text=Property+Image';
        
        propertyCard.innerHTML = `
            <img src="${imageSrc}" alt="${property.type} in ${property.location}" class="property-image">
            <div class="property-details">
                <div class="property-type">${property.type}</div>
                <div class="property-location">${property.location}</div>
                <div class="property-price">$${property.price.toLocaleString()}</div>
                <div class="property-features">
                    <span class="feature"><i class="fas fa-bed"></i> ${property.bedrooms} bd</span>
                    <span class="feature"><i class="fas fa-bath"></i> ${property.bathrooms} ba</span>
                </div>
                <div class="property-actions">
                    <button class="action-btn favorite-btn" data-id="${property.id}">
                        <i class="far fa-heart"></i>
                    </button>
                    <button class="action-btn info-btn" data-id="${property.id}">More Info</button>
                </div>
            </div>
        `;
        
        propertyDisplay.appendChild(propertyCard);
        
        // Add event listeners to the buttons
        const favoriteBtn = propertyCard.querySelector('.favorite-btn');
        const infoBtn = propertyCard.querySelector('.info-btn');
        
        favoriteBtn.addEventListener('click', () => {
            toggleFavorite(property.id, favoriteBtn);
        });
        
        infoBtn.addEventListener('click', () => {
            showPropertyDetails(property);
        });
    });
}

// Toggle favorite status for a property
function toggleFavorite(propertyId, button) {
    fetch('/api/favorites', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            userId: chatState.userId,
            propertyId: propertyId
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            button.innerHTML = '<i class="fas fa-heart"></i>';
            button.classList.add('active');
            addBotMessage("Property added to your favorites!");
        }
    })
    .catch(error => {
        console.error('Error toggling favorite:', error);
        addBotMessage("There was an error saving this property to your favorites. Please try again.");
    });
}

// Show detailed information about a property
function showPropertyDetails(property) {
    let detailsMessage = `<strong>${property.type.toUpperCase()} IN ${property.location.toUpperCase()}</strong><br><br>`;
    detailsMessage += `<strong>Price:</strong> $${property.price.toLocaleString()}<br>`;
    detailsMessage += `<strong>Bedrooms:</strong> ${property.bedrooms}<br>`;
    detailsMessage += `<strong>Bathrooms:</strong> ${property.bathrooms}<br>`;
    detailsMessage += `<strong>Amenities:</strong> ${property.amenities.join(', ')}<br><br>`;
    detailsMessage += `<strong>Description:</strong> ${property.description}<br><br>`;
    detailsMessage += "Would you like to schedule a viewing or get more information about this property?";
    
    addBotMessage(detailsMessage);
}

// Show user's favorite properties
function showFavorites() {
    fetch(`/api/favorites/${chatState.userId}`)
    .then(response => response.json())
    .then(properties => {
        propertyDisplay.innerHTML = '';
        
        if (properties.length === 0) {
            addBotMessage("You don't have any favorite properties yet.");
            return;
        }
        
        addBotMessage(`Here are your favorite properties (${properties.length}):`);
        
        displayPropertyRecommendations(properties);
    })
    .catch(error => {
        console.error('Error fetching favorites:', error);
        addBotMessage("There was an error fetching your favorite properties. Please try again later.");
    });
}

// Event listeners
sendBtn.addEventListener('click', () => {
    const message = userInput.value;
    if (message.trim()) {
        processUserInput(message);
        userInput.value = '';
    }
});

userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const message = userInput.value;
        if (message.trim()) {
            processUserInput(message);
            userInput.value = '';
        }
    }
});

newChatBtn.addEventListener('click', initChat);

favoritesBtn.addEventListener('click', () => {
    showFavorites();
});

feedbackBtn.addEventListener('click', () => {
    feedbackModal.style.display = 'block';
});

closeModal.addEventListener('click', () => {
    feedbackModal.style.display = 'none';
});

// Star rating functionality
stars.forEach(star => {
    star.addEventListener('click', () => {
        const rating = star.getAttribute('data-rating');
        
        // Reset all stars
        stars.forEach(s => s.classList.remove('active'));
        
        // Activate stars up to the clicked one
        for (let i = 0; i < rating; i++) {
            stars[i].classList.add('active');
        }
    });
});

submitFeedback.addEventListener('click', () => {
    const activeStars = document.querySelectorAll('.star.active');
    const rating = activeStars.length;
    const feedbackText = document.getElementById('feedback-text').value;
    
    if (rating === 0 && !feedbackText) {
        alert('Please provide a rating or feedback text.');
        return;
    }
    
    fetch('/api/feedback', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            userId: chatState.userId,
            rating: rating,
            feedback: feedbackText
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            feedbackModal.style.display = 'none';
            document.getElementById('feedback-text').value = '';
            stars.forEach(s => s.classList.remove('active'));
            addBotMessage("Thank you for your feedback! We appreciate your input.");
        }
    })
    .catch(error => {
        console.error('Error submitting feedback:', error);
        alert('There was an error submitting your feedback. Please try again later.');
    });
});

// Close modal when clicking outside of it
window.addEventListener('click', (e) => {
    if (e.target === feedbackModal) {
        feedbackModal.style.display = 'none';
    }
});

// Initialize chat on page load
window.addEventListener('load', initChat);