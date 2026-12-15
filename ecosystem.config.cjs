const currentDir =
  process.env.APP_CURRENT_DIR || '/srv/apps/smallinvasion/current';
const logsDir =
  process.env.APP_LOGS_DIR || '/srv/apps/smallinvasion/shared/logs';

module.exports = {
  apps: [
    {
      name: 'smallinvasion',
      script: './server.js',
      cwd: currentDir,
      node_args: '--env-file-if-exists=.env --max-old-space-size=220',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      max_memory_restart: '300M',
      kill_timeout: 5000,
      listen_timeout: 10000,
      env: {
        NODE_ENV: 'production',
        HOSTNAME: '127.0.0.1',
        PORT: process.env.PORT || 3010,
      },
      out_file: `${logsDir}/out.log`,
      error_file: `${logsDir}/error.log`,
      merge_logs: true,
      time: true,
    },
  ],
};
