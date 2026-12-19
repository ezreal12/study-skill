(function () {
  'use strict';
  var registry = window.StudyWidgets = window.StudyWidgets || {};

  registry['hierarchy-tree'] = function mount(ctx) {
    var root = ctx.root;
    var widget = ctx.widget;
    var store = ctx.store;
    var ui = ctx.ui;

    var props = widget.props || {};
    var nodes = Array.isArray(props.nodes) ? props.nodes : [];

    var wrapper = ui.el('div', {
      className: 'widget-root',
      'data-widget-id': widget.id,
      'data-widget-type': widget.type,
      'data-ref': widget.id
    });
    root.appendChild(wrapper);
    wrapper.appendChild(ui.el('h3', null, widget.label));

    var treeHost = ui.el('div');
    wrapper.appendChild(treeHost);
    var detail = ui.el('div', { className: 'viz-detail', 'aria-live': 'polite' });
    wrapper.appendChild(detail);

    var nodeById = {};
    var childrenOf = {};
    var roots = [];
    for (var i = 0; i < nodes.length; i++) {
      nodeById[nodes[i].id] = nodes[i];
      if (!nodes[i].parent) roots.push(nodes[i]);
      else {
        if (!childrenOf[nodes[i].parent]) childrenOf[nodes[i].parent] = [];
        childrenOf[nodes[i].parent].push(nodes[i]);
      }
    }

    function renderTree(state) {
      ui.clear(treeHost);
      var selected = state.view && state.view.selectedNode;
      var expanded = (state.view && Array.isArray(state.view.expanded)) ? state.view.expanded : [];
      var treeList = ui.el('ul', { className: 'tree-list', role: 'group', 'aria-label': widget.label + ' 트리' });

      function buildNode(node, level) {
        var li = ui.el('li', { 'data-ref': node.id });
        var kids = childrenOf[node.id] || [];
        var row = ui.el('div', { className: 'inline-actions' });
        var selectBtn = ui.el('button', {
          type: 'button',
          className: 'viz-node',
          'data-ref': node.id,
          'aria-pressed': node.id === selected ? 'true' : 'false'
        }, node.label);
        selectBtn.addEventListener('click', function () {
          store.setView('selectedNode', node.id);
        });
        row.appendChild(selectBtn);

        if (kids.length > 0) {
          var isOpen = expanded.indexOf(node.id) !== -1;
          var listId = widget.id + '-children-' + node.id;
          var toggle = ui.el('button', {
            type: 'button',
            className: 'secondary',
            'data-ref': node.id,
            'aria-expanded': isOpen ? 'true' : 'false',
            'aria-controls': listId
          }, isOpen ? '접기' : '펼치기');
          toggle.addEventListener('click', function () {
            var current = store.getState();
            var curExpanded = (current.view && Array.isArray(current.view.expanded)) ? current.view.expanded.slice() : [];
            var idx = curExpanded.indexOf(node.id);
            if (idx >= 0) curExpanded.splice(idx, 1);
            else curExpanded.push(node.id);
            store.setView('expanded', curExpanded);
          });
          row.appendChild(toggle);
        }
        li.appendChild(row);

        if (kids.length > 0 && expanded.indexOf(node.id) !== -1) {
          var ul = ui.el('ul', { className: 'tree-list', id: widget.id + '-children-' + node.id, role: 'group', 'aria-label': node.label + ' 하위 항목' });
          for (var k = 0; k < kids.length; k++) ul.appendChild(buildNode(kids[k], level + 1));
          li.appendChild(ul);
        }
        return li;
      }

      for (var r = 0; r < roots.length; r++) treeList.appendChild(buildNode(roots[r], 0));
      treeHost.appendChild(treeList);
    }

    function render(state) {
      renderTree(state);
      var selected = state.view && state.view.selectedNode;
      var node = nodeById[selected];
      if (node) {
        detail.setAttribute('data-ref', node.id);
        detail.textContent = '';
        detail.appendChild(ui.el('strong', null, node.label));
        if (node.detail) detail.appendChild(ui.el('p', null, node.detail));
      } else {
        detail.textContent = '';
      }
    }

    store.subscribe(render);
    render(store.getState());
  };
})();
