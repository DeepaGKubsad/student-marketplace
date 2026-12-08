# CampusMart – Student-to-Student Marketplace

## About the Project

CampusMart is a student-to-student marketplace developed as an engineering mini-project.

It provides a platform where students can buy and sell used academic and non-academic products such as textbooks, calculators, electronics, lab equipment, and other student essentials.

The main aim of CampusMart is to encourage product reuse and help students find useful products at affordable prices.

## Technologies Used

### Frontend
- React.js
- HTML
- CSS
- JavaScript
- Vite

### Backend
- Node.js
- Express.js

### Database
- MongoDB Atlas

### Other Tools
- Git and GitHub
- Visual Studio Code

## Features

### Student Features
- Student registration and login.
- Email OTP verification.
- Forgot password and password reset using OTP.
- View available products.
- Add new products with images.
- Enter product details, price, category, and condition.
- View personal product listings.
- Edit and delete listed products.
- Mark products as sold.
- View seller contact details.

### Admin Features
- Admin login.
- View registered students.
- Remove students.
- View and remove product listings.

## Project Structure

```text
student-marketplace/
│
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── uploads/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## How to Run the Project

### Prerequisites

Install the following before running the project:

- Node.js
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/DeepaGKubsad/student-marketplace
```

Open the downloaded project folder in VS Code.

### 2. Install Backend Dependencies

Open a terminal:

```bash
cd server
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` folder.

Add the required environment variables using the same variable names as the backend code.

Configure your own:
- MongoDB connection string
- JWT secret
- Email credentials required for OTP functionality

**Important:** Never upload or share your `.env` file or secret credentials on GitHub.

### 4. Start the Backend

Inside the `server` folder, run:

```bash
node server.js
```

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

### 6. Start the Frontend

Inside the `client` folder, run:

```bash
npm run dev
```

### 7. Open the Application

Open the following URL in your browser:

```text
http://localhost:5173
```

CampusMart should now be running!

## Important Notes

- Make sure MongoDB Atlas is properly configured.
- Use your own environment variables.
- If using a shared MongoDB Atlas database, ensure the required network access and database permissions are configured.
- Do not upload `node_modules` or `.env` files to GitHub.

## Project Purpose

CampusMart aims to make student buying and selling easier, more affordable, and environmentally friendly by promoting the reuse of useful products.

---

**Developed as an Engineering Mini-Project.**