import nodemailer from 'nodemailer'

const sendEmail = async (options) => {
  const smtpPort = Number(process.env.SMTP_PORT) || 2525
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
    port: smtpPort,
    secure: smtpPort === 465, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER || 'mock_user',
      pass: process.env.SMTP_PASS || 'mock_pass'
    }
  })

  const message = {
    from: `${process.env.SMTP_FROM_NAME || 'HostelHub'} <${process.env.SMTP_FROM_EMAIL || 'noreply@hostelhub.com'}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html
  }

  const info = await transporter.sendMail(message)
  console.log(`Email message sent: ${info.messageId}`)
  return info
}

export default sendEmail
