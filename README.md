# Evil Eye Remedy Backend 🧿

> Backend service powering the **Evil Eye Remedy** spiritual healing platform – Secure APIs, authentication, payments, messaging, and database management.

[![Node.js](https://img.shields.io/badge/Node.js-18.0-green.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.19-black.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-6.0-47A248.svg)](https://www.mongodb.com/)
[![Mongoose](https://img.shields.io/badge/Mongoose-8.3-red.svg)](https://mongoosejs.com/)
[![Stripe](https://img.shields.io/badge/Stripe-15.4-blue.svg)](https://stripe.com/)
[![Twilio](https://img.shields.io/badge/Twilio-5.0-red.svg)](https://www.twilio.com/)
[![SendGrid](https://img.shields.io/badge/SendGrid-8.1-blue.svg)](https://sendgrid.com/)

---

## 📋 Table of Contents

- [About](#about)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [Available Scripts](#available-scripts)
- [API Endpoints](#api-endpoints)
- [Payment & Messaging](#payment--messaging)
- [Security](#security)
- [Testing](#testing)
- [Deployment](#deployment)
- [License](#license)
- [Team](#team)

---

## 🎯 About

The **Evil Eye Remedy Backend** is the secure and scalable foundation of the Evil Eye Remedy platform ([evileyeremedy.com](https://evileyeremedy.com/)).  
It manages user authentication, service bookings, secure payments, notifications, and integrations with external services such as Stripe, Twilio, and SendGrid.

Built with **Node.js**, **Express**, and **MongoDB**, the backend provides REST APIs for the frontend application and handles all sensitive operations like authentication, billing, and communication.

---

## ✨ Features

### Core Services
- 🔐 **Authentication & Authorization** (JWT-based secure sessions)
- 👤 **User Management** (registration, login, profile, password reset)
- 📅 **Booking System** (consultations, remedies, protection rituals)
- 💳 **Payment Processing** with Stripe
- 📩 **Email Notifications** via SendGrid
- 📱 **SMS Notifications** via Twilio
- 📡 **RSS Feed Integration** for spiritual content
- 🛡 **Validation & Security** (input validation, encryption, rate limiting)

### Admin Features
- 📊 Manage users, services, and bookings
- 💼 Monitor transactions & payment history
- 📝 Content syndication with RSS parser
- ⚙️ Configuration with environment-based variables

---

## 🛠️ Tech Stack

- **Runtime**: [Node.js](https://nodejs.org/) v18+
- **Framework**: [Express](https://expressjs.com/) v4.19
- **Database**: [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/) v8
- **Authentication**: [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) v9
- **Password Security**: [bcrypt](https://github.com/kelektiv/node.bcrypt.js) v5
- **Payments**: [Stripe](https://stripe.com/) v15
- **Messaging**: [Twilio](https://www.twilio.com/) v5, [SendGrid](https://sendgrid.com/) v8
- **Validation**: [express-validator](https://express-validator.github.io/) v7
- **RSS Parsing**: [rss-parser](https://www.npmjs.com/package/rss-parser) v3
- **Utilities**: [uuid](https://github.com/uuidjs/uuid), [dotenv](https://github.com/motdotla/dotenv)

---

## 📋 Prerequisites

- **Node.js**: ≥ 18.x
- **MongoDB**: Running locally or hosted (e.g., MongoDB Atlas)
- **Stripe Account**: For payment processing
- **Twilio Account**: For SMS messaging
- **SendGrid Account**: For email notifications
- **Git**: Latest version

---

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Airly-Studio/evileye-backend.git
   cd evileye-backend

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Configure all required environment variables (see [Environment Configuration](#environment-configuration)).

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🏃 Running the Application

### Development Mode

```bash
# Start development server with hot reload
npm run dev

# Access at http://localhost:3000
```

Features in development mode:
- Hot module replacement for instant updates
- Redux DevTools integration for state debugging
- Detailed error messages and stack traces
- Source maps for easier debugging


## 🏗️ Project Structure

```
├── server.js             # Application entry point
├── config/               # Configurations (DB, keys)
├── models/               # Mongoose models (User, Booking, Service, Payment)
├── routes/               # Express routes
│   ├── auth.js           # Authentication APIs
│   ├── users.js          # User management
│   ├── services.js       # Spiritual services
│   ├── bookings.js       # Booking system
│   ├── payments.js       # Stripe integration
│   └── rss.js            # RSS feed routes
├── controllers/          # Business logic
├── middleware/           # Authentication & validation
├── utils/                # Helpers (validators, email, sms)
├── .env                  # Environment variables
├── package.json          # Dependencies
└── README.md             # Documentation

```

## 📄 License

This project is proprietary software. All rights reserved.

**© 2024 Evil Eye Remedy.**

This software and its documentation are proprietary and protected by copyright law. Unauthorized copying, distribution, or modification is strictly prohibited.

## 👥 Team

**Developed by Airly Studio**

- **[Taraqul Islam Rony](https://github.com/TIRony)** - *Full Stack Engineer*
- **[Shams Shahriar Bhuiyan](https://github.com/Shams000)** - *Developer*

## 🙏 Acknowledgments

- Next.js team for the powerful React framework
- Stripe for secure and reliable payment processing
- Redux Toolkit team for simplified state management
- Framer Motion for beautiful, spiritual animations
- Tailwind CSS for utility-first styling approach
- Sharp for optimized image processing
- RSS Parser community for content syndication
- Ancient spiritual traditions and wisdom keepers
- Mental health and spiritual wellness advocates
- Open source community for foundational tools


## 📞 Support & Contact

- **Website**: [Evil Eye Remedy](https://evileyeremedy.com/)
- **Company**: [Airly Studio](https://airlystudio.com)
- **Email**: hello@airlystudio.com

For technical support, API documentation, security concerns, or HIPAA compliance questions, contact our development team.

---

⚡ **Secure, Scalable, Engineered by Airly Studio**
