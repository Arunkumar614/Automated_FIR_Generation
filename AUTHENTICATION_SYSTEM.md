# Authentication & Dashboard System

## Overview

The Automatic FIR application now includes a complete authentication system with a police station login and dashboard interface. Users must log in with their police station code and password before accessing the Automated FIR Generator.

## New Features

### 1. **Login System**
- Police station code and password authentication
- Session persistence using localStorage
- Secure route protection
- Demo credentials provided for testing

### 2. **Dashboard**
- Overview with case statistics
- Quick actions to generate new FIRs
- Navigation tabs for different sections
- Real-time case tracking (mock data)

### 3. **Protected Routes**
- All dashboard routes require authentication
- Automatic redirect to login if not authenticated
- Session management

## File Structure

```
src/
├── context/
│   └── AuthContext.tsx          # Authentication state management
├── components/
│   ├── Login.tsx                 # Login page component
│   ├── Dashboard.tsx             # Main dashboard with nested routes
│   ├── ProtectedRoute.tsx        # Route protection wrapper
│   └── AutoFIRGenerator.tsx      # Updated to work within dashboard
└── App.tsx                       # Updated routing structure
```

## Authentication Flow

```
1. User clicks "Automatic FIR" on homepage
   ↓
2. Redirected to /login
   ↓
3. User enters Police Station Code and Password
   ↓
4. Authentication validated against mock database
   ↓
5. Session stored in localStorage
   ↓
6. Redirected to /dashboard
   ↓
7. User can access Automated FIR Generator from dashboard
```

## Route Structure

```
/                    → HomePage (public)
/login               → Login page (public)
/dashboard           → Dashboard Overview (protected)
/dashboard/auto-fir  → Automated FIR Generator (protected)
/dashboard/cases     → Cases List (protected)
/auto-fir            → Redirects to /login (legacy route)
```

## Demo Credentials

For testing purposes, the following credentials are available:

| Police Station | Code | Password |
|---------------|------|----------|
| SR Nagar | SRN001 | srnagar123 |
| Hyderabad Central | HYD002 | hyd123 |
| Warangal | WGL003 | wgl123 |
| Karimnagar | KMR004 | kmr123 |
| Nizamabad | NIZ005 | niz123 |

## Dashboard Features

### Overview Tab
- **Total Cases**: Shows total number of cases
- **Filed Cases**: Successfully filed FIRs
- **Under Review**: Cases pending review
- **Pending**: Cases requiring attention
- **Quick Actions**: Button to generate new FIR
- **Case Statistics**: Success rate and processing time
- **Recent Activity**: List of recently filed FIRs

### Generate FIR Tab
- Full Automated FIR Generator interface
- All existing features (AI/Offline extraction, voice input, export)
- Back button to return to dashboard

### All Cases Tab
- Placeholder for future case list implementation

## Implementation Details

### AuthContext (`src/context/AuthContext.tsx`)
- Provides authentication state across the app
- `login()`: Validates credentials and creates session
- `logout()`: Clears session
- `isAuthenticated`: Boolean flag for auth status
- Session persisted in localStorage

### Login Component (`src/components/Login.tsx`)
- Form with station code and password fields
- Error handling for invalid credentials
- Loading states during authentication
- Demo credentials displayed for testing

### Dashboard Component (`src/components/Dashboard.tsx`)
- Main layout with header and navigation
- Uses React Router `Outlet` for nested routes
- Displays user station information
- Logout functionality
- Navigation tabs for different sections

### ProtectedRoute Component (`src/components/ProtectedRoute.tsx`)
- Wrapper component that checks authentication
- Redirects to login if not authenticated
- Used to protect dashboard routes

## Session Management

- Sessions are stored in `localStorage` with key `fir_user`
- Session persists across page refreshes
- Logout clears session and redirects to login
- Session contains: `stationCode` and `stationName`

## Mock Data

Currently, the system uses mock data for:
- Police station database (credentials)
- Case statistics
- Recent activity

In production, these would be replaced with:
- Real authentication API
- Database queries for case statistics
- Real-time updates from backend

## Security Notes

⚠️ **Current Implementation is for Development Only**

- Passwords are stored in plain text (mock data)
- No encryption for session storage
- No API rate limiting
- No password complexity requirements

**For Production:**
- Implement proper password hashing
- Use secure session tokens (JWT)
- Add API authentication
- Implement password reset functionality
- Add role-based access control
- Add audit logging

## Usage

1. **Start the application:**
   ```bash
   npm run dev
   ```

2. **Navigate to homepage:**
   - Click "Automatic FIR" in navigation

3. **Login:**
   - Enter police station code (e.g., `SRN001`)
   - Enter password (e.g., `srnagar123`)
   - Click "Login"

4. **Access Dashboard:**
   - View case statistics
   - Click "Generate New FIR" or navigate to "Generate FIR" tab
   - Use Automated FIR Generator as before

5. **Logout:**
   - Click "Logout" button in dashboard header
   - Session cleared and redirected to login

## Future Enhancements

- [ ] Real backend API integration
- [ ] Password reset functionality
- [ ] Role-based access control (Admin, Officer, etc.)
- [ ] Case management system
- [ ] FIR search and filtering
- [ ] Export case reports
- [ ] Notification system
- [ ] Activity logs
- [ ] Multi-station support
- [ ] Advanced analytics dashboard

