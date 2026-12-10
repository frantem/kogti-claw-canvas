# Deployment Guide for KOGTI Nail Studio Website

This guide provides step-by-step instructions for deploying the KOGTI website to your server.

## Prerequisites

Ensure your server has the following installed:
```bash
sudo apt update
sudo apt install -y git nodejs npm nginx certbot python3-certbot-nginx zip
```

## Option A: Build on Server (Recommended)

### 1. Clone Repository
```bash
# Create directory and clone
sudo mkdir -p /var/www/kogti
cd /var/www/kogti
sudo git clone <YOUR_REPOSITORY_URL> .
```

### 2. Install Dependencies and Build
```bash
# Install dependencies
npm ci

# Build the project
npm run build
```

### 3. Configure Nginx
```bash
# Copy nginx configuration
sudo cp deploy/nginx.example.conf /etc/nginx/sites-available/kogti

# Enable the site
sudo ln -s /etc/nginx/sites-available/kogti /etc/nginx/sites-enabled/kogti

# Remove default nginx site
sudo rm -f /etc/nginx/sites-enabled/default

# Test configuration
sudo nginx -t

# Reload nginx
sudo systemctl reload nginx
```

### 4. Set Proper Permissions
```bash
# Set ownership
sudo chown -R www-data:www-data /var/www/kogti

# Set directory permissions
sudo find /var/www/kogti -type d -exec chmod 755 {} \;

# Set file permissions
sudo find /var/www/kogti -type f -exec chmod 644 {} \;
```

### 5. Verify HTTP Setup
```bash
# Check if site loads
curl -I http://kogtistudio.by/

# Expected response: HTTP/1.1 200 OK, Content-Type: text/html

# Check static assets
curl -I http://kogtistudio.by/assets/

# Expected response: Cache-Control headers for assets
```

### 6. Setup HTTPS with Let's Encrypt
```bash
# Run certbot
sudo certbot --nginx -d kogtistudio.by -d www.kogtistudio.by

# Follow the prompts to configure SSL
# Certbot will automatically update your nginx configuration
```

### 7. Final Verification
```bash
# Test HTTPS
curl -I https://kogtistudio.by/

# Check that HTTP redirects to HTTPS
curl -I http://kogtistudio.by/
```

## Option B: Build Locally and Upload

### 1. Build Locally
```bash
# On your local machine
npm ci
npm run build
npm run package:zip
```

### 2. Upload to Server
```bash
# Upload the generated site.zip to your server
scp dist.zip user@kogtistudio.by:/tmp/

# On server
sudo mkdir -p /var/www/kogti
cd /var/www/kogti
sudo unzip /tmp/dist.zip
sudo mv dist/* .
sudo rmdir dist
```

### 3. Follow Steps 3-7 from Option A

## Updating the Website

### For Git Deployment
```bash
cd /var/www/kogti
sudo git pull origin main
npm ci
npm run build
sudo systemctl reload nginx
```

### For Manual Upload
```bash
# Build locally and upload new site.zip
# On server:
cd /var/www/kogti
sudo rm -rf assets index.html # Remove old files
sudo unzip /tmp/new-site.zip
sudo chown -R www-data:www-data /var/www/kogti
```

## Troubleshooting

### White Screen Issues
1. Clear browser cache (hard refresh: Ctrl+Shift+R)
2. Try incognito/private browsing mode
3. Check browser console for errors (F12)

### Check Server Response
```bash
# Verify index.html is served
curl -sS http://kogtistudio.by/ | head -20

# Check static assets
curl -I http://kogtistudio.by/assets/index-*.js

# Check nginx error logs
sudo tail -f /var/log/nginx/error.log
```

### Common Issues
- **404 errors**: Check file permissions and nginx root path
- **Cache issues**: Verify Cache-Control headers are set correctly
- **SSL issues**: Re-run certbot if HTTPS doesn't work

## DNS Configuration

Ensure your domain points to your server:
```bash
# Check DNS resolution
nslookup kogtistudio.by
dig kogtistudio.by

# Should return your server's IP address
```

## Performance Monitoring

```bash
# Check nginx access logs
sudo tail -f /var/log/nginx/access.log

# Monitor server resources
htop
df -h
```

## Security Notes

