gitmodule.exports = {
  apps: [
    {
      name: "karsacv-api",
      cwd: "./apps/api",
      script: "bun",
      args: "run start",
      interpreter: "none",
      autorestart: true,
      watch: false,
      max_memory_restart: "300M",
      env: {
        NODE_ENV: "production",
      },
    },
    {
      name: "karsacv-web",
      cwd: "./apps/web",
      script: "bun",
      args: ".output/server/index.mjs",
      interpreter: "none",
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: "production",
        PORT: "3001",
        HOST: "0.0.0.0",
      },
    },
  ],
};
