FROM cypress/base:22.14.0
WORKDIR /tests
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund && npm cache clean --force
COPY cypress.config.js ./
COPY cypress/ ./cypress/
CMD ["npm", "test"]
