/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unused-vars */
// import * as nodemailer from "nodemailer"
import Mail from "nodemailer/lib/mailer"
import { ENVIRONMENT } from "src/config/env.config"
import { SendMailClient } from "zeptomail"

// export class MailProvider{
//     private static transport = nodemailer.createTransport({
//         host:ENVIRONMENT.MAILER.HOST,
//         port:ENVIRONMENT.MAILER.PORT,
//         secure:ENVIRONMENT.MAILER.PORT === 465,
//         auth:{
//             user:ENVIRONMENT.MAILER.EMAIL,
//             pass:ENVIRONMENT.MAILER.PASSWORD
//         }
//     })
//     static async sendMail(options:Omit<Mail.Options,"from" | "sender">){
//         const mailInfo = await this.transport.sendMail({
//             sender:ENVIRONMENT.MAILER.EMAIL,
//             from:ENVIRONMENT.MAILER.EMAIL,
//             ...options,
//         })
//         return mailInfo.messageId
//     }
//}
export class MailProvider {
    private static url = "api.zeptomail.com/";
    private static token = ENVIRONMENT.SECRETS.ZOHO_TOKEN
    private static zeptoClient = new SendMailClient({
        url: this.url,
        token: this.token
    })

    static async sendMail(options: Omit<Mail.Options, "from" | "sender">) {

        try {
            await this.zeptoClient.sendMail({
                "from":
                {
                    "address": "noreply@codablackthecreator.com.ng",
                    "name": "noreply"
                },
                "to":
                    [
                        {
                            "email_address":
                            {
                                "address": options.to,
                                "name": options.to
                            }
                        }
                    ],
                "subject": options.subject,
                "htmlbody": options.html,
            })
        } catch (error) {
            console.log({...error})
        }
    }
}