# Mono-repo of dependencies

This has a bunch of my little NPM modules.

This is mostly written to work with [Bun](https://bun.sh) but for all of Bun's
claims of great correctness, the support for workspaces and catalogs are
_really_ bad. So, instead, this repo uses `pnpm`. Do _not_ do `bun install` or
the like in here!

- `pnpm install` is the right thing to setup the repo.

- `pnpm -r --filter "./modules/**" publish --access public` is how to publish.

- `pnpm update --latest` will update stuff, but then you have to update the
  `pnpm-workspace.yaml` file, too. Bleh.

Everything else you can use Bun if you want.
