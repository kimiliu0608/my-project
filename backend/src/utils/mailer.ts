import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.NODEMAILER_EMAIL,
    pass: process.env.NODEMAILER_PASSWORD,
  },
});

export const sendReportCardEmail = async (
  email: string,
  studentName: string,
  reportData: any,
) => {
  const loginLink = `${process.env.CLIENT_URL}/dashboard`;

  // Determine color based on pass/fail (Optional visual touch)
  const scoreColor = reportData.averageScore >= 50 ? "#16a34a" : "#dc2626"; // Green or Red

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Report Card</title>
      <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f3f4f6; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05); margin-top: 20px; margin-bottom: 20px; border: #16a34a 1px solid; }
        .header { background-color: #006239; padding: 30px 20px; text-align: center; }
        .header h1 { color: #ffffff; margin: 0; font-size: 24px; font-weight: 600; letter-spacing: 0.5px; }
        .content { padding: 30px 40px; color: #333333; }
        .greeting { font-size: 18px; margin-bottom: 20px; }
        .info-text { font-size: 16px; line-height: 1.5; color: #4b5563; margin-bottom: 25px; }
        
        /* Stats Grid */
        .stats-container { width: 100%; border-spacing: 0; border-collapse: separate; margin-bottom: 30px; }
        .stat-box { background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; text-align: center; width: 48%; }
        .stat-label { font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #6b7280; margin-bottom: 5px; font-weight: 600; }
        .stat-value { font-size: 28px; font-weight: 700; color: #111827; }
        .stat-spacer { width: 4%; } /* Gap between boxes */

        .cta-container { text-align: center; margin-top: 10px; margin-bottom: 20px; color: #ffffff}
        .button { background-color: #16a34a; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block; font-size: 16px; transition: background-color 0.2s; }
        .button:hover { background-color: #006239; }
        
        .footer { background-color: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e5e7eb; }
        .footer a { color: #006239; text-decoration: none; }
      </style>
    </head>
    <body>
      <div class="container">
        <!-- Header -->
        <div class="header">
          <h1>Academic Report Available</h1>
        </div>

        <!-- Content -->
        <div class="content">
          <p class="greeting">Hello <strong>${studentName}</strong>,</p>
          <p class="info-text">
            Your academic performance report for <strong>${reportData.term}</strong> has been finalized and is now available for review.
          </p>

          <!-- Stats Cards Table Layout for Email Compatibility -->
          <table class="stats-container">
            <tr>
              <td class="stat-box">
                <div class="stat-label">Average Score</div>
                <div class="stat-value" style="color: ${scoreColor}">${reportData.averageScore}%</div>
              </td>
              <td class="stat-spacer"></td>
              <td class="stat-box">
                <div class="stat-label">Total Points</div>
                <div class="stat-value">${reportData.totalScore}</div>
              </td>
            </tr>
          </table>

          <!-- CTA Button -->
          <div class="cta-container">
            <a href="${loginLink}" class="button">View Full Report Card</a>
          </div>
          
          <p style="text-align: center; font-size: 13px; color: #6b7280; margin-top: 20px;">
            Log in to your dashboard to see subject-wise breakdown and teacher remarks.
          </p>
        </div>

        <!-- Footer -->
        <div class="footer">
          <p>This is an automated message from the School Management System.</p>
          <p>&copy; ${new Date().getFullYear()} Edunexus. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  try {
    await transporter.sendMail({
      from: `Edunexus ${process.env.NODEMAILER_EMAIL}`,
      to: email,
      subject: `📋 Report Card Released: ${reportData.term}`,
      html: html,
    });
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

export const sendCustomEmail = async (
  to: string,
  subject: string,
  content: string,
) => {
  try {
    // Current year for the footer
    const year = new Date().getFullYear();

    // Professional HTML Template
    const template = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${subject}</title>
        <style>
          body { margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f3f4f6; }
          .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; margin-top: 40px; margin-bottom: 40px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); border: #16a34a 1px solid; }
          .header { background-color: #16a34a; padding: 24px; text-align: center; }
          .header h1 { color: #ffffff; margin: 0; font-size: 24px; letter-spacing: 1px; font-weight: 600; }
          .content { padding: 40px 30px; color: #374151; font-size: 16px; line-height: 1.6; }
          /* This ensures line breaks from the textarea are respected */
          .message-body { white-space: pre-wrap; } 
          .footer { background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb; }
          .footer p { margin: 5px 0; color: #9ca3af; font-size: 12px; }
          .footer a { color: #16a34a; text-decoration: none; }
        </style>
      </head>
      <body>
        <div class="container">
          <!-- Header -->
          <div class="header">
            <h1>Edunexus</h1>
          </div>

          <!-- Main Content -->
          <div class="content">
            <div class="message-body">${content}</div>
          </div>

          <!-- Footer -->
          <div class="footer">
            <p>You received this email because you are a registered member of Edunexus.</p>
            <p>&copy; ${year} Edunexus School System. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    await transporter.sendMail({
      from: `"Edunexus Admin" <${process.env.NODEMAILER_EMAIL}>`, // Formatting the sender name nicely
      to,
      subject,
      html: template, // Send the template, not just the raw content
    });

    console.log(`Custom email sent to ${to}`);
  } catch (error) {
    console.log("Error sending custom email:", error);
  }
};
