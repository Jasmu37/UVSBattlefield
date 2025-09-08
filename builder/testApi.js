const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testAPI() {
    try {
        console.log('🧪 Testing UVS Cards API...\n');

        // Test health endpoint
        console.log('1. Testing health endpoint...');
        const healthResponse = await axios.get(`${BASE_URL}/api/health`);
        console.log('✅ Health check passed:', healthResponse.data);
        console.log('');

        // Test root endpoint
        console.log('2. Testing root endpoint...');
        const rootResponse = await axios.get(`${BASE_URL}/`);
        console.log('✅ Root endpoint working:', rootResponse.data.message);
        console.log('');

        // Test cards endpoint
        console.log('3. Testing cards endpoint...');
        const cardsResponse = await axios.get(`${BASE_URL}/api/cards`);
        console.log(`✅ Cards endpoint working: ${cardsResponse.data.count} cards returned`);
        console.log('');

        // Show sample card data
        if (cardsResponse.data.cards && cardsResponse.data.cards.length > 0) {
            console.log('📋 Sample card data:');
            const sampleCard = cardsResponse.data.cards[0];
            console.log(`   Name: ${sampleCard.name}`);
            console.log(`   Type: ${sampleCard.type}`);
            console.log(`   Image URL: ${sampleCard.image_url}`);
            console.log(`   Text: ${sampleCard.text ? sampleCard.text.substring(0, 100) + '...' : 'No text'}`);
        }

        console.log('\n🎉 All API tests passed!');

    } catch (error) {
        console.error('❌ API test failed:', error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
        }
    }
}

// Run the test
testAPI();
