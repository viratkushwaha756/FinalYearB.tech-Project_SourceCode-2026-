# Admin Panel Access Guide

## How to Access Admin Panel

### Method 1: Via Header Button (After Login)

1. **Login as Admin User**
   - Go to `/login` or `/register`
   - Login with an account that has `role: 'admin'` in the database

2. **Look for "Admin Panel" Button**
   - After logging in, you'll see a red **"Admin Panel"** button in the top bar
   - It appears next to other user menu items (Profile, Logout, etc.)
   - Click it to go to `/admin`

### Method 2: Direct URL Access

1. **Login First** (required)
   - You must be logged in as an admin user

2. **Navigate Directly**
   - Go to: `http://localhost:5173/admin`
   - Or: `http://127.0.0.1:5173/admin`

### Method 3: Create Admin User

If you don't have an admin user yet:

**Option A: Via MongoDB**
```javascript
// In MongoDB shell or Compass
db.users.insertOne({
  name: "Admin User",
  email: "admin@intellihost.com",
  password: "$2b$10$...", // Hashed password
  role: "admin",
  phone: "9998882000",
  createdAt: new Date()
});
```

**Option B: Via Backend Script**
Create a script to add admin user:
```javascript
// backend/scripts/createAdmin.js
const User = require('../models/User');
const bcrypt = require('bcryptjs');

async function createAdmin() {
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = new User({
    name: 'Admin Owner',
    email: 'admin@intellihost.com',
    password: hashedPassword,
    role: 'admin',
    phone: '9998882000'
  });
  await admin.save();
  console.log('Admin user created!');
}
```

## Admin Panel Features

Once you access `/admin`, you'll see:

1. **Dashboard** (`/admin`)
   - Statistics overview
   - Quick actions

2. **Properties** (`/admin/properties`)
   - Manage all properties
   - Add, edit, delete properties

3. **Settings** (`/admin/settings`) ⭐ NEW
   - Manage Property Types
   - Manage Locations
   - Centralized control

4. **Contact Submissions** (`/admin/contacts`)
   - View contact form submissions
   - Update status

5. **Requirements** (`/admin/requirements`)
   - View property requirements
   - Delete requirements

6. **Bookings** (`/admin/bookings`)
   - Manage all bookings

## Troubleshooting

### "Admin Panel" Button Not Showing

**Check:**
1. Are you logged in?
2. Does your user have `role: 'admin'` in the database?
3. Check browser console for errors

**Fix:**
- Update user role in database:
  ```javascript
  db.users.updateOne(
    { email: "your-email@example.com" },
    { $set: { role: "admin" } }
  );
  ```

### Can't Access `/admin` Route

**Check:**
1. Are you logged in?
2. Is your role set to 'admin'?
3. Check `ProtectedRoute` component

**Fix:**
- Make sure `AuthContext` is working
- Verify JWT token includes role
- Check backend authentication middleware

## Visual Guide

**Top Bar (When Logged In as Admin):**
```
[Contact Info]                    [Admin Panel] [Profile] [Logout]
```

**Admin Panel Button:**
- Red background (#ff6b6b)
- White text
- Gear icon (⚙️)
- Appears only for admin users

## Quick Test

1. Start backend: `cd backend && npm run dev`
2. Start frontend: `cd frontend && npm run dev`
3. Login as admin user
4. Look for red "Admin Panel" button in top bar
5. Click it → Should go to `/admin`
