const { defineConfig } = require("cypress");

module.exports = defineConfig({
  ...(process.env.CYPRESS_PROJECT_ID ? { projectId: process.env.CYPRESS_PROJECT_ID } : {}),
  e2e: {
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
    baseUrl: 'http://localhost:3000/api/'
  },
});
