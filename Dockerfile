# Use an official Node.js runtime as a parent image
FROM node:22.17-alpine

# Set working directory
WORKDIR /usr/src/app

# Install openssl (needed by Prisma)
RUN apk add --no-cache openssl

# Install prisma CLI separately (optional but recommended)
RUN npm install -g prisma

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the entire project
COPY . .

# Generate Prisma client (very important step!)
RUN npx prisma generate

# Build the application
RUN npm run build

# Expose the port
EXPOSE 4000

# Set environment variables (optional but common for Docker)
ENV NODE_ENV=production

# Start the server using the production build
CMD ["npm", "run", "start:prod"]