- Keep nginx and certbot updated
- Monitor server logs regularly
- Consider enabling a firewall (ufw)
- Regular backups of website files

## Support

If you encounter issues:
1. Check nginx error logs: `sudo tail -f /var/log/nginx/error.log`
2. Verify file permissions and ownership
3. Test with curl commands provided above
4. Clear browser cache completely

## Обновление сервера: исправление ошибок Google Search Console и Яндекс.Вебмастера

Зачем: раньше любой адрес сайта отдавал одну и ту же страницу с пометкой «оригинал — главная», поэтому Google считал `/about`, `/faq`, `/careers` копиями главной, а несуществующие адреса отвечали «200 OK». Теперь при сборке для каждой страницы создаётся свой файл (`dist/about/index.html` и т. д.), а новый конфиг nginx отдаёт каждой странице её файл, убирает дубли (www, слэш на конце, `index.html`) и возвращает настоящий 404.

Выполните команды на сервере по порядку:

```bash
# 1. Сохранить текущие настройки (на случай отката)
sudo cp /etc/nginx/sites-available/kogti /etc/nginx/sites-available/kogti.backup

# 2. Получить новую версию сайта и собрать её
cd /var/www/kogti
sudo git pull origin main
sudo npm ci
sudo npm run build

# 3. Убедиться, что у страниц появились свои файлы
ls dist/about/index.html dist/faq/index.html dist/careers/index.html dist/privacy/index.html

# 4. Поставить новые настройки nginx и проверить их
sudo cp deploy/nginx.example.conf /etc/nginx/sites-available/kogti
sudo nginx -t

# 5. Применять ТОЛЬКО если шаг 4 ответил "test is successful"
sudo systemctl reload nginx
```

Если `sudo nginx -t` показал ошибку — верните прежние настройки и ничего не перезагружайте:

```bash
sudo cp /etc/nginx/sites-available/kogti.backup /etc/nginx/sites-available/kogti
```

Предупреждение `the "listen ... http2" directive is deprecated` ошибкой не является.

Проверка после применения:

```bash
curl -sI https://kogtistudio.by/about | head -1               # HTTP/2 200
curl -s  https://kogtistudio.by/about | grep canonical        # href="https://kogtistudio.by/about"
curl -sI https://kogtistudio.by/net-takoy-stranicy | head -1  # HTTP/2 404
curl -sI https://www.kogtistudio.by/faq | grep -i location    # https://kogtistudio.by/faq
curl -sI https://kogtistudio.by/about/ | grep -i location     # https://kogtistudio.by/about
curl -sI https://kogtistudio.by/index.html | grep -i location # https://kogtistudio.by/
```

Страницы сайта: `/`, `/about`, `/faq`, `/careers`, `/privacy` (индексируются), `/auth`, `/admin` и `/card` — карта лояльности гостя (открываются, но закрыты от поисковиков). Все остальные адреса отвечают 404 страницей `public/404.html`. При добавлении новой страницы допишите её в `src/lib/seoPages.ts`, `public/sitemap.xml` и в список страниц в `deploy/nginx.example.conf`.

После этого:
- Google Search Console → «Индексирование страниц» → открыть каждую причину («Вариант страницы с тегом canonical», «Страница является копией…») → «Проверить исправление»; затем «Файлы Sitemap» → отправить `https://kogtistudio.by/sitemap.xml` заново.
- Яндекс.Вебмастер → в предупреждении про код 404 нажать «Проверить».

## Quick fix: White screen (MIME type) after deploy

- Ensure Nginx serves the built site: `root /var/www/kogti/dist;` in your server block.
- Rebuild on server: `npm ci && npm run build` (dist folder must exist).
- Reload Nginx: `sudo nginx -t && sudo systemctl reload nginx`
- Self-check:
  - `curl -sS http://kogtistudio.by/ | grep -E "/assets/.+\\.js"`   # index.html must reference /assets/*.js, NOT /src/main.tsx
  - `curl -I http://kogtistudio.by/assets/ | grep -i "Content-Type"` # should be application/javascript for .js files
  - `curl -I http://kogtistudio.by/favicon.ico`                     # should be 200
- Hard refresh browser (Ctrl+Shift+R) or try incognito.
