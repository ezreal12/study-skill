(function () {
  'use strict';
  var registry = window.StudyWidgets = window.StudyWidgets || {};

  registry['parameter-explorer'] = function mount(ctx) {
    var root = ctx.root;
    var widget = ctx.widget;
    var store = ctx.store;
    var ui = ctx.ui;

    var props = widget.props || {};
    var bind = widget.bind || {};
    var boundVars = Array.isArray(bind.variables) ? bind.variables : [];
    var boundDerived = Array.isArray(bind.derived) ? bind.derived : [];

    var wrapper = ui.el('div', {
      className: 'widget-root',
      'data-widget-id': widget.id,
      'data-widget-type': widget.type,
      'data-ref': widget.id
    });
    root.appendChild(wrapper);

    var fieldset = ui.el('fieldset');
    fieldset.appendChild(ui.el('legend', null, props.legend || widget.label));
    wrapper.appendChild(fieldset);

    var entries = [];
    for (var i = 0; i < boundVars.length; i++) {
      (function (varId) {
        var def = ui.getVarDef(varId);
        if (!def) return;
        var row = ui.el('div', { className: 'control-row', 'data-ref': varId });
        var inputId = widget.id + '-param-' + varId;
        var outId = widget.id + '-value-' + varId;
        row.appendChild(ui.el('label', { for: inputId }, def.label));

        var entry = { varId: varId, def: def };
        if (def.type === 'number') {
          var hasRange = typeof def.min === 'number' && typeof def.max === 'number';
          var input = ui.el('input', {
            id: inputId,
            type: hasRange ? 'range' : 'number',
            min: typeof def.min === 'number' ? String(def.min) : null,
            max: typeof def.max === 'number' ? String(def.max) : null,
            step: typeof def.step === 'number' ? String(def.step) : '1',
            value: String(def.initial),
            'data-ref': varId
          });
          input.addEventListener('input', function () {
            var num = Number(input.value);
            if (isFinite(num)) store.setVariable(varId, num);
          });
          row.appendChild(input);
          var out = ui.el('output', {
            id: outId,
            className: 'control-value',
            'for': inputId,
            'aria-live': 'polite'
          }, '');
          row.appendChild(out);
          entry.input = input;
          entry.output = out;
        } else if (def.type === 'boolean') {
          var cb = ui.el('input', { id: inputId, type: 'checkbox', 'data-ref': varId });
          cb.addEventListener('change', function () {
            store.setVariable(varId, !!cb.checked);
          });
          row.appendChild(cb);
          var bOut = ui.el('span', { className: 'control-value' }, '');
          row.appendChild(bOut);
          entry.input = cb;
          entry.output = bOut;
        } else if (def.type === 'enum') {
          var sel = ui.el('select', { id: inputId, 'data-ref': varId });
          var vals = Array.isArray(def.values) ? def.values : [];
          for (var v = 0; v < vals.length; v++) sel.appendChild(ui.el('option', { value: String(vals[v]) }, String(vals[v])));
          sel.addEventListener('change', function () {
            var chosen = vals[0];
            for (var k = 0; k < vals.length; k++) if (String(vals[k]) === sel.value) { chosen = vals[k]; break; }
            store.setVariable(varId, chosen);
          });
          row.appendChild(sel);
          entry.input = sel;
          entry.output = null;
        } else if (def.type === 'string') {
          var txt = ui.el('input', { id: inputId, type: 'text', value: String(def.initial), 'data-ref': varId });
          txt.addEventListener('change', function () {
            store.setVariable(varId, txt.value);
          });
          row.appendChild(txt);
          entry.input = txt;
          entry.output = null;
        }
        fieldset.appendChild(row);
        entries.push(entry);
      })(boundVars[i]);
    }

    var outcomeRows = [];
    for (var d = 0; d < boundDerived.length; d++) {
      (function (derivedId) {
        var out = ui.el('div', {
          className: 'outcome tone-neutral',
          'data-ref': derivedId,
          'data-outcome-id': '',
          'aria-live': 'polite'
        });
        wrapper.appendChild(out);
        outcomeRows.push({ derivedId: derivedId, el: out });
      })(boundDerived[d]);
    }

    function render(state) {
      var i;
      for (i = 0; i < entries.length; i++) {
        var e = entries[i];
        var val = state.variables[e.varId];
        if (e.def.type === 'number') {
          if (document.activeElement !== e.input) e.input.value = String(val);
          if (e.output) {
            var text = String(val) + (e.def.unit ? ' ' + e.def.unit : '');
            e.output.textContent = text;
            e.input.setAttribute('aria-valuetext', text);
          }
        } else if (e.def.type === 'boolean') {
          e.input.checked = val === true;
          if (e.output) e.output.textContent = val === true ? '예' : '아니요';
        } else if (e.def.type === 'enum') {
          if (document.activeElement !== e.input) e.input.value = String(val);
        } else if (e.def.type === 'string') {
          if (document.activeElement !== e.input) e.input.value = String(val);
        }
      }
      for (i = 0; i < outcomeRows.length; i++) {
        var orow = outcomeRows[i];
        var o = state.derived[orow.derivedId] || { id: 'none', label: '결과 없음', tone: 'neutral', explain: '' };
        orow.el.className = 'outcome tone-' + (o.tone || 'neutral');
        orow.el.setAttribute('data-outcome-id', o.id);
        ui.clear(orow.el);
        orow.el.appendChild(ui.el('span', { className: 'outcome-label' }, o.label));
        if (o.explain) orow.el.appendChild(ui.el('span', { className: 'outcome-explain' }, o.explain));
      }
    }

    store.subscribe(render);
    render(store.getState());
  };
})();
