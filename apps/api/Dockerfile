FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY apps/api/package*.json ./apps/api/

RUN npm install

COPY . .

RUN npx prisma generate --schema=./apps/api/prisma/schema.prisma

EXPOSE 3000

CMD ["npm", "run", "start:dev", "--prefix", "apps/api"]
