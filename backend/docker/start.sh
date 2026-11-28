#!/usr/bin/env bash
set -e

PORT="${PORT:-10000}"
sed -i "s/__PORT__/${PORT}/g" /etc/nginx/sites-available/default

php artisan storage:link || true
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan migrate --force
php -r "require 'vendor/autoload.php'; \$app = require 'bootstrap/app.php'; \$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap(); if (App\Models\Company::count() === 0) { Artisan::call('db:seed', ['--force' => true]); echo Artisan::output(); }"

php-fpm -D
exec nginx -g "daemon off;"
