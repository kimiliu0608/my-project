## Backend Installation (Bun)

This project uses **Bun** as the package manager for the backend.

### 1️⃣ Install Backend Dependencies

From the **backend/** directory, run:

```bash
bun add @ai-sdk/google ai bcryptjs cookie-parser cors dotenv express helmet inngest jsonwebtoken mongoose morgan
```

### 2️⃣ Install Backend Dev Dependencies

```bash
bun add -D @types/bcryptjs @types/cookie-parser @types/cors @types/express @types/jsonwebtoken @types/morgan @types/node nodemon ts-node  inngest-cli
```

---

## Environment Variables

Create a `.env` file inside the **backend/** folder:

```env
PORT=5000
STAGE=development
CLIENT_URL=http://localhost:5173

# Database
MONGO_URL=your_mongodb_connection_string

# Authentication
JWT_SECRET=your_jwt_secret_key

# AI
GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key

# Email (Nodemailer)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
```

---

## Running the Backend

```bash
bun run dev
```

Backend will be available at:

```
http://localhost:5000
```

---

## Project Structure

```bash
root/
│
├── backend/     # Express, MongoDB, Auth, Inngest, Emails
└── frontend/    # React (Vite), Tailwind CSS, shadcn/ui
```

---

## Nodemailer (Gmail App Password Setup)

EduNexus sends emails using **Nodemailer + Gmail App Passwords**.

### Step 1: Enable 2-Step Verification

- Google Account → Security
- Enable **2-Step Verification**

### Step 2: Create App Password

- Security → App passwords
- App: **Mail**
- Device: **Other**
- Generate password

### Step 3: Add to `.env`

```env
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

### Step 4: Transport Example

```ts
import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});
```

---

## Background Jobs (Inngest)

Inngest is used for:

- Exam processing
- Report card generation
- Email delivery

To run Inngest locally:

```bash
bunx inngest-cli dev
```

---

## Notes

- MongoDB must be running (local or Atlas)
- Gemini AI is required for AI features
- Never commit `.env` files to version control
