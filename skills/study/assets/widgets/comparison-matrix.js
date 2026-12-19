(function () {
  'use strict';
  var registry = window.StudyWidgets = window.StudyWidgets || {};

  registry['comparison-matrix'] = function mount(ctx) {
    var root = ctx.root;
    var widget = ctx.widget;
    var store = ctx.store;
    var ui = ctx.ui;

    var props = widget.props || {};
    var criteria = Array.isArray(props.criteria) ? props.criteria : [];
    var options = Array.isArray(props.options) ? props.options : [];
    var cells = Array.isArray(props.cells) ? props.cells : [];

    var wrapper = ui.el('div', {
      className: 'widget-root',
      'data-widget-id': widget.id,
      'data-widget-type': widget.type,
      'data-ref': widget.id
    });
    root.appendChild(wrapper);
    wrapper.appendChild(ui.el('h3', null, widget.label));

    var table = ui.el('table', { className: 'viz-table' });
    var caption = ui.el('caption', null, widget.label + ' 비교표');
    table.appendChild(caption);

    var thead = ui.el('thead');
    var headRow = ui.el('tr');
    headRow.appendChild(ui.el('th', { scope: 'col' }, '기준'));
    var optionButtons = [];
    for (var oi = 0; oi < options.length; oi++) {
      (function (opt) {
        var th = ui.el('th', { scope: 'col', 'data-ref': opt.id });
        var btn = ui.el('button', {
          type: 'button',
          className: 'secondary',
          'data-ref': opt.id,
          'aria-pressed': 'false'
        }, opt.label);
        btn.addEventListener('click', function () {
          store.setView('focusOption', opt.id);
        });
        th.appendChild(btn);
        headRow.appendChild(th);
        optionButtons.push({ opt: opt, btn: btn });
      })(options[oi]);
    }
    thead.appendChild(headRow);
    table.appendChild(thead);

    var tbody = ui.el('tbody');
    var criterionButtons = [];
    var cellEntries = [];
    for (var ci = 0; ci < criteria.length; ci++) {
      (function (crit) {
        var tr = ui.el('tr');
        var th = ui.el('th', { scope: 'row', 'data-ref': crit.id });
        var cbtn = ui.el('button', {
          type: 'button',
          className: 'secondary',
          'data-ref': crit.id,
          'aria-pressed': 'false'
        }, crit.label);
        cbtn.addEventListener('click', function () {
          store.setView('focusCriterion', crit.id);
        });
        th.appendChild(cbtn);
        tr.appendChild(th);
        criterionButtons.push({ crit: crit, btn: cbtn });

        for (var k = 0; k < options.length; k++) {
          (function (opt) {
            var cell = null;
            for (var c = 0; c < cells.length; c++) {
              if (cells[c].criterion === crit.id && cells[c].option === opt.id) { cell = cells[c]; break; }
            }
            var td = ui.el('td', { 'data-ref': opt.id });
            var btn = ui.el('button', {
              type: 'button',
              className: 'secondary',
              'data-ref': opt.id
            }, cell ? cell.text : '내용 없음');
            btn.addEventListener('click', function () {
              store.setView('focusCriterion', crit.id);
              store.setView('focusOption', opt.id);
            });
            td.appendChild(btn);
            tr.appendChild(td);
            cellEntries.push({ crit: crit, opt: opt, td: td, btn: btn, cell: cell });
          })(options[k]);
        }
        tbody.appendChild(tr);
      })(criteria[ci]);
    }
    table.appendChild(tbody);
    wrapper.appendChild(table);

    var detail = ui.el('div', { className: 'viz-detail', 'aria-live': 'polite' });
    wrapper.appendChild(detail);

    function render(state) {
      var view = state.view || {};
      var i;
      for (i = 0; i < optionButtons.length; i++) {
        var optOn = optionButtons[i].opt.id === view.focusOption;
        optionButtons[i].btn.setAttribute('aria-pressed', optOn ? 'true' : 'false');
      }
      for (i = 0; i < criterionButtons.length; i++) {
        var critOn = criterionButtons[i].crit.id === view.focusCriterion;
        criterionButtons[i].btn.setAttribute('aria-pressed', critOn ? 'true' : 'false');
      }
      var focusedText = '';
      for (i = 0; i < cellEntries.length; i++) {
        var e = cellEntries[i];
        var on = e.crit.id === view.focusCriterion && e.opt.id === view.focusOption;
        if (on) {
          e.td.setAttribute('aria-current', 'true');
          e.td.className = 'tone-neutral';
          focusedText = e.crit.label + ' × ' + e.opt.label + ': ' + (e.cell ? e.cell.text : '내용 없음');
        } else {
          e.td.removeAttribute('aria-current');
          e.td.className = '';
        }
      }
      detail.textContent = focusedText ? '선택한 셀 — ' + focusedText : '';
    }

    store.subscribe(render);
    render(store.getState());
  };
})();
