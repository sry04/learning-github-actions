# mini-product-service

To install dependencies:

```bash
bun install
```

To run:

```bash
bun run index.ts
```

To run with Docker Compose development watch mode:

```bash
docker compose up --watch
```

Changes to `index.ts` restart the app automatically. Changes to dependencies
in `package.json` or `bun.lock` rebuild the app image.

To type check:

```bash
bun check
```

Run `bun fmt` to format the code.

The MySQL connection allows RSA public-key retrieval because the default MySQL 8
authentication plugin requires it over the Compose network. Use TLS instead when
connecting over an untrusted network.

This project was created using `bun init` in bun v1.4.5. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.
