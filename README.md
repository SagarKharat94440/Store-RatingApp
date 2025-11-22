# Store Rating App

A full-stack web application that allows users to submit ratings for stores. Features role-based access control with three user types: System Administrators, Normal Users, and Store Owners.

## 📋 Features Overview

### System Administrator
- Add new stores, normal users, and admin users
- View dashboard with statistics:
  - Total number of users
  - Total number of stores
  - Total number of submitted ratings
- View and manage all users with details (Name, Email, Address, Role)
- View all stores with ratings (Name, Email, Address, Rating)
- Apply filters on listings (Name, Email, Address, Role)
- Sort data in ascending/descending order
- View store owner ratings when applicable
- Update password
- Logout functionality

### Normal User
- Sign up and log in to the platform
- Update password after login
- View list of all registered stores
- Search for stores by Name and Address
- View store information:
  - Store Name
  - Address
  - Overall Rating
  - User's submitted rating (if any)
- Submit ratings (1-5 stars) for stores
- Modify previously submitted ratings
- View personal rating history
- Logout functionality

### Store Owner
- Log in to the platform
- Update password after login
- View dashboard with:
  - List of users who rated their store
  - Average rating of their store
  - Total number of ratings
- View detailed ratings from customers
- Filter ratings by store (if owner has multiple stores)
- Logout functionality

## 🛠️ Tech Stack

- **Backend:** Node.js + Express.js
- **Frontend:** React.js
- **Database:** SQLite
- **Authentication:** JWT (JSON Web Tokens)
- **Validation:** Joi
- **Security:** bcrypt for password hashing

## 📦 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Backend Setup

```bash
cd backend
npm install

# Create .env file with the following:
PORT=5000
JWT_SECRET=your_secret_key_here
DB_PATH=./database/store_rating.db

# Start the backend server
npm start
# Server runs at http://localhost:5000
```

### Frontend Setup

```bash
cd frontend
npm install

# Start the frontend development server
npm start
# App runs at http://localhost:3000
```

## 🔐 Default Admin Credentials

```
Email: admin@storerating.com
Password: Admin@123
```

**Note:** Use these credentials to log in as an administrator. You can then create additional users and stores.

## ✅ Form Validations

All forms implement strict validation rules:

- **Name:** 20-60 characters
- **Email:** Standard email format validation
- **Password:** 8-16 characters, must include:
  - At least one uppercase letter (A-Z)
  - At least one special character (!@#$%^&*)
- **Address:** Maximum 400 characters

## 🎯 Key Functionalities

### User Management (Admin Only)
- Create users with roles: Admin, Normal User, Store Owner
- View all users with filtering options
- Sort users by name, email, role, or creation date
- View user details including ratings for store owners

### Store Management (Admin Only)
- Add new stores with optional owner assignment
- View all stores with average ratings
- Filter stores by name, email, or address
- Sort stores by various criteria

### Rating System (Normal Users)
- Rate stores from 1 to 5 stars
- View overall store ratings
- Update previously submitted ratings
- Track personal rating history

### Owner Dashboard (Store Owners)
- View average rating for owned stores
- See list of customers who rated the store
- View detailed rating information
- Filter ratings by store

## 🗂️ Project Structure

```
store-rating-app/
│
├── backend/
│   ├── database/
│   │   ├── init.js              # Database initialization
│   │   └── store_rating.db      # SQLite database (auto-generated)
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication
│   │   └── validation.js        # Joi validation schemas
│   ├── routes/
│   │   ├── auth.js              # Login, signup, password update
│   │   ├── admin.js             # Admin operations
│   │   ├── user.js              # User operations
│   │   └── owner.js             # Owner operations
│   ├── server.js                # Express server setup
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Admin/
    │   │   │   ├── AdminDashboard.js
    │   │   │   ├── UserManagement.js
    │   │   │   └── StoreManagement.js
    │   │   ├── Auth/
    │   │   │   ├── Login.js
    │   │   │   └── Signup.js
    │   │   ├── Common/
    │   │   │   └── UpdatePassword.js
    │   │   ├── Owner/
    │   │   │   ├── OwnerDashboard.js
    │   │   │   ├── OwnerDashboardHome.js
    │   │   │   └── RatingsList.js
    │   │   ├── User/
    │   │   │   ├── UserDashboard.js
    │   │   │   ├── StoreList.js
    │   │   │   └── MyRatings.js
    │   │   ├── Header.js
    │   │   └── ProtectedRoute.js
    │   ├── contexts/
    │   │   └── AuthContext.js      # Authentication context
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    └── package.json
```

## 🔄 API Endpoints

### Authentication Routes (`/api/auth`)
- `POST /signup` - Register new normal user
- `POST /login` - Login for all user types
- `PATCH /update-password` - Update user password

### Admin Routes (`/api/admin`)
- `GET /dashboard` - Get statistics
- `POST /users` - Create new user
- `GET /users` - Get all users with filters
- `GET /users/:id` - Get user details
- `POST /stores` - Create new store
- `GET /stores` - Get all stores with filters

### User Routes (`/api/user`)
- `GET /stores` - Get all stores with user ratings
- `POST /ratings` - Submit new rating
- `PATCH /ratings/:storeId` - Update existing rating
- `GET /my-ratings` - Get user's rating history

### Owner Routes (`/api/owner`)
- `GET /dashboard` - Get owner's stores and ratings
- `GET /stores` - Get owner's stores list
- `GET /ratings` - Get all ratings for owner's stores
- `GET /raters` - Get users who rated owner's stores

## 💾 Database Schema

### Users Table
- id, name, email, password, address, role, created_at

### Stores Table
- id, name, email, address, owner_id, created_at

### Ratings Table
- id, user_id, store_id, rating, created_at, updated_at

## 🎨 UI Features

- Clean, simple, and intuitive interface
- Responsive design for mobile and desktop
- Role-based navigation
- Interactive star rating system
- Real-time filtering and sorting
- Modal dialogs for forms
- Success and error notifications

## 🔒 Security Features

- Password hashing using bcrypt
- JWT-based authentication
- Role-based access control
- Protected API routes
- Input validation on both client and server
- SQL injection prevention

## 📝 Best Practices Implemented

- Modular code structure
- Separation of concerns
- RESTful API design
- Proper error handling
- Input validation
- Secure authentication
- Clean code principles
- Responsive design patterns

## 🚀 Deployment

The application can be deployed on various platforms:

- **Frontend:** Vercel, Netlify, or any static hosting
- **Backend:** Heroku, Render, or any Node.js hosting
- **Database:** SQLite (for development) or migrate to PostgreSQL/MySQL for production

## 📄 License

This project is for educational and assignment purposes only.

## 👨‍💻 Development

To contribute or modify:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 🐛 Known Issues

- SQLite is used for development; consider PostgreSQL/MySQL for production
- Email validation could be enhanced with verification
- Rate limiting not implemented on API routes

## 📧 Support

For issues or questions, please create an issue in the repository.

---

Built with ❤️ using React and Express.js
