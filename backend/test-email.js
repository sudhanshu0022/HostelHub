import dotenv from 'dotenv'
import sendEmail from './src/utils/sendEmail.js'

dotenv.config()

const test = async () => {
  try {
    console.log('📡 Attempting to send test email to ankitsudhanshu10@gmail.com...')
    await sendEmail({
      email: 'ankitsudhanshu10@gmail.com',
      subject: 'HostelHub - SMTP Test Email',
      message: 'This is a test email from HostelHub confirming your Gmail SMTP settings are working!'
    })
    console.log('🎉 Email sent successfully!')
  } catch (error) {
    console.error('❌ Failed to send email:', error)
  }
}

test()
