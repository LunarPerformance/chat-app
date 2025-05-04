# Build Stage
FROM node:18-alpine AS build

WORKDIR /app

# Copy package.json and install dependencies
COPY package*.json ./

RUN npm install 

# Copy the rest of the app
COPY . .

# Build Vite project
RUN npm run build

# Production Stage
FROM nginx:stable-alpine AS production

# Copy built files (Vite outputs to dist/)
COPY --from=build /app/dist /usr/share/nginx/html
COPY --from=build /app/dist /etc/nginx/html

# Expose port 80
EXPOSE 80

# Start Nginx
