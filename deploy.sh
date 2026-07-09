#!/bin/bash
# EXP Academy — one-time setup script for the website VM
# (exp-website-virtual-machine, Ubuntu 24.04).
# Run ON the VM as a sudo-capable user:  bash deploy.sh
set -e

echo "==> Installing Node.js 20..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

echo "==> Installing PostgreSQL..."
sudo apt-get update
sudo apt-get install -y postgresql postgresql-contrib

echo "==> Starting PostgreSQL..."
sudo systemctl start postgresql
sudo systemctl enable postgresql

echo "==> Creating database and user..."
sudo -u postgres psql <<'SQL'
CREATE USER expweb WITH PASSWORD 'ExpWeb2024!';
CREATE DATABASE exp_academy OWNER expweb;
GRANT ALL PRIVILEGES ON DATABASE exp_academy TO expweb;
SQL

echo "==> Installing PM2..."
sudo npm install -g pm2

echo "==> Cloning repo..."
cd /home
sudo mkdir -p expweb
sudo chown "$USER":"$USER" expweb
cd expweb
git clone https://github.com/expacademy26/EXP.git app
cd app

echo "==> Installing dependencies..."
npm install

echo "==> Building the app..."
npm run build

echo "==> Setting up environment..."
cp .env.example .env

echo ""
echo "=============================================================="
echo "  Setup almost done. Manual steps remaining:"
echo ""
echo "  1. Edit /home/expweb/app/.env with real values"
echo "     (DATABASE_URL password, BETTER_AUTH_SECRET via"
echo "      'openssl rand -base64 32', Google OAuth credentials)"
echo ""
echo "  2. Create the database tables:"
echo "       cd /home/expweb/app && npm run db:push"
echo ""
echo "  3. Start the app with PM2:"
echo "       pm2 start npm --name exp-academy -- start"
echo "       pm2 save && pm2 startup"
echo ""
echo "  4. Expose it on the tailnet over HTTPS:"
echo "       sudo tailscale serve --bg 3000"
echo ""
echo "  The site will be live at:"
echo "  https://exp-website-virtual-machine.tail2d2e7b.ts.net"
echo "=============================================================="
