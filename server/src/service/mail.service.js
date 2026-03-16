const nodemailer = require("nodemailer");
const { SMTPConfig } = require("../config/config");

class EmailService {
    #transport;
    
    constructor() {
        try {
            this.#transport = nodemailer.createTransport({
    service: SMTPConfig.provider, // Should be 'gmail'
    auth: {
        user: SMTPConfig.user,
        pass: SMTPConfig.password,
    }
});
           
            console.log("SMTP Transport created successfully");
        } catch (exception) {
            console.log("**********Error Connecting SMTP Server*******");
            throw {
                code: 500,
                message: "SMTP connection error",
                status: "error"
            };
        }
    }

    sendEmail = async ({ to, sub, message, attachments = null, cc = null, bcc = null }) => {
    try {
        const mailBody = {
            from: SMTPConfig.from,
            to: to,
            subject: sub,
            html: message,
        };

        if (cc) mailBody.cc = cc;
        if (bcc) mailBody.bcc = bcc;
        if (attachments) mailBody.attachments = attachments;

        const result = await this.#transport.sendMail(mailBody);
        console.log("Email sent: ", result.messageId);
        return {
            success: true,
            messageId: result.messageId,
        };
    } catch (error) {
        console.error("Error sending email: ", error);
        throw {
            code: 500,
            message: "Failed to send email",
            status: "error",
            details: error.message,
        };
    }
};

}

module.exports = EmailService;
