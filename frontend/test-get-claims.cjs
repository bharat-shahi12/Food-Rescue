const axios = require('axios');

async function run() {
  try {
    const loginRes = await axios.post('http://localhost:8080/api/auth/login', {
      email: "donor@foodrescue.com",
      password: "password123"
    });
    const token = loginRes.data.token;
    
    const claimsRes = await axios.get('http://localhost:8080/api/claims/donation/3', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log(JSON.stringify(claimsRes.data, null, 2));
  } catch (error) {
    console.error("Error:", error.response?.data || error.message);
  }
}
run();
