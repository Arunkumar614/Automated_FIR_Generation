# MySQL Database Integration

The Auto FIR application now uses MySQL database to store all data including police stations, FIRs, and sessions.

## Architecture

```
Frontend (React) 
    ↓ HTTP Requests
Backend API (Express.js)
    ↓ MySQL Connection Pool
MySQL Database (auto_fir_db)
```

## Database Schema

### Tables

1. **police_stations**
   - Stores police station credentials and information
   - Fields: id, station_code, station_name, district, password_hash

2. **firs**
   - Stores all First Information Reports
   - Contains all FIR form fields
   - Status tracking: draft, filed, under_review, approved, rejected
   - Timestamps for created_at and updated_at

3. **sessions**
   - Tracks user authentication sessions
   - JWT token storage with expiration
   - Links to police_stations via foreign key

## Backend API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/login` - Authenticate with station code and password
- `POST /api/auth/logout` - Logout and invalidate session
- `GET /api/auth/verify` - Verify JWT token validity

### FIRs (`/api/firs`)
- `GET /api/firs` - Get all FIRs for authenticated station
- `GET /api/firs/:id` - Get single FIR by ID
- `POST /api/firs` - Create new FIR
- `PUT /api/firs/:id` - Update existing FIR
- `DELETE /api/firs/:id` - Delete FIR

### Statistics (`/api/stats`)
- `GET /api/stats` - Get dashboard statistics (counts, recent FIRs)

## Setup Instructions

### 1. Install MySQL

Download and install MySQL from: https://dev.mysql.com/downloads/

### 2. Create Database

```sql
CREATE DATABASE auto_fir_db;
```

### 3. Run Schema

```bash
mysql -u root -p auto_fir_db < backend/database/schema.sql
```

### 4. Configure Backend

1. Copy `.env.example` to `.env` in backend folder
2. Update database credentials:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=auto_fir_db
DB_PORT=3306
```

### 5. Install Backend Dependencies

```bash
cd backend
npm install
```

### 6. Seed Database (Optional)

```bash
node database/seed.js
```

This creates 5 sample police stations with hashed passwords.

### 7. Start Backend Server

```bash
npm run dev
```

Server runs on `http://localhost:3001`

### 8. Configure Frontend

1. Copy `.env.example` to `.env` in root folder
2. Set API URL:
```env
VITE_API_URL=http://localhost:3001/api
```

### 9. Start Frontend

```bash
npm run dev
```

## Data Flow

### Login Flow
1. User enters station code and password
2. Frontend sends POST to `/api/auth/login`
3. Backend verifies credentials against `police_stations` table
4. Backend generates JWT token
5. Backend stores session in `sessions` table
6. Frontend stores token in localStorage
7. User redirected to dashboard

### FIR Creation Flow
1. User generates FIR (AI or offline mode)
2. Frontend sends POST to `/api/firs` with FIR data
3. Backend validates authentication token
4. Backend inserts FIR into `firs` table
5. Backend returns created FIR with ID
6. Frontend displays FIR with database ID

### Dashboard Statistics Flow
1. Frontend sends GET to `/api/stats`
2. Backend queries `firs` table for station
3. Backend calculates counts by status
4. Backend returns statistics
5. Frontend displays in dashboard

## Security Features

1. **Password Hashing**: Using bcryptjs (10 rounds)
2. **JWT Tokens**: Secure token-based authentication
3. **Session Management**: Database-tracked sessions with expiration
4. **SQL Injection Prevention**: Using parameterized queries
5. **CORS Protection**: Configured for specific frontend origin
6. **Token Verification**: Every request validates token

## Sample Data

After seeding, use these credentials:

| Station Code | Password | Station Name |
|-------------|----------|--------------|
| SRN001 | srnagar123 | SR Nagar Police Station |
| HYD002 | hyd123 | Hyderabad Central Police Station |
| WGL003 | wgl123 | Warangal Police Station |
| KMR004 | kmr123 | Karimnagar Police Station |
| NIZ005 | niz123 | Nizamabad Police Station |

## API Usage Examples

### Login
```javascript
const response = await fetch('http://localhost:3001/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    stationCode: 'SRN001',
    password: 'srnagar123'
  })
});
const data = await response.json();
// { success: true, token: '...', user: {...} }
```

### Create FIR
```javascript
const response = await fetch('http://localhost:3001/api/firs', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify(firData)
});
```

### Get Statistics
```javascript
const response = await fetch('http://localhost:3001/api/stats', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

## Database Queries

### View All FIRs
```sql
SELECT * FROM firs ORDER BY created_at DESC;
```

### Count FIRs by Status
```sql
SELECT status, COUNT(*) as count 
FROM firs 
GROUP BY status;
```

### Get FIRs for Specific Station
```sql
SELECT f.*, ps.station_name 
FROM firs f
JOIN police_stations ps ON f.station_id = ps.id
WHERE ps.station_code = 'SRN001';
```

### Recent FIRs (Last 24 hours)
```sql
SELECT * FROM firs 
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
ORDER BY created_at DESC;
```

## Troubleshooting

### Connection Issues
- Verify MySQL is running: `sudo systemctl status mysql`
- Check credentials in `.env` file
- Test connection: `mysql -u root -p`

### Authentication Fails
- Check password hashing matches
- Verify station code exists in database
- Check JWT_SECRET is set correctly

### FIR Not Saving
- Check authentication token is valid
- Verify database connection
- Check for SQL errors in backend logs
- Ensure all required fields are provided

### CORS Errors
- Update CORS origin in `server.js`
- Check frontend URL matches CORS config
- Verify API URL in frontend `.env`

## Production Considerations

1. **Change JWT Secret**: Use strong, random secret
2. **Database Backups**: Set up automated backups
3. **Connection Pooling**: Already configured (10 connections)
4. **Indexes**: Already added for performance
5. **HTTPS**: Enable SSL/TLS
6. **Rate Limiting**: Add to prevent abuse
7. **Input Validation**: Add server-side validation
8. **Error Logging**: Implement proper logging
9. **Monitoring**: Set up database monitoring
10. **Environment Variables**: Never commit `.env` files

## File Structure

```
backend/
├── database/
│   ├── schema.sql          # Database schema
│   ├── seed.js             # Seed script
│   └── db.js               # Connection pool
├── routes/
│   ├── auth.js             # Authentication routes
│   ├── firs.js             # FIR CRUD routes
│   └── stats.js            # Statistics routes
├── middleware/
│   └── auth.js             # JWT authentication middleware
├── server.js               # Express server
├── package.json            # Dependencies
└── .env                    # Environment variables

src/
├── services/
│   └── api.js              # API client functions
└── context/
    └── AuthContext.tsx     # Updated to use API
```

## Next Steps

1. Set up database
2. Configure environment variables
3. Start backend server
4. Start frontend
5. Test login with seeded credentials
6. Create a test FIR
7. Verify data in database

For detailed setup instructions, see `DATABASE_SETUP.md`.

