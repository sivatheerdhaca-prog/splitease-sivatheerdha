# SplitEasy 💜

### Share expenses, not headaches!

SplitEasy is a MERN stack expense-sharing application designed to help friends, roommates, and groups manage shared expenses easily.

Users can register, log in, create expense groups, record shared expenses, track individual balances, and view automatic settlement suggestions.

## Features

### Authentication
- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Protected API routes
- User-specific group access

### Group Management
- Create expense groups
- Add 2–6 group members
- View groups created by the logged-in user
- Delete groups and their associated expenses
- Restrict access to groups based on ownership

### Expense Management
- Add shared expenses to groups
- Edit and delete expenses
- Validate expense amounts and group members
- Store expense dates
- Persist data using MongoDB Atlas

### Expense Calculation
- Calculate total group spending
- Calculate equal expense shares
- View individual balances
- Generate automatic settlement suggestions

### User Interface
- Responsive React interface
- Login and registration screens
- Group-based expense management
- Real-time balance updates after expense changes

## Technologies Used

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

**Backend**
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- REST API
- JWT (jsonwebtoken)
- bcryptjs
- CORS
- dotenv

## Project Structure

```text
splitease/
│
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── api.js
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Group.js
│   │   └── Expense.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── groups.js
│   ├── .env.example
│   ├── server.js
│   └── package.json
│
└── .gitignore
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/sivatheerdhaca-prog/splitease-sivatheerdha.git
cd splitease-sivatheerdha
```

### 2. Set up the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory using `.env.example` as a reference.

Configure the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Replace the placeholder values with your own MongoDB connection string and a secure JWT secret.

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 3. Set up the frontend

Open another terminal from the project root:

```bash
cd client
npm install
npm run dev
```

Open the localhost URL displayed in the terminal.

## API Endpoints

All API endpoints are prefixed with `/api`.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Log in an existing user |
| GET | `/auth/me` | Get the authenticated user's details |

### Groups

| Method | Endpoint | Description |
|---|---|---|
| GET | `/groups` | Retrieve the logged-in user's groups |
| POST | `/groups` | Create a new group |
| DELETE | `/groups/:id` | Delete an owned group and its expenses |

### Group Expenses

| Method | Endpoint | Description |
|---|---|---|
| GET | `/groups/:id/expenses` | Retrieve expenses for a group |
| POST | `/groups/:id/expenses` | Add an expense to a group |
| PUT | `/groups/:id/expenses/:expenseId` | Update an expense |
| DELETE | `/groups/:id/expenses/:expenseId` | Delete an expense |

**Authentication:** Protected endpoints require a valid JWT access token in the Authorization header using the Bearer scheme.

## Production Build

From the `client` directory:

```bash
npm run build
```

The production-ready files will be generated in the `client/dist` directory.

## Security Notes

- Passwords are hashed before being stored.
- JWT tokens are used to authenticate users.
- Group and expense operations verify group ownership.
- Environment variables containing credentials must not be committed to Git.
- Use `.env.example` as a template and keep your actual `.env` file private.

## Developer

**Siva Theerdha C.A.**

GitHub: https://github.com/sivatheerdhaca-prog

## Project

**SplitEasy – CodGen MERN Full Stack Development Internship**
