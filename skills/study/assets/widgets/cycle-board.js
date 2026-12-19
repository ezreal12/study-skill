(function () {
  'use strict';
  var registry = window.StudyWidgets = window.StudyWidgets || {};

  registry['cycle-board'] = function mount(ctx) {
    var root = ctx.root;
    var widget = ctx.widget;
    var store = ctx.store;
    var ui = ctx.ui;

    var props = widget.props || {};
    var nodes = Array.isArray(props.nodes) ? props.nodes : [];
    var edges = Array.isArray(props.edges) ? props.edges : [];

    var wrapper = ui.el('div', {
      className: 'widget-root',
      'data-widget-id': widget.id,
      'data-widget-type': widget.type,
      'data-ref': widget.id
    });
    root.appendChild(wrapper);
    wrapper.appendChild(ui.el('h3', null, widget.label));

    var nav = ui.el('div', { className: 'inline-actions', role: 'group', 'aria-label': '순환 탐색' });
    var prevBtn = ui.el('button', { type: 'button', className: 'secondary' }, '이전 노드');
    var nextBtn = ui.el('button', { type: 'button', className: 'secondary' }, '다음 노드');
    var pauseBtn = ui.el('button', { type: 'button', className: 'secondary' }, '일시정지');
    nav.appendChild(prevBtn);
    nav.appendChild(nextBtn);
    nav.appendChild(pauseBtn);
    wrapper.appendChild(nav);

    var list = ui.el('ol', {
      className: 'viz-list',
      role: 'list',
      'aria-label': widget.label + ' 순환 노드'
    });
    wrapper.appendChild(list);

    var buttons = [];
    for (var i = 0; i < nodes.length; i++) {
      (function (node, index) {
        var li = ui.el('li');
        var btn = ui.el('button', {
          type: 'button',
          className: 'viz-node',
          'data-ref': node.id
        }, String(index + 1) + '. ' + node.label);
        btn.addEventListener('click', function () {
          store.setView('activeNode', node.id);
        });
        li.appendChild(btn);
        list.appendChild(li);
        buttons.push({ node: node, btn: btn });
      })(nodes[i], i);
    }

    if (edges.length > 0) {
      var edgeList = ui.el('ul', { 'aria-label': '순환 방향과 조건' });
      for (var e = 0; e < edges.length; e++) {
        var fromNode = null;
        var toNode = null;
        for (var n = 0; n < nodes.length; n++) {
          if (nodes[n].id === edges[e].from) fromNode = nodes[n];
          if (nodes[n].id === edges[e].to) toNode = nodes[n];
        }
        var fromLabel = fromNode ? fromNode.label : edges[e].from;
        var toLabel = toNode ? toNode.label : edges[e].to;
        edgeList.appendChild(ui.el('li', { 'data-ref': edges[e].from }, fromLabel + ' → ' + toLabel + ' (' + edges[e].label + ')'));
      }
      wrapper.appendChild(edgeList);
    }

    var detail = ui.el('div', { className: 'viz-detail', 'aria-live': 'polite' });
    wrapper.appendChild(detail);

    function currentIndex(state) {
      var active = state.view && state.view.activeNode;
      for (var i = 0; i < nodes.length; i++) if (nodes[i].id === active) return i;
      return 0;
    }
    function moveBy(delta) {
      if (nodes.length === 0) return;
      var idx = currentIndex(store.getState());
      var next = (idx + delta + nodes.length) % nodes.length;
      store.setView('activeNode', nodes[next].id);
    }
    prevBtn.addEventListener('click', function () { moveBy(-1); });
    nextBtn.addEventListener('click', function () { moveBy(1); });
    pauseBtn.addEventListener('click', function () { ctx.requestPause(); });

    function render(state) {
      var active = state.view && state.view.activeNode;
      var current = null;
      for (var i = 0; i < buttons.length; i++) {
        if (buttons[i].node.id === active) {
          buttons[i].btn.setAttribute('aria-current', 'true');
          current = buttons[i].node;
        } else {
          buttons[i].btn.removeAttribute('aria-current');
        }
      }
      prevBtn.disabled = nodes.length < 2;
      nextBtn.disabled = nodes.length < 2;
      if (current) {
        detail.setAttribute('data-ref', current.id);
        detail.textContent = '';
        detail.appendChild(ui.el('strong', null, current.label));
        if (current.detail) detail.appendChild(ui.el('p', null, current.detail));
      } else {
        detail.textContent = '';
      }
    }

    store.subscribe(render);
    render(store.getState());
  };
})();
