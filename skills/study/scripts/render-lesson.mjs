#!/usr/bin/env node
// study 시각 교재 렌더러 (iw04)
// lesson.spec.json -> 스키마 검증 -> 형식 라우터 -> 상태 모델 검증 -> 공개 투영 HTML
// 외부 패키지·CDN·네트워크 없음. Node 표준 모듈만 사용한다.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SKILL_ROOT = path.resolve(__dirname, '..');
const TEMPLATE_PATH = path.join(SKILL_ROOT, 'assets', 'lesson-template.html');
const WIDGETS_DIR = path.join(SKILL_ROOT, 'assets', 'widgets');

export const WIDGET_TYPES = [
  'step-flow',
  'timeline-board',
  'comparison-matrix',
  'hierarchy-tree',
  'state-board',
  'rule-controls',
  'cycle-board',
  'worked-example-stepper',
  'zone-board',
  'parameter-explorer',
];

export const FORMAT_DEFS = {
  process: {
    primary: ['step-flow'],
    allowed: ['step-flow', 'parameter-explorer'],
    viewKeys: ['activeStep'],
  },
  timeline: {
    primary: ['timeline-board'],
    allowed: ['timeline-board', 'parameter-explorer'],
    viewKeys: ['cursor'],
  },
  comparison: {
    primary: ['comparison-matrix'],
    allowed: ['comparison-matrix', 'parameter-explorer'],
    viewKeys: ['focusOption', 'focusCriterion'],
  },
  hierarchy: {
    primary: ['hierarchy-tree'],
    allowed: ['hierarchy-tree', 'parameter-explorer'],
    viewKeys: ['selectedNode', 'expanded'],
  },
  state_transition: {
    primary: ['state-board', 'rule-controls'],
    allowed: ['state-board', 'rule-controls', 'parameter-explorer'],
    viewKeys: [],
  },
  cycle: {
    primary: ['cycle-board'],
    allowed: ['cycle-board', 'parameter-explorer'],
    viewKeys: ['activeNode'],
  },
  worked_example: {
    primary: ['worked-example-stepper'],
    allowed: ['worked-example-stepper', 'parameter-explorer'],
    viewKeys: ['revealedStep'],
  },
  zone_board: {
    primary: ['zone-board'],
    allowed: ['zone-board', 'rule-controls', 'parameter-explorer'],
    viewKeys: [],
  },
};

export const FORBIDDEN_KEYS = [
  'answer',
  'correct',
  'correctIndex',
  'correctAnswer',
  'isCorrect',
  'verdict',
  'explanation',
  'solution',
  'modelAnswer',
  'acceptedAnswers',
  'grading',
];
const FORBIDDEN_KEY_SET = new Set(FORBIDDEN_KEYS.map((k) => k.toLowerCase()));

const SAFE_LESSON_ID = /^[a-z0-9][a-z0-9_-]{0,48}$/;
const SAFE_LOCAL_ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,48}$/;
const SAFE_CHOICE_ID = /^[a-z0-9_-]{1,16}$/;
const SAFE_TOPIC = /^[a-z0-9][a-z0-9_-]{0,60}$/;
const SAFE_LANG = /^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/;
const SAFE_VIEW_KEY = /^[A-Za-z][A-Za-z0-9_-]{0,48}$/;

const VARIABLE_TYPES = new Set(['boolean', 'enum', 'number', 'set', 'string']);
const TONES = new Set(['ok', 'blocked', 'warn', 'neutral']);
const REGIONS = new Set(['scene', 'controls', 'panel']);
const AUDIENCES = new Set(['novice', 'intermediate', 'advanced']);
const SOURCE_KINDS = new Set(['file', 'web', 'textbook', 'user']);

function isObj(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}
function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}
function isStringArray(v) {
  return Array.isArray(v) && v.every((x) => typeof x === 'string');
}
function addErr(errors, code, p, message) {
  errors.push({ code, path: p, message });
}
function clone(v) {
  return JSON.parse(JSON.stringify(v));
}

export function stableStringify(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map((v) => stableStringify(v)).join(',') + ']';
  const keys = Object.keys(value).sort();
  return '{' + keys.map((k) => JSON.stringify(k) + ':' + stableStringify(value[k])).join(',') + '}';
}

export function fnv1aHex(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return ('00000000' + h.toString(16)).slice(-8);
}

export function flagError(code, p, message) {
  return { code, path: p || '$', message };
}

// ---------------------------------------------------------------------------
// Predicate DSL / state model (Node validation mirror of template runtime)
// ---------------------------------------------------------------------------

function scalar(value) {
  return value === null || ['string', 'number', 'boolean'].includes(typeof value);
}

function looseEq(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a === b;
  if (typeof a === 'string' && typeof b === 'number') return a === String(b);
  if (typeof a === 'number' && typeof b === 'string') return String(a) === b;
  return a === b;
}

export function evaluatePredicate(pred, variables) {
  if (!isObj(pred)) return false;
  const op = pred.op;
  if (op === 'always') return true;
  if (op === 'all') return Array.isArray(pred.args) && pred.args.length > 0 && pred.args.every((p) => evaluatePredicate(p, variables));
  if (op === 'any') return Array.isArray(pred.args) && pred.args.some((p) => evaluatePredicate(p, variables));
  if (op === 'not') return !evaluatePredicate(pred.arg, variables);
  if (['eq', 'in', 'contains', 'gt', 'gte', 'lt', 'lte', 'count'].includes(op)) {
    const subject = Object.prototype.hasOwnProperty.call(variables, pred.var) ? variables[pred.var] : undefined;
    if (op === 'eq') return looseEq(subject, pred.value);
    if (op === 'in') return Array.isArray(pred.values) && pred.values.some((v) => looseEq(subject, v));
    if (op === 'contains') {
      if (Array.isArray(subject)) return subject.some((v) => looseEq(v, pred.value));
      if (typeof subject === 'string') return subject.includes(String(pred.value));
      return false;
    }
    if (op === 'count') {
      const n = Array.isArray(subject) ? subject.length : typeof subject === 'string' ? subject.length : 0;
      if (typeof pred.eq === 'number' && n !== pred.eq) return false;
      if (typeof pred.gte === 'number' && n < pred.gte) return false;
      if (typeof pred.lte === 'number' && n > pred.lte) return false;
      return true;
    }
    const a = Number(subject);
    const b = Number(pred.value);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
    if (op === 'gt') return a > b;
    if (op === 'gte') return a >= b;
    if (op === 'lt') return a < b;
    if (op === 'lte') return a <= b;
  }
  return false;
}

export function deriveState(derivedDefs, variables) {
  const out = {};
  for (const def of derivedDefs || []) {
    let chosen = null;
    for (const rule of def.rules || []) {
      if (evaluatePredicate(rule.when, variables)) {
        chosen = rule.outcome;
        break;
      }
    }
    if (!chosen) chosen = { id: 'none', label: '결과 없음', tone: 'neutral', explain: '' };
    out[def.id] = { id: chosen.id, label: chosen.label, tone: chosen.tone, explain: chosen.explain || '' };
  }
  return out;
}

export function stateDigest(state) {
  const derivedIds = {};
  for (const key of Object.keys(state.derived || {}).sort()) {
    derivedIds[key] = state.derived[key] ? state.derived[key].id : null;
  }
  const norm = {
    variables: state.variables || {},
    view: state.view || {},
    derived: derivedIds,
  };
  return fnv1aHex(stableStringify(norm));
}

function validateVariableValue(def, value) {
  if (!isObj(def)) return '변수 정의가 객체가 아닙니다.';
  if (def.type === 'boolean') {
    if (typeof value !== 'boolean') return 'boolean 변수 값이 불리언이 아닙니다.';
    return null;
  }
  if (def.type === 'number') {
    if (typeof value !== 'number' || !Number.isFinite(value)) return 'number 변수 값이 유한 숫자가 아닙니다.';
    if (typeof def.min === 'number' && value < def.min) return `값 ${value}이 min ${def.min}보다 작습니다.`;
    if (typeof def.max === 'number' && value > def.max) return `값 ${value}이 max ${def.max}보다 큽니다.`;
    return null;
  }
  if (def.type === 'string') {
    if (typeof value !== 'string') return 'string 변수 값이 문자열이 아닙니다.';
    return null;
  }
  if (def.type === 'enum') {
    if (!Array.isArray(def.values) || !def.values.some((x) => looseEq(x, value))) return 'enum 변수 값이 허용 values 밖입니다.';
    return null;
  }
  if (def.type === 'set') {
    if (!Array.isArray(value)) return 'set 변수 값이 배열이 아닙니다.';
    if (!value.every((x) => scalar(x))) return 'set 변수 항목이 스칼라이어야 합니다.';
    if (Array.isArray(def.values) && !value.every((x) => def.values.some((v) => looseEq(v, x)))) {
      return 'set 변수 값이 허용 values 밖입니다.';
    }
    return null;
  }
  return '알 수 없는 변수 type입니다.';
}

export function findWidget(spec, type) {
  return (spec.widgets || []).find((w) => w && w.type === type);
}

export function initialViewFor(spec) {
  const format = spec && spec.structure ? spec.structure.type : null;
  if (format === 'process') {
    const first = spec.steps && spec.steps[0] ? spec.steps[0].id : 'step-0';
    return { activeStep: first };
  }
  if (format === 'timeline') {
    const w = findWidget(spec, 'timeline-board');
    const events = w && w.props && Array.isArray(w.props.events) ? w.props.events : [];
    return { cursor: events[0] ? events[0].id : '' };
  }
  if (format === 'comparison') {
    const w = findWidget(spec, 'comparison-matrix');
    const options = w && w.props && Array.isArray(w.props.options) ? w.props.options : [];
    const criteria = w && w.props && Array.isArray(w.props.criteria) ? w.props.criteria : [];
    return { focusOption: options[0] ? options[0].id : '', focusCriterion: criteria[0] ? criteria[0].id : '' };
  }
  if (format === 'hierarchy') {
    const w = findWidget(spec, 'hierarchy-tree');
    const nodes = w && w.props && Array.isArray(w.props.nodes) ? w.props.nodes : [];
    const root = nodes.find((n) => !n.parent) || nodes[0];
    return { selectedNode: root ? root.id : '', expanded: root ? [root.id] : [] };
  }
  if (format === 'cycle') {
    const w = findWidget(spec, 'cycle-board');
    const nodes = w && w.props && Array.isArray(w.props.nodes) ? w.props.nodes : [];
    return { activeNode: nodes[0] ? nodes[0].id : '' };
  }
  if (format === 'worked_example') {
    return { revealedStep: 0 };
  }
  return {};
}

function initialState(spec) {
  const vars = {};
  for (const v of spec.stateModel.variables) vars[v.id] = clone(v.initial);
  const view = initialViewFor(spec);
  const derived = deriveState(spec.stateModel.derived, vars);
  return { variables: vars, view, derived };
}

