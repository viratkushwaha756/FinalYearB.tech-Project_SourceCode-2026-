# How to Start the Project

## Step 1: Kill Existing Processes (if ports are in use)

Run this PowerShell script to free ports 5000 and 5173:
```powershell
.\kill-ports.ps1
```

Or manually kill processes:
```powershell
# Kill port 5000
Get-NetTCPConnection -LocalPort 5000 | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force }

# Kill port 5173
Get-NetTCPConnection -LocalPort 5173 | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force }
```

## Step 2: Start Backend Server

Open a terminal and run:
```powershell
cd backend
npm run dev
```

The backend should start on `http://localhost:5000`

## Step 3: Start Frontend Server

Open a **new** terminal and run:
```powershell
cd frontend
npm run dev
```

The frontend should start on `http://localhost:5173`

## Troubleshooting

### Error: Cannot find module './routes/admin'
- **Solution**: The file exists and is correct. If you see this error, restart nodemon or kill the process and restart.

### Error: Port already in use
- **Solution**: Run `.\kill-ports.ps1` to free the ports, then restart the servers.

### Admin Dashboard Access
- Navigate to `/admin` after logging in as an admin user
- Make sure your user has `role: 'admin'` in the database
