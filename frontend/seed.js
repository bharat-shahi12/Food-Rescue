import axios from 'axios';

const API_URL = 'http://localhost:8080/api';

async function seedData() {
  console.log('🌱 Starting database seeding...');

  try {
    // 1. Register Donor
    console.log('Registering Donor...');
    await axios.post(`${API_URL}/auth/register`, {
      name: 'Ramesh Restaurant',
      email: 'donor@example.com',
      password: 'password123',
      phone: '1234567890',
      address: '123 Food Street, Delhi',
      role: 'DONOR'
    });

    // 2. Register NGO
    console.log('Registering NGO...');
    await axios.post(`${API_URL}/auth/register`, {
      name: 'Happy Kids NGO',
      email: 'ngo@example.com',
      password: 'password123',
      phone: '0987654321',
      address: '456 Charity Lane, Delhi',
      role: 'RECIPIENT'
    });

    // 3. Register Volunteer
    console.log('Registering Volunteer...');
    await axios.post(`${API_URL}/auth/register`, {
      name: 'Rahul Delivery',
      email: 'volunteer@example.com',
      password: 'password123',
      phone: '5555555555',
      address: '789 Hero Ave, Delhi',
      role: 'VOLUNTEER'
    });

    console.log('✅ Seeding complete! You can now log in with the following accounts:');
    console.log('-------------------------------------------');
    console.log('Donor:     donor@example.com / password123');
    console.log('NGO:       ngo@example.com / password123');
    console.log('Volunteer: volunteer@example.com / password123');
    console.log('-------------------------------------------');

  } catch (error) {
    console.error('❌ Failed to seed data:', error.response ? error.response.data : error.message);
  }
}

seedData();
