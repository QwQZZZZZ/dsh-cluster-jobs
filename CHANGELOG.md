# Changelog

## 0.3.0

### Added

- An **SSH connection** form on the bundle's page in Plugins: cluster name,
  scheduler, host, account, port, private key file or password file, optional
  jump host, remote job directory, multiple clusters, and the default cluster.
- The form writes sparse volatile configuration entries, so values saved on the
  page override the same fields in a JSON configuration file while untouched
  fields keep their file values.
- Connection settings are read on every tool call, so changes apply without
  restarting the plugin.

### Fixed

- Password authentication for password files without a trailing newline: the
  askpass helper now terminates its output.
- A stale `identityFile` no longer blocks password authentication.
- A host containing spaces or `@` is rejected before connecting.
- Form saves are conflict-checked and cannot create a dangling default-cluster
  reference.

### Changed

- The package name is `dsh-cluster-jobs` for public distribution.
- The offline suite covers 38 checks.
