import React from "react";

const overlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0, 0, 0, 0.5)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
};
const modalStyle = {
  background: "white",
  padding: "20px",
  borderRadius: "5px",
  boxShadow: "0 5px 15px rgba(0, 0, 0, 0.5)",
  zIndex: 1000,
  minWidth: "300px",
  position: "relative",
};
const Modal = ({ children, isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        {children}
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
};

export default Modal;
