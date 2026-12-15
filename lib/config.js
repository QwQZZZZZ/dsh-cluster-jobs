/**
 * Connection configuration for the cluster-jobs plugin.
 *
 * Two user-owned sources feed the effective configuration:
 *
 * 1. the bundle's settings page (Plugins -> Cluster jobs), stored in the
 *    profile's plugin configuration; and
 * 2. a JSON file, for scripted or shared setups.
 *
 * The profile configuration wins per field over the file, and clusters are
 * merged by name. No secret material is ever read from either source: a private
 * key and a password file are referenced by path.
 */
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { isAbsolute, join, resolve } from 'node:path'

/** Built-in defaults, overridden by the configuration file and plugin settings. */
export const DEFAULTS = Object.freeze({
  /** SSH host name or address of the cluster login node. */
  host: '',
  /** Remote login account. */
  user: '',
  /** SSH port. */
  port: 22,
  /** Authentication mechanism: a private key or a stored password. */
  authMode: 'key',
  /** Private key used for authentication; empty lets the SSH client choose. */
  identityFile: '',
  /** File whose first line is the account password; used when authMode is password. */
  passwordFile: '',
  /** Local SSH client executable. */
  sshBinary: 'ssh',
  /** Local scp executable. */
  scpBinary: 'scp',
  /** Extra arguments placed before the SSH destination (wrappers, jump hosts). */
  sshPrefixArgs: [],
  /** Extra arguments placed before the scp paths. */
  scpPrefixArgs: [],
  /** Remote directory that receives submitted job directories. */
  remoteRoot: '~/dsh-jobs',
  /** TCP connect timeout passed to the SSH client. */
  connectTimeoutSeconds: 15,
  /** Default deadline for one remote command. */
  commandTimeoutMs: 90_000,
  /** Host key policy passed to the SSH client. */
  knownHostsPolicy: 'accept-new',
  /** Local directory for the job registry; empty means `<DSH_HOME>/cluster-jobs`. */
  stateDir: '',
  /** Append every remote command and its outcome to `commands.log`. */
  debug: false,
  /** Inline cluster usage notes returned by the guide action. */
  manual: '',
  /** Local Markdown/text file with the cluster usage manual; takes precedence over manual. */
  manualFile: '',
  /** Scheduler on the cluster: `slurm` (sbatch) or `pbs` (qsub). */
  scheduler: 'slurm',
  /** Default SLURM submission options merged under per-call overrides. */
  slurm: {
    partition: '',
    qos: '',
    account: '',
    time: '',
    gpus: '',
    cpusPerTask: '',
    mem: '',
    nodes: '',
    extra: [],
  },
  /** Default PBS Professional submission options merged under per-call overrides. */
  pbs: {
    queue: '',
    project: '',
    walltime: '',
    ngpus: '',
    ncpus: '',
    mem: '',
    select: '',
    extra: [],
  },
})

/** Cordis' cross-copy marker for a volatile configuration reference. */
const VOLATILE_WRITE = Symbol.for('cosmokit.volatile.write')

/**
 * Replace Cordis volatile configuration references with their current values.
 *
 * `apply` receives the resolved plugin configuration once; a volatile field is
 * a stable reference whose value changes when the settings page saves. Reading
 * through this helper on every tool call therefore picks up a new connection
 * without restarting the plugin.
 * @param {unknown} value - resolved configuration, a volatile reference, or plain data.
 * @returns {unknown} detached plain data.
 */
export function plainConfig(value) {
  if (typeof value === 'object' && value !== null && VOLATILE_WRITE in value) {
    return plainConfig(value.get())
  }
  if (Array.isArray(value)) return value.map(plainConfig)
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, plainConfig(child)]))
  }
  return value
}

/** Whether a value is a non-array object. */
function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Merge `over` onto `under`, skipping absent (`undefined`) members.
 * @param {unknown} under - lower-precedence value.
 * @param {unknown} over - higher-precedence value.
 * @returns {unknown} merged value; arrays and scalars replace wholesale.
 */
function mergeDefined(under, over) {
  if (!isPlainObject(under) || !isPlainObject(over)) return over === undefined ? under : over
  const merged = { ...under }
  for (const [key, value] of Object.entries(over)) {
    if (value === undefined) continue
    merged[key] = isPlainObject(value) && isPlainObject(merged[key]) ? mergeDefined(merged[key], value) : value
  }
  return merged
}

