# Git Setup Script for VeriFiHireAI Project
# Automatically detects Git installation and sets up repository

# Find Git installation
$gitPaths = @(
    "C:\Program Files\Git\bin\git.exe",
    "C:\Program Files (x86)\Git\bin\git.exe",
    "$env:LOCALAPPDATA\Programs\Git\bin\git.exe"
)

$gitExe = $null
foreach ($path in $gitPaths) {
    if (Test-Path $path) {
        $gitExe = $path
        break
    }
}

# Check if git command is available in PATH
if (-not $gitExe) {
    $gitCmd = Get-Command git -ErrorAction SilentlyContinue
    if ($gitCmd) {
        $gitExe = "git"
    }
}

if (-not $gitExe) {
    Write-Host "Error: Git is not installed or not found in common locations." -ForegroundColor Red
    Write-Host "Please install Git from https://git-scm.com/download/win" -ForegroundColor Yellow
    exit 1
}

# Add Git to PATH for this session if using full path
if ($gitExe -ne "git") {
    $gitDir = Split-Path $gitExe -Parent
    $env:PATH = "$gitDir;$env:PATH"
    Write-Host "Using Git from: $gitExe" -ForegroundColor Cyan
}

Write-Host "Initializing Git repository..." -ForegroundColor Green
git init

Write-Host "Adding all project files..." -ForegroundColor Green
git add .

Write-Host "Making first commit..." -ForegroundColor Green
git commit -m "first commit"

Write-Host "Renaming branch to main..." -ForegroundColor Green
git branch -M main

Write-Host "Adding remote origin..." -ForegroundColor Green
git remote add origin https://github.com/pratap12112/hire.git

Write-Host "Pushing to GitHub..." -ForegroundColor Green
git push -u origin main

Write-Host "Done! Repository pushed to GitHub." -ForegroundColor Green

