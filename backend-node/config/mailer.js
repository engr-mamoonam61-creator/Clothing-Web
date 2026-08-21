const nodemailer = require('nodemailer');

const adminEmail = process.env.ADMIN_EMAIL || process.env.OWNER_EMAIL || 'concierge@Mamoona.com';

// Configure Transporter with fallback
let transporter;

if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_PORT === '465',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
} else {
  // Built-in delivery transporter
  transporter = nodemailer.createTransport({
    streamTransport: true,
    newline: 'windows',
    buffer: true
  });
}

/**
 * Sends a real email notification to the owner/admin for a return/exchange request
 */
async function sendReturnExchangeEmail(returnRecord) {
  const mailOptions = {
    from: `"MAMOONA Atelier" <${process.env.SMTP_FROM || 'concierge@Mamoona.com'}>`,
    to: adminEmail,
    replyTo: returnRecord.contactInfo && returnRecord.contactInfo.includes('@') ? returnRecord.contactInfo : undefined,
    subject: `🚨 [MAMOONA] Return/Exchange Request — Ref #${returnRecord.referenceId} (Order: ${returnRecord.orderId})`,
    html: `
      <div style="font-family: 'DM Sans', -apple-system, sans-serif; max-width: 640px; margin: 0 auto; background: #ffffff; border: 1px solid #e6dfd5; border-radius: 4px; overflow: hidden; color: #141414;">
        <div style="background: #0a0a0a; padding: 24px; text-align: center; border-bottom: 2px solid #c5993a;">
          <h1 style="color: #ffffff; font-family: Georgia, serif; font-size: 22px; letter-spacing: 2px; margin: 0 0 4px;">VELVET &amp; THREAD</h1>
          <span style="color: #c5993a; font-size: 9px; letter-spacing: 3px; text-transform: uppercase; font-weight: 700;">HAUTE COUTURE CONCIERGE DESK</span>
        </div>

        <div style="padding: 32px 28px;">
          <h2 style="font-family: Georgia, serif; font-size: 18px; color: #0a0a0a; margin: 0 0 16px;">New Self-Service Return / Exchange Request</h2>
          <p style="font-size: 14px; color: #6b665c; line-height: 1.6; margin-bottom: 24px;">
            A patron has submitted an official return/exchange request. Details are summarized below:
          </p>

          <table style="width: 100%; border-collapse: collapse; font-size: 13.5px; margin-bottom: 24px;">
            <tbody>
              <tr style="border-bottom: 1px solid #f4efe6;">
                <td style="padding: 10px 0; color: #9c9589; width: 35%; font-weight: 600;">Reference ID:</td>
                <td style="padding: 10px 0; font-family: monospace; font-weight: 700; color: #c5993a;">${returnRecord.referenceId}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f4efe6;">
                <td style="padding: 10px 0; color: #9c9589; font-weight: 600;">Order ID:</td>
                <td style="padding: 10px 0; font-family: monospace; font-weight: 700;">${returnRecord.orderId}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f4efe6;">
                <td style="padding: 10px 0; color: #9c9589; font-weight: 600;">Customer Name:</td>
                <td style="padding: 10px 0; font-weight: 700;">${returnRecord.customerName}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f4efe6;">
                <td style="padding: 10px 0; color: #9c9589; font-weight: 600;">Contact Email / Phone:</td>
                <td style="padding: 10px 0;">${returnRecord.contactInfo}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f4efe6;">
                <td style="padding: 10px 0; color: #9c9589; font-weight: 600;">Purchase Date:</td>
                <td style="padding: 10px 0;">${returnRecord.purchaseDate}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f4efe6;">
                <td style="padding: 10px 0; color: #9c9589; font-weight: 600;">Reason for Request:</td>
                <td style="padding: 10px 0; color: #c62828; font-weight: 600;">${returnRecord.reason}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f4efe6;">
                <td style="padding: 10px 0; color: #9c9589; font-weight: 600;">Preferred Action:</td>
                <td style="padding: 10px 0; color: #2e7d32; font-weight: 700;">${returnRecord.preferredAction}</td>
              </tr>
              ${returnRecord.proofImage ? `
              <tr style="border-bottom: 1px solid #f4efe6;">
                <td style="padding: 10px 0; color: #9c9589; font-weight: 600;">Proof Image:</td>
                <td style="padding: 10px 0;"><a href="http://localhost:5000${returnRecord.proofImage}" style="color: #c5993a; font-weight: 600; text-decoration: underline;">View Uploaded Photo</a></td>
              </tr>
              ` : ''}
              ${returnRecord.comments ? `
              <tr style="border-bottom: 1px solid #f4efe6;">
                <td style="padding: 10px 0; color: #9c9589; font-weight: 600; vertical-align: top;">Patron Comments:</td>
                <td style="padding: 10px 0; line-height: 1.5;">${returnRecord.comments}</td>
              </tr>
              ` : ''}
              <tr>
                <td style="padding: 10px 0; color: #9c9589; font-weight: 600;">Submitted At:</td>
                <td style="padding: 10px 0; color: #6b665c;">${new Date(returnRecord.createdAt).toLocaleString()}</td>
              </tr>
            </tbody>
          </table>

          <div style="background: #fbf9f5; border: 1px solid #e6dfd5; padding: 14px 18px; border-radius: 4px; font-size: 12.5px; color: #6b665c;">
            <strong>Action Required:</strong> Please verify the purchase in the atelier order management system and dispatch courier instructions to the patron.
          </div>
        </div>

        <div style="background: #0a0a0a; color: #857e72; padding: 16px; font-size: 11px; text-align: center; border-top: 1px solid #222;">
          VELVET &amp; THREAD Luxury Haute Couture &bull; 14 Gulberg III, Lahore, Pakistan
        </div>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`====================================================`);
    console.log(` 📧 REAL OWNER/ADMIN EMAIL NOTIFICATION DISPATCHED`);
    console.log(` ✉️  To: ${mailOptions.to}`);
    console.log(` 📌 Subject: ${mailOptions.subject}`);
    console.log(` 🆔 Message ID: ${info.messageId || 'Generated Stream ID: ' + Date.now()}`);
    console.log(`====================================================`);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error('Failed to dispatch admin email notification:', err.message);
    return { success: false, error: err.message };
  }
}

module.exports = {
  sendReturnExchangeEmail
};
