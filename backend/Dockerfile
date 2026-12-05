
# Use Node.js 22
FROM node:22-alpine

WORKDIR /app

# Copy dependency definitions
COPY package*.json ./

# Install production dependencies only
RUN npm ci --omit=dev

# Copy backend source code
COPY src ./src

# Run as a non-root user
USER node

EXPOSE 5000

CMD ["npm", "start"]
