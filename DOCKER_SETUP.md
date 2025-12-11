# Docker Setup Guide

This document explains how to run the Yantra Event Proposal Backend with Docker, Traefik, and SSL certificates.

## Prerequisites

- Docker and Docker Compose installed
- A domain name pointing to your server
- Cloudflare account (for DNS challenge and SSL certificates)

## Setup Instructions

### 1. Configure Environment Variables

Copy the example environment file and edit it with your actual values:

```bash
cp .env.example .env
```

Edit `.env` and configure:
- `DOMAIN`: Your domain name (e.g., `example.com`)
- `CF_API_EMAIL`: Your Cloudflare email
- `CF_DNS_API_TOKEN`: Your Cloudflare API token (with DNS edit permissions)
- Database credentials
- Other application-specific variables

### 2. Generate Traefik Dashboard Credentials

Generate a password hash for the Traefik dashboard:

```bash
echo $(htpasswd -nb admin your_password) | sed -e s/\\$/\\$\\$/g
```

Copy the output and set it as `TRAEFIK_DASHBOARD_CREDENTIALS` in your `.env` file.

**Note**: If you don't have `htpasswd`, install it:
- Ubuntu/Debian: `sudo apt-get install apache2-utils`
- macOS: `brew install httpd`

### 3. Configure DNS

Add the following DNS records in Cloudflare (or your DNS provider):

- `api.yourdomain.com` → A record pointing to your server IP
- `traefik.yourdomain.com` → A record pointing to your server IP (optional, for dashboard)

### 4. Create Docker Network

The proxy network should already be created, but if not:

```bash
docker network create proxy
```

### 5. Start the Services

```bash
docker-compose up -d
```

### 6. View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f app
docker-compose logs -f traefik
docker-compose logs -f db
```

## Services

### Traefik (Reverse Proxy)
- **Ports**: 80 (HTTP), 443 (HTTPS)
- **Dashboard**: `https://traefik.yourdomain.com`
- Automatically obtains SSL certificates via Let's Encrypt
- Redirects HTTP to HTTPS

### Application (Node.js API)
- **URL**: `https://api.yourdomain.com`
- Runs on port 8080 internally
- Automatically runs Prisma migrations on startup

### PostgreSQL Database
- **Port**: 5432 (exposed for development, remove in production)
- Persistent data stored in Docker volume

## SSL Certificates

Traefik automatically obtains SSL certificates from Let's Encrypt using Cloudflare DNS challenge:
- Certificates are stored in `traefik-data/acme.json`
- Automatic renewal
- Wildcard certificate support

## Useful Commands

### Stop all services
```bash
docker-compose down
```

### Rebuild and restart
```bash
docker-compose up -d --build
```

### Run Prisma migrations manually
```bash
docker-compose exec app npx prisma migrate deploy
```

### Access database
```bash
docker-compose exec db psql -U yantra_user -d yantra_proposal_db
```

### View database data
```bash
docker-compose exec app npx prisma studio
```

### Remove all data (including volumes)
```bash
docker-compose down -v
```

## Security Considerations

1. **Never commit `.env`** - It contains sensitive credentials
2. **Protect `acme.json`** - Contains SSL certificates (already set to 600 permissions)
3. **Use strong passwords** - For database and Traefik dashboard
4. **Limit database exposure** - Remove port mapping in production
5. **Configure firewall** - Only allow ports 80 and 443

## Troubleshooting

### SSL Certificate Issues

1. Check Traefik logs:
   ```bash
   docker-compose logs traefik
   ```

2. Verify Cloudflare API token has DNS edit permissions

3. Ensure DNS records are properly configured

### Database Connection Issues

1. Check if database is running:
   ```bash
   docker-compose ps
   ```

2. Verify DATABASE_URL in `.env`

3. Check database logs:
   ```bash
   docker-compose logs db
   ```

### Application Issues

1. Check application logs:
   ```bash
   docker-compose logs app
   ```

2. Verify all environment variables are set

3. Ensure migrations ran successfully

## Production Recommendations

1. Remove database port exposure from `docker-compose.yml`
2. Set up regular database backups
3. Monitor logs with a logging solution
4. Implement rate limiting
5. Set up health checks
6. Use Docker secrets for sensitive data
7. Configure proper log rotation
8. Set up monitoring and alerting

## Alternative: Let's Encrypt HTTP Challenge

If you prefer HTTP challenge instead of DNS challenge, modify `traefik-data/traefik.yml`:

```yaml
certificatesResolvers:
  letsencrypt:
    acme:
      email: your-email@example.com
      storage: acme.json
      httpChallenge:
        entryPoint: http
```

And update the labels in `docker-compose.yml` to use `letsencrypt` instead of `cloudflare`.
