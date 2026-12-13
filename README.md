# SIS-ext-webapp

Web frontend of the ReCodEx SIS extension (SIS-CodEx). It works with the Student Information System (SIS) at MFF CUNI:

- **teachers** create and bind [ReCodEx](https://github.com/ReCodEx) groups from their scheduled SIS courses,
- **students** join the ReCodEx groups of the courses they are enrolled in,
- all **users** update their ReCodEx profile data (name, email, ...) from their SIS records,
- **administrators** manage the semester groups and their archival and set when the semesters are open for students and teachers.

This repository contains only the UI: a React/Redux single-page application with a small Express server that renders it on the server side. All data and logic are provided by the backend, [SIS-ext-core](https://github.com/ReCodEx/SIS-ext-core), which has to be deployed separately. Users sign in through an existing ReCodEx instance.

## Requirements

- Node.js 24 or newer (CI tests on Node.js 24 and 26)
- Yarn (the version is pinned in `package.json`; enable it with `corepack enable`)
- A running SIS-ext-core API and a ReCodEx instance

## Installation from git

The default systemd unit expects the app in `/opt/recodex/SIS-ext-webapp`, running as user `recodex`.

```sh
cd /opt/recodex
git clone https://github.com/ReCodEx/SIS-ext-webapp.git
cd SIS-ext-webapp
corepack enable
yarn install
yarn build     # builds the server (bin/server.mjs) and the client bundle (public/)
yarn deploy    # copies the build into ./prod
```

`yarn deploy` assembles a self-contained `prod/` directory (`bin/`, `public/`, `views/`, `etc/`). The first time you run it, it creates `prod/etc/env.json` from `etc/env.json.example`. Later runs never overwrite an existing config.

### Configuration

Edit `prod/etc/env.json`:

| Key | Meaning |
|-----|---------|
| `PORT` | Port the Express server listens on |
| `URL_PATH_PREFIX` | Path prefix when served from a subdirectory (e.g. `/sis`); empty for root |
| `API_BASE` | URL of the SIS-ext-core API |
| `RECODEX_URI` | URL of the ReCodEx web app (used for sign-in and links) |
| `TITLE` | Application title |
| `SKIN` | AdminLTE color skin |
| `PERSISTENT_TOKENS_KEY_PREFIX` | Prefix of the local-storage keys that hold auth tokens |

### Running as a service

```sh
sudo cp install/recodex-sis-ext-web.service /lib/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now recodex-sis-ext-web
```

The service runs `node bin/server.mjs` in the `prod/` directory. You will usually put a reverse proxy (Apache, nginx) in front of it to handle HTTPS.

### Updating

```sh
cd /opt/recodex/SIS-ext-webapp
git pull
yarn install
yarn build && yarn deploy
sudo systemctl restart recodex-sis-ext-web
```

## Development

```sh
yarn install
cp etc/env.json.example etc/env.json   # then edit it
yarn dev        # webpack dev server with hot reload
yarn lint       # ESLint
yarn format     # Prettier (recommended to be integrated into your IDE, run on save)
```

For a local `.env`, see `.env-sample`.

## License

MIT, see [LICENSE](LICENSE).
