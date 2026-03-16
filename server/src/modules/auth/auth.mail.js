/**
 * @fileoverview AuthMail Service
 *
 * This file contains the AuthMail class responsible for sending authentication-related emails.
 * It has been refactored to separate email templates from the business logic,
 * making it cleaner, more maintainable, and easier to update the email designs.
 *
 * The email templates have been visually enhanced with SVGs, improved layouts,
 * and modern styling for a more professional and engaging user experience.
 */

const EmailService = require("../../service/mail.service");

// --- Template Functions ---
// In a real application, you would typically load these from separate .html files
// using a function like `fs.readFileSync`.

/**
 * Generates the HTML for the user registration/activation email.
 * @param {object} data - The data to inject into the template.
 * @param {string} data.name - The user's name.
 * @param {string} data.activationLink - The account activation URL.
 * @returns {string} The complete HTML email string.
 */
const getRegistrationTemplate = ({ name, activationLink }) => `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>🎉 Welcome to Our Platform!</title>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap');
      body {
        margin: 0;
        padding: 0;
        background-color: #f4f7fa;
        font-family: 'Poppins', sans-serif;
        color: #333;
      }
      .container {
        max-width: 600px;
        margin: 20px auto;
        background-color: #ffffff;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 10px 30px -15px rgba(0,0,0,0.1);
        border: 1px solid #e2e8f0;
      }
      .header {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: #ffffff;
        padding: 40px 20px;
        text-align: center;
      }
      .header h1 {
        margin: 0;
        font-size: 28px;
        font-weight: 700;
        letter-spacing: 0.5px;
      }
      .wave-separator {
        width: 100%;
        height: 50px;
        background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 320'%3e%3cpath fill='%23ffffff' fill-opacity='1' d='M0,160L48,176C96,192,192,224,288,213.3C384,203,480,149,576,138.7C672,128,768,160,864,186.7C960,213,1056,235,1152,218.7C1248,203,1344,149,1392,122.7L1440,96L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z'%3e%3c/path%3e%3c/svg%3e");
        background-repeat: no-repeat;
        background-size: cover;
        margin-top: -1px;
      }
      .content {
        padding: 10px 40px 40px;
        text-align: center;
      }
      .content p {
        font-size: 16px;
        line-height: 1.7;
        color: #4a5568;
      }
      .button {
        display: inline-block;
        padding: 15px 35px;
        margin: 30px 0;
        background: linear-gradient(135deg, #f687b3 0%, #f6ad55 100%);
        color: #ffffff !important;
        text-decoration: none;
        border-radius: 50px;
        font-weight: 600;
        font-size: 16px;
        box-shadow: 0 4px 15px rgba(246, 173, 85, 0.4);
        transition: all 0.3s ease;
      }
      .button:hover {
        transform: translateY(-3px);
        box-shadow: 0 6px 20px rgba(246, 173, 85, 0.6);
      }
      .expiry-note {
        font-size: 13px;
        color: #718096;
        margin-top: 20px;
      }
      .footer {
        padding: 25px;
        text-align: center;
        font-size: 12px;
        color: #a0aec0;
        background-color: #f4f7fa;
      }
      .footer a {
        color: #a0aec0;
        text-decoration: underline;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>Welcome Aboard, ${name}!</h1>
      </div>
      <div class="wave-separator"></div>
      <div class="content">
        <p>We're thrilled to have you join our community! Just one more step to get you started.</p>
        <p>Please click the button below to activate your account:</p>
        <a href="${activationLink}" class="button">ACTIVATE YOUR ACCOUNT</a>
        <p class="expiry-note">This link is valid for the next 24 hours. <br> If you didn't request this, you can safely ignore this email.</p>
      </div>
      <div class="footer">
        <p>© ${new Date().getFullYear()} Awesome Platform. All rights reserved.</p>
        <p>1234 Company Address, City, Country</p>
        <p><a href="#">Privacy Policy</a> &bull; <a href="#">Unsubscribe</a></p>
      </div>
    </div>
  </body>
  </html>
`;

