/**
 * Browser half of the cluster-jobs bundle: the SSH connection form on the
 * bundle's page in Plugins.
 *
 * The form edits the plugin's volatile configuration through the shared
 * settings form service, so a save lands in the active profile and the running
 * Host tool reads the new values on its next call. Only paths to key material
 * are stored, and a save writes only the fields the reader changed: a JSON
 * configuration file keeps every field the form did not touch.
 */
window.__ModuleLoader__.load({
  id: 'dsh-cluster-jobs',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /** Dictionary namespace owned by this browser half. */
    const NS = 'clusterJobs'
    /** Loader entry id whose configuration this page edits. */
    const ENTRY = 'cluster-jobs'
    /** Loader address form some compositions report for nested bundle rows. */
    const ADDRESSED_ENTRY = 'include:cluster-jobs'
    /** Bundle package name the Plugins page keys the section by. */
    const BUNDLE = 'dsh-cluster-jobs'

    /** English copy. */
    const en = {
      summary: 'SSH login details for this cluster.',
      title: 'SSH connection',
      hint: 'Enter the login details for the cluster you want to use. They are saved in this DSH profile and read by the cluster_job tool; a JSON configuration file still works as an alternative.',
      precedence: 'Values saved here take precedence over the same fields in a JSON configuration file. Untouched fields keep their file value.',
      fileNote: 'Only clusters saved in this profile are listed here. A cluster that exists only in a JSON configuration file is still used by the tool.',
      clusters: 'Clusters',
      newClusterName: 'New cluster name',
      add: 'Add',
      remove: 'Remove',
      removeClusterName: 'Remove cluster {name}',
      default: 'Default',
      defaultCluster: 'Default cluster',
      defaultFromConfig: 'Configured default (file or first cluster)',
      scheduler: 'Scheduler',
      slurm: 'SLURM (sbatch)',
      pbs: 'PBS (qsub)',
      host: 'Host (address)',
      hostHint: 'Login node name or IP address, for example slurm.example.edu.',
      hostPlaceholder: 'slurm.example.edu',
      user: 'User',
      userPlaceholder: 'your-account',
      port: 'Port',
      authMode: 'Authentication',
      key: 'Private key',
      password: 'Password file',
      identityFile: 'Private key file',
      identityFileHint: 'Absolute path to the private key on this machine. Leave empty to use the SSH agent or the client default key.',
      keyPlaceholder: 'C:/Users/you/.ssh/cluster_key',
      passwordFile: 'Password file',
      passwordFileHint: 'File whose first line is the account password. A key is preferable when the cluster accepts one.',
      passwordPlaceholder: 'C:/Users/you/.dsh/cluster-password.txt',
      jumpHost: 'Jump host (optional)',
      jumpHostHint: 'Enter user@jump-host; -J is added to both ssh and scp. For other ssh/scp arguments, use a JSON configuration file.',
      jumpPlaceholder: 'user@jump.example.edu',
      remoteRoot: 'Remote job directory',
      remoteRootHint: 'Parent directory for uploaded job scripts and their output.',
      submissionDefaults: 'Submission defaults',
      submissionDefaultsHint: 'Defaults for submit. Leave a field empty to use the JSON configuration or the scheduler default.',
      partition: 'Partition',
      qos: 'QoS',
      account: 'Account',
      time: 'Time limit',
      gpus: 'GPUs',
      cpusPerTask: 'CPUs per task',
      mem: 'Memory',
      queue: 'Queue',
      project: 'Project',
      walltime: 'Wall time',
      ngpus: 'GPUs',
      ncpus: 'CPUs',
      usageManual: 'Cluster usage manual',
      usageManualHint: 'The agent can read this on demand with cluster_job { action: "guide" }. It is stored in this profile, not in the plugin package.',
      manualFile: 'Manual file',
      manualFileHint: 'Local Markdown, text, or PDF file. PDF text is extracted on demand. Takes precedence over inline notes. Use an absolute path or ~/...',
      manualNotes: 'Inline notes',
      manualNotesHint: 'Short rules or reminders for the agent. Do not include passwords or keys.',
      manualNotesPlaceholder: 'Example: use partition gpu-partition, QoS normal, module load cuda/12.2',
      save: 'Save',
      saving: 'Saving…',
      discard: 'Discard',
      saved: 'Saved',
      unsaved: 'Unsaved changes',
      nothingToSave: 'No changes to save.',
      saveFailed: 'The settings service did not save these values. They were rejected or the profile is not writable; adjust them and try again.',
      saveError: 'Could not save: {message}',
      settingsChanged: 'Connection settings changed elsewhere. The form was reloaded; please enter your changes again.',
      loading: 'Loading connection settings…',
      unavailable: 'Connection settings are not available in this profile. Make sure the Cluster jobs bundle is enabled and the settings service is running.',
      readOnly: 'This profile does not accept configuration writes, so the values are read-only.',
      hostMissing: 'Host is empty; the cluster_job tool cannot connect yet.',
      hostInvalid: 'Host must not contain spaces or @.',
      userMissing: 'User is empty; the cluster_job tool cannot connect yet.',
      userInvalid: 'User must not contain spaces or @.',
      passwordMissing: 'Password file is empty; the cluster_job tool cannot connect in password mode.',
      portInvalid: 'Enter a whole number from 1 to 65535.',
      nameTaken: 'That cluster name is already used.',
      checkHint: 'After saving, ask the agent to run cluster_job with action "check" to verify the connection.',
      emptyState: 'No cluster is configured yet. Add one below, then save.',
    }

    /** Chinese copy. */
    const zh = {
      summary: '该集群的 SSH 登录信息。',
      title: 'SSH 连接',
      hint: '填写要使用集群的登录信息。信息保存在当前 DSH 配置档中，由 cluster_job 工具读取；也可以继续使用 JSON 配置文件。',
      precedence: '这里保存的值会覆盖 JSON 配置文件中的同名字段；未修改的字段继续使用文件中的值。',
      fileNote: '这里只列出保存在当前配置档中的集群；只存在于 JSON 配置文件中的集群仍会被工具使用。',
      clusters: '集群',
      newClusterName: '新集群名称',
      add: '添加',
      remove: '移除',
      removeClusterName: '移除集群 {name}',
      default: '默认',
      defaultCluster: '默认集群',
      defaultFromConfig: '跟随配置默认（文件或第一个集群）',
      scheduler: '调度器',
      slurm: 'SLURM（sbatch）',
      pbs: 'PBS（qsub）',
      host: '主机地址',
      hostHint: '登录节点的主机名或 IP 地址，例如 slurm.example.edu。',
      hostPlaceholder: 'slurm.example.edu',
      user: '用户名',
      userPlaceholder: '你的账号',
      port: '端口',
      authMode: '认证方式',
      key: '私钥',
      password: '密码文件',
      identityFile: '私钥文件',
      identityFileHint: '本机上私钥的绝对路径。留空则使用 SSH agent 或客户端默认密钥。',
      keyPlaceholder: 'C:/Users/you/.ssh/cluster_key',
      passwordFile: '密码文件',
      passwordFileHint: '文件第一行是账号密码。集群支持密钥时优先使用密钥。',
      passwordPlaceholder: 'C:/Users/you/.dsh/cluster-password.txt',
      jumpHost: '跳板机（可选）',
      jumpHostHint: '填写 user@jump-host，保存时会为 ssh 和 scp 都加上 -J。需要其他 ssh/scp 参数时请使用 JSON 配置文件。',
      jumpPlaceholder: 'user@jump.example.edu',
      remoteRoot: '远程作业目录',
      remoteRootHint: '上传的作业脚本及其输出所在的父目录。',
      submissionDefaults: '提交默认参数',
      submissionDefaultsHint: '以下默认值用于 submit；留空则使用 JSON 配置或调度器默认值。',
      partition: '分区',
      qos: 'QoS',
      account: '账户',
      time: '时间限制',
      gpus: 'GPU 数',
      cpusPerTask: '每任务 CPU 数',
      mem: '内存',
      queue: '队列',
      project: '项目',
      walltime: '运行时间上限',
      ngpus: 'GPU 数',
      ncpus: 'CPU 数',
      usageManual: '集群使用手册',
      usageManualHint: '智能体可通过 cluster_job { action: "guide" } 按需读取。内容保存在当前配置档，不会进入插件包。',
      manualFile: '手册文件',
      manualFileHint: '本地 Markdown、文本或 PDF 文件；PDF 文本会按需提取。优先级高于内联说明。填写绝对路径或 ~/...。',
      manualNotes: '内联说明',
      manualNotesHint: '给智能体的简短规则或提醒；不要包含密码或密钥。',
      manualNotesPlaceholder: '示例：使用分区 gpu-partition、QoS normal、module load cuda/12.2',
      save: '保存',
      saving: '正在保存…',
      discard: '放弃修改',
      saved: '已保存',
      unsaved: '有未保存的修改',
      nothingToSave: '没有需要保存的修改。',
      saveFailed: '设置服务没有保存这些值：可能被校验拒绝，或当前配置档不允许写入；请调整后重试。',
      saveError: '保存失败：{message}',
      settingsChanged: '连接设置在别处发生了变化，表单已重新加载；请重新填写修改。',
      loading: '正在读取连接设置…',
      unavailable: '当前配置档不提供连接设置。请确认“集群作业”插件已启用，并且设置服务正在运行。',
      readOnly: '当前配置档不接受配置写入，因此这些值只能查看。',
      hostMissing: '主机地址为空，cluster_job 工具暂时无法连接。',
      hostInvalid: '主机地址不能包含空格或 @。',
      userMissing: '用户名为空，cluster_job 工具暂时无法连接。',
      userInvalid: '用户名不能包含空格或 @。',
      passwordMissing: '密码文件为空，cluster_job 以密码模式连接前需要它。',
      portInvalid: '请输入 1 到 65535 之间的整数。',
      nameTaken: '该集群名称已存在。',
      checkHint: '保存后，让智能体运行 cluster_job 的 check 动作以验证连接。',
      emptyState: '尚未配置集群。请在下方添加一个集群并保存。',
    }

    /** Styles scoped to this page; only theme tokens are used for color. */
    const styles = `
      .cjs-wrap { display: flex; flex-direction: column; gap: 14px; max-width: 760px; box-sizing: border-box; }
      .cjs-head { display: flex; flex-direction: column; gap: 6px; }
      .cjs-title { margin: 0; font-size: 14px; font-weight: 600; color: var(--dsw-alias-label-primary); }
      .cjs-hint { margin: 0; font-size: 12px; line-height: 1.6; color: var(--dsw-alias-label-secondary); }
      .cjs-tabs { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
      .cjs-tab { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; height: 28px; padding: 0 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; cursor: pointer; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .cjs-tab[data-active="true"] { border-color: var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
      .cjs-badge { flex: none; font-size: 11px; line-height: 1; padding: 2px 5px; border-radius: 999px; background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base); }
      .cjs-panel { display: flex; flex-direction: column; gap: 12px; padding: 14px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); }
      .cjs-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
      .cjs-name { min-width: 0; overflow-wrap: anywhere; font-size: 13px; font-weight: 600; color: var(--dsw-alias-label-primary); }
      .cjs-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
      .cjs-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
      .cjs-field[data-span="2"] { grid-column: 1 / -1; }
      .cjs-subhead { display: flex; flex-direction: column; gap: 4px; padding-top: 12px; border-top: 1px solid var(--dsw-alias-border-l1); }
      .cjs-subtitle { font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-primary); }
      .cjs-label { display: flex; flex-direction: column; gap: 5px; min-width: 0; font-size: 12px; font-weight: 500; color: var(--dsw-alias-label-primary); }
      .cjs-input, .cjs-select { width: 100%; box-sizing: border-box; height: 32px; padding: 0 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 7px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; }
      .cjs-input::placeholder { color: var(--dsw-alias-state-idle-primary); }
      .cjs-textarea { height: auto; min-height: 96px; padding: 8px 9px; resize: vertical; line-height: 1.5; }
      .cjs-input:focus, .cjs-select:focus { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -1px; }
      .cjs-input[readonly], .cjs-input:disabled, .cjs-select:disabled { opacity: 0.7; }
      .cjs-note { margin: 0; font-size: 11px; line-height: 1.5; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
      .cjs-warn { margin: 0; font-size: 11px; line-height: 1.5; color: var(--dsw-alias-state-warn-primary); }
      .cjs-error { margin: 0; font-size: 12px; line-height: 1.5; color: var(--dsw-alias-state-error-primary); }
      .cjs-ok { margin: 0; font-size: 12px; color: var(--dsw-alias-state-success-primary); }
      .cjs-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
      .cjs-button { height: 30px; padding: 0 12px; border-radius: 7px; border: 1px solid var(--dsw-alias-border-l2); background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; cursor: pointer; }
      .cjs-button[data-kind="primary"] { border-color: transparent; background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base); }
      .cjs-button:disabled { opacity: 0.5; cursor: default; }
      .cjs-button:focus-visible, .cjs-tab:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
      .cjs-add { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
      .cjs-add .cjs-input { width: 180px; }
      @media (hover: hover) { .cjs-tab:hover { background: var(--dsw-alias-bg-layer-2); } .cjs-button:hover { background: var(--dsw-alias-bg-layer-2); } .cjs-button[data-kind="primary"]:hover { filter: brightness(1.05); } }
      @media (pointer: coarse) { .cjs-input, .cjs-select { height: 36px; font-size: 16px; } }
      @media (max-width: 640px) { .cjs-grid { grid-template-columns: 1fr; } .cjs-add .cjs-input { width: 100%; } }
    `

    /** Whether a value is a plain non-array object. */
    function isObject(value) {
      return value !== null && typeof value === 'object' && !Array.isArray(value)
    }

    /** Deep-copy JSON-shaped data. */
    function clone(value) {
      return value === undefined ? undefined : JSON.parse(JSON.stringify(value))
    }

    /** Render a stored value as editable text, using a display fallback when absent. */
    function textOf(entry, key, fallback = '') {
      return entry[key] === undefined || entry[key] === null ? fallback : String(entry[key])
    }

    /** The port shown for an entry whose port field may be absent. */
    function portOf(entry) {
      return entry.port === undefined ? '22' : String(entry.port)
    }

    /** Display the jump host without its -J option. */
    function jumpText(entry) {
      const args = Array.isArray(entry.sshPrefixArgs) && entry.sshPrefixArgs.length > 0
        ? entry.sshPrefixArgs
        : entry.scpPrefixArgs
      if (!Array.isArray(args)) return ''
      if (args.length === 2 && args[0] === '-J') return String(args[1])
      return args.join(' ')
    }

    /** Turn the jump field into client arguments; the -J option is added here. */
    function jumpArgs(text) {
      const trimmed = String(text ?? '').trim()
      return trimmed === '' ? [] : ['-J', trimmed]
    }

    /** Fields the form edits as text; empty values are removed so the file value applies. */
    const TEXT_FIELDS = new Set([
      'scheduler', 'host', 'user', 'authMode', 'identityFile', 'passwordFile',
      'sshBinary', 'scpBinary', 'remoteRoot', 'knownHostsPolicy', 'stateDir', 'manual', 'manualFile',
    ])

    /** Editable SLURM defaults: [field, label key, example placeholder]. */
    const SLURM_DEFAULT_FIELDS = [
      ['partition', 'partition', 'gpu-partition'],
      ['qos', 'qos', 'normal'],
      ['account', 'account', 'your-account'],
      ['time', 'time', '01:00:00'],
      ['gpus', 'gpus', '1'],
      ['cpusPerTask', 'cpusPerTask', '1'],
      ['mem', 'mem', '16gb'],
    ]

    /** Editable PBS defaults: [field, label key, example placeholder]. */
    const PBS_DEFAULT_FIELDS = [
      ['queue', 'queue', 'normal'],
      ['project', 'project', '11001234'],
      ['walltime', 'walltime', '01:00:00'],
      ['ngpus', 'ngpus', '1'],
      ['ncpus', 'ncpus', '14'],
      ['mem', 'mem', '110gb'],
    ]

    /**
     * Normalize one sparse scheduler-default object: drop empty values so the
     * matching value from the JSON configuration still applies.
     * @param {unknown} value - slurm or pbs defaults.
     * @returns {object} non-empty fields.
     */
    function normalizeGroup(value) {
      if (!isObject(value)) return {}
      const next = {}
      for (const [key, item] of Object.entries(value)) {
        if (item === undefined || item === null) continue
        if (typeof item === 'string') {
          const text = item.trim()
          if (text !== '') next[key] = text
        } else if (Array.isArray(item)) {
          const items = item.map(entry => String(entry)).filter(entry => entry !== '')
          if (items.length > 0) next[key] = items
        } else if (typeof item === 'number' || typeof item === 'boolean') {
          next[key] = item
        } else {
          next[key] = clone(item)
        }
      }
      return next
    }

    /**
     * Drop empty values and coerce the fields the Host parses strictly. Values
     * this form does not edit, such as a hand-written `slurm` object, are
     * cloned unchanged rather than stringified.
     * @param {object} entry - one cluster's sparse draft.
     * @returns {object} the fields to store.
     */
    function normalizeEntry(entry) {
      const next = {}
      for (const [key, value] of Object.entries(entry)) {
        if (value === undefined || value === null) continue
        if (key === 'port') {
          const port = Number(value)
          if (!Number.isInteger(port) || port < 1 || port > 65535) throw new TypeError('Invalid port')
          next.port = port
        } else if (key === 'sshPrefixArgs' || key === 'scpPrefixArgs') {
          const args = Array.isArray(value) ? value.map(item => String(item)).filter(item => item !== '') : []
          if (args.length > 0) next[key] = args
        } else if (key === 'slurm' || key === 'pbs') {
          const group = normalizeGroup(value)
          if (Object.keys(group).length > 0) next[key] = group
        } else if (TEXT_FIELDS.has(key)) {
          const text = String(value).trim()
          if (text !== '') next[key] = text
        } else {
          next[key] = clone(value)
        }
      }
      return next
    }

    /** Turn accepted Host values into an editable sparse draft. */
    function toDraft(value) {
      const source = isObject(value) ? value : {}
      const rawClusters = isObject(source.clusters) ? source.clusters : {}
      const clusters = {}
      for (const [name, entry] of Object.entries(rawClusters)) {
        if (isObject(entry)) clusters[name] = clone(entry)
      }
      const preferred = typeof source.defaultCluster === 'string' ? source.defaultCluster : ''
      return {
        defaultCluster: Object.hasOwn(clusters, preferred) ? preferred : '',
        clusters,
      }
    }

    /** Compare two JSON-shaped values regardless of object key order. */
    function sameJson(left, right) {
      if (left === right) return true
      if (Array.isArray(left) || Array.isArray(right)) {
        if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) return false
        return left.every((item, index) => sameJson(item, right[index]))
      }
      if (isObject(left) && isObject(right)) {
        const leftKeys = Object.keys(left).sort()
        const rightKeys = Object.keys(right).sort()
        return leftKeys.length === rightKeys.length
          && leftKeys.every((key, index) => key === rightKeys[index] && sameJson(left[key], right[key]))
      }
      return false
    }

    /** A labelled form control. */
    function Field({ label, hint, span, children }) {
      return h('div', { className: 'cjs-field', ...(span === 2 ? { 'data-span': '2' } : {}) },
        h('label', { className: 'cjs-label' }, label, children),
        hint === undefined ? null : h('span', { className: 'cjs-note' }, hint))
    }

    /** Text input bound to the draft. */
    function TextInput({ value, onChange, onKeyDown, placeholder, disabled, readOnly, inputMode, ariaLabel }) {
      return h('input', {
        className: 'cjs-input',
        type: 'text',
        value: value === undefined || value === null ? '' : String(value),
        placeholder,
        'aria-label': ariaLabel,
        disabled,
        readOnly,
        inputMode,
        spellCheck: false,
        onChange,
        onKeyDown,
      })
    }

    /** Multi-line text area for the cluster's inline usage notes. */
    function TextArea({ value, onChange, placeholder, disabled, readOnly, ariaLabel }) {
      return h('textarea', {
        className: 'cjs-input cjs-textarea',
        value: value === undefined || value === null ? '' : String(value),
        placeholder,
        'aria-label': ariaLabel,
        disabled,
        readOnly,
        spellCheck: false,
        rows: 6,
        onChange,
      })
    }

    /** The form shown on the bundle's page. */
    function ConnectionSettings(props) {
      const t = typeof props.t === 'function' ? props.t : key => key
      const form = props.settingsForm
      const subscribe = React.useCallback(listener => form.subscribe(listener), [form])
      const read = React.useCallback(() => form.getSnapshot(), [form])
      const snapshot = React.useSyncExternalStore(subscribe, read)
      const [draft, setDraft] = React.useState(null)
      const [dirty, setDirty] = React.useState(false)
      const [baseRevision, setBaseRevision] = React.useState(undefined)
      const [activeName, setActiveName] = React.useState('')
      const [newName, setNewName] = React.useState('')
      const [addError, setAddError] = React.useState('')
      const [notice, setNotice] = React.useState('')
      const [error, setError] = React.useState('')
      const [saving, setSaving] = React.useState(false)

      // Track accepted values while the reader has no unsaved edits.
      React.useEffect(() => {
        if (snapshot.status !== 'ready' || dirty) return
        setDraft(toDraft(snapshot.value))
        setBaseRevision(snapshot.revision)
      }, [snapshot.status, snapshot.revision, dirty])

      // Retire transient notices after a moment.
      React.useEffect(() => {
        if (notice === '') return undefined
        const timer = setTimeout(() => { setNotice('') }, 2500)
        return () => { clearTimeout(timer) }
      }, [notice])

      if (props.view === 'summary') return t('summary')
      if (snapshot.status === 'loading') return h('p', { className: 'cjs-hint' }, t('loading'))
      if (snapshot.status === 'unavailable') return h('p', { className: 'cjs-hint' }, t('unavailable'))
      if (draft === null) return h('p', { className: 'cjs-hint' }, t('loading'))

      const writable = snapshot.writable === true && !saving
      const locked = snapshot.writable !== true
      const names = Object.keys(draft.clusters)
      const active = Object.hasOwn(draft.clusters, activeName) ? activeName : (names[0] ?? '')
      const entry = active === '' ? null : draft.clusters[active]

      /** Stage one edit to the sparse draft. */
      const updateEntry = (name, change) => {
        setDirty(true)
        setNotice('')
        setError('')
        setAddError('')
        setDraft(current => {
          if (current === null) return current
          const before = Object.hasOwn(current.clusters, name) ? current.clusters[name] : {}
          const next = change({ ...before })
          const clusters = { ...current.clusters }
          if (next === null) delete clusters[name]
          else clusters[name] = next
          const defaultCluster = Object.hasOwn(clusters, current.defaultCluster) ? current.defaultCluster : ''
          return { ...current, defaultCluster, clusters }
        })
      }

      const setField = (name, key, value) => {
        updateEntry(name, entry => { entry[key] = value; return entry })
      }

      const clearField = (name, key) => {
        updateEntry(name, entry => { delete entry[key]; return entry })
      }

      const setText = (name, key, value) => {
        if (String(value).trim() === '') clearField(name, key)
        else setField(name, key, value)
      }

      const setJump = (name, value) => {
        if (String(value).trim() === '') {
          updateEntry(name, entry => {
            delete entry.sshPrefixArgs
            delete entry.scpPrefixArgs
            return entry
          })
          return
        }
        const args = jumpArgs(value)
        updateEntry(name, entry => {
          entry.sshPrefixArgs = args
          entry.scpPrefixArgs = [...args]
          return entry
        })
      }

      const setNested = (name, groupName, key, value) => {
        updateEntry(name, entry => {
          const group = isObject(entry[groupName]) ? { ...entry[groupName] } : {}
          if (String(value).trim() === '') delete group[key]
          else group[key] = value
          if (Object.keys(group).length > 0) entry[groupName] = group
          else delete entry[groupName]
          return entry
        })
      }

      /** Replace the draft from the accepted Host value. */
      const resetDraft = () => {
        const latest = form.getSnapshot()
        setDirty(false)
        setDraft(toDraft(latest.value))
        setBaseRevision(latest.revision)
        setNotice('')
        setError('')
      }

      /** Save only changed fields, so untouched JSON values survive. */
      const save = async () => {
        if (draft === null) return
        if (baseRevision !== undefined && snapshot.revision !== baseRevision) {
          const latest = form.getSnapshot()
          setError(t('settingsChanged'))
          setDraft(toDraft(latest.value))
          setBaseRevision(latest.revision)
          setDirty(false)
          setNotice('')
          return
        }
        for (const value of Object.values(draft.clusters)) {
          if (value.port === undefined) continue
          const port = Number(value.port)
          if (!Number.isInteger(port) || port < 1 || port > 65535) {
            setError(t('portInvalid'))
            return
          }
        }
        const accepted = isObject(snapshot.value) ? snapshot.value : {}
        const acceptedClusters = isObject(accepted.clusters) ? accepted.clusters : {}
        const next = {}
        for (const [name, raw] of Object.entries(draft.clusters)) {
          const before = Object.hasOwn(acceptedClusters, name) ? acceptedClusters[name] : undefined
          const value = isObject(before) && sameJson(before, raw) ? clone(before) : normalizeEntry(raw)
          if (Object.keys(value).length > 0) next[name] = value
        }
        const ops = []
        // Replace each sparse settings entry as a whole: the settings service
        // fills schema defaults when it creates a nested path, which would turn
        // an untouched field into an empty override of the JSON file.
        for (const name of Object.keys(acceptedClusters)) {
          if (!Object.hasOwn(next, name)) ops.push({ op: 'unset', path: ['clusters', name] })
        }
        for (const [name, value] of Object.entries(next)) {
          const before = Object.hasOwn(acceptedClusters, name) ? acceptedClusters[name] : undefined
          if (!isObject(before) || !sameJson(before, value)) ops.push({ op: 'set', path: ['clusters', name], value })
        }
        const defaultCluster = Object.hasOwn(next, draft.defaultCluster)
          ? draft.defaultCluster
          : ''
        const acceptedDefault = typeof accepted.defaultCluster === 'string' ? accepted.defaultCluster : ''
        if (defaultCluster !== acceptedDefault) {
          if (defaultCluster === '') ops.push({ op: 'unset', path: ['defaultCluster'] })
          else ops.push({ op: 'set', path: ['defaultCluster'], value: defaultCluster })
        }
        if (ops.length === 0) {
          setDirty(false)
          setNotice('nothing')
          return
        }
        setSaving(true)
        setError('')
        setNotice('')
        setAddError('')
        try {
          const acceptedResult = await form.mutate(ops, snapshot.revision)
          if (acceptedResult) {
            setDirty(false)
            setNotice('saved')
          } else {
            const latest = form.getSnapshot()
            if (latest.revision !== baseRevision) {
              setDraft(toDraft(latest.value))
              setBaseRevision(latest.revision)
              setDirty(false)
              setError(t('settingsChanged'))
            } else {
              setError(t('saveFailed'))
            }
          }
        } catch (failure) {
          setError(t('saveError', { message: String(failure?.message ?? failure) }))
        } finally {
          setSaving(false)
        }
      }

      /** Add the named sparse cluster and select it. */
      const addCluster = () => {
        const name = newName.trim()
        if (name === '') return
        if (Object.hasOwn(draft.clusters, name)) {
          setAddError(t('nameTaken'))
          return
        }
        setDraft({ ...draft, clusters: { ...draft.clusters, [name]: {} } })
        setActiveName(name)
        setNewName('')
        setAddError('')
        setDirty(true)
        setError('')
        setNotice('')
      }

      /** Remove one cluster; the default falls back to a remaining entry. */
      const removeCluster = name => {
        const clusters = { ...draft.clusters }
        delete clusters[name]
        const left = Object.keys(clusters)
        setDraft({
          defaultCluster: draft.defaultCluster === name || !Object.hasOwn(clusters, draft.defaultCluster)
            ? ''
            : draft.defaultCluster,
          clusters,
        })
        if (activeName === name) setActiveName(left[0] ?? '')
        setDirty(true)
        setError('')
        setNotice('')
      }

      /** Render the fields of one cluster. */
      const clusterFields = cluster => {
        const disabled = !writable
        const scheduler = cluster.scheduler === 'pbs' ? 'pbs' : 'slurm'
        const authMode = cluster.authMode === 'password' ? 'password' : 'key'
        const defaultGroupName = scheduler === 'pbs' ? 'pbs' : 'slurm'
        const defaultGroup = isObject(cluster[defaultGroupName]) ? cluster[defaultGroupName] : {}
        const defaultFields = scheduler === 'pbs' ? PBS_DEFAULT_FIELDS : SLURM_DEFAULT_FIELDS
        const port = portOf(cluster)
        const portNumber = Number(port)
        const portInvalid = !Number.isInteger(portNumber) || portNumber < 1 || portNumber > 65535
        const hostValue = textOf(cluster, 'host')
        const userValue = textOf(cluster, 'user')
        const hostInvalid = hostValue.trim() !== '' && /[\s@]/.test(hostValue)
        const userInvalid = userValue.trim() !== '' && /[\s@]/.test(userValue)
        return h('div', { className: 'cjs-panel', role: 'region', 'aria-label': active },
          h('div', { className: 'cjs-row' },
            h('span', { className: 'cjs-name' }, active),
            h('button', {
              type: 'button',
              className: 'cjs-button',
              'aria-label': t('removeClusterName', { name: active }),
              disabled,
              onClick: () => { removeCluster(active) },
            }, t('remove'))),
          h('div', { className: 'cjs-grid' },
            h(Field, { label: t('scheduler') },
              h('select', {
                className: 'cjs-select',
                value: scheduler,
                disabled,
                onChange: event => { setField(active, 'scheduler', event.target.value) },
              },
              h('option', { value: 'slurm' }, t('slurm')),
              h('option', { value: 'pbs' }, t('pbs')))),
            h(Field, { label: t('host'), hint: t('hostHint') },
              h(TextInput, {
                value: textOf(cluster, 'host'),
                disabled: saving,
                readOnly: locked,
                placeholder: t('hostPlaceholder'),
                onChange: event => { setText(active, 'host', event.target.value) },
              })),
            h(Field, { label: t('user') },
              h(TextInput, {
                value: textOf(cluster, 'user'),
                disabled: saving,
                readOnly: locked,
                placeholder: t('userPlaceholder'),
                onChange: event => { setText(active, 'user', event.target.value) },
              })),
            h(Field, { label: t('port') },
              h(TextInput, {
                value: port,
                disabled: saving,
                readOnly: locked,
                inputMode: 'numeric',
                placeholder: '22',
                onChange: event => {
                  if (String(event.target.value).trim() === '') clearField(active, 'port')
                  else setField(active, 'port', event.target.value)
                },
              })),
            h(Field, { label: t('authMode') },
              h('select', {
                className: 'cjs-select',
                value: authMode,
                disabled,
                onChange: event => { setField(active, 'authMode', event.target.value) },
              },
              h('option', { value: 'key' }, t('key')),
              h('option', { value: 'password' }, t('password')))),
            authMode === 'password'
              ? h(Field, { label: t('passwordFile'), hint: t('passwordFileHint'), span: 2 },
                h(TextInput, {
                  value: textOf(cluster, 'passwordFile'),
                  disabled: saving,
                  readOnly: locked,
                  placeholder: t('passwordPlaceholder'),
                  onChange: event => { setText(active, 'passwordFile', event.target.value) },
                }))
              : h(Field, { label: t('identityFile'), hint: t('identityFileHint'), span: 2 },
                h(TextInput, {
                  value: textOf(cluster, 'identityFile'),
                  disabled: saving,
                  readOnly: locked,
                  placeholder: t('keyPlaceholder'),
                  onChange: event => { setText(active, 'identityFile', event.target.value) },
                })),
            h(Field, { label: t('jumpHost'), hint: t('jumpHostHint'), span: 2 },
              h(TextInput, {
                value: jumpText(cluster),
                disabled: saving,
                readOnly: locked,
                placeholder: t('jumpPlaceholder'),
                onChange: event => { setJump(active, event.target.value) },
              })),
            h(Field, { label: t('remoteRoot'), hint: t('remoteRootHint'), span: 2 },
              h(TextInput, {
                value: textOf(cluster, 'remoteRoot', '~/dsh-jobs'),
                disabled: saving,
                readOnly: locked,
                placeholder: '~/dsh-jobs',
                onChange: event => { setText(active, 'remoteRoot', event.target.value) },
              }))),
          h('div', { className: 'cjs-subhead' },
            h('span', { className: 'cjs-subtitle' }, t('submissionDefaults')),
            h('span', { className: 'cjs-note' }, t('submissionDefaultsHint'))),
          h('div', { className: 'cjs-grid' },
            ...defaultFields.map(([key, labelKey, placeholder]) => h(Field, { key, label: t(labelKey) },
              h(TextInput, {
                value: textOf(defaultGroup, key),
                disabled: saving,
                readOnly: locked,
                placeholder,
                onChange: event => { setNested(active, defaultGroupName, key, event.target.value) },
              })))),
          h('div', { className: 'cjs-subhead' },
            h('span', { className: 'cjs-subtitle' }, t('usageManual')),
            h('span', { className: 'cjs-note' }, t('usageManualHint'))),
          h('div', { className: 'cjs-grid' },
            h(Field, { label: t('manualFile'), hint: t('manualFileHint'), span: 2 },
              h(TextInput, {
                value: textOf(cluster, 'manualFile'),
                disabled: saving,
                readOnly: locked,
                placeholder: 'D:/docs/cluster-usage.md',
                onChange: event => { setText(active, 'manualFile', event.target.value) },
              })),
            h(Field, { label: t('manualNotes'), hint: t('manualNotesHint'), span: 2 },
              h(TextArea, {
                value: textOf(cluster, 'manual'),
                disabled: saving,
                readOnly: locked,
                placeholder: t('manualNotesPlaceholder'),
                onChange: event => { setText(active, 'manual', event.target.value) },
              }))),
          hostValue.trim() === '' ? h('p', { className: 'cjs-warn' }, t('hostMissing')) : null,
          hostInvalid ? h('p', { className: 'cjs-warn' }, t('hostInvalid')) : null,
          userValue.trim() === '' ? h('p', { className: 'cjs-warn' }, t('userMissing')) : null,
          userInvalid ? h('p', { className: 'cjs-warn' }, t('userInvalid')) : null,
          authMode === 'password' && textOf(cluster, 'passwordFile').trim() === ''
            ? h('p', { className: 'cjs-warn' }, t('passwordMissing'))
            : null,
          portInvalid ? h('p', { className: 'cjs-warn' }, t('portInvalid')) : null)
      }

      return h('div', { className: 'cjs-wrap' },
        h('style', null, styles),
        h('div', { className: 'cjs-head' },
          h('h4', { className: 'cjs-title' }, t('title')),
          h('p', { className: 'cjs-hint' }, t('hint')),
          h('p', { className: 'cjs-hint' }, t('precedence')),
          h('p', { className: 'cjs-hint' }, t('fileNote'))),
        snapshot.writable === true ? null : h('p', { className: 'cjs-note', role: 'status' }, t('readOnly')),
        names.length === 0
          ? h('p', { className: 'cjs-note' }, t('emptyState'))
          : h('div', { className: 'cjs-tabs', role: 'group', 'aria-label': t('clusters') },
            ...names.map(name => h('button', {
              key: name,
              type: 'button',
              className: 'cjs-tab',
              'data-active': name === active ? 'true' : 'false',
              'aria-pressed': name === active ? 'true' : 'false',
              onClick: () => { setActiveName(name) },
            },
            name,
            name === draft.defaultCluster ? h('span', { className: 'cjs-badge' }, t('default')) : null))),
        entry === null ? null : clusterFields(entry),
        h('div', { className: 'cjs-add' },
          h(TextInput, {
            value: newName,
            disabled: saving,
            readOnly: locked,
            placeholder: t('newClusterName'),
            ariaLabel: t('newClusterName'),
            onChange: event => {
              setNewName(event.target.value)
              if (addError !== '') setAddError('')
            },
            onKeyDown: event => {
              if (event.key === 'Enter') {
                event.preventDefault()
                addCluster()
              }
            },
          }),
          h('button', {
            type: 'button',
            className: 'cjs-button',
            disabled: !writable || newName.trim() === '',
            onClick: addCluster,
          }, t('add'))),
        addError === '' ? null : h('p', { className: 'cjs-error', role: 'alert' }, addError),
        names.length > 0
          ? h(Field, { label: t('defaultCluster') },
            h('select', {
              className: 'cjs-select',
              value: draft.defaultCluster,
              disabled: !writable,
              onChange: event => {
                setDraft(current => (current === null ? current : { ...current, defaultCluster: event.target.value }))
                setDirty(true)
                setNotice('')
                setError('')
              },
            },
            h('option', { value: '' }, t('defaultFromConfig')),
            ...names.map(name => h('option', { key: name, value: name }, name))))
          : null,
        h('div', { className: 'cjs-actions' },
          h('button', {
            type: 'button',
            className: 'cjs-button',
            'data-kind': 'primary',
            disabled: !writable || !dirty,
            onClick: save,
          }, saving ? t('saving') : t('save')),
          h('button', {
            type: 'button',
            className: 'cjs-button',
            disabled: !writable || !dirty,
            onClick: resetDraft,
          }, t('discard')),
          notice === 'saved' ? h('span', { className: 'cjs-ok', role: 'status' }, t('saved')) : null,
          notice === 'nothing' ? h('span', { className: 'cjs-note', role: 'status' }, t('nothingToSave')) : null,
          dirty && notice === '' ? h('span', { className: 'cjs-note' }, t('unsaved')) : null),
        error === '' ? null : h('p', { className: 'cjs-error', role: 'alert' }, error),
        h('p', { className: 'cjs-note' }, t('checkHint')))
    }

    return {
      inject: ['slots', 'locale', 'configForms'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'cluster-jobs: dictionaries')
        // The settings namespace is the Loader entry id. Bundle rows are
        // addressed through the profile's root include in some compositions,
        // so follow whichever form the Host actually serves.
        ctx.effect(() => ctx.configForms.whileServed([ENTRY, ADDRESSED_ENTRY], served => {
          const namespace = served.has(ENTRY) ? ENTRY : ADDRESSED_ENTRY
          const settingsForm = ctx.configForms.get(namespace)
          return ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
            name: 'plugins.bundle.config',
            key: BUNDLE,
            locale: NS,
            inject: () => ({ settingsForm }),
          }, ConnectionSettings))
        }), 'cluster-jobs: settings page')
      },
    }
  },
})
