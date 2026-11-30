export function mapWorkflowSetting(raw) {
  return {
    key:         raw.key,
    value:       raw.value == null ? '' : String(raw.value),
    type:        raw.type ?? 'text',
    description: raw.description ?? null,
    isKnown:     raw.isKnown === true,
  };
}

export function mapFieldSetting(raw) {
  return {
    name:             raw.name,
    label:            raw.label ?? raw.name,
    typeKey:          raw.typeKey ?? 'text',
    isOn:             raw.isOn === true,
    isUser:           raw.isUser === true,
    filterable:       raw.filterable === true,
    fillable:         raw.fillable === true,
    cannotFillReason: raw.cannotFillReason ?? null,
    cannotBePersonReason: raw.cannotBePersonReason ?? null,
    historyWarning:   raw.historyWarning ?? null,
    isFromDatabase:   raw.isFromDatabase === true,
  };
}

export function createSaveFieldSettingsPayload(targetTypeKey, rows) {
  return {
    targetTypeKey,
    fields: (rows ?? []).map((r) => ({
      name: r.name, label: r.label, isOn: r.isOn === true, isUser: r.isUser === true, isFillable: r.fillable === true,
    })),
  };
}

export function createUpdateSettingPayload({ key, value }) {
  return { key, value: value == null ? '' : String(value) };
}

export function mapApiDomain(raw) {
  return {
    id:          raw.id,
    host:        raw.host,
    description: raw.description ?? null,
    isEnabled:   raw.isEnabled === true,
    approvedOn:  raw.approvedOn ?? null,
  };
}

export function createApproveApiDomainPayload({ host, description = '' }) {
  return { host, description };
}

export function createSetApiDomainEnabledPayload({ domainId, isEnabled }) {
  return { domainId, isEnabled };
}

// Error bodies may arrive in PascalCase.
const pick = (raw, name) => raw?.[name] ?? raw?.[name.charAt(0).toUpperCase() + name.slice(1)];

function mapDomainStep(raw) {
  return {
    isDraft:    pick(raw, 'isDraft') === true,
    version:    pick(raw, 'version') ?? null,
    stageId:    pick(raw, 'stageId') ?? null,
    stageTitle: pick(raw, 'stageTitle') ?? null,
    stepId:     pick(raw, 'stepId') ?? null,
    stepTitle:  pick(raw, 'stepTitle') ?? null,
  };
}

function mapDomainRun(raw) {
  return {
    instanceId: pick(raw, 'instanceId'),
    code:       pick(raw, 'code') ?? null,
    version:    pick(raw, 'version') ?? null,
    status:     pick(raw, 'status') ?? null,
    stageId:    pick(raw, 'stageId') ?? null,
    stageTitle: pick(raw, 'stageTitle') ?? null,
  };
}

export function mapApiDomainUsage(raw) {
  return {
    host:          pick(raw, 'host') ?? null,
    canDelete:     pick(raw, 'canDelete') === true,
    warning:       pick(raw, 'warning') ?? null,
    blockedReason: pick(raw, 'blockedReason') ?? null,
    workflows: (pick(raw, 'workflows') ?? []).map((w) => ({
      code:  pick(w, 'code') ?? null,
      name:  pick(w, 'name') || pick(w, 'code') || null,
      steps: (pick(w, 'steps') ?? []).map(mapDomainStep),
    })),
    blockedRuns: (pick(raw, 'blockedRuns') ?? []).map(mapDomainRun),
  };
}

/**
 * @param {Object|null} raw the body of a refused delete or withdraw
 * @returns {Object|null} the blocked view it describes, or null when it carries none
 */
export function mapApiDomainRefusal(raw) {
  const described = pick(raw, 'blockedReason') != null || pick(raw, 'workflows') || pick(raw, 'blockedRuns');
  return described ? { ...mapApiDomainUsage(raw), canDelete: false } : null;
}

export function createDeleteApiDomainPayload(domainId) {
  return { domainId };
}
