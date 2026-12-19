# Environment

## Development environment

To override docker settings use `compose.override.yml` file. Eg. you can set password for adminer using the `ADMINER_DEFAULT_PASSWORD` environment variable.

## Secrets

Secrets belong to the `secrets` directory. `compose.yml` requires `db_password`, `google_secret` and `auth_secret` (`openssl rand -base64 32`); on the server they live in `/opt/oskar/secrets/` and must exist before deploying, otherwise `docker stack deploy` fails. During local development, evironment variables for the server or harvester will not be prepared by docker. They will instead be loaded from the `.env` or `.env.local` file - see provided `.env.example`.

## Editor

We recommend to use [VS Code](https://code.visualstudio.com/). Following tools might be installed as extensions for VS Code. [More infromation.](https://react.dev/learn/editor-setup)

### Code style

In order to have an uniform code style, please make use of the following tools - related config files are part of the repository:

- [Prettier](https://prettier.io/) - Code formatter
- ESLint
- Stylelint
- [EditorConfig](https://editorconfig.org/)

### Additional tools

These are not required, but make the development experience more comfortable

- Visual Studio IntelliCode
- npm Intellisense
- GraphQL
- GitLens
- Thunder Client

## Browser extensions

- [React Developer Tools](https://react.dev/learn/react-developer-tools)
