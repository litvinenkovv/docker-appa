FROM node:20-alpine
WORKDIR /app

# Копіюємо лише package.json / package-lock.json, щоб кешувати встановлення
COPY package*.json ./

# Встановлюємо залежності
RUN npm install

# Копіюємо решту коду
COPY . .

RUN mkdir -p /app/data

EXPOSE 5000
CMD ["node", "src/server.js"]
