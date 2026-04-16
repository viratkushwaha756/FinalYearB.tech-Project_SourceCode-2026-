import React from 'react';
import './Modal.css';

const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  if (!isOpen) return null;

  const sizeClass = {
    sm: 'modal-sm',
    md: '',
    lg: 'modal-lg',
    xl: 'modal-xl'
  }[size];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={`modal-dialog ${sizeClass}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal-content">
          {title && (
            <div className="modal-header">
              <h4 className="modal-title">{title}</h4>
              <button type="button" className="close" onClick={onClose}>
                <span>&times;</span>
              </button>
            </div>
          )}
          <div className="modal-body">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Modal;

