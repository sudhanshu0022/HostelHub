import axios from 'axios'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

dotenv.config()

const run = async () => {
  const wardenUserId = '6a43df055bbc7f6ee041e2f2' // warden user _id
  const token = jwt.sign({ id: wardenUserId }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: '1h'
  })

  try {
    console.log('📡 Submitting POST /api/v1/notices using warden token...')
    const res = await axios.post('http://localhost:5000/api/v1/notices', {
      title: 'Water Supply Shutdown',
      content: 'Water supply will be shut down on Wing B tomorrow morning.',
      important: true
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    console.log('🎉 Response status:', res.status)
    console.log('📦 Response data:', JSON.stringify(res.data, null, 2))

  } catch (error) {
    if (error.response) {
      console.error(`❌ Request failed with status ${error.response.status}:`, error.response.data)
    } else {
      console.error('❌ Request failed:', error.message)
    }
  }
}

run()
