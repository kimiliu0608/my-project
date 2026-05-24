import { Request, Response } from "express";
import { logActivity } from "../utils/activity";
import { inngest } from "../inngest";

export const sendTestEmail = async (req: Request, res: Response) => {
  try {
    const { subject, content, role } = req.body;
    // Implementation for sending email
    await logActivity((req as any).user._id, "Sent emails to" + role);

    await inngest.send({
      name: "email/send-custom",
      data: { subject, content, role },
    });
    res.status(200).json({ message: "Test email sent successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error sending test email" });
  }
};
