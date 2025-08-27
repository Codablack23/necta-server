/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unused-vars */
import * as nodemailer from "nodemailer"
import Mail from "nodemailer/lib/mailer"
import { ENVIRONMENT } from "src/config/env.config"

export class MailProvider{
    private static transport = nodemailer.createTransport({
        host:ENVIRONMENT.MAILER.HOST,
        port:ENVIRONMENT.MAILER.PORT,
        secure:ENVIRONMENT.MAILER.PORT === 465,
        auth:{
            user:ENVIRONMENT.MAILER.EMAIL,
            pass:ENVIRONMENT.MAILER.PASSWORD
        }
    })
    static async sendMail(options:Omit<Mail.Options,"from" | "sender">){
        const mailInfo = await this.transport.sendMail({
            sender:ENVIRONMENT.MAILER.EMAIL,
            from:ENVIRONMENT.MAILER.EMAIL,
            ...options,
        })
        return mailInfo.messageId
    }
}