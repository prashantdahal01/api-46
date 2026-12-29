import React from "react";
import { X } from "lucide-react";

interface ModalProps {
  title: string;
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  widthClass?: string;
}

const Modal: React.FC<ModalProps> = ({ title, open, onClose, children, widthClass = "max-w-3xl" }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(2,6,23,0.7)] px-4 py-6 backdrop-blur-sm">
      <div className={`w-full ${widthClass} rounded-[24px] border border-[var(--border)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow)]`}>
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">{title}</h3>
          <button
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)] transition hover:bg-[var(--bg-hover)]"
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
