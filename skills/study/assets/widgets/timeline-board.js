(function () {
  'use strict';
  var registry = window.StudyWidgets = window.StudyWidgets || {};

  registry['timeline-board'] = function mount(ctx) {
    var root = ctx.root;
    var widget = ctx.widget;
    var store = ctx.store;
    var ui = ctx.ui;

    var props = widget.props || {};
    var events = Array.isArray(props.events) ? props.events : [];

    var wrapper = ui.el('div', {
      className: 'widget-root',
      'data-widget-id': widget.id,
      'data-widget-type': widget.type,
      'data-ref': widget.id
    });
    root.appendChild(wrapper);

    wrapper.appendChild(ui.el('h3', null, widget.label));

    var nav = ui.el('div', { className: 'inline-actions', role: 'group', 'aria-label': '시간선 이동' });
    var prevBtn = ui.el('button', { type: 'button', className: 'secondary' }, '이전 시점');
    var nextBtn = ui.el('button', { type: 'button', className: 'secondary' }, '다음 시점');
    nav.appendChild(prevBtn);
    nav.appendChild(nextBtn);
    wrapper.appendChild(nav);

    var list = ui.el('ol', {
      className: 'viz-list',
      role: 'list',
      'aria-label': widget.label + ' 시간 순서'
    });
    wrapper.appendChild(list);

    var detail = ui.el('div', { className: 'viz-detail', 'aria-live': 'polite' });
    wrapper.appendChild(detail);

    var buttons = [];
    for (var i = 0; i < events.length; i++) {
      (function (ev) {
        var item = ui.el('li');
        var btn = ui.el('button', {
          type: 'button',
          className: 'viz-node',
          'data-ref': ev.id
        }, ev.when ? ev.when + ' · ' + ev.label : ev.label);
        btn.addEventListener('click', function () {
          store.setView('cursor', ev.id);
        });
        item.appendChild(btn);
        list.appendChild(item);
        buttons.push({ ev: ev, btn: btn });
      })(events[i]);
    }

    function indexOfCursor(state) {
      var cursor = state.view && state.view.cursor;
      for (var i = 0; i < events.length; i++) if (events[i].id === cursor) return i;
      return 0;
    }

    function move(delta) {
      var idx = indexOfCursor(store.getState());
      var next = idx + delta;
      if (next < 0 || next >= events.length) return;
      store.setView('cursor', events[next].id);
    }
    prevBtn.addEventListener('click', function () { move(-1); });
    nextBtn.addEventListener('click', function () { move(1); });

    function render(state) {
      var cursor = state.view && state.view.cursor;
      var current = null;
      for (var i = 0; i < buttons.length; i++) {
        var isCurrent = buttons[i].ev.id === cursor;
        if (isCurrent) {
          buttons[i].btn.setAttribute('aria-current', 'true');
          current = buttons[i].ev;
        } else {
          buttons[i].btn.removeAttribute('aria-current');
        }
      }
      var idx = indexOfCursor(state);
      prevBtn.disabled = idx <= 0;
      nextBtn.disabled = idx >= events.length - 1;
      if (current) {
        detail.setAttribute('data-ref', current.id);
        detail.textContent = '';
        detail.appendChild(ui.el('strong', null, current.when ? current.when + ' · ' + current.label : current.label));
        if (current.detail) detail.appendChild(ui.el('p', null, current.detail));
      } else {
        detail.textContent = '사건이 없습니다.';
      }
    }

    store.subscribe(render);
    render(store.getState());
  };
})();
