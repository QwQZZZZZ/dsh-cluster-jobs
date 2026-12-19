# Changelog

## 0.4.1

### Changed

- Widened `engines.dsh` to `^0.2.3-alpha.4 || ^0.3.0-rc.4` so the plugin loads
  on DSH 0.3.0-rc.4 while retaining support for 0.2.3-alpha.4 and later 0.2.x
  releases.

## 0.4.0

### Added

- Submission defaults on the plugin page for SLURM (`partition`, `qos`,
  `account`, `time`, `gpus`, `cpusPerTask`, `mem`) and PBS (`queue`, `project`,
  `walltime`, `ngpus`, `ncpus`, `mem`). Empty fields inherit the JSON
  configuration or the scheduler default.
- An optional per-cluster usage manual: an inline notes field or a local
  Markdown/text/PDF file. PDF text is extracted on demand; scanned/image-only
  PDFs need OCR first. `cluster_job { action: "guide" }` returns it on demand
  without opening an SSH connection (20 MB source limit, 64 KB response limit);
  a file takes precedence over inline notes.

### Changed

- Settings use sparse entries, so saved fields override the same fields in a
  JSON configuration file while untouched fields keep their file values.

## 0.3.0

### Added

- An **SSH connection** form on the bundle's page in Plugins: cluster name,
  scheduler, host, account, port, private key file or password file, optional
  jump host, remote job directory, multiple clusters, and the default cluster.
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

## 0.2.0

### Added

- PBS backend, multi-cluster configuration, and NSCC ASPIRE 2A support.

## 0.1.0

### Added

- Initial `cluster_job` bundle for SLURM jobs over SSH.
