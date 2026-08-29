const axios = require('axios');

async function run() {
  try {
    // 1. Register NGO
    let token;
    try {
      const regRes = await axios.post('http://localhost:8080/api/auth/register', {
        name: "Test NGO",
        email: "testngo@foodrescue.com",
        password: "password123",
        role: "RECIPIENT",
        phone: "1234567890"
      });
      console.log("Registered NGO");
    } catch(e) {
      console.log("NGO already registered or error:", e.response?.data || e.message);
    }
    
    // 2. Login NGO
    const loginRes = await axios.post('http://localhost:8080/api/auth/login', {
      email: "testngo@foodrescue.com",
      password: "password123"
    });
    token = loginRes.data.token;
    console.log("Logged in NGO");
    
    // 3. Claim donation
    const claimRes = await axios.post('http://localhost:8080/api/claims/donation/3', {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log("Claimed donation:", claimRes.data.id);
  } catch (error) {
    console.error("Error:", error.response?.data || error.message);
  }
}
run();
