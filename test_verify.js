const axios = require('axios');

async function test() {
  try {
    const loginRes = await axios.post('http://localhost:8080/api/auth/login', {
      email: 'donor@foodrescue.com',
      password: 'donor123'
    });
    const token = loginRes.data.token;
    
    // Get donations
    const res = await axios.get('http://localhost:8080/api/donations/my', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const donation = res.data.find(d => d.status === 'PICKUP_ASSIGNED' || d.status === 'AVAILABLE');
    if (!donation) {
      console.log('No donations to verify');
      return;
    }
    
    console.log(`Verifying pickup for donation ${donation.id}...`);
    const verifyRes = await axios.post(`http://localhost:8080/api/pickups/donation/${donation.id}/verify-pickup`, 
      { rfidTagId: 'VOL-1234' },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    console.log('Success:', verifyRes.data);
  } catch (err) {
    console.log('Error:', err.response ? err.response.data : err.message);
  }
}
test();