/**
 * Generates the HTML for the successful activation email.
 * @param {object} data - The data to inject into the template.
 * @param {string} data.name - The user's name.
 * @param {string} data.loginLink - The platform login URL.
 * @returns {string} The complete HTML email string.
 */
const getActivationSuccessTemplate = ({ name, loginLink }) => `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>🎊 Your Account Is Ready!</title>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap');
      body {
        margin: 0;
        padding: 0;
        background-color: #f4f7fa;
        font-family: 'Poppins', sans-serif;
        color: #333;
      }
      .container {
        max-width: 600px;
        margin: 20px auto;
        background-color: #ffffff;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 10px 30px -15px rgba(0,0,0,0.1);
        border: 1px solid #e2e8f0;
      }
      .header {
        background: linear-gradient(135deg, #48bb78 0%, #38b2ac 100%);
        color: #ffffff;
        padding: 40px 20px;
        text-align: center;
      }
      .header h1 {
        margin: 0;
        font-size: 28px;
        font-weight: 700;
      }
      .header p {
          margin: 5px 0 0;
          opacity: 0.9;
      }
      .wave-separator {
        width: 100%;
        height: 50px;
        background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 320'%3e%3cpath fill='%23ffffff' fill-opacity='1' d='M0,160L48,176C96,192,192,224,288,213.3C384,203,480,149,576,138.7C672,128,768,160,864,186.7C960,213,1056,235,1152,218.7C1248,203,1344,149,1392,122.7L1440,96L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z'%3e%3c/path%3e%3c/svg%3e");
        background-repeat: no-repeat;
        background-size: cover;
        margin-top: -1px;
      }
      .content {
        padding: 10px 40px 40px;
      }
      .content p {
        font-size: 16px;
        line-height: 1.7;
        color: #4a5568;
        text-align: center;
      }
      .button-wrapper {
        text-align: center;
      }
      .button {
        display: inline-block;
        padding: 15px 35px;
        margin: 25px 0;
        background: linear-gradient(135deg, #68d391 0%, #4299e1 100%);
        color: #ffffff !important;
        text-decoration: none;
        border-radius: 50px;
        font-weight: 600;
        font-size: 16px;
        box-shadow: 0 4px 15px rgba(104, 211, 145, 0.4);
        transition: all 0.3s ease;
      }
      .button:hover {
        transform: translateY(-3px);
        box-shadow: 0 6px 20px rgba(104, 211, 145, 0.6);
      }
      .features-heading {
        text-align: center;
        font-size: 20px;
        font-weight: 600;
        color: #2d3748;
        margin: 40px 0 20px;
      }
      .feature {
        display: flex;
        align-items: center;
        margin-bottom: 15px;
        background-color: #ebf8ff;
        padding: 15px;
        border-radius: 10px;
      }
      .feature-icon {
        width: 40px;
        height: 40px;
        margin-right: 20px;
        flex-shrink: 0;
      }
      .feature-text strong {
        font-size: 16px;
        color: #2d3748;
        display: block;
        margin-bottom: 3px;
      }
      .feature-text span {
        font-size: 14px;
        color: #4a5568;
        line-height: 1.5;
      }
      .footer {
        padding: 25px;
        text-align: center;
        font-size: 12px;
        color: #a0aec0;
        background-color: #f4f7fa;
      }
      .footer a {
        color: #a0aec0;
        text-decoration: underline;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>🎉 Congratulations, ${name}!</h1>
        <p>Your account is now fully activated.</p>
      </div>
      <div class="wave-separator"></div>
      <div class="content">
        <p>You're all set to dive in and explore everything our platform has to offer!</p>
        <div class="button-wrapper">
          <a href="${loginLink}" class="button">START EXPLORING</a>
        </div>
        <h3 class="features-heading">Here's a glimpse of what you can do:</h3>
        
        <div class="feature">
          <img src="data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%234299e1' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' class='feather feather-user'%3e%3cpath d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'%3e%3c/path%3e%3ccircle cx='12' cy='7' r='4'%3e%3c/circle%3e%3c/svg%3e" alt="Profile" class="feature-icon">
          <div class="feature-text">
            <strong>Complete Your Profile</strong>
            <span>Add a photo and tell us more about yourself to personalize your experience.</span>
          </div>
        </div>

        <div class="feature">
          <img src="data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%234299e1' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' class='feather feather-compass'%3e%3ccircle cx='12' cy='12' r='10'%3e%3c/circle%3e%3cpolygon points='16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76'%3e%3c/polygon%3e%3c/svg%3e" alt="Discover" class="feature-icon">
          <div class="feature-text">
            <strong>Discover Features</strong>
            <span>Take a tour and explore all the powerful tools and features we've built for you.</span>
          </div>
        </div>

        <div class="feature">
          <img src="data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%234299e1' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' class='feather feather-users'%3e%3cpath d='M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2'%3e%3c/path%3e%3ccircle cx='9' cy='7' r='4'%3e%3c/circle%3e%3cpath d='M23 21v-2a4 4 0 0 0-3-3.87'%3e%3c/path%3e%3cpath d='M16 3.13a4 4 0 0 1 0 7.75'%3e%3c/path%3e%3c/svg%3e" alt="Connect" class="feature-icon">
          <div class="feature-text">
            <strong>Connect With Others</strong>
            <span>Join the community, build your network, and start collaborating with others.</span>
          </div>
        </div>

        <p style="margin-top: 30px;">Happy exploring! <br> – The Team at Awesome Platform</p>
      </div>
      <div class="footer">
        <p>© ${new Date().getFullYear()} Awesome Platform. All rights reserved.</p>
        <p>1234 Company Address, City, Country</p>
      </div>
    </div>
  </body>
  </html>
`;


