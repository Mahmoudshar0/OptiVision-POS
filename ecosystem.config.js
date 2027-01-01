module.exports = {
  "apps": [
    {
      "name": "optivision-backend",
      "cwd": "./backend",
      "script": "dist/index.js",
      "interpreter": "node",
      "watch": false,
      "env": {
        "NODE_ENV": "production",

        "PORT": "3001"
      }
    },
    {
      "name": "optivision-frontend",
      "cwd": "./frontend",
      "script": "node_modules/vite/bin/vite.js",
      "interpreter": "node",
      "watch": false,
      "env": {
        "NODE_ENV": "development"
      }
    }
  ]
}
