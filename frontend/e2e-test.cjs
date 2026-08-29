const axios = require('axios');
const assert = require('assert');

const API_BASE = 'http://localhost:8080/api';

async function run() {
    console.log('--- Starting FoodRescue E2E Verification ---');
    try {
        // 1. Register Users
        const donorData = { name: 'Donor User', email: 'donor' + Date.now() + '@test.com', password: 'password', role: 'DONOR', phone: '1234567890' };
        const recipientData = { name: 'Recipient User', email: 'recipient' + Date.now() + '@test.com', password: 'password', role: 'RECIPIENT', phone: '0987654321' };
        const volunteerData = { name: 'Volunteer User', email: 'volunteer' + Date.now() + '@test.com', password: 'password', role: 'VOLUNTEER', phone: '1122334455' };

        console.log('Registering users...');
        await axios.post(`${API_BASE}/auth/register`, donorData);
        await axios.post(`${API_BASE}/auth/register`, recipientData);
        await axios.post(`${API_BASE}/auth/register`, volunteerData);

        // 2. Login
        console.log('Logging in...');
        const donorToken = (await axios.post(`${API_BASE}/auth/login`, { email: donorData.email, password: donorData.password })).data.token;
        const recipientToken = (await axios.post(`${API_BASE}/auth/login`, { email: recipientData.email, password: recipientData.password })).data.token;
        const volunteerToken = (await axios.post(`${API_BASE}/auth/login`, { email: volunteerData.email, password: volunteerData.password })).data.token;

        const dConfig = { headers: { Authorization: `Bearer ${donorToken}` } };
        const rConfig = { headers: { Authorization: `Bearer ${recipientToken}` } };
        const vConfig = { headers: { Authorization: `Bearer ${volunteerToken}` } };

        // 3. Create Donation
        console.log('Creating donation...');
        const donationResp = await axios.post(`${API_BASE}/donations`, {
            title: 'Test Food',
            description: 'Fresh vegetables',
            category: 'VEGETABLES',
            quantity: 10.0,
            unit: 'kg',
            expiryDate: new Date(Date.now() + 86400000).toISOString(),
            pickupStartTime: new Date(Date.now() + 3600000).toISOString(),
            pickupEndTime: new Date(Date.now() + 7200000).toISOString(),
            pickupAddress: '123 Main St',
            latitude: 12.34,
            longitude: 56.78
        }, dConfig);
        const donationId = donationResp.data.id;
        assert.strictEqual(donationResp.data.status, 'AVAILABLE', 'Donation should be AVAILABLE');

        // 4. Claim Donation
        console.log('Recipient claiming donation...');
        const claimResp = await axios.post(`${API_BASE}/claims/donation/${donationId}`, {}, rConfig);
        const claimId = claimResp.data.id;
        assert.strictEqual(claimResp.data.status, 'PENDING', 'Claim should be PENDING');

        // 5. Donor Approves Claim
        console.log('Donor approving claim...');
        await axios.put(`${API_BASE}/claims/${claimId}/approve`, {}, dConfig);
        
        const approvedDonation = await axios.get(`${API_BASE}/donations/${donationId}`, dConfig);
        assert.strictEqual(approvedDonation.data.status, 'RESERVED', 'Donation should be RESERVED after approval');

        // 6. Volunteer Accepts Task
        console.log('Volunteer fetching and accepting task...');
        const availableTasks = await axios.get(`${API_BASE}/pickups/available`, vConfig);
        const task = availableTasks.data.find(t => t.donation.id === donationId);
        assert.ok(task, 'Task should be available');
        const taskId = task.id;

        await axios.post(`${API_BASE}/pickups/${taskId}/accept`, {}, vConfig);
        const acceptedDonation = await axios.get(`${API_BASE}/donations/${donationId}`, vConfig);
        assert.strictEqual(acceptedDonation.data.status, 'PICKUP_ASSIGNED', 'Donation should be PICKUP_ASSIGNED');

        // 7. Volunteer Collects Food
        console.log('Volunteer collecting food...');
        await axios.put(`${API_BASE}/pickups/${taskId}/collect`, {}, vConfig);
        const collectedDonation = await axios.get(`${API_BASE}/donations/${donationId}`, vConfig);
        assert.strictEqual(collectedDonation.data.status, 'COLLECTED', 'Donation should be COLLECTED');

        // 8. Volunteer Delivers Food
        console.log('Volunteer delivering food...');
        await axios.put(`${API_BASE}/pickups/${taskId}/deliver`, {}, vConfig);
        const deliveredDonation = await axios.get(`${API_BASE}/donations/${donationId}`, vConfig);
        assert.strictEqual(deliveredDonation.data.status, 'DROPPED_OFF', 'Donation should be DROPPED_OFF');

        // 9. Recipient Confirms Receipt
        console.log('Recipient confirming receipt...');
        await axios.put(`${API_BASE}/claims/${claimId}/confirm-receipt`, {}, rConfig);
        const finalizedDonation = await axios.get(`${API_BASE}/donations/${donationId}`, rConfig);
        assert.strictEqual(finalizedDonation.data.status, 'DELIVERED', 'Donation should be finally DELIVERED');

        console.log('\\n✅ ALL E2E WORKFLOW TESTS PASSED SUCCESSFULLY!');
        process.exit(0);

    } catch (e) {
        console.error('\\n❌ TEST FAILED:');
        if (e.response) {
            console.error(e.response.status, e.response.data);
        } else {
            console.error(e.message);
        }
        process.exit(1);
    }
}

run();