function applyPatchValue(spec, state, patch, errors, p) {
  if (!isObj(patch)) {
    addErr(errors, 'E_SCHEMA_TYPE', `${p}.patch`, 'patch 항목은 객체여야 합니다.');
    return;
  }
  if (typeof patch.target !== 'string') {
    addErr(errors, 'E_SCHEMA_REQUIRED', `${p}.patch.target`, 'target 문자열이 필요합니다.');
    return;
  }
  if (patch.target.startsWith('var:')) {
    const id = patch.target.slice(4);
    const def = spec.stateModel.variables.find((v) => v.id === id);
    if (!def) {
      addErr(errors, 'E_WIDGET_BINDING', `${p}.patch.target`, `선언되지 않은 변수 참조: ${id}`);
      return;
    }
    const verr = validateVariableValue(def, patch.value);
    if (verr) addErr(errors, 'E_SCHEMA_TYPE', `${p}.patch.value`, `${id}: ${verr}`);
    state.variables[id] = clone(patch.value);
    return;
  }
  if (patch.target.startsWith('view:')) {
    const key = patch.target.slice(5);
    if (!SAFE_VIEW_KEY.test(key)) {
      addErr(errors, 'E_WIDGET_BINDING', `${p}.patch.target`, `view 키 패턴 위반: ${key}`);
      return;
    }
    const format = spec.structure.type;
    const allowedKeys = FORMAT_DEFS[format] ? FORMAT_DEFS[format].viewKeys : [];
    if (!allowedKeys.includes(key)) {
      addErr(errors, 'E_WIDGET_BINDING', `${p}.patch.target`, `형식 ${format}에 없는 view 키: ${key}`);
      return;
    }
    if (key === 'expanded') {
      if (!Array.isArray(patch.value) || !patch.value.every((x) => typeof x === 'string')) {
        addErr(errors, 'E_SCHEMA_TYPE', `${p}.patch.value`, 'expanded 값은 문자열 배열이어야 합니다.');
      }
    } else if (key === 'revealedStep') {
      if (typeof patch.value !== 'number' || !Number.isInteger(patch.value) || patch.value < 0) {
        addErr(errors, 'E_SCHEMA_TYPE', `${p}.patch.value`, 'revealedStep 값은 0 이상 정수여야 합니다.');
      }
    } else if (typeof patch.value !== 'string') {
      addErr(errors, 'E_SCHEMA_TYPE', `${p}.patch.value`, `${key} 값은 문자열이어야 합니다.`);
    }
    state.view[key] = clone(patch.value);
    return;
  }
  addErr(errors, 'E_WIDGET_BINDING', `${p}.patch.target`, `target은 var:<id> 또는 view:<key>만 허용합니다: ${patch.target}`);
}

export function computeStepState(spec, index, errors = []) {
  const st = initialState(spec);
  const upto = Math.min(index, spec.steps.length - 1);
  for (let i = 0; i <= upto; i++) {
    const step = spec.steps[i];
    const patches = Array.isArray(step.patch) ? step.patch : [];
    for (let j = 0; j < patches.length; j++) {
      applyPatchValue(spec, st, patches[j], errors, `steps[${i}]`);
    }
    st.derived = deriveState(spec.stateModel.derived, st.variables);
  }
  return st;
}

// ---------------------------------------------------------------------------
// Schema validation
// ---------------------------------------------------------------------------

function checkForbiddenKeysAnywhere(value, errors, p = '$') {
  if (Array.isArray(value)) {
    value.forEach((v, i) => checkForbiddenKeysAnywhere(v, errors, `${p}[${i}]`));
    return;
  }
  if (isObj(value)) {
    for (const k of Object.keys(value)) {
      const keyPath = `${p}.${k}`;
      // concepts[].explanation은 04 §3.1 설명 영역의 정식 공개 필드다.
      const isConceptExplanation = /(?:^|\.)concepts\[\d+\]\.explanation$/i.test(keyPath);
      if (FORBIDDEN_KEY_SET.has(k.toLowerCase()) && !isConceptExplanation) {
        addErr(errors, 'E_SCHEMA_ANSWER_LEAK', keyPath, `공개 스펙에 금지 키 '${k}'가 있습니다.`);
      }
      checkForbiddenKeysAnywhere(value[k], errors, keyPath);
    }
  }
}

