(function () {
  'use strict';
  var registry = window.StudyWidgets = window.StudyWidgets || {};

  registry['state-board'] = function mount(ctx) {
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
    wrapper.appendChild(ui.el('h3', null, props.boardTitle || widget.label));

    var group = ui.el('div', { role: 'group', 'aria-label': widget.label });
    wrapper.appendChild(group);

    var varRows = [];
    for (var i = 0; i < boundVars.length; i++) {
      (function (varId) {
        var def = ui.getVarDef(varId);
        if (!def) return;
        var row = ui.el('div', { className: 'control-row', 'data-ref': varId });
        row.appendChild(ui.el('span', { className: 'var-label' }, def.label + ': '));
        var valSpan = ui.el('span', { className: 'var-value' });
        row.appendChild(valSpan);
        var controls = [];

        if (def.type === 'number') {
          var stepVal = typeof def.step === 'number' ? def.step : 1;
          var minus = ui.el('button', {
            type: 'button',
            className: 'secondary',
            'data-ref': varId,
            'aria-label': def.label + ' 줄이기'
          }, '-');
          var plus = ui.el('button', {
            type: 'button',
            className: 'secondary',
            'data-ref': varId,
            'aria-label': def.label + ' 늘리기'
          }, '+');
          minus.addEventListener('click', function () {
            var cur = store.getState().variables[varId];
            store.setVariable(varId, Number((cur - stepVal).toFixed(6)));
          });
          plus.addEventListener('click', function () {
            var cur = store.getState().variables[varId];
            store.setVariable(varId, Number((cur + stepVal).toFixed(6)));
          });
          var actions = ui.el('span', { className: 'inline-actions' });
          actions.appendChild(minus);
          actions.appendChild(plus);
          row.appendChild(actions);
          controls.push({ kind: 'number', minus: minus, plus: plus, step: stepVal });
        } else if (def.type === 'boolean') {
          var toggle = ui.el('button', {
            type: 'button',
            className: 'secondary',
            'data-ref': varId,
            'aria-label': def.label + ' 값 바꾸기',
            'aria-pressed': 'false'
          }, '값 바꾸기');
          toggle.addEventListener('click', function () {
            var cur = !!store.getState().variables[varId];
            store.setVariable(varId, !cur);
          });
          row.appendChild(toggle);
          controls.push({ kind: 'boolean', toggle: toggle });
        }
        group.appendChild(row);
        varRows.push({ varId: varId, def: def, valSpan: valSpan, controls: controls });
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
        out.appendChild(ui.el('span', { className: 'outcome-label' }, derivedId));
        out.appendChild(ui.el('span', { className: 'outcome-explain' }, ''));
        wrapper.appendChild(out);
        outcomeRows.push({ derivedId: derivedId, el: out });
      })(boundDerived[d]);
    }

    function render(state) {
      var i;
      for (i = 0; i < varRows.length; i++) {
        var row = varRows[i];
        var value = state.variables[row.varId];
        row.valSpan.textContent = ui.formatValue(value) + (row.def.unit ? ' ' + row.def.unit : '');
        for (var c = 0; c < row.controls.length; c++) {
          var ctl = row.controls[c];
          if (ctl.kind === 'number') {
            var min = row.def.min;
            var max = row.def.max;
            ctl.minus.disabled = typeof min === 'number' && value <= min;
            ctl.plus.disabled = typeof max === 'number' && value >= max;
          } else if (ctl.kind === 'boolean') {
            var on = value === true;
            ctl.toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
            ctl.toggle.textContent = on ? '예 (켜짐)' : '아니요 (꺼짐)';
          }
        }
      }
      for (i = 0; i < outcomeRows.length; i++) {
        var orow = outcomeRows[i];
        var o = state.derived[orow.derivedId] || { id: 'none', label: '결과 없음', tone: 'neutral', explain: '' };
        orow.el.className = 'outcome tone-' + (o.tone || 'neutral');
        orow.el.setAttribute('data-outcome-id', o.id);
        orow.el.setAttribute('data-ref', orow.derivedId);
        ui.clear(orow.el);
        orow.el.appendChild(ui.el('span', { className: 'outcome-label' }, o.label));
        if (o.explain) orow.el.appendChild(ui.el('span', { className: 'outcome-explain' }, o.explain));
      }
    }

    store.subscribe(render);
    render(store.getState());
  };
})();
