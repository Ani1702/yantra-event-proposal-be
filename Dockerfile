# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Install OpenSSL 1.1 compatibility (required for Prisma)
RUN apk add --no-cache openssl1.1-compat

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm ci --only=production

# Generate Prisma Client
RUN npx prisma generate


# Production stage
FROM node:18-alpine

WORKDIR /app

# Install dumb-init AND openssl1.1 compatibility
RUN apk add --no-cache dumb-init openssl1.1-compat

# Copy dependencies from builder
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma

# Copy application code
COPY . .

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    chown -R nodejs:nodejs /app

USER nodejs

EXPOSE 8080

ENTRYPOINT ["dumb-init", "--"]

# Run migrations and start the application
CMD ["sh", "-c", "npx prisma migrate deploy && node server.js"]
