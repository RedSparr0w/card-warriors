# Optional development tools

Nothing in this directory is required to run the game. The Docker image excludes it.

- [extractors/](extractors/README.md): Python tools for extracting data from locally owned original retail PAKs. Includes a synthetic decoder test suite.
- [balance/](balance/README.md): Node.js simulation tools and old results for comparing deck strength.

Keep newly generated export directories and simulation output separate from runtime source and historical results. Review any extracted changes before applying them to `src/data/` or `public/data/`.
