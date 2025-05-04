FROM node:20-alpine3.21

WORKDIR /app

COPY package*.json ./


RUN npm install 


# COPY config/.env ./

COPY . .

EXPOSE 5000


CMD ["npm", "start"]