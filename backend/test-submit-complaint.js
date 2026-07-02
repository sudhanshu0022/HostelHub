import axios from 'axios'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

dotenv.config()

const run = async () => {
  const studentUserId = '6a43d8635bbc7f6ee041e2dc' // aman
  const token = jwt.sign({ id: studentUserId }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: '1h'
  })

  try {
    console.log('📡 Submitting POST /api/v1/complaints using aman token...')
    const res = await axios.post('http://localhost:5000/api/v1/complaints', {
      category: 'plumbing',
      title: 'Water leakage',
      description: 'Water is leaking from toilet flush',
      severity: 'medium'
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
