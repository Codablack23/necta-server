// src/providers/mail-template.provider.ts

export class MailTemplateProvider {
  // ======================================================
  // Brand Config
  // ======================================================

  private static companyName = 'Necta';

  private static primaryColor = 'rgba(23, 76, 182, 1)';
  private static primaryDark = '#123F96';

  private static logoUrl =
    'https://necta-sable.vercel.app/logo/light-full-logo.png';

  // ======================================================
  // Core Layout Wrapper
  // ======================================================

  private static layout(content: string) {
    return `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta
            name="viewport"
            content="width=device-width, initial-scale=1.0"
          />
          <meta http-equiv="X-UA-Compatible" content="IE=edge" />

          <title>${this.companyName}</title>
        </head>

        <body style="
          margin: 0;
          padding: 0;
          width: 100%;
          background-color: #f4f7fb;
          font-family: Arial, Helvetica, sans-serif;
          color: #1f2937;
        ">

          <!-- Main Wrapper -->
          <table
            role="presentation"
            width="100%"
            cellspacing="0"
            cellpadding="0"
            border="0"
            style="
              width: 100%;
              background-color: #f4f7fb;
              margin: 0;
              padding: 0;
            "
          >
            <tr>
              <td align="center" style="padding: 40px 16px;">

                <!-- Email Container -->
                <table
                  role="presentation"
                  width="620"
                  cellspacing="0"
                  cellpadding="0"
                  border="0"
                  style="
                    width: 100%;
                    max-width: 620px;
                    background-color: #ffffff;
                    border-radius: 18px;
                    overflow: hidden;
                    border: 1px solid #e7ebf2;
                  "
                >

                  <!-- Header -->
                  <tr>
                    <td
                      align="center"
                      style="
                        padding: 32px 30px 26px;
                        background-color: #ffffff;
                      "
                    >
                      <img
                        src="${this.logoUrl}"
                        alt="${this.companyName}"
                        style="
                          display: block;
                          height: 46px;
                          max-width: 220px;
                          width: auto;
                          margin: 0 auto;
                          border: 0;
                          outline: none;
                          text-decoration: none;
                        "
                      />
                    </td>
                  </tr>

                  <!-- Brand Accent -->
                  <tr>
                    <td
                      style="
                        height: 4px;
                        line-height: 4px;
                        font-size: 0;
                        background-color: ${this.primaryColor};
                      "
                    >
                      &nbsp;
                    </td>
                  </tr>

                  <!-- Body -->
                  <tr>
                    <td
                      style="
                        padding: 38px 38px 34px;
                        font-size: 15px;
                        line-height: 1.7;
                        color: #374151;
                      "
                    >
                      ${content}
                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td
                      align="center"
                      style="
                        padding: 24px 30px;
                        background-color: #fafbfc;
                        border-top: 1px solid #edf0f4;
                      "
                    >
                      <p style="
                        margin: 0 0 8px;
                        font-size: 12px;
                        line-height: 18px;
                        color: #8a94a6;
                      ">
                        © ${new Date().getFullYear()} ${this.companyName}.
                        All rights reserved.
                      </p>

                      <p style="
                        margin: 0;
                        font-size: 11px;
                        line-height: 17px;
                        color: #a0a8b5;
                      ">
                        This is an automated email. Please do not reply directly
                        to this message.
                      </p>
                    </td>
                  </tr>

                </table>

                <!-- Bottom Spacing -->
                <div style="height: 20px; line-height: 20px;">
                  &nbsp;
                </div>

              </td>
            </tr>
          </table>

        </body>
      </html>
    `;
  }

  // ======================================================
  // Reusable Components
  // ======================================================

  private static button(label: string, link: string) {
    return `
      <table
        role="presentation"
        cellspacing="0"
        cellpadding="0"
        border="0"
        style="margin-top: 26px;"
      >
        <tr>
          <td
            align="center"
            style="
              border-radius: 10px;
              background-color: ${this.primaryColor};
            "
          >
            <a
              href="${link}"
              target="_blank"
              style="
                display: inline-block;
                padding: 14px 26px;
                border-radius: 10px;
                background-color: ${this.primaryColor};
                color: #ffffff;
                text-decoration: none;
                font-size: 14px;
                line-height: 20px;
                font-weight: 700;
              "
            >
              ${label}
            </a>
          </td>
        </tr>
      </table>
    `;
  }

