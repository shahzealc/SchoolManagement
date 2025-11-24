const { Resend } = require('resend');

const resend = new Resend('re_CWRXuZ3y_NgaUr7tu3soyiqvLoJpEcs7c'); 

async function testEmail() {
  try {
    const result = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: 'zeal.shah.dev@gmail.com', 
      subject: 'Test Email',
      html: '<h1>Test Email</h1><p>If you receive this, Resend is working!</p>',
    });

    console.log('Email sent successfully:', result);
  } catch (error) {
    console.error('Email failed:', error);
  }
}

testEmail();