#!/bin/sh
# Konteyner açılış betiği.
# Demo her açılışta temiz veritabanı ve örnek verilerle başlar
# (Render'ın ücretsiz planında dosya sistemi zaten her yeniden başlatmada sıfırlanır).
set -e
cd /app

# Uygulama anahtarı: Render'ın ürettiği base64 değerine "base64:" eki eklenir,
# hiç verilmediyse açılışta üretilir.
case "${APP_KEY:-}" in
    base64:*) ;;
    "") APP_KEY="$(php artisan key:generate --show --no-ansi)" ;;
    *) APP_KEY="base64:${APP_KEY}" ;;
esac
export APP_KEY

mkdir -p database storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs storage/app/public
touch database/database.sqlite

php artisan migrate:fresh --seed --force --no-interaction
php artisan storage:link --force > /dev/null 2>&1 || true
php artisan optimize --no-ansi

exec frankenphp php-server --root public --listen ":${PORT:-8080}"