  private static infoBox(rows: { label: string; value: string }[]) {
    return `
      <div style="
        margin: 24px 0;
        padding: 18px 20px;
        background-color: #f6f8fc;
        border: 1px solid #e7ebf2;
        border-radius: 12px;
      ">
        ${rows
          .map(
            (row, index) => `
              <div style="
                ${
                  index !== rows.length - 1
                    ? 'padding-bottom: 13px; margin-bottom: 13px; border-bottom: 1px solid #e5e9f0;'
                    : ''
                }
              ">
                <p style="
                  margin: 0 0 3px;
                  font-size: 11px;
                  line-height: 16px;
                  color: #8a94a6;
                  text-transform: uppercase;
                  letter-spacing: 0.5px;
                  font-weight: 700;
                ">
                  ${row.label}
                </p>

                <p style="
                  margin: 0;
                  font-size: 14px;
                  line-height: 20px;
                  color: #1f2937;
                  font-weight: 600;
                  word-break: break-word;
                ">
                  ${row.value}
                </p>
              </div>
            `,
          )
          .join('')}
      </div>
    `;
  }

  private static heading(title: string, subtitle?: string) {
    return `
      <div style="margin-bottom: 24px;">
        <h1 style="
          margin: 0 0 8px;
          font-size: 24px;
          line-height: 32px;
          color: #172033;
          font-weight: 700;
          letter-spacing: -0.3px;
        ">
          ${title}
        </h1>

        ${
          subtitle
            ? `
              <p style="
                margin: 0;
                font-size: 14px;
                line-height: 21px;
                color: #7b8494;
              ">
                ${subtitle}
              </p>
            `
            : ''
        }
      </div>
    `;
  }

  private static greeting(firstname?: string) {
    return `
      <p style="
        margin: 0 0 16px;
        font-size: 15px;
        line-height: 24px;
        color: #374151;
      ">
        Hi${firstname ? ` ${firstname}` : ''},
      </p>
    `;
  }

  private static signature() {
    return `
      <p style="
        margin: 30px 0 0;
        font-size: 14px;
        line-height: 22px;
        color: #667085;
      ">
        Regards,<br />
        <strong style="color: #1f2937;">
          The ${this.companyName} Team
        </strong>
      </p>
    `;
  }

  private static alertBox(
    message: string,
    type: 'warning' | 'info' = 'warning',
  ) {
    const background = type === 'warning' ? '#fff8ed' : '#eef5ff';

    const border = type === 'warning' ? '#f7d9a4' : '#cfe0ff';

    const text = type === 'warning' ? '#9a6700' : '#174cb6';

    const icon = type === 'warning' ? '⚠️' : 'ℹ️';

    return `
      <div style="
        margin: 24px 0;
        padding: 14px 16px;
        background-color: ${background};
        border: 1px solid ${border};
        border-radius: 10px;
      ">
        <p style="
          margin: 0;
          font-size: 13px;
          line-height: 20px;
          color: ${text};
          font-weight: 600;
        ">
          ${icon}&nbsp; ${message}
        </p>
      </div>
    `;
  }

  // ======================================================
  // Welcome Admin Email
  // ======================================================

  /**
   * Welcome Email for Newly Created Admin
   * Sends temporary password + forces password change on login
   */
  static welcomeAdmin(data: {
    firstname?: string;
    email: string;
    temporaryPassword: string;
    loginUrl: string;
  }) {
    const { firstname, email, temporaryPassword, loginUrl } = data;

    const body = `
      ${this.heading(
        `Welcome${firstname ? `, ${firstname}` : ''}! 🎉`,
        `Your administrator account is ready.`,
      )}

      ${this.greeting(firstname)}

      <p style="
        margin: 0 0 18px;
        font-size: 15px;
        line-height: 24px;
        color: #374151;
      ">
        You have been successfully added as an
        <strong style="color: #172033;">Administrator</strong>
        on the
        <strong style="color: ${this.primaryColor};">
          ${this.companyName}
        </strong>
        platform.
      </p>

      <p style="
        margin: 0;
        font-size: 15px;
        line-height: 24px;
        color: #374151;
      ">
        Use the temporary credentials below to access your account.
      </p>

      ${this.infoBox([
        { label: 'Email Address', value: email },
        { label: 'Temporary Password', value: temporaryPassword },
      ])}

      ${this.alertBox(
        'For your security, you must change your password immediately after your first login.',
        'warning',
      )}

      ${this.button('Login to Dashboard', loginUrl)}

      <p style="
        margin: 26px 0 0;
        font-size: 13px;
        line-height: 21px;
        color: #7b8494;
      ">
        If you did not expect this invitation, you can safely ignore this
        email or contact our support team.
      </p>

      ${this.signature()}
    `;

    return this.layout(body);
  }

