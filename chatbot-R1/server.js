const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

// Initialize express app
const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Sample property data
const properties = [
  {
    id: 1,
    type: 'apartment',
    location: 'Downtown',
    price: 250000,
    bedrooms: 2,
    bathrooms: 1,
    amenities: ['gym', 'pool', 'parking'],
    image: 'apartment1.jpg',
    description: 'Modern apartment in the heart of downtown with great views.'
  },
  {
    id: 2,
    type: 'house',
    location: 'Suburbs',
    price: 450000,
    bedrooms: 4,
    bathrooms: 2.5,
    amenities: ['garden', 'garage', 'patio'],
    image: 'house1.jpg',
    description: 'Spacious family home in a quiet suburban neighborhood.'
  },
  {
    id: 3,
    type: 'condo',
    location: 'Beachfront',
    price: 350000,
    bedrooms: 3,
    bathrooms: 2,
    amenities: ['beach access', 'balcony', 'security'],
    image: 'condo1.jpg',
    description: 'Beautiful condo with direct beach access and ocean views.'
  },
  {
    id: 4,
    type: 'apartment',
    location: 'Midtown',
    price: 200000,
    bedrooms: 1,
    bathrooms: 1,
    amenities: ['laundry', 'rooftop', 'pet friendly'],
    image: 'apartment2.jpg',
    description: 'Cozy apartment perfect for singles or couples in vibrant midtown.'
  },
  {
    id: 5,
    type: 'house',
    location: 'Countryside',
    price: 550000,
    bedrooms: 5,
    bathrooms: 3,
    amenities: ['large yard', 'pool', 'fireplace'],
    image: 'house2.jpg',
    description: 'Luxurious countryside home with plenty of space and privacy.'
  }
];

// User favorites storage (in-memory for demo)
const userFavorites = {};

// API endpoint to get property recommendations based on preferences
app.post('/api/recommendations', (req, res) => {
  const { 
    location, 
    minPrice, 
    maxPrice, 
    propertyType, 
    bedrooms, 
    amenities 
  } = req.body;
  
  let recommendations = [...properties];
  
  // Filter by location if provided
  if (location) {
    recommendations = recommendations.filter(property => 
      property.location.toLowerCase().includes(location.toLowerCase())
    );
  }
  
  // Filter by price range if provided
  if (minPrice) {
    recommendations = recommendations.filter(property => property.price >= minPrice);
  }
  if (maxPrice) {
    recommendations = recommendations.filter(property => property.price <= maxPrice);
  }
  
  // Filter by property type if provided
  if (propertyType) {
    recommendations = recommendations.filter(property => 
      property.type.toLowerCase() === propertyType.toLowerCase()
    );
  }
  
  // Filter by number of bedrooms if provided
  if (bedrooms) {
    recommendations = recommendations.filter(property => property.bedrooms >= bedrooms);
  }
  
  // Filter by amenities if provided
  if (amenities && amenities.length > 0) {
    recommendations = recommendations.filter(property => 
      amenities.every(amenity => 
        property.amenities.includes(amenity.toLowerCase())
      )
    );
  }
  
  res.json(recommendations);
});

// API endpoint to save a property to favorites
app.post('/api/favorites', (req, res) => {
  const { userId, propertyId } = req.body;
  
  if (!userId || !propertyId) {
    return res.status(400).json({ error: 'User ID and Property ID are required' });
  }
  
  if (!userFavorites[userId]) {
    userFavorites[userId] = [];
  }
  
  if (!userFavorites[userId].includes(propertyId)) {
    userFavorites[userId].push(propertyId);
  }
  
  res.json({ success: true, favorites: userFavorites[userId] });
});

// API endpoint to get user favorites
app.get('/api/favorites/:userId', (req, res) => {
  const { userId } = req.params;
  
  if (!userFavorites[userId]) {
    return res.json([]);
  }
  
  const favoriteProperties = properties.filter(property => 
    userFavorites[userId].includes(property.id)
  );
  
  res.json(favoriteProperties);
});

// API endpoint to submit feedback
app.post('/api/feedback', (req, res) => {
  const { userId, feedback, rating } = req.body;
  
  // In a real application, this would be saved to a database
  console.log(`Feedback from user ${userId}: ${feedback} (Rating: ${rating})`);
  
  res.json({ success: true });
});

// Serve the main HTML file for any other route
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});