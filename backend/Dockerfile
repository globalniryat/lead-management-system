# syntax=docker/dockerfile:1

# Stage 1: production dependencies and optimised autoloader. Composer never reaches the runtime image.
FROM composer:2 AS vendor
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction --ignore-platform-reqs
COPY app ./app
RUN composer dump-autoload --no-dev --optimize --no-interaction --ignore-platform-reqs

# Stage 2: runtime.
FROM php:8.4-apache-bookworm

COPY --from=ghcr.io/mlocati/php-extension-installer /usr/bin/install-php-extensions /usr/local/bin/
RUN install-php-extensions intl mysqli zip opcache \
    && a2enmod headers \
    && mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"

COPY docker/php.ini "$PHP_INI_DIR/conf.d/zz-app.ini"
COPY docker/apache.conf /etc/apache2/conf-available/app.conf

# Serve public/ on $PORT (Render sets it; 10000 otherwise).
ENV PORT=10000
RUN a2enconf app \
    && sed -ri 's!DocumentRoot /var/www/html$!DocumentRoot /var/www/html/public!' /etc/apache2/sites-available/000-default.conf \
    && sed -ri 's!^Listen 80$!Listen ${PORT}!' /etc/apache2/ports.conf \
    && sed -ri 's!<VirtualHost \*:80>!<VirtualHost *:${PORT}>!' /etc/apache2/sites-available/000-default.conf

WORKDIR /var/www/html
COPY . .
COPY --from=vendor /app/vendor ./vendor
RUN mkdir -p writable/cache writable/logs writable/session writable/uploads \
    && chown -R www-data:www-data writable \
    && chmod +x docker-entrypoint.sh

ENV CI_ENVIRONMENT=production \
    database_default_sslCa=/etc/ssl/certs/ca-certificates.crt

EXPOSE 10000

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
    CMD php -r 'exit(@file_get_contents("http://127.0.0.1:" . getenv("PORT") . "/api/v1/health") === false ? 1 : 0);'

ENTRYPOINT ["/var/www/html/docker-entrypoint.sh"]
CMD ["apache2-foreground"]
