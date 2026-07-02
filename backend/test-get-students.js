import axios from 'axios'

const run = async () => {
  try {
    console.log('🔑 Logging in as warden (amit@hostelhub.com)...')
    const loginRes = await axios.post('http://localhost:5000/api/v1/auth/login', {
      email: 'amit@hostelhub.com',
      password: 'password123'
    })

    const token = loginRes.data.accessToken
    console.log('✅ Logged in successfully. Token received.')

    console.log('📡 Requesting GET /api/v1/student...')
    const studentRes = await axios.get('http://localhost:5000/api/v1/student', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    console.log('🎉 Response status:', studentRes.status)
    console.log('📦 Response data:', JSON.stringify(studentRes.data, null, 2))

  } catch (error) {
    if (error.response) {
      console.error(`❌ Request failed with status ${error.response.status}:`, error.response.data)
    } else {
      console.error('❌ Request failed:', error.message)
    }
  }
}

run()
