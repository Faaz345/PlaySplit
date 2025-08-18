const axios = require('axios');

// Wait for 5 seconds for backend to start
setTimeout(async () => {
  try {
    // Test basic server connectivity
    console.log('Testing server connectivity...');
    const healthCheck = await axios.get('http://localhost:5000/api/matches');
    console.log('✅ Server is running, got response:', healthCheck.status);
    
    // Test match creation without auth (should get 401)
    console.log('\nTesting match creation without auth...');
    try {
      const noAuthResponse = await axios.post('http://localhost:5000/api/matches', {
        title: 'Test Match',
        venue: { name: 'Test Ground', address: 'Test Address' },
        dateTime: new Date().toISOString(),
        maxPlayers: 22,
        costPerPlayer: 200,
        totalCost: 4400,
        duration: 90,
        turfType: 'full'
      });
    } catch (error) {
      console.log('Expected 401 error:', error.response?.status, error.response?.data?.message);
    }
    
    // Test with malformed data (should get validation error)
    console.log('\nTesting with malformed data...');
    try {
      const malformedResponse = await axios.post('http://localhost:5000/api/matches', {
        // Missing required fields
        title: '',
        maxPlayers: 'invalid'
      });
    } catch (error) {
      console.log('Expected validation error:', error.response?.status, error.response?.data);
    }
    
    // Test server logs endpoint to see specific errors
    console.log('\nTesting root endpoint...');
    try {
      const rootResponse = await axios.get('http://localhost:5000/');
      console.log('Root endpoint response:', rootResponse.status, rootResponse.data);
    } catch (error) {
      console.log('Root endpoint error:', error.response?.status, error.response?.data);
    }
    
  } catch (error) {
    console.error('❌ Server test failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('Backend server is not running on port 5000');
    }
  }
}, 5000);