  // ======================================================
  // OTP Verification Email
  // ======================================================

  /**
   * OTP Verification Email
   * Used for login, password reset, email verification, etc.
   */
  static otpVerification(data: {
    firstname?: string;
    otp: string;
    purpose?: string;
    expiryMinutes?: number;
  }) {
    const {
      firstname,
      otp,
      purpose = 'verification',
      expiryMinutes = 10,
    } = data;

    const formattedPurpose = purpose.charAt(0).toUpperCase() + purpose.slice(1);

    const body = `
      ${this.heading(
        `${formattedPurpose} Code`,
        `Use this one-time code to continue.`,
      )}

      ${this.greeting(firstname)}

      <p style="
        margin: 0;
        font-size: 15px;
        line-height: 24px;
        color: #374151;
      ">
        Use the verification code below to complete your
        <strong>${purpose}</strong> process on
        <strong style="color: ${this.primaryColor};">
          ${this.companyName}
        </strong>.
      </p>

      <!-- OTP -->
      <div style="
        margin: 28px 0 12px;
        padding: 22px 20px;
        text-align: center;
        background-color: #f5f8ff;
        border: 1px solid #dce7fb;
        border-radius: 14px;
      ">
        <p style="
          margin: 0 0 8px;
          font-size: 11px;
          line-height: 16px;
          color: #7b8494;
          text-transform: uppercase;
          letter-spacing: 1px;
          font-weight: 700;
        ">
          One-Time Password
        </p>

        <p style="
          margin: 0;
          font-size: 30px;
          line-height: 38px;
          letter-spacing: 8px;
          font-weight: 800;
          color: ${this.primaryColor};
        ">
          ${otp}
        </p>
      </div>

      <p style="
        margin: 0;
        text-align: center;
        font-size: 12px;
        line-height: 20px;
        color: #7b8494;
      ">
        This code expires in
        <strong style="color: #374151;">
          ${expiryMinutes} minutes
        </strong>.
      </p>

      ${this.alertBox(
        'If you did not request this code, please ignore this email and secure your account if necessary.',
        'warning',
      )}

      ${this.signature()}
    `;

    return this.layout(body);
  }

  // ======================================================
  // Generic Notification Email
  // ======================================================

  /**
   * Generic Notification Email
   * Used for system notifications and important account updates.
   */
  static notification(data: {
    firstname?: string;
    title: string;
    message: string;
    actionLabel?: string;
    actionUrl?: string;
    details?: { label: string; value: string }[];
  }) {
    const { firstname, title, message, actionLabel, actionUrl, details } = data;

    const body = `
      ${this.heading(title)}

      ${this.greeting(firstname)}

      <p style="
        margin: 0;
        font-size: 15px;
        line-height: 25px;
        color: #374151;
      ">
        ${message}
      </p>

      ${details?.length ? this.infoBox(details) : ''}

      ${actionLabel && actionUrl ? this.button(actionLabel, actionUrl) : ''}

      <p style="
        margin: 28px 0 0;
        font-size: 13px;
        line-height: 21px;
        color: #7b8494;
      ">
        If you have any questions or need assistance,
        please contact our support team.
      </p>

      ${this.signature()}
    `;

    return this.layout(body);
  }

  // ======================================================
  // Future Templates
  // ======================================================

  // static passwordReset() {}
  // static emailVerification() {}
  // static accountSuspended() {}
  // static paymentSuccessful() {}
  // static paymentFailed() {}
}
