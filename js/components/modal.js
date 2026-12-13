'use strict';
/* ═══════════════════════════════════════════════════════════
   Modal — Confirmation dialogs
   ═══════════════════════════════════════════════════════════ */
const Modal = (() => {

  function confirm({ title, message, confirmText = 'Confirm', cancelText, confirmClass = 'btn-primary', onConfirm, onCancel } = {}) {
    const cancel = cancelText || i18n.t('cancel');
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';

    backdrop.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <div class="modal-title">${title}</div>
        </div>
        <div class="modal-body">
          <p style="font-size:0.9375rem;color:var(--c-text-2);line-height:1.6;">${message}</p>
        </div>
        <div class="modal-footer confirm-modal-actions">
          <button type="button" class="btn btn-ghost" id="modal-cancel">${cancel}</button>
          <button type="button" class="btn ${confirmClass}" id="modal-confirm">${confirmText}</button>
        </div>
      </div>`;

    document.getElementById('modal-container').appendChild(backdrop);

    backdrop.querySelector('#modal-cancel').addEventListener('click', () => {
      backdrop.remove();
      if (onCancel) onCancel();
    });
    backdrop.querySelector('#modal-confirm').addEventListener('click', () => {
      backdrop.remove();
      if (onConfirm) onConfirm();
    });
    backdrop.addEventListener('click', e => { if (e.target === backdrop) { backdrop.remove(); if (onCancel) onCancel(); } });
  }

  return { confirm };
})();
