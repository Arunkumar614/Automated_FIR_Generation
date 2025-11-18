# MySQL Database Setup Guide

This guide will help you set up the MySQL database for the Auto FIR application.

## Prerequisites

- MySQL Server (v8.0 or higher) installed and running
- MySQL client or command line access
- Node.js and npm installed

## Step 1: Create Database

1. Open MySQL command line or MySQL Workbench
2. Connect as root or a user with CREATE DATABASE privileges
3. Run:

```sql
CREATE DATABASE auto_fir_db;
```

Or use the MySQL command line:
```bash
mysql -u root -p -e "CREATE DATABASE auto_fir_db;"
```

## Step 2: Run Schema Script

Execute the SQL schema file to create all tables:

### Option A: Using MySQL Command Line

```bash
mysql -u root -p auto_fir_db < backend/database/schema.sql
```

### Option B: Using MySQL Workbench

1. Open MySQL Workbench
2. Connect to your MySQL server
3. File → Open SQL Script → Select `backend/database/schema.sql`
4. Execute the script (⚡ button or Ctrl+Shift+Enter)

### Option C: Copy and Paste

1. Open `backend/database/schema.sql` in a text editor
2. Copy all contents
3. Paste into MySQL client and execute

## Step 3: Configure Backend

1. Navigate to backend folder:
```bash
cd backend
```

2. Copy environment file:
```bash
cp .env.example .env
```

3. Edit `.env` file with your database credentials:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=auto_fir_db
DB_PORT=3306
PORT=3001
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
```

## Step 4: Install Backend Dependencies

```bash
cd backend
npm install
```

## Step 5: Seed Database (Optional)

Seed the database with sample police stations:

```bash
node database/seed.js
```

This will create 5 sample police stations:
- SRN001 / srnagar123
- HYD002 / hyd123
- WGL003 / wgl123
- KMR004 / kmr123
- NIZ005 / niz123

## Step 6: Start Backend Server

```bash
npm run dev
```

Or for production:
```bash
npm start
```

The server should start on `http://localhost:3001`

## Step 7: Configure Frontend

1. Copy frontend environment file:
```bash
cp .env.example .env
```

2. Edit `.env` file:
```env
VITE_API_URL=http://localhost:3001/api
VITE_ANTHROPIC_API_KEY=your_key_here (optional)
```

## Step 8: Verify Setup

1. Check database connection:
   - Visit: `http://localhost:3001/health`
   - Should return: `{"status":"ok","message":"Auto FIR Backend API is running"}`

2. Test login:
   - Use credentials: `SRN001` / `srnagar123`
   - Should successfully authenticate

## Database Schema Overview

### Tables Created

1. **police_stations**
   - Stores police station information and credentials
   - Fields: id, station_code, station_name, district, password_hash

2. **firs**
   - Stores all First Information Reports
   - Fields: All FIR form fields plus status, timestamps
   - Status values: draft, filed, under_review, approved, rejected

3. **sessions**
   - Tracks user authentication sessions
   - Fields: id, station_id, token, expires_at

## Troubleshooting

### Connection Refused

- Verify MySQL is running: `sudo systemctl status mysql` (Linux) or check Services (Windows)
- Check MySQL port (default 3306) is not blocked
- Verify credentials in `.env` file

### Access Denied

- Check MySQL user has proper permissions
- Verify password is correct
- Try: `GRANT ALL PRIVILEGES ON auto_fir_db.* TO 'root'@'localhost';`

### Database Doesn't Exist

- Run: `CREATE DATABASE auto_fir_db;`
- Verify with: `SHOW DATABASES;`

### Tables Not Created

- Check for SQL errors in schema file
- Verify you're using the correct database: `USE auto_fir_db;`
- Check table creation: `SHOW TABLES;`

### Port Already in Use

- Change `PORT` in backend `.env` file
- Or kill process using port 3001

## Production Considerations

1. **Change JWT Secret**: Use a strong, random secret
2. **Use Environment Variables**: Never commit `.env` files
3. **Database Backups**: Set up regular backups
4. **Connection Pooling**: Already configured in `db.js`
5. **Indexes**: Already added for performance
6. **Password Hashing**: Using bcrypt (already implemented)
7. **HTTPS**: Enable in production
8. **Rate Limiting**: Add to prevent abuse
9. **Input Validation**: Add server-side validation
10. **Monitoring**: Set up database monitoring

## Useful MySQL Commands

```sql
-- View all tables
SHOW TABLES;

-- View police stations
SELECT * FROM police_stations;

-- View all FIRs
SELECT id, fir_number, complainant_name, status, created_at FROM firs;

-- Count FIRs by status
SELECT status, COUNT(*) as count FROM firs GROUP BY status;

-- View recent FIRs
SELECT * FROM firs ORDER BY created_at DESC LIMIT 10;

-- Clear all FIRs (careful!)
DELETE FROM firs;

-- View active sessions
SELECT * FROM sessions WHERE expires_at > NOW();
```

## Next Steps

After database setup:
1. Start backend server: `cd backend && npm run dev`
2. Start frontend: `npm run dev`
3. Test login with seeded credentials
4. Create a test FIR
5. Verify data in database

