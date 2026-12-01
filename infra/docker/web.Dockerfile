FROM node:20-alpine
WORKDIR /srv
COPY apps/web/package.json apps/web/package-lock.json* ./
RUN npm install
COPY apps/web .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