function checkExternalStrings(value, errors, p = '$', skipUrlPath = null) {
  if (typeof value === 'string') {
    if (p === skipUrlPath) {
      if (/<\/?(?:script|iframe|object|embed|link|img)\b/i.test(value) || /javascript\s*:/i.test(value)) {
        addErr(errors, 'E_EXTERNAL_URL', p, '외부 리소스/스크립트 문자열이 금지됩니다.');
      }
      return;
    }
    if (/\bhttps?:\/\//i.test(value) || /(?:^|[\s"'(])\/\//.test(value) || /\burl\s*\(/i.test(value) || /@import\b/i.test(value)) {
      addErr(errors, 'E_EXTERNAL_URL', p, '외부 URL/리소스 참조가 금지됩니다.');
      return;
    }
    if (/<\/?(?:script|iframe|object|embed|link|img|svg|canvas)\b/i.test(value) || /javascript\s*:/i.test(value)) {
      addErr(errors, 'E_EXTERNAL_URL', p, 'HTML 태그/스킴 주입 문자열이 금지됩니다.');
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((v, i) => checkExternalStrings(v, errors, `${p}[${i}]`, skipUrlPath));
    return;
  }
  if (isObj(value)) {
    for (const k of Object.keys(value)) {
      let nextSkip = skipUrlPath;
      if (nextSkip && p === nextSkip.replace(/\.[^.]+$/, '') && k === 'location') nextSkip = null;
      checkExternalStrings(value[k], errors, `${p}.${k}`, nextSkip);
    }
  }
}

function validatePredicate(pred, variableIds, errors, p) {
  if (!isObj(pred)) {
    addErr(errors, 'E_SCHEMA_TYPE', p, 'predicate는 객체여야 합니다.');
    return;
  }
  const op = pred.op;
  if (op === 'always') return;
  if (op === 'all' || op === 'any') {
    if (!Array.isArray(pred.args) || pred.args.length === 0) {
      addErr(errors, 'E_SCHEMA_REQUIRED', `${p}.args`, `${op}는 비어 있지 않은 args가 필요합니다.`);
      return;
    }
    pred.args.forEach((a, i) => validatePredicate(a, variableIds, errors, `${p}.args[${i}]`));
    return;
  }
  if (op === 'not') {
    validatePredicate(pred.arg, variableIds, errors, `${p}.arg`);
    return;
  }
  if (['eq', 'in', 'contains', 'gt', 'gte', 'lt', 'lte', 'count'].includes(op)) {
    if (typeof pred.var !== 'string' || !variableIds.has(pred.var)) {
      addErr(errors, 'E_WIDGET_BINDING', `${p}.var`, `predicate가 선언되지 않은 변수를 참조합니다: ${String(pred.var)}`);
    }
    if (op === 'in') {
      if (!Array.isArray(pred.values)) addErr(errors, 'E_SCHEMA_TYPE', `${p}.values`, 'in 연산자에는 values 배열이 필요합니다.');
    } else if (op === 'count') {
      const has = ['gte', 'lte', 'eq'].some((k) => typeof pred[k] === 'number');
      if (!has) addErr(errors, 'E_SCHEMA_TYPE', p, 'count 연산자에는 gte/lte/eq 중 하나 이상의 숫자가 필요합니다.');
    } else if (!Object.prototype.hasOwnProperty.call(pred, 'value')) {
      addErr(errors, 'E_SCHEMA_REQUIRED', `${p}.value`, `${op} 연산자에는 value가 필요합니다.`);
    }
    return;
  }
  addErr(errors, 'E_SCHEMA_ENUM', `${p}.op`, `허용되지 않은 predicate op: ${String(op)}`);
}

function validateWidgetProps(spec, widget, idx, ids, errors) {
  const wp = `widgets[${idx}]`;
  const type = widget.type;
  const props = widget.props === undefined ? {} : widget.props;
  if (!isObj(props)) {
    addErr(errors, 'E_SCHEMA_TYPE', `${wp}.props`, 'props는 객체여야 합니다.');
    return;
  }
  const requireArray = (key, min = 1) => {
    if (!Array.isArray(props[key]) || props[key].length < min) {
      addErr(errors, 'E_SCHEMA_REQUIRED', `${wp}.props.${key}`, `${type}에는 ${key} 배열(${min}개 이상)이 필요합니다.`);
      return false;
    }
    return true;
  };
  if (type === 'step-flow') {
    if (props.orientation !== undefined && !['horizontal', 'vertical'].includes(props.orientation)) {
      addErr(errors, 'E_SCHEMA_ENUM', `${wp}.props.orientation`, 'orientation은 horizontal|vertical만 허용합니다.');
    }
    return;
  }
  if (type === 'timeline-board') {
    if (!requireArray('events')) return;
    const seen = new Set();
    props.events.forEach((ev, i) => {
      const ep = `${wp}.props.events[${i}]`;
      if (!isObj(ev)) return addErr(errors, 'E_SCHEMA_TYPE', ep, 'event는 객체여야 합니다.');
      if (typeof ev.id !== 'string' || !SAFE_LOCAL_ID.test(ev.id)) addErr(errors, 'E_SCHEMA_ID', `${ep}.id`, 'event id 패턴 위반');
      else if (seen.has(ev.id)) addErr(errors, 'E_SCHEMA_ID', `${ep}.id`, `event id 중복: ${ev.id}`);
      else seen.add(ev.id);
      if (!isNonEmptyString(ev.label)) addErr(errors, 'E_SCHEMA_REQUIRED', `${ep}.label`, 'event label이 필요합니다.');
      if (ev.when !== undefined && typeof ev.when !== 'string') addErr(errors, 'E_SCHEMA_TYPE', `${ep}.when`, 'when은 문자열이어야 합니다.');
      if (ev.detail !== undefined && typeof ev.detail !== 'string') addErr(errors, 'E_SCHEMA_TYPE', `${ep}.detail`, 'detail은 문자열이어야 합니다.');
    });
    return;
  }
  if (type === 'comparison-matrix') {
    const okC = requireArray('criteria') && requireArray('options') && requireArray('cells');
    if (!okC) return;
    const crit = new Set();
    const opts = new Set();
    props.criteria.forEach((c, i) => {
      const cp = `${wp}.props.criteria[${i}]`;
      if (!isObj(c)) return addErr(errors, 'E_SCHEMA_TYPE', cp, 'criterion은 객체여야 합니다.');
      if (typeof c.id !== 'string' || !SAFE_LOCAL_ID.test(c.id)) addErr(errors, 'E_SCHEMA_ID', `${cp}.id`, 'criterion id 패턴 위반');
      else if (crit.has(c.id)) addErr(errors, 'E_SCHEMA_ID', `${cp}.id`, `criterion id 중복: ${c.id}`);
      else crit.add(c.id);
      if (!isNonEmptyString(c.label)) addErr(errors, 'E_SCHEMA_REQUIRED', `${cp}.label`, 'criterion label이 필요합니다.');
    });
    props.options.forEach((o, i) => {
      const op = `${wp}.props.options[${i}]`;
      if (!isObj(o)) return addErr(errors, 'E_SCHEMA_TYPE', op, 'option은 객체여야 합니다.');
      if (typeof o.id !== 'string' || !SAFE_LOCAL_ID.test(o.id)) addErr(errors, 'E_SCHEMA_ID', `${op}.id`, 'option id 패턴 위반');
      else if (opts.has(o.id)) addErr(errors, 'E_SCHEMA_ID', `${op}.id`, `option id 중복: ${o.id}`);
      else opts.add(o.id);
      if (!isNonEmptyString(o.label)) addErr(errors, 'E_SCHEMA_REQUIRED', `${op}.label`, 'option label이 필요합니다.');
    });
    const pairs = new Set();
    props.cells.forEach((cell, i) => {
      const cp = `${wp}.props.cells[${i}]`;
      if (!isObj(cell)) return addErr(errors, 'E_SCHEMA_TYPE', cp, 'cell은 객체여야 합니다.');
      if (!crit.has(cell.criterion)) addErr(errors, 'E_WIDGET_BINDING', `${cp}.criterion`, `존재하지 않는 criterion: ${String(cell.criterion)}`);
      if (!opts.has(cell.option)) addErr(errors, 'E_WIDGET_BINDING', `${cp}.option`, `존재하지 않는 option: ${String(cell.option)}`);
      if (!isNonEmptyString(cell.text)) addErr(errors, 'E_SCHEMA_REQUIRED', `${cp}.text`, 'cell text가 필요합니다.');
      pairs.add(`${cell.criterion}\u0000${cell.option}`);
    });
    for (const c of crit) {
      for (const o of opts) {
        if (!pairs.has(`${c}\u0000${o}`)) {
          addErr(errors, 'E_SCHEMA_REQUIRED', `${wp}.props.cells`, `누락된 비교 셀: ${c} x ${o}`);
        }
      }
    }
    return;
  }
  if (type === 'hierarchy-tree') {
    if (!requireArray('nodes')) return;
    const nodeMap = new Map();
    props.nodes.forEach((n, i) => {
      const np = `${wp}.props.nodes[${i}]`;
      if (!isObj(n)) return addErr(errors, 'E_SCHEMA_TYPE', np, 'node는 객체여야 합니다.');
      if (typeof n.id !== 'string' || !SAFE_LOCAL_ID.test(n.id)) addErr(errors, 'E_SCHEMA_ID', `${np}.id`, 'node id 패턴 위반');
      else if (nodeMap.has(n.id)) addErr(errors, 'E_SCHEMA_ID', `${np}.id`, `node id 중복: ${n.id}`);
      else nodeMap.set(n.id, n);
      if (!isNonEmptyString(n.label)) addErr(errors, 'E_SCHEMA_REQUIRED', `${np}.label`, 'node label이 필요합니다.');
      if (n.parent !== undefined && n.parent !== null && typeof n.parent !== 'string') addErr(errors, 'E_SCHEMA_TYPE', `${np}.parent`, 'parent는 문자열 또는 null이어야 합니다.');
      if (n.detail !== undefined && typeof n.detail !== 'string') addErr(errors, 'E_SCHEMA_TYPE', `${np}.detail`, 'detail은 문자열이어야 합니다.');
    });
    let roots = 0;
    props.nodes.forEach((n, i) => {
      if (!isObj(n)) return;
      if (!n.parent) {
        roots++;
        return;
      }
      if (!nodeMap.has(n.parent)) addErr(errors, 'E_WIDGET_BINDING', `${wp}.props.nodes[${i}].parent`, `존재하지 않는 parent: ${n.parent}`);
      else {
        const seen = new Set([n.id]);
        let cur = n;
        while (cur && cur.parent) {
          if (seen.has(cur.parent)) {
            addErr(errors, 'E_SCHEMA_TYPE', `${wp}.props.nodes`, `hierarchy 순환: ${n.id}`);
            break;
          }
          seen.add(cur.parent);
          cur = nodeMap.get(cur.parent);
        }
      }
    });
    if (roots < 1) addErr(errors, 'E_SCHEMA_REQUIRED', `${wp}.props.nodes`, 'hierarchy root 노드가 1개 이상 필요합니다.');
    return;
  }
  if (type === 'cycle-board') {
    if (!requireArray('nodes')) return;
    const nodeIds = new Set();
    props.nodes.forEach((n, i) => {
      const np = `${wp}.props.nodes[${i}]`;
      if (!isObj(n)) return addErr(errors, 'E_SCHEMA_TYPE', np, 'cycle node는 객체여야 합니다.');
      if (typeof n.id !== 'string' || !SAFE_LOCAL_ID.test(n.id)) addErr(errors, 'E_SCHEMA_ID', `${np}.id`, 'cycle node id 패턴 위반');
      else if (nodeIds.has(n.id)) addErr(errors, 'E_SCHEMA_ID', `${np}.id`, `cycle node id 중복: ${n.id}`);
      else nodeIds.add(n.id);
      if (!isNonEmptyString(n.label)) addErr(errors, 'E_SCHEMA_REQUIRED', `${np}.label`, 'cycle node label이 필요합니다.');
    });
    if (props.edges !== undefined) {
      if (!Array.isArray(props.edges)) {
        addErr(errors, 'E_SCHEMA_TYPE', `${wp}.props.edges`, 'edges는 배열이어야 합니다.');
      } else {
        props.edges.forEach((e, i) => {
          const ep = `${wp}.props.edges[${i}]`;
          if (!isObj(e)) return addErr(errors, 'E_SCHEMA_TYPE', ep, 'edge는 객체여야 합니다.');
          if (!nodeIds.has(e.from)) addErr(errors, 'E_WIDGET_BINDING', `${ep}.from`, `존재하지 않는 from: ${String(e.from)}`);
          if (!nodeIds.has(e.to)) addErr(errors, 'E_WIDGET_BINDING', `${ep}.to`, `존재하지 않는 to: ${String(e.to)}`);
          if (!isNonEmptyString(e.label)) addErr(errors, 'E_SCHEMA_REQUIRED', `${ep}.label`, 'edge label이 필요합니다.');
        });
      }
    }
    return;
  }
  if (type === 'worked-example-stepper') {
    if (!isNonEmptyString(props.problem)) addErr(errors, 'E_SCHEMA_REQUIRED', `${wp}.props.problem`, 'worked-example-stepper에는 problem이 필요합니다.');
    if (!requireArray('substeps')) return;
    const seen = new Set();
    props.substeps.forEach((s, i) => {
      const sp = `${wp}.props.substeps[${i}]`;
      if (!isObj(s)) return addErr(errors, 'E_SCHEMA_TYPE', sp, 'substep은 객체여야 합니다.');
      if (typeof s.id !== 'string' || !SAFE_LOCAL_ID.test(s.id)) addErr(errors, 'E_SCHEMA_ID', `${sp}.id`, 'substep id 패턴 위반');
      else if (seen.has(s.id)) addErr(errors, 'E_SCHEMA_ID', `${sp}.id`, `substep id 중복: ${s.id}`);
      else seen.add(s.id);
      if (!isNonEmptyString(s.title)) addErr(errors, 'E_SCHEMA_REQUIRED', `${sp}.title`, 'substep title이 필요합니다.');
      if (!isNonEmptyString(s.detail)) addErr(errors, 'E_SCHEMA_REQUIRED', `${sp}.detail`, 'substep detail이 필요합니다.');
    });
    return;
  }
  if (type === 'zone-board') {
    if (!requireArray('zones')) return;
    const seen = new Set();
    props.zones.forEach((z, i) => {
      const zp = `${wp}.props.zones[${i}]`;
      if (!isObj(z)) return addErr(errors, 'E_SCHEMA_TYPE', zp, 'zone은 객체여야 합니다.');
      if (typeof z.id !== 'string' || !SAFE_LOCAL_ID.test(z.id)) addErr(errors, 'E_SCHEMA_ID', `${zp}.id`, 'zone id 패턴 위반');
      else if (seen.has(z.id)) addErr(errors, 'E_SCHEMA_ID', `${zp}.id`, `zone id 중복: ${z.id}`);
      else seen.add(z.id);
      if (!isNonEmptyString(z.label)) addErr(errors, 'E_SCHEMA_REQUIRED', `${zp}.label`, 'zone label이 필요합니다.');
      if (typeof z.variable !== 'string' || !ids.variableIds.has(z.variable)) {
        addErr(errors, 'E_WIDGET_BINDING', `${zp}.variable`, `존재하지 않는 zone variable: ${String(z.variable)}`);
      } else if (!Array.isArray(widget.bind.variables) || !widget.bind.variables.includes(z.variable)) {
        addErr(errors, 'E_WIDGET_BINDING', `${zp}.variable`, `zone variable ${z.variable}가 위젯 bind.variables에 없습니다.`);
      }
    });
    return;
  }
  if (type === 'state-board') {
    if (props.boardTitle !== undefined && typeof props.boardTitle !== 'string') addErr(errors, 'E_SCHEMA_TYPE', `${wp}.props.boardTitle`, 'boardTitle은 문자열이어야 합니다.');
    return;
  }
  if (type === 'rule-controls' || type === 'parameter-explorer') {
    if (props.legend !== undefined && typeof props.legend !== 'string') addErr(errors, 'E_SCHEMA_TYPE', `${wp}.props.legend`, 'legend는 문자열이어야 합니다.');
    return;
  }
}

export function validateLessonSpec(spec, opts = {}) {
  const errors = [];
  if (!isObj(spec)) {
    addErr(errors, 'E_SCHEMA_TYPE', '$', 'lesson.spec 루트는 객체여야 합니다.');
    return errors;
  }

  checkForbiddenKeysAnywhere(spec, errors);
  checkExternalStrings(spec, errors, '$', null);

  const required = ['specVersion', 'lessonId', 'topic', 'title', 'structure', 'sourceRefs', 'objectives', 'concepts', 'stateModel', 'steps', 'widgets', 'questions'];
  for (const key of required) {
    if (!Object.prototype.hasOwnProperty.call(spec, key)) addErr(errors, 'E_SCHEMA_REQUIRED', `$.${key}`, `필수 필드 누락: ${key}`);
  }

  if (spec.specVersion !== undefined) {
    if (typeof spec.specVersion !== 'string') addErr(errors, 'E_SCHEMA_TYPE', '$.specVersion', 'specVersion은 문자열이어야 합니다.');
    else if (spec.specVersion !== '1.0') addErr(errors, 'E_SCHEMA_VERSION', '$.specVersion', `specVersion은 "1.0"이어야 합니다: ${spec.specVersion}`);
  }

  if (spec.lessonId !== undefined) {
    if (typeof spec.lessonId !== 'string' || !SAFE_LESSON_ID.test(spec.lessonId)) {
      addErr(errors, 'E_SCHEMA_ID', '$.lessonId', 'lessonId가 안전 패턴 ^[a-z0-9][a-z0-9_-]{0,48}$과 다릅니다.');
    }
  }

  if (spec.topic !== undefined) {
    if (typeof spec.topic !== 'string' || !SAFE_TOPIC.test(spec.topic)) {
      addErr(errors, 'E_SCHEMA_TOPIC_MISMATCH', '$.topic', 'topic은 안전한 토픽 slug여야 합니다.');
    }
    if (typeof opts.topic === 'string' && opts.topic.length > 0 && spec.topic !== opts.topic) {
      addErr(errors, 'E_SCHEMA_TOPIC_MISMATCH', '$.topic', `topic(${spec.topic})이 현재 토픽(${opts.topic})과 다릅니다.`);
    }
  }

  if (spec.title !== undefined) {
    if (typeof spec.title !== 'string' || spec.title.trim().length === 0) addErr(errors, 'E_SCHEMA_REQUIRED', '$.title', 'title은 비어 있지 않아야 합니다.');
    else {
      if (/[\r\n]/.test(spec.title)) addErr(errors, 'E_SCHEMA_TYPE', '$.title', 'title은 1줄이어야 합니다.');
      if (spec.title.length > 200) addErr(errors, 'E_SCHEMA_TYPE', '$.title', 'title은 200자 이하이어야 합니다.');
    }
  }

  const language = spec.language === undefined ? 'ko' : spec.language;
  if (typeof language !== 'string' || !SAFE_LANG.test(language)) addErr(errors, 'E_SCHEMA_TYPE', '$.language', 'language 형식이 올바르지 않습니다.');

  if (spec.structure !== undefined) {
    if (!isObj(spec.structure)) {
      addErr(errors, 'E_SCHEMA_TYPE', '$.structure', 'structure는 객체여야 합니다.');
    } else {
      if (!isNonEmptyString(spec.structure.type)) addErr(errors, 'E_SCHEMA_REQUIRED', '$.structure.type', 'structure.type이 필요합니다.');
      if (!isNonEmptyString(spec.structure.rationale)) addErr(errors, 'E_SCHEMA_REQUIRED', '$.structure.rationale', 'structure.rationale이 필요합니다.');
    }
  }

  if (spec.audience !== undefined && !AUDIENCES.has(spec.audience)) addErr(errors, 'E_SCHEMA_ENUM', '$.audience', 'audience는 novice|intermediate|advanced만 허용합니다.');
  if (spec.runtime !== undefined) {
    if (!isObj(spec.runtime)) addErr(errors, 'E_SCHEMA_TYPE', '$.runtime', 'runtime은 객체여야 합니다.');
    else if (spec.runtime.autoplay !== undefined && typeof spec.runtime.autoplay !== 'boolean') addErr(errors, 'E_SCHEMA_TYPE', '$.runtime.autoplay', 'autoplay는 불리언이어야 합니다.');
  }
  if (spec.metadata !== undefined) {
    if (!isObj(spec.metadata)) addErr(errors, 'E_SCHEMA_TYPE', '$.metadata', 'metadata는 객체여야 합니다.');
    else {
      for (const k of ['createdAt', 'updatedAt', 'author']) {
        if (spec.metadata[k] !== undefined) {
          if (typeof spec.metadata[k] !== 'string') addErr(errors, 'E_SCHEMA_TYPE', `$.metadata.${k}`, `${k}는 문자열이어야 합니다.`);
          else if (/[A-Za-z]:\\|^\/(?:Users|home)\//.test(spec.metadata[k])) addErr(errors, 'E_SCHEMA_TYPE', `$.metadata.${k}`, '개인 절대경로는 금지됩니다.');
        }
      }
    }
  }

  // sourceRefs
  const sourceRefIds = new Set();
  if (spec.sourceRefs !== undefined) {
    if (!Array.isArray(spec.sourceRefs)) addErr(errors, 'E_SCHEMA_TYPE', '$.sourceRefs', 'sourceRefs는 배열이어야 합니다.');
    else {
      const webUrlPaths = [];
      spec.sourceRefs.forEach((s, i) => {
        const sp = `$.sourceRefs[${i}]`;
        if (!isObj(s)) return addErr(errors, 'E_SCHEMA_TYPE', sp, 'sourceRef는 객체여야 합니다.');
        if (typeof s.id !== 'string' || !SAFE_LOCAL_ID.test(s.id)) addErr(errors, 'E_SCHEMA_ID', `${sp}.id`, 'sourceRef id 패턴 위반');
        else if (sourceRefIds.has(s.id)) addErr(errors, 'E_SCHEMA_ID', `${sp}.id`, `sourceRef id 중복: ${s.id}`);
        else sourceRefIds.add(s.id);
        if (!isNonEmptyString(s.label)) addErr(errors, 'E_SCHEMA_REQUIRED', `${sp}.label`, 'sourceRef label이 필요합니다.');
        if (!SOURCE_KINDS.has(s.kind)) addErr(errors, 'E_SCHEMA_ENUM', `${sp}.kind`, 'kind는 file|web|textbook|user만 허용합니다.');
        if (!isNonEmptyString(s.location)) addErr(errors, 'E_SCHEMA_REQUIRED', `${sp}.location`, 'sourceRef location이 필요합니다.');
        if (typeof s.verified !== 'boolean') addErr(errors, 'E_SCHEMA_TYPE', `${sp}.verified`, 'verified는 불리언이어야 합니다.');
        if (s.excerpt !== undefined && typeof s.excerpt !== 'string') addErr(errors, 'E_SCHEMA_TYPE', `${sp}.excerpt`, 'excerpt는 문자열이어야 합니다.');
        // 웹 근거 URL은 텍스트 인용만 허용한다.
        if (s.kind === 'web' && typeof s.location === 'string' && /\bhttps?:\/\//i.test(s.location)) {
          webUrlPaths.push(`${sp}.location`);
        }
      });
      // 웹 근거 URL은 클릭 링크가 아닌 텍스트 인용으로만 허용한다(05 §6.4).
      for (let i = errors.length - 1; i >= 0; i--) {
        if (errors[i].code === 'E_EXTERNAL_URL' && webUrlPaths.includes(errors[i].path)) errors.splice(i, 1);
      }
    }
  }

  // objectives
  if (spec.objectives !== undefined) {
    if (!Array.isArray(spec.objectives) || spec.objectives.length < 1 || !spec.objectives.every((x) => isNonEmptyString(x))) {
      addErr(errors, 'E_SCHEMA_REQUIRED', '$.objectives', 'objectives는 비어 있지 않은 문자열 배열(1개 이상)이어야 합니다.');
    }
  }

  // concepts
  const conceptIds = new Set();
  const exampleTexts = [];
  if (spec.concepts !== undefined) {
    if (!Array.isArray(spec.concepts) || spec.concepts.length < 1) {
      addErr(errors, 'E_SCHEMA_REQUIRED', '$.concepts', 'concepts는 1개 이상의 배열이어야 합니다.');
    } else {
      spec.concepts.forEach((c, i) => {
        const cp = `$.concepts[${i}]`;
        if (!isObj(c)) return addErr(errors, 'E_SCHEMA_TYPE', cp, 'concept은 객체여야 합니다.');
        if (typeof c.id !== 'string' || !SAFE_LOCAL_ID.test(c.id)) addErr(errors, 'E_SCHEMA_ID', `${cp}.id`, 'concept id 패턴 위반');
        else if (conceptIds.has(c.id)) addErr(errors, 'E_SCHEMA_ID', `${cp}.id`, `concept id 중복: ${c.id}`);
        else conceptIds.add(c.id);
        if (!isNonEmptyString(c.title)) addErr(errors, 'E_SCHEMA_REQUIRED', `${cp}.title`, 'concept title이 필요합니다.');
        if (!isNonEmptyString(c.explanation)) addErr(errors, 'E_SCHEMA_REQUIRED', `${cp}.explanation`, 'concept explanation이 필요합니다.');
        if (c.sourceRefs !== undefined) {
          if (!Array.isArray(c.sourceRefs)) addErr(errors, 'E_SCHEMA_TYPE', `${cp}.sourceRefs`, 'sourceRefs는 배열이어야 합니다.');
          else c.sourceRefs.forEach((rid, ri) => {
            if (typeof rid !== 'string' || !sourceRefIds.has(rid)) addErr(errors, 'E_WIDGET_BINDING', `${cp}.sourceRefs[${ri}]`, `존재하지 않는 sourceRef: ${String(rid)}`);
          });
        }
        const mode = c.examplesMode === undefined ? 'standard' : c.examplesMode;
        if (!['standard', 'reexplain'].includes(mode)) addErr(errors, 'E_SCHEMA_ENUM', `${cp}.examplesMode`, 'examplesMode은 standard|reexplain만 허용합니다.');
        const ex = c.examples;
        if (!isObj(ex) || !Array.isArray(ex.good) || !Array.isArray(ex.wrong)) {
          addErr(errors, 'E_SCHEMA_REQUIRED', `${cp}.examples`, 'examples.good/wrong 배열이 필요합니다.');
          return;
        }
        const min = mode === 'reexplain' ? 1 : 2;
        if (ex.good.length < min || ex.wrong.length < min) addErr(errors, 'E_EXAMPLES_MIN', `${cp}.examples`, `예시 최소 수 미달: need good>=${min}, wrong>=${min} (got ${ex.good.length}/${ex.wrong.length})`);
        for (const [kind, list] of [['good', ex.good], ['wrong', ex.wrong]]) {
          list.forEach((e, ei) => {
            const ep = `${cp}.examples.${kind}[${ei}]`;
            if (!isObj(e)) return addErr(errors, 'E_SCHEMA_TYPE', ep, '예시는 객체여야 합니다.');
            if (!isNonEmptyString(e.text)) addErr(errors, 'E_SCHEMA_REQUIRED', `${ep}.text`, '예시 text가 필요합니다.');
            if (!isNonEmptyString(e.reason)) addErr(errors, 'E_SCHEMA_REQUIRED', `${ep}.reason`, '예시 reason이 필요합니다.');
            if (isNonEmptyString(e.text) && e.text.trim().length >= 4) exampleTexts.push({ text: e.text.trim(), path: ep });
          });
        }
      });
    }
  }

  // stateModel: variables first
  const variableIds = new Set();
  const variableDefs = new Map();
  const derivedIds = new Set();
  if (spec.stateModel !== undefined) {
    if (!isObj(spec.stateModel)) {
      addErr(errors, 'E_SCHEMA_TYPE', '$.stateModel', 'stateModel은 객체여야 합니다.');
    } else {
      const sm = spec.stateModel;
      if (!Array.isArray(sm.variables)) addErr(errors, 'E_SCHEMA_TYPE', '$.stateModel.variables', 'variables는 배열이어야 합니다.');
      else {
        sm.variables.forEach((v, i) => {
          const vp = `$.stateModel.variables[${i}]`;
          if (!isObj(v)) return addErr(errors, 'E_SCHEMA_TYPE', vp, 'variable은 객체여야 합니다.');
          if (typeof v.id !== 'string' || !SAFE_LOCAL_ID.test(v.id)) addErr(errors, 'E_SCHEMA_ID', `${vp}.id`, 'variable id 패턴 위반');
          else if (variableIds.has(v.id)) addErr(errors, 'E_SCHEMA_ID', `${vp}.id`, `variable id 중복: ${v.id}`);
          else {
            variableIds.add(v.id);
            variableDefs.set(v.id, v);
          }
          if (!isNonEmptyString(v.label)) addErr(errors, 'E_SCHEMA_REQUIRED', `${vp}.label`, 'variable label이 필요합니다.');
          if (!VARIABLE_TYPES.has(v.type)) addErr(errors, 'E_SCHEMA_ENUM', `${vp}.type`, 'variable type은 boolean|enum|number|set|string만 허용합니다.');
          if (v.type === 'number') {
            if (typeof v.initial !== 'number' || !Number.isFinite(v.initial)) addErr(errors, 'E_SCHEMA_TYPE', `${vp}.initial`, 'number initial이 필요합니다.');
            if (v.min !== undefined && typeof v.min !== 'number') addErr(errors, 'E_SCHEMA_TYPE', `${vp}.min`, 'min은 숫자여야 합니다.');
            if (v.max !== undefined && typeof v.max !== 'number') addErr(errors, 'E_SCHEMA_TYPE', `${vp}.max`, 'max는 숫자여야 합니다.');
            if (v.step !== undefined && (typeof v.step !== 'number' || v.step <= 0)) addErr(errors, 'E_SCHEMA_TYPE', `${vp}.step`, 'step은 0보다 큰 숫자여야 합니다.');
          } else if (v.type === 'enum') {
            if (!Array.isArray(v.values) || v.values.length === 0) addErr(errors, 'E_SCHEMA_REQUIRED', `${vp}.values`, 'enum values가 필요합니다.');
          } else if (v.type === 'boolean') {
            if (typeof v.initial !== 'boolean') addErr(errors, 'E_SCHEMA_TYPE', `${vp}.initial`, 'boolean initial이 필요합니다.');
          } else if (v.type === 'string') {
            if (typeof v.initial !== 'string') addErr(errors, 'E_SCHEMA_TYPE', `${vp}.initial`, 'string initial이 필요합니다.');
          } else if (v.type === 'set') {
            if (!Array.isArray(v.initial)) addErr(errors, 'E_SCHEMA_TYPE', `${vp}.initial`, 'set initial은 배열이어야 합니다.');
            if (v.values !== undefined) {
              if (!Array.isArray(v.values)) addErr(errors, 'E_SCHEMA_TYPE', `${vp}.values`, 'set values는 배열이어야 합니다.');
              else if (Array.isArray(v.initial) && !v.initial.every((x) => v.values.some((y) => looseEq(x, y)))) {
                addErr(errors, 'E_SCHEMA_TYPE', `${vp}.initial`, 'set initial이 허용 values 밖입니다.');
              }
            }
          }
          if (v.type && Object.prototype.hasOwnProperty.call(v, 'initial')) {
            const verr = validateVariableValue(v, v.initial);
            if (verr) addErr(errors, 'E_SCHEMA_TYPE', `${vp}.initial`, verr);
          }
          if (v.min !== undefined && v.max !== undefined && typeof v.min === 'number' && typeof v.max === 'number' && v.min > v.max) {
            addErr(errors, 'E_SCHEMA_TYPE', vp, 'min이 max보다 큽니다.');
          }
        });
      }
      if (!Array.isArray(sm.derived)) addErr(errors, 'E_SCHEMA_TYPE', '$.stateModel.derived', 'derived는 배열이어야 합니다.');
      else {
        sm.derived.forEach((d, i) => {
          const dp = `$.stateModel.derived[${i}]`;
          if (!isObj(d)) return addErr(errors, 'E_SCHEMA_TYPE', dp, 'derived는 객체여야 합니다.');
          if (typeof d.id !== 'string' || !SAFE_LOCAL_ID.test(d.id)) addErr(errors, 'E_SCHEMA_ID', `${dp}.id`, 'derived id 패턴 위반');
          else if (derivedIds.has(d.id)) addErr(errors, 'E_SCHEMA_ID', `${dp}.id`, `derived id 중복: ${d.id}`);
          else derivedIds.add(d.id);
          if (!isNonEmptyString(d.label)) addErr(errors, 'E_SCHEMA_REQUIRED', `${dp}.label`, 'derived label이 필요합니다.');
          if (!Array.isArray(d.rules) || d.rules.length === 0) {
            addErr(errors, 'E_SCHEMA_REQUIRED', `${dp}.rules`, 'derived rules가 1개 이상 필요합니다.');
            addErr(errors, 'E_STATE_MODEL_NO_OUTCOME', `${dp}.rules`, 'always 기본 규칙이 없습니다.');
            return;
          }
          let hasAlways = false;
          d.rules.forEach((r, ri) => {
            const rp = `${dp}.rules[${ri}]`;
            if (!isObj(r)) return addErr(errors, 'E_SCHEMA_TYPE', rp, 'rule은 객체여야 합니다.');
            validatePredicate(r.when, variableIds, errors, `${rp}.when`);
            if (r.when && r.when.op === 'always') hasAlways = true;
            if (!isObj(r.outcome)) addErr(errors, 'E_SCHEMA_TYPE', `${rp}.outcome`, 'outcome은 객체여야 합니다.');
            else {
              if (!isNonEmptyString(r.outcome.id)) addErr(errors, 'E_SCHEMA_REQUIRED', `${rp}.outcome.id`, 'outcome id가 필요합니다.');
              if (!isNonEmptyString(r.outcome.label)) addErr(errors, 'E_SCHEMA_REQUIRED', `${rp}.outcome.label`, 'outcome label이 필요합니다.');
              if (!TONES.has(r.outcome.tone)) addErr(errors, 'E_SCHEMA_ENUM', `${rp}.outcome.tone`, 'tone은 ok|blocked|warn|neutral만 허용합니다.');
              if (r.outcome.explain !== undefined && typeof r.outcome.explain !== 'string') addErr(errors, 'E_SCHEMA_TYPE', `${rp}.outcome.explain`, 'explain은 문자열이어야 합니다.');
            }
          });
          if (!hasAlways) addErr(errors, 'E_STATE_MODEL_NO_OUTCOME', `${dp}.rules`, 'when.op==="always"인 기본 규칙이 없습니다.');
        });
      }
    }
  }

  // widgets (collect ids first)
  const widgetIds = new Set();
  if (spec.widgets !== undefined) {
    if (!Array.isArray(spec.widgets) || spec.widgets.length < 1) {
      addErr(errors, 'E_SCHEMA_REQUIRED', '$.widgets', 'widgets는 1개 이상의 배열이어야 합니다.');
    } else {
      spec.widgets.forEach((w, i) => {
        if (isObj(w) && typeof w.id === 'string' && SAFE_LOCAL_ID.test(w.id) && !widgetIds.has(w.id)) widgetIds.add(w.id);
      });
    }
  }

  // steps ids first (for view activeStep validation and step ids set)
  const stepIds = new Set();
  if (spec.steps !== undefined) {
    if (!Array.isArray(spec.steps) || spec.steps.length < 1) {
      addErr(errors, 'E_SCHEMA_REQUIRED', '$.steps', 'steps는 1개 이상의 배열이어야 합니다.');
    } else {
      spec.steps.forEach((s, i) => {
        if (isObj(s) && typeof s.id === 'string' && SAFE_LOCAL_ID.test(s.id) && !stepIds.has(s.id)) stepIds.add(s.id);
      });
    }
  }

  // widgets detail validation
  if (Array.isArray(spec.widgets)) {
    const ids = { variableIds, derivedIds, widgetIds, stepIds, sourceRefIds, conceptIds };
    const format = spec.structure && typeof spec.structure.type === 'string' ? spec.structure.type : null;
    const viewKeys = format && FORMAT_DEFS[format] ? FORMAT_DEFS[format].viewKeys : [];
    const seenIds = new Set();
    spec.widgets.forEach((w, i) => {
      const wp = `$.widgets[${i}]`;
      if (!isObj(w)) return addErr(errors, 'E_SCHEMA_TYPE', wp, 'widget은 객체여야 합니다.');
      if (typeof w.id !== 'string' || !SAFE_LOCAL_ID.test(w.id)) addErr(errors, 'E_SCHEMA_ID', `${wp}.id`, 'widget id 패턴 위반');
      else if (seenIds.has(w.id)) addErr(errors, 'E_SCHEMA_ID', `${wp}.id`, `widget id 중복: ${w.id}`);
      else seenIds.add(w.id);
      if (!WIDGET_TYPES.includes(w.type)) addErr(errors, 'E_SCHEMA_ENUM', `${wp}.type`, `허용되지 않은 widget type: ${String(w.type)}`);
      if (!REGIONS.has(w.region)) addErr(errors, 'E_SCHEMA_ENUM', `${wp}.region`, 'region은 scene|controls|panel만 허용합니다.');
      if (!isNonEmptyString(w.label)) addErr(errors, 'E_SCHEMA_REQUIRED', `${wp}.label`, 'widget label이 필요합니다.');
      if (w.bind !== undefined && !isObj(w.bind)) addErr(errors, 'E_SCHEMA_TYPE', `${wp}.bind`, 'bind는 객체여야 합니다.');
      const bind = isObj(w.bind) ? w.bind : {};
      for (const key of ['variables', 'derived', 'view']) {
        if (bind[key] !== undefined && !isStringArray(bind[key])) addErr(errors, 'E_SCHEMA_TYPE', `${wp}.bind.${key}`, `${key}는 문자열 배열이어야 합니다.`);
      }
      const bVars = Array.isArray(bind.variables) ? bind.variables : [];
      const bDer = Array.isArray(bind.derived) ? bind.derived : [];
      const bView = Array.isArray(bind.view) ? bind.view : [];
      bVars.forEach((id, bi) => { if (!variableIds.has(id)) addErr(errors, 'E_WIDGET_BINDING', `${wp}.bind.variables[${bi}]`, `선언되지 않은 변수: ${id}`); });
      bDer.forEach((id, bi) => { if (!derivedIds.has(id)) addErr(errors, 'E_WIDGET_BINDING', `${wp}.bind.derived[${bi}]`, `선언되지 않은 derived: ${id}`); });
      bView.forEach((id, bi) => { if (!viewKeys.includes(id)) addErr(errors, 'E_WIDGET_BINDING', `${wp}.bind.view[${bi}]`, `형식 ${String(format)}에 없는 view 키: ${id}`); });

      const needView = {
        'step-flow': ['activeStep'],
        'timeline-board': ['cursor'],
        'comparison-matrix': ['focusOption', 'focusCriterion'],
        'hierarchy-tree': ['selectedNode', 'expanded'],
        'cycle-board': ['activeNode'],
        'worked-example-stepper': ['revealedStep'],
      }[w.type];
      if (needView) {
        for (const vk of needView) {
          if (!bView.includes(vk)) addErr(errors, 'E_WIDGET_BINDING', `${wp}.bind.view`, `${w.type}는 view 바인딩 '${vk}'가 필요합니다.`);
        }
      }
      if (['state-board', 'rule-controls', 'parameter-explorer', 'zone-board'].includes(w.type) && bVars.length === 0) {
        addErr(errors, 'E_WIDGET_BINDING', `${wp}.bind.variables`, `${w.type}는 variables 바인딩이 1개 이상 필요합니다.`);
      }
      validateWidgetProps(spec, w, i, ids, errors);
    });
  }

  // steps detail validation + state transition checks
  if (Array.isArray(spec.steps)) {
    const seenStep = new Set();
    let prevState = null;
    let prevDigest = null;
    const format = spec.structure && typeof spec.structure.type === 'string' ? spec.structure.type : null;
    const domainFormats = new Set(['state_transition', 'zone_board']);
    spec.steps.forEach((s, i) => {
      const sp = `$.steps[${i}]`;
      if (!isObj(s)) return addErr(errors, 'E_SCHEMA_TYPE', sp, 'step은 객체여야 합니다.');
      if (typeof s.id !== 'string' || !SAFE_LOCAL_ID.test(s.id)) addErr(errors, 'E_SCHEMA_ID', `${sp}.id`, 'step id 패턴 위반');
      else if (seenStep.has(s.id)) addErr(errors, 'E_SCHEMA_ID', `${sp}.id`, `step id 중복: ${s.id}`);
      else seenStep.add(s.id);
      if (!isNonEmptyString(s.title)) addErr(errors, 'E_SCHEMA_REQUIRED', `${sp}.title`, 'step title이 필요합니다.');
      if (!isNonEmptyString(s.narration)) addErr(errors, 'E_SCHEMA_REQUIRED', `${sp}.narration`, 'step narration이 필요합니다.');
      if (!Array.isArray(s.focus)) addErr(errors, 'E_SCHEMA_TYPE', `${sp}.focus`, 'focus는 배열이어야 합니다.');
      else {
        s.focus.forEach((f, fi) => {
          if (typeof f !== 'string' || !(conceptIds.has(f) || variableIds.has(f) || widgetIds.has(f))) {
            addErr(errors, 'E_WIDGET_BINDING', `${sp}.focus[${fi}]`, `focus가 개념/변수/위젯 id를 가리키지 않습니다: ${String(f)}`);
          }
        });
      }
      if (!Array.isArray(s.patch)) {
        addErr(errors, 'E_SCHEMA_TYPE', `${sp}.patch`, 'patch는 배열이어야 합니다.');
        return;
      }
      // sim state
      if (!isObj(spec.stateModel) || !Array.isArray(spec.stateModel.variables) || !Array.isArray(spec.stateModel.derived) || !spec.structure || !FORMAT_DEFS[spec.structure.type]) {
        return;
      }
      if (i === 0) {
        try {
          prevState = initialState(spec);
          prevDigest = stateDigest(prevState);
        } catch {
          return;
        }
      }
      const curState = clone(prevState);
      for (let j = 0; j < s.patch.length; j++) {
        applyPatchValue(spec, curState, s.patch[j], errors, `${sp}.patch[${j}]`);
      }
      curState.derived = deriveState(spec.stateModel.derived, curState.variables);
      const curDigest = stateDigest(curState);
      if (i >= 1 && curDigest === prevDigest) {
        addErr(errors, 'E_STEP_NO_STATE_CHANGE', sp, `단계 ${s.id}가 이전 단계와 같은 sceneDigest를 만듭니다.`);
      }
      if (domainFormats.has(format)) {
        const prevDomain = stableStringify({ v: prevState.variables, d: Object.keys(prevState.derived).sort().map((k) => prevState.derived[k].id) });
        const curDomain = stableStringify({ v: curState.variables, d: Object.keys(curState.derived).sort().map((k) => curState.derived[k].id) });
        if (prevDomain === curDomain) {
          addErr(errors, 'E_STEP_NO_STATE_CHANGE', sp, `형식 ${format}는 도메인 변수/파생 outcome이 단계마다 달라야 합니다 (step ${s.id}).`);
        }
      }
      prevState = curState;
      prevDigest = curDigest;
    });
  }

  // questions
  const questionIds = new Set();
  if (spec.questions !== undefined) {
    if (!Array.isArray(spec.questions)) addErr(errors, 'E_SCHEMA_TYPE', '$.questions', 'questions는 배열이어야 합니다.');
    else {
      spec.questions.forEach((q, i) => {
        const qp = `$.questions[${i}]`;
        if (!isObj(q)) return addErr(errors, 'E_SCHEMA_TYPE', qp, 'question은 객체여야 합니다.');
        if (typeof q.id !== 'string' || !SAFE_LESSON_ID.test(q.id)) addErr(errors, 'E_SCHEMA_ID', `${qp}.id`, 'question id 패턴 위반');
        else if (questionIds.has(q.id)) addErr(errors, 'E_SCHEMA_ID', `${qp}.id`, `question id 중복: ${q.id}`);
        else questionIds.add(q.id);
        if (!isNonEmptyString(q.unit)) addErr(errors, 'E_SCHEMA_REQUIRED', `${qp}.unit`, 'question unit이 필요합니다.');
        if (!['choice', 'text'].includes(q.type)) addErr(errors, 'E_SCHEMA_ENUM', `${qp}.type`, 'question type은 choice|text만 허용합니다.');
        if (!isNonEmptyString(q.prompt)) addErr(errors, 'E_SCHEMA_REQUIRED', `${qp}.prompt`, 'question prompt가 필요합니다.');
        if (q.type === 'text' && !isNonEmptyString(q.answerFormat)) addErr(errors, 'E_SCHEMA_REQUIRED', `${qp}.answerFormat`, 'text형 문제에는 answerFormat이 필요합니다.');
        if (q.type === 'choice') {
          if (!Array.isArray(q.choices) || q.choices.length < 2 || q.choices.length > 4) {
            addErr(errors, 'E_SCHEMA_REQUIRED', `${qp}.choices`, 'choice형 문제에는 2~4개 choices가 필요합니다.');
          } else {
            const cids = new Set();
            q.choices.forEach((ch, ci) => {
              const chp = `${qp}.choices[${ci}]`;
              if (!isObj(ch)) return addErr(errors, 'E_SCHEMA_TYPE', chp, 'choice는 객체여야 합니다.');
              if (typeof ch.id !== 'string' || !SAFE_CHOICE_ID.test(ch.id)) addErr(errors, 'E_SCHEMA_ID', `${chp}.id`, 'choice id 패턴 위반');
              else if (cids.has(ch.id)) addErr(errors, 'E_SCHEMA_ID', `${chp}.id`, `choice id 중복: ${ch.id}`);
              else cids.add(ch.id);
              if (!isNonEmptyString(ch.label)) addErr(errors, 'E_SCHEMA_REQUIRED', `${chp}.label`, 'choice label이 필요합니다.');
            });
          }
        }
        if (q.allowOther !== undefined && typeof q.allowOther !== 'boolean') addErr(errors, 'E_SCHEMA_TYPE', `${qp}.allowOther`, 'allowOther는 불리언이어야 합니다.');
        if (q.allowDontKnow !== undefined && typeof q.allowDontKnow !== 'boolean') addErr(errors, 'E_SCHEMA_TYPE', `${qp}.allowDontKnow`, 'allowDontKnow는 불리언이어야 합니다.');
        if (q.reasonPrompt !== undefined && typeof q.reasonPrompt !== 'string') addErr(errors, 'E_SCHEMA_TYPE', `${qp}.reasonPrompt`, 'reasonPrompt는 문자열이어야 합니다.');
        if (q.hints !== undefined) {
          if (!Array.isArray(q.hints)) addErr(errors, 'E_SCHEMA_TYPE', `${qp}.hints`, 'hints는 배열이어야 합니다.');
          else q.hints.forEach((h, hi) => {
            const hp = `${qp}.hints[${hi}]`;
            if (!isObj(h)) return addErr(errors, 'E_SCHEMA_TYPE', hp, 'hint는 객체여야 합니다.');
            if (typeof h.id !== 'string' || !SAFE_LOCAL_ID.test(h.id)) addErr(errors, 'E_SCHEMA_ID', `${hp}.id`, 'hint id 패턴 위반');
            if (!isNonEmptyString(h.text)) addErr(errors, 'E_SCHEMA_REQUIRED', `${hp}.text`, 'hint text가 필요합니다.');
          });
        }
        if (q.contextRefs !== undefined) {
          if (!Array.isArray(q.contextRefs)) addErr(errors, 'E_SCHEMA_TYPE', `${qp}.contextRefs`, 'contextRefs는 배열이어야 합니다.');
          else q.contextRefs.forEach((rid, ri) => {
            if (typeof rid !== 'string' || !(sourceRefIds.has(rid) || conceptIds.has(rid))) {
              addErr(errors, 'E_WIDGET_BINDING', `${qp}.contextRefs[${ri}]`, `contextRef가 sourceRef/concept id가 아닙니다: ${String(rid)}`);
            }
          });
        }
        if (q.stateSummary !== undefined) {
          if (!isObj(q.stateSummary)) addErr(errors, 'E_SCHEMA_TYPE', `${qp}.stateSummary`, 'stateSummary는 객체여야 합니다.');
          else {
            if (typeof q.stateSummary.show !== 'boolean') addErr(errors, 'E_SCHEMA_TYPE', `${qp}.stateSummary.show`, 'show는 불리언이어야 합니다.');
            if (q.stateSummary.variables !== undefined) {
              if (!Array.isArray(q.stateSummary.variables)) addErr(errors, 'E_SCHEMA_TYPE', `${qp}.stateSummary.variables`, 'variables는 배열이어야 합니다.');
              else q.stateSummary.variables.forEach((vid, vi) => {
                if (typeof vid !== 'string' || !variableIds.has(vid)) addErr(errors, 'E_WIDGET_BINDING', `${qp}.stateSummary.variables[${vi}]`, `존재하지 않는 변수: ${String(vid)}`);
              });
            }
            if (q.stateSummary.note !== undefined && typeof q.stateSummary.note !== 'string') addErr(errors, 'E_SCHEMA_TYPE', `${qp}.stateSummary.note`, 'note는 문자열이어야 합니다.');
          }
        }
        // 문제 글·힌트에 개념 예시 문장 복사 금지
        const qTexts = [q.prompt || ''];
        if (Array.isArray(q.hints)) q.hints.forEach((h) => { if (h && typeof h.text === 'string') qTexts.push(h.text); });
        if (q.stateSummary && typeof q.stateSummary.note === 'string') qTexts.push(q.stateSummary.note);
        const joined = qTexts.join('\n');
        for (const ex of exampleTexts) {
          if (ex.text.length >= 4 && joined.includes(ex.text)) {
            addErr(errors, 'E_QUESTION_EXAMPLE_LEAK', qp, `문제 글/힌트에 개념 예시 문장이 복사되었습니다: ${ex.text}`);
          }
        }
      });
    }
  }

  // answerKeyFile
  if (!Array.isArray(spec.questions) || spec.questions.length === 0) {
    if (spec.answerKeyFile !== undefined) {
      if (typeof spec.answerKeyFile !== 'string') addErr(errors, 'E_ANSWER_KEY_PATH', '$.answerKeyFile', 'answerKeyFile은 문자열이어야 합니다.');
      else if (!/^[A-Za-z0-9._-]+$/.test(spec.answerKeyFile) || spec.answerKeyFile.includes('..') || spec.answerKeyFile !== `${spec.lessonId}.key.json`) {
        addErr(errors, 'E_ANSWER_KEY_PATH', '$.answerKeyFile', `answerKeyFile은 <lessonId>.key.json 형식의 파일 이름만 허용합니다: ${spec.answerKeyFile}`);
      }
    }
  } else if (spec.questions !== undefined) {
    if (spec.answerKeyFile === undefined) addErr(errors, 'E_SCHEMA_REQUIRED', '$.answerKeyFile', 'questions가 비어 있지 않으면 answerKeyFile이 필요합니다.');
    else if (typeof spec.answerKeyFile !== 'string') addErr(errors, 'E_SCHEMA_TYPE', '$.answerKeyFile', 'answerKeyFile은 문자열이어야 합니다.');
    else {
      const expected = `${spec.lessonId}.key.json`;
      if (/[/\\]/.test(spec.answerKeyFile) || spec.answerKeyFile.includes('..') || spec.answerKeyFile.includes('\u0000') || spec.answerKeyFile !== expected) {
        addErr(errors, 'E_ANSWER_KEY_PATH', '$.answerKeyFile', `answerKeyFile은 <lessonId>.key.json 형식의 파일 이름만 허용합니다: ${spec.answerKeyFile}`);
      }
    }
  }

  // accessibility
  if (spec.accessibility !== undefined) {
    if (!isObj(spec.accessibility)) addErr(errors, 'E_SCHEMA_TYPE', '$.accessibility', 'accessibility는 객체여야 합니다.');
    else {
      for (const key of ['keyboard', 'reducedMotion']) {
        if (spec.accessibility[key] !== undefined) {
          if (typeof spec.accessibility[key] !== 'boolean') addErr(errors, 'E_SCHEMA_TYPE', `$.accessibility.${key}`, `${key}는 불리언이어야 합니다.`);
          else if (spec.accessibility[key] === false) addErr(errors, 'E_A11Y_REQUIRED', `$.accessibility.${key}`, '접근성 필수값은 false로 끌 수 없습니다.');
        }
      }
    }
  }

  return errors;
}

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------

export function routeLesson(spec) {
  const errors = [];
  const structure = spec && spec.structure;
  const type = structure && structure.type;
  if (typeof type !== 'string' || !Object.prototype.hasOwnProperty.call(FORMAT_DEFS, type)) {
    addErr(errors, 'E_ROUTER_UNSUPPORTED_STRUCTURE', '$.structure.type', `지원하지 않는 구조 형식: ${String(type)}`);
    return { format: null, primary: [], allowed: [], errors };
  }
  const def = FORMAT_DEFS[type];
  if (typeof spec.format === 'string' && spec.format !== type) {
    addErr(errors, 'E_ROUTER_FORMAT_MISMATCH', '$.format', `명시 format(${spec.format})이 라우팅 결과(${type})와 다릅니다.`);
  }
  if (spec.format !== undefined && typeof spec.format !== 'string') {
    addErr(errors, 'E_SCHEMA_TYPE', '$.format', 'format은 문자열이어야 합니다.');
  }
  const widgets = Array.isArray(spec.widgets) ? spec.widgets : [];
  const counts = {};
  for (const w of widgets) {
    if (!isObj(w)) continue;
    const wt = w.type;
    if (!def.allowed.includes(wt)) {
      addErr(errors, 'E_ROUTER_WIDGET_MISMATCH', '$.widgets', `형식 ${type}에 허용되지 않은 위젯: ${String(wt)}`);
    }
    if (def.primary.includes(wt)) counts[wt] = (counts[wt] || 0) + 1;
  }
  for (const req of def.primary) {
    if (!counts[req]) addErr(errors, 'E_ROUTER_PRIMARY_WIDGET_MISSING', '$.widgets', `형식 ${type}의 필수 위젯 누락: ${req}`);
    else if (counts[req] > 1) addErr(errors, 'E_ROUTER_WIDGET_MISMATCH', '$.widgets', `형식 ${type}의 기본 위젯이 중복되었습니다: ${req}`);
  }
  return { format: type, primary: def.primary.slice(), allowed: def.allowed.slice(), errors };
}

export function validateLesson(spec, opts = {}) {
  const errors = [];
  const schemaErrors = validateLessonSpec(spec, opts);
  errors.push(...schemaErrors);
  if (isObj(spec) && isObj(spec.structure) && typeof spec.structure.type === 'string') {
    const route = routeLesson(spec);
    for (const e of route.errors) {
      if (!errors.some((x) => x.code === e.code && x.path === e.path && x.message === e.message)) errors.push(e);
    }
  }
  return { errors, route: isObj(spec) && isObj(spec.structure) ? FORMAT_DEFS[spec.structure.type] || null : null };
}

// ---------------------------------------------------------------------------
// Public projection & HTML render
// ---------------------------------------------------------------------------

function escHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function buildPublicProjection(spec) {
  const pickVar = (v) => {
    const out = { id: v.id, label: v.label, type: v.type, initial: clone(v.initial) };
    for (const k of ['values', 'min', 'max', 'step', 'unit']) if (v[k] !== undefined) out[k] = clone(v[k]);
    return out;
  };
  const pickDerived = (d) => ({
    id: d.id,
    label: d.label,
    rules: clone(d.rules),
  });
  return {
    specVersion: spec.specVersion,
    lessonId: spec.lessonId,
    topic: spec.topic,
    title: spec.title,
    language: spec.language || 'ko',
    structure: { type: spec.structure.type, rationale: spec.structure.rationale },
    sourceRefs: (spec.sourceRefs || []).map((s) => {
      const out = { id: s.id, label: s.label, kind: s.kind, location: s.location, verified: s.verified };
      if (s.excerpt !== undefined) out.excerpt = s.excerpt;
      return out;
    }),
    objectives: (spec.objectives || []).slice(),
    audience: spec.audience || 'novice',
    concepts: (spec.concepts || []).map((c) => ({
      id: c.id,
      title: c.title,
      explanation: c.explanation,
      sourceRefs: (c.sourceRefs || []).slice(),
      examplesMode: c.examplesMode || 'standard',
      examples: {
        good: (c.examples.good || []).map((e) => ({ text: e.text, reason: e.reason })),
        wrong: (c.examples.wrong || []).map((e) => ({ text: e.text, reason: e.reason })),
      },
    })),
    stateModel: {
      variables: (spec.stateModel.variables || []).map(pickVar),
      derived: (spec.stateModel.derived || []).map(pickDerived),
    },
    steps: (spec.steps || []).map((s) => ({
      id: s.id,
      title: s.title,
      narration: s.narration,
      focus: (s.focus || []).slice(),
      patch: clone(s.patch || []),
    })),
    widgets: (spec.widgets || []).map((w) => {
      const out = {
        id: w.id,
        type: w.type,
        region: w.region,
        label: w.label,
        bind: {
          variables: (w.bind && w.bind.variables ? w.bind.variables : []).slice(),
          derived: (w.bind && w.bind.derived ? w.bind.derived : []).slice(),
          view: (w.bind && w.bind.view ? w.bind.view : []).slice(),
        },
      };
      if (w.props !== undefined) out.props = clone(w.props);
      return out;
    }),
    questions: (spec.questions || []).map((q) => {
      const out = { id: q.id, unit: q.unit, type: q.type, prompt: q.prompt };
      for (const k of ['answerFormat', 'allowOther', 'allowDontKnow', 'reasonPrompt']) if (q[k] !== undefined) out[k] = q[k];
      if (q.choices !== undefined) out.choices = q.choices.map((c) => ({ id: c.id, label: c.label }));
      if (q.hints !== undefined) out.hints = q.hints.map((h) => ({ id: h.id, text: h.text }));
      if (q.contextRefs !== undefined) out.contextRefs = q.contextRefs.slice();
      if (q.stateSummary !== undefined) out.stateSummary = clone(q.stateSummary);
      return out;
    }),
    accessibility: {
      keyboard: true,
      reducedMotion: true,
    },
    metadata: spec.metadata ? clone(spec.metadata) : undefined,
    runtime: { autoplay: !!(spec.runtime && spec.runtime.autoplay) },
  };
}

export function collectSpecIds(spec) {
  const ids = new Set();
  const addId = (v) => { if (typeof v === 'string' && v.length > 0) ids.add(v); };
  addId(spec.lessonId);
  for (const s of spec.sourceRefs || []) addId(s && s.id);
  for (const c of spec.concepts || []) addId(c && c.id);
  for (const v of (spec.stateModel && spec.stateModel.variables) || []) addId(v && v.id);
  for (const d of (spec.stateModel && spec.stateModel.derived) || []) addId(d && d.id);
  for (const s of spec.steps || []) addId(s && s.id);
  for (const w of spec.widgets || []) {
    addId(w && w.id);
    const props = (w && w.props) || {};
    for (const key of ['events', 'criteria', 'options', 'nodes', 'substeps', 'zones']) {
      if (Array.isArray(props[key])) for (const item of props[key]) addId(item && item.id);
    }
    if (Array.isArray(props.cells)) {
      for (const cell of props.cells) {
        addId(cell && cell.criterion);
        addId(cell && cell.option);
      }
    }
  }
  for (const q of spec.questions || []) {
    addId(q && q.id);
    for (const ch of q.choices || []) addId(ch && ch.id);
    for (const h of q.hints || []) addId(h && h.id);
  }
  return ids;
}

function renderObjectives(objectives) {
  return '<ul class="objectives-list">' + objectives.map((o) => `<li>${escHtml(o)}</li>`).join('') + '</ul>';
}

function renderConcepts(spec, projection) {
  const refsById = new Map((spec.sourceRefs || []).map((s) => [s.id, s]));
  return projection.concepts.map((c) => {
    const good = c.examples.good.map((e) => `<li><span class="ex-text">${escHtml(e.text)}</span> <span class="ex-reason">— ${escHtml(e.reason)}</span></li>`).join('');
    const wrong = c.examples.wrong.map((e) => `<li><span class="ex-text">${escHtml(e.text)}</span> <span class="ex-reason">— ${escHtml(e.reason)}</span></li>`).join('');
    const refs = (c.sourceRefs || []).map((rid) => {
      const ref = refsById.get(rid);
      if (!ref) return '';
      const mark = ref.verified ? '확인됨' : '[확인 안 됨]';
      return `<li data-ref="${escHtml(ref.id)}"><span class="ref-label">${escHtml(ref.label)}</span> <span class="ref-location">${escHtml(ref.location)}</span> <span class="ref-mark">(${escHtml(mark)})</span></li>`;
    }).join('');
    return `<article class="concept-card" data-ref="${escHtml(c.id)}" aria-labelledby="concept-${escHtml(c.id)}-title">` +
      `<h3 id="concept-${escHtml(c.id)}-title">${escHtml(c.title)}</h3>` +
      `<p>${escHtml(c.explanation)}</p>` +
      `<div class="concept-examples">` +
      `<h4>좋은 예</h4><ul class="examples good">${good}</ul>` +
      `<h4>잘못된 예</h4><ul class="examples wrong">${wrong}</ul>` +
      `</div>` +
      (refs ? `<div class="concept-sources"><h4>근거</h4><ul>${refs}</ul></div>` : '') +
      `</article>`;
  }).join('\n');
}

function renderSources(spec) {
  const list = spec.sourceRefs || [];
  if (list.length === 0) return '<p class="muted">별도 근거 자료가 없습니다.</p>';
  return '<ul class="sources-list">' + list.map((s) => {
    const mark = s.verified ? '확인됨' : '[확인 안 됨]';
    const excerpt = s.excerpt ? ` — ${escHtml(s.excerpt)}` : '';
    return `<li data-ref="${escHtml(s.id)}"><span class="ref-label">${escHtml(s.label)}</span> <span class="ref-kind">(${escHtml(s.kind)})</span> <span class="ref-location">${escHtml(s.location)}</span> <span class="ref-mark">(${escHtml(mark)})</span>${excerpt}</li>`;
  }).join('') + '</ul>';
}

export function validateGeneratedHtml(html, spec, format) {
  const errors = [];
  if (typeof html !== 'string' || html.length === 0) {
    addErr(errors, 'E_SCHEMA_TYPE', 'html', '생성 HTML이 비어 있습니다.');
    return errors;
  }
  const illegalRes = [
    [/<(?:script|link|img|iframe|object|embed)\b[^>]*(?:src|href)\s*=/i, 'E_EXTERNAL_URL', '외부 리소스를 로드하는 태그가 있습니다.'],
    [/@import\b/i, 'E_EXTERNAL_URL', '@import가 금지됩니다.'],
    [/\burl\s*\(/i, 'E_EXTERNAL_URL', 'CSS url() 참조가 금지됩니다.'],
    [/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b/, 'E_EXTERNAL_URL', '네트워크 API 사용이 금지됩니다.'],
    [/\beval\s*\(/, 'E_SCHEMA_TYPE', 'eval 사용이 금지됩니다.'],
    [/new\s+Function\b/, 'E_SCHEMA_TYPE', 'new Function 사용이 금지됩니다.'],
    [/document\.write\b/, 'E_SCHEMA_TYPE', 'document.write 사용이 금지됩니다.'],
    [/innerHTML\b/, 'E_SCHEMA_TYPE', 'innerHTML 사용이 금지됩니다.'],
  ];
  for (const [re, code, msg] of illegalRes) {
    if (re.test(html)) addErr(errors, code, 'html', msg);
  }
  if (/\bdata-(?:correct|answer|verdict)\b/i.test(html)) addErr(errors, 'E_SCHEMA_ANSWER_LEAK', 'html', '정답 암시 data-* 속성이 있습니다.');
  if (/<(?:img|svg|canvas)\b/i.test(html)) addErr(errors, 'E_DECORATIVE_GRAPHIC', 'html', '<img>/<svg>/<canvas> 태그는 금지됩니다.');

  const allowedIds = collectSpecIds(spec);
  // data-ref·시각 요소 검사는 마크업만 대상으로 한다(인라인 스크립트 문자열 제외).
  const markup = html.replace(/<script\b[\s\S]*?<\/script>/gi, '');
  const refRe = /data-ref="([^"]*)"/g;
  let m;
  while ((m = refRe.exec(markup)) !== null) {
    const ref = m[1];
    if (!ref || !allowedIds.has(ref)) addErr(errors, 'E_DECORATIVE_GRAPHIC', 'html', `data-ref가 스펙 id를 가리키지 않습니다: ${ref}`);
  }
  const classViz = /<[a-z0-9-]+\b[^>]*class="[^"]*\bviz-[^"]*"[^>]*>/gi;
  let vm;
  while ((vm = classViz.exec(markup)) !== null) {
    if (!/\bdata-ref=/.test(vm[0])) addErr(errors, 'E_DECORATIVE_GRAPHIC', 'html', `viz-* 시각 요소에 data-ref가 없습니다: ${vm[0].slice(0, 80)}`);
  }

  // embedded public JSON answer-key absence and forbidden keys
  const dataMatch = html.match(/<script type="application\/json" id="lesson-spec-data">([\s\S]*?)<\/script>/);
  if (!dataMatch) {
    addErr(errors, 'E_SCHEMA_REQUIRED', 'html', 'lesson-spec-data JSON 스크립트가 없습니다.');
  } else {
    try {
      const embedded = JSON.parse(dataMatch[1]);
      const localErr = [];
      checkForbiddenKeysAnywhere(embedded, localErr, 'embedded');
      if (Object.prototype.hasOwnProperty.call(embedded, 'answerKeyFile')) addErr(errors, 'E_SCHEMA_ANSWER_LEAK', 'html', '생성 HTML에 answerKeyFile이 포함되었습니다.');
      for (const e of localErr) addErr(errors, e.code, 'html', e.message);
    } catch (e) {
      addErr(errors, 'E_SCHEMA_TYPE', 'html', `lesson-spec-data JSON 파싱 실패: ${e.message}`);
    }
  }

  const needPatterns = [
    [/<html\b[^>]*\blang="[A-Za-z0-9-]+"/i, 'E_A11Y_REQUIRED', 'html lang 속성 누락'],
    [/<title>[^<]+<\/title>/i, 'E_A11Y_REQUIRED', '<title> 누락'],
    [/<main\b/i, 'E_A11Y_REQUIRED', '<main> 누락'],
    [/<h1\b/i, 'E_A11Y_REQUIRED', '<h1> 누락'],
    [/<h2\b/i, 'E_A11Y_REQUIRED', '<h2> 누락'],
    [/aria-live="polite"/i, 'E_A11Y_REQUIRED', 'aria-live="polite" 누락'],
    [/role="status"/i, 'E_A11Y_REQUIRED', 'role="status" 누락'],
    [/:focus-visible/i, 'E_A11Y_REQUIRED', ':focus-visible 규칙 누락'],
    [/prefers-reduced-motion/i, 'E_A11Y_REQUIRED', 'prefers-reduced-motion 규칙 누락'],
    [/data-lesson-id="[^"]+"/i, 'E_SCHEMA_REQUIRED', 'data-lesson-id 누락'],
    [/data-mode="step"/i, 'E_SCHEMA_REQUIRED', 'data-mode="step" 누락'],
    [/data-step-index="0"/i, 'E_SCHEMA_REQUIRED', 'data-step-index="0" 누락'],
    [/data-step-id="[^"]+"/i, 'E_SCHEMA_REQUIRED', 'data-step-id 누락'],
    [/data-state-digest="[0-9a-f]{8}"/i, 'E_SCHEMA_REQUIRED', 'data-state-digest 누락'],
    [/data-derived-outcome=/i, 'E_SCHEMA_REQUIRED', 'data-derived-outcome 누락'],
    [/id="step-title"/, 'E_SCHEMA_REQUIRED', '#step-title 누락'],
    [/id="step-narration"/, 'E_SCHEMA_REQUIRED', '#step-narration 누락'],
    [/http-equiv="Content-Security-Policy"/i, 'E_A11Y_REQUIRED', 'CSP 메타 누락'],
    [/default-src 'none'/, 'E_A11Y_REQUIRED', "CSP default-src 'none' 누락"],
  ];
  for (const [re, code, msg] of needPatterns) {
    if (!re.test(html)) addErr(errors, code, 'html', msg);
  }
  for (const action of ['prev', 'next', 'pause', 'resume', 'explore', 'return-to-step', 'reset']) {
    if (!new RegExp(`data-action="${action}"`).test(html)) addErr(errors, 'E_SCHEMA_REQUIRED', 'html', `data-action="${action}" 버튼 누락`);
  }
  for (const token of ['{{LANG}}', '{{TITLE}}', '{{LESSON_ID}}', '{{FIRST_STEP_ID}}', '{{INITIAL_DIGEST}}', '{{INITIAL_OUTCOME}}', '{{OBJECTIVES_HTML}}', '{{CONCEPTS_HTML}}', '{{SOURCES_HTML}}', '{{STEP0_TITLE}}', '{{STEP0_NARRATION}}', '{{LESSON_JSON}}', '{{WIDGETS_JS}}']) {
    if (html.includes(token)) addErr(errors, 'E_SCHEMA_REQUIRED', 'html', `치환되지 않은 템플릿 자리표시자: ${token}`);
  }
  return errors;
}

export function renderLessonHtml(spec, opts = {}) {
  const templatePath = opts.templatePath || TEMPLATE_PATH;
  const template = fs.readFileSync(templatePath, 'utf8');
  const projection = buildPublicProjection(spec);
  const st = computeStepState(spec, 0);
  const digest = stateDigest(st);
  const derivedKeys = Object.keys(st.derived || {});
  const firstOutcome = derivedKeys.length > 0 ? st.derived[derivedKeys[0]].id : '';
  const firstStep = spec.steps[0];
  const lang = projection.language;
  const usedTypes = [];
  for (const w of spec.widgets) if (!usedTypes.includes(w.type)) usedTypes.push(w.type);
  usedTypes.sort((a, b) => WIDGET_TYPES.indexOf(a) - WIDGET_TYPES.indexOf(b));
  const widgetsJs = usedTypes.map((t) => {
    const p = path.join(WIDGETS_DIR, `${t}.js`);
    return `/* widget: ${t} */\n` + fs.readFileSync(p, 'utf8');
  }).join('\n');

  const replacements = {
    '{{LANG}}': escHtml(lang),
    '{{TITLE}}': escHtml(projection.title),
    '{{LESSON_ID}}': escHtml(projection.lessonId),
    '{{FIRST_STEP_ID}}': escHtml(firstStep.id),
    '{{INITIAL_DIGEST}}': digest,
    '{{INITIAL_OUTCOME}}': escHtml(firstOutcome),
    '{{OBJECTIVES_HTML}}': renderObjectives(projection.objectives),
    '{{CONCEPTS_HTML}}': renderConcepts(spec, projection),
    '{{SOURCES_HTML}}': renderSources(spec),
    '{{STEP0_TITLE}}': escHtml(firstStep.title),
    '{{STEP0_NARRATION}}': escHtml(firstStep.narration),
    '{{LESSON_JSON}}': safeJsonForScript(projection),
    '{{WIDGETS_JS}}': widgetsJs,
  };
  const html = template.replace(/\{\{[A-Z0-9_]+\}\}/g, (token) => (Object.prototype.hasOwnProperty.call(replacements, token) ? replacements[token] : token));
  return html;
}

export function atomicWrite(filePath, content) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const base = path.basename(filePath);
  const tmp = path.join(dir, `.${base}.tmp-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}`);
  fs.writeFileSync(tmp, content, 'utf8');
  try {
    fs.renameSync(tmp, filePath);
  } catch (e) {
    try { fs.unlinkSync(tmp); } catch {}
    throw e;
  }
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--spec' || a === '--out' || a === '--topic') {
      out[a.slice(2)] = argv[i + 1];
      i++;
    } else if (a === '--help' || a === '-h') {
      out.help = true;
    } else {
      out.unknown = a;
    }
  }
  return out;
}

