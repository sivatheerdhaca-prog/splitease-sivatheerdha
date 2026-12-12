# SplitEasy 💜

### Share expenses, not headaches!

SplitEasy is a MERN stack expense-sharing application designed to help friends, roommates, and groups manage shared expenses easily. It allows users to add group members, record expenses, track individual balances, and view settlement suggestions.

## Features

- Create expense groups
- Add and remove group members
- Add shared expenses
- Edit and delete expenses
- Store people and expenses in MongoDB
- Fetch data through REST API endpoints
- Data persists after page refresh
- Calculate total group spending
- Calculate equal expense shares
- View individual balances
- Get automatic settlement suggestions
- Display expense dates
- Responsive user interface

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
- CORS
- dotenv

## Project Structure

```text
splitease/
│
├── client/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── models/
│   │   ├── Person.js
│   │   └── Expense.js
│   ├── routes/
│   │   ├── people.js
│   │   └── expenses.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── .gitignore
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/sivatheerdhaca-prog/splitease-sivatheerdha.git
cd splitease
```

### 2. Set up the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder using `.env.example` as a reference.

Add your MongoDB connection string and port:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start the backend:

```bash
npm run dev
```

The backend runs at `http://localhost:5000`.

### 3. Set up the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the localhost URL displayed in the terminal.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/people` | Retrieve all people |
| POST | `/api/people` | Add a person |
| DELETE | `/api/people/:id` | Delete a person and their expenses |
| GET | `/api/expenses` | Retrieve all expenses |
| POST | `/api/expenses` | Add an expense |
| PUT | `/api/expenses/:id` | Update an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |

## Production Build

From the `client` directory:

```bash
npm run build
```

The production files will be generated in the `client/dist` directory.

## Developer

**Siva Theerdha C.A.**

GitHub: https://github.com/sivatheerdhaca-prog

## Project

SplitEasy – CodGen MERN Full Stack Development Internship