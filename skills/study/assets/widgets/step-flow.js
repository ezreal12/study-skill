(function () {
  'use strict';
  var registry = window.StudyWidgets = window.StudyWidgets || {};

  registry['step-flow'] = function mount(ctx) {
    var root = ctx.root;
    var widget = ctx.widget;
    var store = ctx.store;
    var ui = ctx.ui;
    var spec = ctx.spec;

    var wrapper = ui.el('div', {
      className: 'widget-root',
      'data-widget-id': widget.id,
      'data-widget-type': widget.type,
      'data-ref': widget.id
    });
    root.appendChild(wrapper);

    var heading = ui.el('h3', null, widget.label);
    wrapper.appendChild(heading);

    var list = ui.el('ol', {
      className: 'viz-list',
      role: 'list',
      'aria-label': widget.label + ' 절차 단계'
    });
    wrapper.appendChild(list);

    var buttons = [];
    var steps = spec.steps || [];
    for (var i = 0; i < steps.length; i++) {
      (function (step, index) {
        var item = ui.el('li');
        var btn = ui.el('button', {
          type: 'button',
          className: 'viz-node',
          'data-ref': step.id,
          'data-step-id': step.id
        }, String(index + 1) + '. ' + step.title);
        btn.addEventListener('click', function () {
          store.requestStepId(step.id);
        });
        item.appendChild(btn);
        list.appendChild(item);
        buttons.push({ step: step, btn: btn });
      })(steps[i], i);
    }

    var detail = ui.el('p', { className: 'viz-detail', 'aria-live': 'polite' });
    wrapper.appendChild(detail);

    function render(state) {
      var active = state.view && state.view.activeStep;
      var activeStep = null;
      for (var i = 0; i < buttons.length; i++) {
        var isActive = buttons[i].step.id === active;
        if (isActive) {
          buttons[i].btn.setAttribute('aria-current', 'step');
          activeStep = buttons[i].step;
        } else {
          buttons[i].btn.removeAttribute('aria-current');
        }
      }
      detail.textContent = activeStep ? '현재 단계: ' + activeStep.title + ' — ' + activeStep.narration : '';
    }

    store.subscribe(render);
    render(store.getState());
  };
})();