// --- Main AuthMail Class ---

class AuthMail {
  constructor(mailSvc = null) {
    // If a mail service instance is provided, use it. Otherwise, create a new one.
    this.svc = mailSvc || new EmailService();
  }

  /**
   * Sends a registration email to a new user with an activation link.
   * @param {object} user - The user object.
   * @param {string} user.email - The recipient's email address.
   * @param {string} user.name - The user's name for personalization.
   * @param {string} user.activationToken - The token for the activation link.
   */
  async notifyUserRegistration(user) {
    const activationLink = `${process.env.FRONTEND_URL}/activate?token=${user.activationToken}`;


    const message = getRegistrationTemplate({
      name: user.name,
      activationLink,
    });

    try {
      await this.svc.sendEmail({
        to: user.email,
        sub: "🌟 Welcome! Please Activate Your Account",
        message
      });
      console.log(`✅ Activation email sent successfully to ${user.email}`);
    } catch (error) {
      console.error(`❌ Failed to send activation email to ${user.email}:`, error);
      // Depending on your application's needs, you might want to re-throw the error
      // or handle it gracefully.
    }
  }

  /**
   * Notifies a user that their account has been successfully activated.
   * @param {object} user - The user object.
   * @param {string} user.email - The recipient's email address.
   * @param {string} user.name - The user's name for personalization.
   */
  async notifyActivationSuccess(user) {
    const loginLink = `${process.env.FRONTEND_URL}/login`;

    const message = getActivationSuccessTemplate({
      name: user.name,
      loginLink,
    });

    try {
      await this.svc.sendEmail({
        to: user.email,
        sub: "🎊 Your Account Is Ready - Let's Get Started!",
        message
      });
      console.log(`✅ Activation success email sent to ${user.email}`);
    } catch (error) {
      console.error(`❌ Failed to send activation success email to ${user.email}:`, error);
      // Propagate the error to be handled by the calling function.
      throw error;
    }
  }
}

// Export a single instance of the class
module.exports = new AuthMail();
