# ══════════════════════════════════════════════════════════════
# MediConnect — Multi-stage Dockerfile
# ══════════════════════════════════════════════════════════════
# Stage 1: Install dependencies
# Stage 2: Run production server as non-root user

# ── Stage 1: Dependencies ──────────────────────────────────────
FROM node:20-alpine AS deps

WORKDIR /app

# Copy package files first (leverages Docker layer caching)
COPY package*.json ./

# Install production dependencies only
RUN npm ci --only=production && npm cache clean --force


# ── Stage 2: Production Runtime ────────────────────────────────
FROM node:20-alpine AS production

# Security: run as non-root user
RUN addgroup -g 1001 -S mediconnect \
  && adduser -S mediconnect -u 1001 -G mediconnect

WORKDIR /app

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy application source (order matters for caching)
COPY package*.json ./
COPY src/ ./src/
COPY public/ ./public/
COPY views/ ./views/
COPY app.js ./

# Set ownership to non-root user
RUN chown -R mediconnect:mediconnect /app

USER mediconnect

# Expose port
EXPOSE 3000

# Health check — verify the server responds
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD wget -qO- http://localhost:3000/ || exit 1

# Start server
CMD ["node", "app.js"]
