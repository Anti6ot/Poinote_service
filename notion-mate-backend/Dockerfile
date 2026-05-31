# Используем стабильную версию Node
FROM node:18-alpine

# Создаём рабочую директорию
WORKDIR /app

# Копируем только файлы зависимостей
COPY package*.json ./

# Устанавливаем зависимости (production)
RUN npm ci --only=production

# Копируем исходный код
COPY . .

# Создаём папку для загрузок
RUN mkdir -p uploads

# Открываем порт
EXPOSE 4000

# Запуск приложения
CMD ["node", "src/app.js"]