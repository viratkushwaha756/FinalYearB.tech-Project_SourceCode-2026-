# Kill processes on ports 5000 and 5173
Write-Host "Killing processes on ports 5000 and 5173..."

# Kill port 5000 (Backend)
$port5000 = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue
if ($port5000) {
    $pids5000 = $port5000 | Select-Object -ExpandProperty OwningProcess -Unique
    foreach ($processId in $pids5000) {
        Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
        Write-Host "Killed process $processId on port 5000"
    }
} else {
    Write-Host "No process found on port 5000"
}

# Kill port 5173 (Frontend)
$port5173 = Get-NetTCPConnection -LocalPort 5173 -ErrorAction SilentlyContinue
if ($port5173) {
    $pids5173 = $port5173 | Select-Object -ExpandProperty OwningProcess -Unique
    foreach ($processId in $pids5173) {
        Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
        Write-Host "Killed process $processId on port 5173"
    }
} else {
    Write-Host "No process found on port 5173"
}

Write-Host "Done! You can now start the servers."
