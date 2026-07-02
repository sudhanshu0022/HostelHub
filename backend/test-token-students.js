import axios from 'axios'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

dotenv.config()

const run = async () => {
  const wardenId = '6a43df055bbc7f6ee041e2f2' // From inspect-db logs
  const token = jwt.sign({ id: wardenId }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: '1h'
  })

  console.log(`Generated Token: ${token}`)

  try {
    console.log('📡 Requesting GET /api/v1/student using signed token...')
    const studentRes = await axios.get('http://localhost:5001/api/v1/student', {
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
