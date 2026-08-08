import React from 'react';

const Modal = ({ title, message, onConfirm, onCancel, confirmText = 'Confirm', confirmType = 'primary' }) => {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">{title}</div>
        <div className="modal-body">{message}</div>
        <div className="modal-footer">
          <button className="btn btn-default" onClick={onCancel}>Cancel</button>
          <button className={`btn btn-${confirmType}`} onClick={onConfirm}>{confirmText}</button>
        </div>
      </div>
    </div>
  );
};

export default Modal;
