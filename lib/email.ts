import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export interface EmailOptions {
  to: string
  subject: string
  html: string
}

export async function sendEmail({ to, subject, html }: EmailOptions): Promise<void> {
  try {
    const fromEmail = process.env.FROM_EMAIL || 'noreply@yourdomain.com'
    to = 'zeal.shah.dev@gmail.com'

    await resend.emails.send({
      from: fromEmail,
      to,
      subject,
      html,
    })
  } catch (error) {
    console.error('Failed to send email:', error)
    throw new Error('Failed to send email')
  }
}

export function generateOtpEmailTemplate(otpCode: string, userEmail: string): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Email Verification</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #4f46e5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
        .otp-code { background: #1f2937; color: white; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 3px; border-radius: 6px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
        .button { display: inline-block; background: white; color: #4f46e5; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Email Verification</h1>
        </div>
        <div class="content">
          <h2>Welcome to School Management System!</h2>
          <p>Thank you for registering. To complete your account setup, please verify your email address using the OTP code below:</p>
          
          <div class="otp-code">${otpCode}</div>
          
          <p>This code will expire in 10 minutes for security reasons.</p>
          
          <p>If you didn't create an account, please ignore this email.</p>
          
          <a href="${appUrl}/verify-otp?email=${encodeURIComponent(userEmail)}" class="button">Verify Email</a>
        </div>
        <div class="footer">
          <p>This is an automated message, please do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `
}

export function generateStudentInviteEmailTemplate(
  studentEmail: string,
  password: string,
  teacherName: string
): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Student Account Created</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #059669; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
        .credentials { background: #1f2937; color: white; padding: 20px; border-radius: 6px; margin: 20px 0; }
        .credential-item { margin: 10px 0; }
        .credential-label { font-weight: bold; color: #d1d5db; }
        .credential-value { font-family: monospace; font-size: 16px; background: #374151; padding: 5px 10px; border-radius: 4px; margin-left: 10px; }
        .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .warning { background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 6px; margin: 15px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to School Management System</h1>
        </div>
        <div class="content">
          <h2>Your Student Account Has Been Created</h2>
          <p>Hello! Your teacher <strong>${teacherName}</strong> has created a student account for you in our School Management System.</p>
          
          <div class="credentials">
            <h3 style="margin-top: 0; color: white;">Your Login Credentials</h3>
            <div class="credential-item">
              <span class="credential-label">Email:</span>
              <span class="credential-value">${studentEmail}</span>
            </div>
            <div class="credential-item">
              <span class="credential-label">Password:</span>
              <span class="credential-value">${password}</span>
            </div>
          </div>
          
          <div class="warning">
            <strong>Important:</strong> Please change your password after your first login for security reasons.
          </div>
          
          <p>You can now log in to access your student profile and view your information.</p>
          
          <a href="${appUrl}/login" class="button">Login to Your Account</a>
        </div>
        <div class="footer">
          <p>If you have any questions, please contact your teacher.</p>
          <p>This is an automated message, please do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `
}

export async function sendOtpEmail(email: string, otpCode: string): Promise<void> {
  const html = generateOtpEmailTemplate(otpCode, email)
  
  await sendEmail({
    to: email,
    subject: 'Email Verification - School Management System',
    html,
  })
}

export async function sendStudentInviteEmail(
  studentEmail: string,
  password: string,
  teacherName: string
): Promise<void> {
  const html = generateStudentInviteEmailTemplate(studentEmail, password, teacherName)
  
  await sendEmail({
    to: studentEmail,
    subject: 'Your Student Account - School Management System',
    html,
  })
}