# syntax=docker/dockerfile:1
#
# Pera e-ticaret: canlı demo imajı
#   1) Arayüz (Vite) derlenir
#   2) PHP bağımlılıkları kurulur, FrankenPHP ile servis edilir
# Açılışta veritabanı sıfırdan kurulup örnek verilerle doldurulur (docker/start.sh).

# --- 1. Arayüz -------------------------------------------------------------
FROM node:22-bookworm-slim AS assets
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY vite.config.js tailwind.config.js postcss.config.js jsconfig.json ./
COPY resources ./resources
RUN npm run build

# --- 2. Uygulama -----------------------------------------------------------
FROM dunglas/frankenphp:php8.3-bookworm

RUN install-php-extensions pdo_sqlite intl zip opcache pcntl


COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
COPY docker/php.ini /usr/local/etc/php/conf.d/zz-app.ini

RUN setcap -r /usr/local/bin/frankenphp

# Önce yalnızca bağımlılıklar: kod değişse de bu katman önbellekten gelir
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction --no-progress

COPY . .
COPY --from=assets /app/public/build ./public/build

RUN composer dump-autoload --optimize --no-dev --no-interaction \
    && mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs storage/app/public/products bootstrap/cache database \
    && sed -i "s/\r$//" docker/start.sh && chmod +x docker/start.sh

ENV APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr \
    DB_CONNECTION=sqlite \
    SESSION_DRIVER=database \
    CACHE_STORE=database \
    QUEUE_CONNECTION=sync \
    MAIL_MAILER=log \
    PORT=8080

EXPOSE 8080

CMD ["docker/start.sh"]
