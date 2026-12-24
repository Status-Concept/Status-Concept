$project = $PSScriptRoot
$cmd = Join-Path $project "dev-server.cmd"
Start-Process -FilePath $cmd -WorkingDirectory $project -WindowStyle Minimized
