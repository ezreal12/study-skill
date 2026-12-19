(function () {
  'use strict';
  var registry = window.StudyWidgets = window.StudyWidgets || {};

  registry['zone-board'] = function mount(ctx) {
    var root = ctx.root;
    var widget = ctx.widget;
    var store = ctx.store;
    var ui = ctx.ui;

    var props = widget.props || {};
    var zones = Array.isArray(props.zones) ? props.zones : [];
    var bind = widget.bind || {};
    var boundDerived = Array.isArray(bind.derived) ? bind.derived : [];

    var wrapper = ui.el('div', {
      className: 'widget-root',
      'data-widget-id': widget.id,
      'data-widget-type': widget.type,
      'data-ref': widget.id
    });
    root.appendChild(wrapper);
    wrapper.appendChild(ui.el('h3', null, widget.label));

    var grid = ui.el('div', { className: 'zone-grid' });
    wrapper.appendChild(grid);

    var zoneRows = [];
    for (var i = 0; i < zones.length; i++) {
      (function (zone) {
        var def = ui.getVarDef(zone.variable);
        var section = ui.el('section', {
          className: 'zone',
          role: 'group',
          'aria-label': zone.label,
          'data-ref': zone.variable
        });
        section.appendChild(ui.el('h4', null, zone.label));
        var countEl = ui.el('p', { className: 'zone-count', 'data-ref': zone.variable }, '');
        section.appendChild(countEl);
        var tokensEl = ui.el('div', { className: 'viz-list', 'aria-hidden': 'false' });
        section.appendChild(tokensEl);
        var actions = ui.el('div', { className: 'inline-actions' });
        var minus = ui.el('button', {
          type: 'button',
          className: 'secondary',
          'data-ref': zone.variable,
          'aria-label': zone.label + ' 줄이기'
        }, '-');
        var plus = ui.el('button', {
          type: 'button',
          className: 'secondary',
          'data-ref': zone.variable,
          'aria-label': zone.label + ' 늘리기'
        }, '+');
        actions.appendChild(minus);
        actions.appendChild(plus);
        section.appendChild(actions);
        grid.appendChild(section);

        var stepVal = def && typeof def.step === 'number' ? def.step : 1;
        minus.addEventListener('click', function () {
          var cur = Number(store.getState().variables[zone.variable]) || 0;
          store.setVariable(zone.variable, cur - stepVal);
        });
        plus.addEventListener('click', function () {
          var cur = Number(store.getState().variables[zone.variable]) || 0;
          store.setVariable(zone.variable, cur + stepVal);
        });

        zoneRows.push({ zone: zone, def: def, countEl: countEl, tokensEl: tokensEl, minus: minus, plus: plus });
      })(zones[i]);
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
      for (i = 0; i < zoneRows.length; i++) {
        var row = zoneRows[i];
        var val = Number(state.variables[row.zone.variable]) || 0;
        var unit = row.def && row.def.unit ? ' ' + row.def.unit : '';
        row.countEl.textContent = String(val) + '개' + unit;
        ui.clear(row.tokensEl);
        var maxTokens = Math.min(Math.max(val, 0), 8);
        for (var t = 0; t < maxTokens; t++) {
          row.tokensEl.appendChild(ui.el('span', {
            className: 'viz-node',
            'data-ref': row.zone.variable
          }, row.zone.label.slice(0, 1) + String(t + 1)));
        }
        if (val > 8) row.tokensEl.appendChild(ui.el('span', { className: 'muted', 'data-ref': row.zone.variable }, '+' + String(val - 8)));
        var def = row.def;
        row.minus.disabled = !!(def && typeof def.min === 'number' && val <= def.min);
        row.plus.disabled = !!(def && typeof def.max === 'number' && val >= def.max);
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
