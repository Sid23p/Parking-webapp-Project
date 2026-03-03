# How to Start the Application

## Step 1: Start the Backend Server

Open a terminal and run:
```bash
cd backend
npm start
```

You should see:
```
Server is running on http://localhost:5000
MongoDB connected successfully
```

## Step 2: Start the Frontend Server

Open a NEW terminal (keep the backend running) and run:
```bash
cd frontend
npm start
```

The browser will automatically open at `http://localhost:3000`

## Step 3: Register a New Account

1. You'll see the Home page with a hero section
2. Click the **"Sign Up"** button (top right or in the hero section)
3. You'll be redirected to the registration page (`/register`)
4. Fill in the form:
   - **Name**: Your full name (e.g., "John Doe")
   - **Email**: Your email (e.g., "john@example.com")
   - **Password**: At least 6 characters (e.g., "password123")
5. Click **"Sign Up"** button
6. You'll be automatically redirected to the Login page

## Step 4: Login with Your Account

1. On the Login page, enter:
   - **Email**: The email you registered with
   - **Password**: Your password
2. Click **"Sign In"** button
3. You'll be redirected to the Home page
4. You'll see "Welcome!" and "Logout" button in the navbar

## Success! 🎉

You've successfully registered and logged in to the parking app!




