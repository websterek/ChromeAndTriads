FROM node:24-alpine
WORKDIR /app
COPY server.js package.json ./
COPY dist/Chrome-and-Triads.html ./dist/
LABEL org.opencontainers.image.title="Chrome & Triads: Zero-Day Syndicate" \
      org.opencontainers.image.version="1.0.0"
USER node
EXPOSE 8080
CMD ["node","server.js"]