/** A cluster map, an invalid non-object value (for the resolver to report), or undefined when absent. */
function clusterMap(value) {
  if (value === undefined || value === null) return undefined
  if (!isPlainObject(value)) return value
  return Object.keys(value).length > 0 ? value : undefined
}

/**
 * Merge file clusters and settings clusters by name.
 * @param {object|undefined} fileValue - clusters from the JSON file.
 * @param {object|undefined} patchValue - clusters from the plugin settings.
 * @returns {object|undefined} merged cluster map, or undefined when neither side declares one.
 */
function mergeClusters(fileValue, patchValue) {
  const fileClusters = clusterMap(fileValue)
  const patchClusters = clusterMap(patchValue)
  if (fileClusters === undefined) return patchClusters
  if (patchClusters === undefined) return fileClusters
  if (!isPlainObject(fileClusters)) return patchClusters
  if (!isPlainObject(patchClusters)) return patchClusters
  const merged = { ...fileClusters }
  for (const [name, entry] of Object.entries(patchClusters)) {
    merged[name] = isPlainObject(merged[name]) && isPlainObject(entry)
      ? mergeDefined(merged[name], entry)
      : entry
  }
  return merged
}

/**
 * Expand a leading `~` in a local path.
 * @param {string} value - possibly home-relative local path.
 * @returns {string} absolute local path.
 */
export function expandHome(value) {
  if (value === '~') return homedir()
  if (value.startsWith('~/') || value.startsWith('~\\')) return join(homedir(), value.slice(2))
  return value
}

/** Directory holding DSH user state. */
function dshHome() {
  const configured = process.env.DSH_HOME?.trim()
  return configured ? configured : join(homedir(), '.dsh')
}

/**
 * Candidate configuration files, in precedence order.
 * @param {{ configFile?: string }} patchConfig - plugin settings.
 * @param {string} [cwd] - session working directory for the workspace file.
 * @returns {string[]} absolute paths to test.
 */
export function configCandidates(patchConfig, cwd = process.cwd()) {
  const candidates = []
  if (typeof patchConfig?.configFile === 'string' && patchConfig.configFile.trim() !== '') {
    candidates.push(expandHome(patchConfig.configFile.trim()))
  }
  const fromEnv = process.env.DSH_CLUSTER_CONFIG?.trim()
  if (fromEnv) candidates.push(expandHome(fromEnv))
  candidates.push(join(cwd, '.dsh-cluster.json'))
  candidates.push(join(dshHome(), 'cluster.json'))
  return candidates.map(path => (isAbsolute(path) ? path : resolve(cwd, path)))
}

/**
 * Read the first existing configuration file.
 * @param {{ configFile?: string }} patchConfig - plugin settings.
 * @param {string} [cwd] - session working directory for the workspace file.
 * @returns {{ values: object, source: string, problems: string[] }} file contents and their path.
 */
export function readConfigFile(patchConfig, cwd = process.cwd()) {
  for (const path of configCandidates(patchConfig, cwd)) {
    if (!existsSync(path)) continue
    try {
      const parsed = JSON.parse(readFileSync(path, 'utf8'))
      if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { values: {}, source: path, problems: [`${path} must contain a JSON object`] }
      }
      return { values: parsed, source: path, problems: [] }
    } catch (error) {
      return { values: {}, source: path, problems: [`Cannot read ${path}: ${error.message}`] }
    }
  }
  return { values: {}, source: '', problems: [] }
}

/**
 * Merge defaults, the JSON file, and the settings page into one effective config.
 * @param {object} patchConfig - plugin configuration, possibly holding volatile references.
 * @param {{ cwd?: string }} [context] - session working directory for the workspace file.
 * @returns {{ config: object, source: string, settingsConfigured: boolean, problems: string[] }} effective settings.
 */
