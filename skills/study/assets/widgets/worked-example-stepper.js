(function () {
  'use strict';
  var registry = window.StudyWidgets = window.StudyWidgets || {};

  registry['worked-example-stepper'] = function mount(ctx) {
    var root = ctx.root;
    var widget = ctx.widget;
    var store = ctx.store;
    var ui = ctx.ui;

    var props = widget.props || {};
    var substeps = Array.isArray(props.substeps) ? props.substeps : [];

    var wrapper = ui.el('div', {
      className: 'widget-root',
      'data-widget-id': widget.id,
      'data-widget-type': widget.type,
      'data-ref': widget.id
    });
    root.appendChild(wrapper);
    wrapper.appendChild(ui.el('h3', null, widget.label));

    var problemEl = ui.el('p', { className: 'viz-detail' });
    wrapper.appendChild(problemEl);

    var statusEl = ui.el('p', { 'aria-live': 'polite', className: 'muted' });
    wrapper.appendChild(statusEl);

    var stepEls = [];
    for (var i = 0; i < substeps.length; i++) {
      (function (sub) {
        var section = ui.el('section', {
          className: 'worked-step',
          'data-ref': sub.id,
          hidden: true
        });
        var titleEl = ui.el('h4', null, sub.title);
        var detailEl = ui.el('p');
        section.appendChild(titleEl);
        section.appendChild(detailEl);
        wrapper.appendChild(section);
        stepEls.push({ sub: sub, section: section, titleEl: titleEl, detailEl: detailEl });
      })(substeps[i]);
    }

    var actions = ui.el('div', { className: 'inline-actions', role: 'group', 'aria-label': '풀이 단계 공개' });
    var revealBtn = ui.el('button', { type: 'button' }, '다음 풀이 보기');
    var collapseBtn = ui.el('button', { type: 'button', className: 'secondary' }, '풀이 접기');
    actions.appendChild(revealBtn);
    actions.appendChild(collapseBtn);
    wrapper.appendChild(actions);

    revealBtn.addEventListener('click', function () {
      var cur = Number(store.getState().view.revealedStep) || 0;
      var next = Math.min(cur + 1, substeps.length);
      store.setView('revealedStep', next);
    });
    collapseBtn.addEventListener('click', function () {
      store.setView('revealedStep', 0);
    });

    function render(state) {
      var revealed = Number(state.view && state.view.revealedStep);
      if (!isFinite(revealed)) revealed = 0;
      problemEl.textContent = '문제: ' + ui.interpolate(props.problem, state.variables);
      for (var i = 0; i < stepEls.length; i++) {
        var item = stepEls[i];
        var show = i < revealed;
        if (show) item.section.removeAttribute('hidden');
        else item.section.setAttribute('hidden', '');
        item.titleEl.textContent = item.sub.title;
        item.detailEl.textContent = ui.interpolate(item.sub.detail, state.variables);
      }
      statusEl.textContent = String(revealed) + ' / ' + String(substeps.length) + ' 단계 공개';
      revealBtn.disabled = revealed >= substeps.length;
      collapseBtn.disabled = revealed <= 0;
    }

    store.subscribe(render);
    render(store.getState());
  };
})();
