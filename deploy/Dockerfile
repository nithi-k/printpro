# One Node image for the Commerce API and the PrintPro shop (same repo, npm workspaces).
FROM node:22-bookworm-slim
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
COPY apps/shop-printpro/package.json apps/shop-printpro/
COPY services/commerce-api/package.json services/commerce-api/
COPY packages/commerce-sdk/package.json packages/commerce-sdk/
RUN npm ci --no-audit --no-fund --ignore-scripts
COPY . .
