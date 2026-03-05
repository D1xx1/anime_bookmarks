# Инструкция по развертыванию AniTrack на Linux (Ubuntu 20.04/22.04)

Эта инструкция поможет вам настроить чистый сервер (VPS) для работы вашего сайта. Мы будем использовать **Nginx** как веб-сервер, **PM2** для управления процессом Node.js и **Certbot** для HTTPS.

## 1. Подготовка

Вам понадобятся:
- Чистый сервер с Ubuntu 20.04 или 22.04.
- Доменное имя (например, `anitrack.com`), направленное на IP-адрес вашего сервера (A-запись).
- Доступ к серверу по SSH.
- Ваш код должен быть загружен в репозиторий (GitHub/GitLab).

## 2. Подключение и обновление системы

Зайдите на сервер:
```bash
ssh root@your-server-ip
```

Обновите пакеты:
```bash
apt update && apt upgrade -y
```

Установите необходимые утилиты:
```bash
apt install -y curl git nginx
```

## 3. Установка Node.js (версия 18 или 20)

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs
```

Проверьте установку:
```bash
node -v
npm -v
```

## 4. Настройка проекта

Клонируйте ваш репозиторий (замените ссылку на свою):
```bash
cd /var/www
git clone https://github.com/ВАШ_НИК/anitrack.git
cd anitrack
```

Установите зависимости:
```bash
npm install
```

## 5. Настройка переменных окружения

Создайте файл `.env`:
```bash
nano .env
```

Вставьте следующее содержимое (отредактируйте под себя):

```env
# URL вашего сайта (важно для продакшена)
AUTH_URL="https://your-domain.com"

# Секретный ключ (сгенерируйте сложный пароль)
AUTH_SECRET="вставьте_сюда_длинную_случайную_строку"

# Путь к БД (SQLite)
DATABASE_URL="file:./prod.db"
```

Нажмите `Ctrl+O`, `Enter` для сохранения и `Ctrl+X` для выхода.

## 6. База данных и Билд

Инициализируйте базу данных для продакшена:
```bash
npx prisma migrate deploy
```

Соберите проект:
```bash
npm run build
```

## 7. Запуск приложения с PM2

PM2 позволит вашему сайту работать в фоне и перезапускаться при ошибках.

Установите PM2:
```bash
npm install -g pm2
```

Запустите приложение:
```bash
pm2 start npm --name "anitrack" -- start
```

Настройте автозапуск PM2 при перезагрузке сервера:
```bash
pm2 startup
pm2 save
```

## 8. Настройка Nginx (Прокси)

Nginx будет принимать запросы из интернета и передавать их вашему приложению.

Создайте конфиг сайта:
```bash
nano /etc/nginx/sites-available/anitrack
```

Вставьте следующий конфиг (замените `your-domain.com` на ваш домен):

```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Сохраните и закройте файл.

Активируйте сайт:
```bash
ln -s /etc/nginx/sites-available/anitrack /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default  # Удаляем дефолтный сайт, если есть
```

Проверьте конфигурацию и перезапустите Nginx:
```bash
nginx -t
systemctl restart nginx
```

Теперь ваш сайт должен быть доступен по `http://your-domain.com`.

## 9. Настройка HTTPS (SSL)

Используем Certbot для получения бесплатного SSL сертификата.

Установите Certbot:
```bash
apt install -y certbot python3-certbot-nginx
```

Получите сертификат:
```bash
certbot --nginx -d your-domain.com -d www.your-domain.com
```

Следуйте инструкциям на экране (введите email, согласитесь с условиями). Certbot автоматически обновит конфиг Nginx.

## 10. Права Администратора

Чтобы управлять аниме, вам нужно стать админом.
1. Зарегистрируйтесь на своем сайте.
2. Вернитесь в консоль сервера.
3. Установите `sqlite3` (если еще нет):
   ```bash
   apt install sqlite3
   ```
4. Откройте базу данных:
   ```bash
   sqlite3 prisma/prod.db
   ```
5. Выдайте права (замените email):
   ```sql
   UPDATE User SET role = 'ADMIN' WHERE email = 'your@email.com';
   .exit
   ```

Теперь вы можете зайти на сайт, и у вас появятся кнопки редактирования.

---

### Полезные команды

- Посмотреть логи: `pm2 logs anitrack`
- Перезапустить сайт (после обновлений кода):
  ```bash
  git pull
  npm install
  npx prisma migrate deploy
  npm run build
  pm2 restart anitrack
  ```
