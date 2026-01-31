// src/providers/mail-template.provider.ts

export class MailTemplateProvider {
  // ======================================================
  // Brand Config
  // ======================================================

  private static companyName = 'Nectere';
  private static primaryColor = 'rgba(23, 76, 182, 1)';

  // ✅ Replace with your real hosted logo URL
  private static logoUrl = 'https://nectere-admin.vercel.app/logo.png';

  // ======================================================
  // Core Layout Wrapper
  // ======================================================

  private static layout(content: string) {
    return `
      <div style="
        font-family: Arial, sans-serif;
        background-color: #f5f7fb;
        padding: 45px 0;
      ">
        <div style="
          max-width: 620px;
          margin: auto;
          background: #ffffff;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0px 6px 20px rgba(0,0,0,0.08);
        ">

          <!-- Header -->
          <div style="
            background: ${this.primaryColor};
            padding: 28px;
            text-align: center;
          ">

            <!-- Logo -->
            <img
              src="${this.logoUrl}"
              alt="${this.companyName} Logo"
              style="
                height: 48px;
                margin-bottom: 10px;
                object-fit: contain;
              "
            />

            <!-- Company Name -->
            <div style="
              color: white;
              font-size: 18px;
              font-weight: 700;
              letter-spacing: 0.5px;
            ">
              ${this.companyName}
            </div>
          </div>

          <!-- Body -->
          <div style="
            padding: 35px;
            font-size: 15px;
            color: #222;
            line-height: 1.7;
          ">
            ${content}
          </div>

          <!-- Footer -->
          <div style="
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #777;
            border-top: 1px solid #eee;
          ">
            © ${new Date().getFullYear()} ${this.companyName}. All rights reserved.
          </div>

        </div>
      </div>
    `;
  }

  // ======================================================
  // Reusable Components
  // ======================================================

  private static button(label: string, link: string) {
    return `
      <a href="${link}" style="
        display: inline-block;
        margin-top: 22px;
        padding: 13px 24px;
        background: ${this.primaryColor};
        color: white;
        text-decoration: none;
        border-radius: 10px;
        font-weight: 700;
        font-size: 14px;
      ">
        ${label}
      </a>
    `;
  }

  private static infoBox(rows: { label: string; value: string }[]) {
    return `
      <div style="
        background: #f4f6fb;
        padding: 16px;
        border-radius: 12px;
        margin: 18px 0;
        font-size: 14px;
      ">
        ${rows
          .map(
            (row) => `
              <p style="margin: 6px 0;">
                <strong>${row.label}:</strong> ${row.value}
              </p>
            `,
          )
          .join('')}
      </div>
    `;
  }

  // ======================================================
  // ✅ TEMPLATE METHODS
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
      <h2 style="margin: 0 0 12px 0;">
        Welcome${firstname ? `, ${firstname}` : ''} 🎉
      </h2>

      <p>
        You have been successfully added as an
        <strong>Administrator</strong> on the
        <strong>${this.companyName}</strong> platform.
      </p>

      <p>
        Below are your temporary login credentials:
      </p>

      ${this.infoBox([
        { label: 'Email', value: email },
        { label: 'Temporary Password', value: temporaryPassword },
      ])}

      <p style="
        color: #d40000;
        font-weight: bold;
        margin-top: 15px;
      ">
        ⚠️ Important: You must change your password immediately after your first login.
      </p>

      ${this.button('Login to Dashboard', loginUrl)}

      <p style="margin-top: 28px;">
        If you did not expect this invitation, please ignore this email or contact support.
      </p>

      <p style="margin-top: 18px;">
        Regards,<br/>
        <strong>The ${this.companyName} Team</strong>
      </p>
    `;

    return this.layout(body);
  }

  // ======================================================
  // Future Templates (Add Later)
  // ======================================================

  // static passwordReset() {}
  // static otpVerification() {}
  // static adminSuspended() {}
}