function runCli() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log('Usage: node render-lesson.mjs --spec <lesson.spec.json> --out <lesson.html> [--topic <slug>]');
    process.exit(0);
  }
  if (args.unknown) {
    console.error(`ERROR E_SCHEMA_TYPE: unknown argument ${args.unknown}`);
    process.exit(1);
  }
  if (!args.spec || !args.out) {
    console.error('ERROR E_SCHEMA_REQUIRED: --spec and --out are required');
    process.exit(1);
  }
  const specPath = path.resolve(process.cwd(), args.spec);
  const outPath = path.resolve(process.cwd(), args.out);
  let spec;
  try {
    spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  } catch (e) {
    console.error(`ERROR E_SCHEMA_TYPE: $.spec JSON 읽기/파싱 실패: ${e.message}`);
    process.exit(1);
  }
  const { errors } = validateLesson(spec, { topic: args.topic });
  if (errors.length > 0) {
    for (const e of errors) console.error(`ERROR ${e.code}: ${e.path} ${e.message}`);
    process.exit(1);
  }
  let html;
  try {
    html = renderLessonHtml(spec);
  } catch (e) {
    console.error(`ERROR E_SCHEMA_TYPE: 렌더 실패: ${e.message}`);
    process.exit(1);
  }
  const post = validateGeneratedHtml(html, spec, spec.structure.type);
  if (post.length > 0) {
    for (const e of post) console.error(`ERROR ${e.code}: ${e.path} ${e.message}`);
    process.exit(1);
  }
  atomicWrite(outPath, html);
  console.log(`OK render: ${args.out} format=${spec.structure.type} lessonId=${spec.lessonId} widgets=${spec.widgets.map((w) => w.type).join(',')} bytes=${Buffer.byteLength(html, 'utf8')}`);
  process.exit(0);
}

const isDirect = process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (isDirect) {
  runCli();
}
