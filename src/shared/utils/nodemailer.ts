import { InternalServerErrorException } from "@nestjs/common"
import nodemailer from "nodemailer"

export const EmailSender = async (otp: string, email: string) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.PASS_KEY
    }
  })

  try {
    await transporter.sendMail({
      subject: "Lesson",
      from: process.env.EMAIL_USER,
      to: email,
      html: `<h1>${otp}</h1>`
    })
  } catch(error) {
    throw new InternalServerErrorException((error as Error).message)
  }
}
