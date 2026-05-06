import React, { useRef, useState } from 'react';
import './UploadZone.css';

export function UploadZone({ onUpload, disabled }) {
  const inputRef = useRef();
  const [dragOver, setDragOver] = useState(false);

  const handle = (file) => {
    if (!file || disabled) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) {
      alert('Please upload a JPEG, PNG, or WebP image.');
      return;
    }
    onUpload(file);
  };

  return (
    <div
      className={`upload-zone ${dragOver ? 'drag' : ''} ${disabled ? 'disabled' : ''}`}
      onClick={() => !disabled && inputRef.current.click()}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); handle(e.dataTransfer.files[0]); }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => handle(e.target.files[0])}
      />
      <div className="upload-icon">🪪</div>
      <p className="upload-title">Upload Government ID</p>
      <p className="upload-sub">Passport · National ID · Driver's License</p>
      <p className="upload-hint">Click or drag & drop · Max 10MB</p>
    </div>
  );
}