export function loadConfig(patchConfig = {}, context = {}) {
  const patch = plainConfig(patchConfig) ?? {}
  const file = readConfigFile(patch, context.cwd)
  const problems = [...file.problems]
  const fileValues = isPlainObject(file.values) ? file.values : {}
  const config = {
    ...DEFAULTS,
    ...fileValues,
    ...stripConfigFile(patch),
  }
  if (typeof patch.configFile === 'string') config.configFile = patch.configFile
  config.slurm = mergeDefined(
    { ...DEFAULTS.slurm, ...(isPlainObject(fileValues.slurm) ? fileValues.slurm : {}) },
    isPlainObject(patch.slurm) ? patch.slurm : {},
  )
  config.pbs = mergeDefined(
    { ...DEFAULTS.pbs, ...(isPlainObject(fileValues.pbs) ? fileValues.pbs : {}) },
    isPlainObject(patch.pbs) ? patch.pbs : {},
  )

  const clusters = mergeClusters(fileValues.clusters, patch.clusters)
  if (clusters === undefined) delete config.clusters
  else config.clusters = clusters

  const fileDefault = typeof fileValues.defaultCluster === 'string' ? fileValues.defaultCluster.trim() : ''
  const patchDefault = typeof patch.defaultCluster === 'string' ? patch.defaultCluster.trim() : ''
  if (patchDefault !== '') config.defaultCluster = patchDefault
  else if (fileDefault !== '') config.defaultCluster = fileDefault
  else delete config.defaultCluster

  if (!Array.isArray(config.sshPrefixArgs)) {
    problems.push('sshPrefixArgs must be an array of strings')
    config.sshPrefixArgs = []
  }
  if (!Array.isArray(config.scpPrefixArgs)) {
    problems.push('scpPrefixArgs must be an array of strings')
    config.scpPrefixArgs = []
  }
  if (!Array.isArray(config.slurm.extra)) {
    problems.push('slurm.extra must be an array of strings')
    config.slurm.extra = []
  }
  if (!Array.isArray(config.pbs.extra)) {
    problems.push('pbs.extra must be an array of strings')
    config.pbs.extra = []
  }
  config.port = Number(config.port)
  config.connectTimeoutSeconds = Number(config.connectTimeoutSeconds)
  config.commandTimeoutMs = Number(config.commandTimeoutMs)
  for (const [key, value] of [['port', config.port], ['connectTimeoutSeconds', config.connectTimeoutSeconds], ['commandTimeoutMs', config.commandTimeoutMs]]) {
    if (!Number.isFinite(value) || value <= 0) problems.push(`${key} must be a positive number`)
  }
  if (!config.stateDir) config.stateDir = join(dshHome(), 'cluster-jobs')
  else config.stateDir = expandHome(config.stateDir)

  const settingsConfigured = patchDefault !== ''
    || clusterMap(patch.clusters) !== undefined
    || Object.keys(stripConfigFile(patch)).length > 0
  return { config, source: file.source, settingsConfigured, problems }
}

/**
 * Remove keys that are merged individually or only steer configuration loading.
 * @param {object} value - plugin configuration.
 * @returns {object} fields that override the configuration file directly.
 */
function stripConfigFile(value) {
  const {
    configFile: _configFile,
    config: _config,
    clusters: _clusters,
    defaultCluster: _defaultCluster,
    slurm: _slurm,
    pbs: _pbs,
    ...rest
  } = value ?? {}
  return rest
}

/**
 * Describe why a connection cannot be attempted.
 * @param {object} config - effective configuration.
 * @returns {string[]} human-readable problems, empty when usable.
 */
export function connectionProblems(config) {
  const problems = []
  if (!config.host) problems.push('host is empty')
  if (!config.user) problems.push('user is empty')
  if (config.host && /[\s@]/.test(config.host)) problems.push('host must not contain spaces or @')
  if (config.user && /[\s@]/.test(config.user)) problems.push('user must not contain spaces or @')
  if (config.authMode !== 'key' && config.authMode !== 'password') {
    problems.push('authMode must be "key" or "password"')
  }
  if (config.authMode === 'password') {
    if (!config.passwordFile) problems.push('passwordFile is empty for authMode "password"')
    else if (!existsSync(expandHome(config.passwordFile))) problems.push(`passwordFile does not exist: ${config.passwordFile}`)
  }
  // Password mode never passes the key to ssh, so a stale path left over from
  // key mode must not block an otherwise valid password connection.
  if (config.authMode !== 'password' && config.identityFile && !existsSync(expandHome(config.identityFile))) {
    problems.push(`identityFile does not exist: ${config.identityFile}`)
  }
  return problems
}
