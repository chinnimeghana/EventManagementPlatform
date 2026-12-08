import { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { authService } from '../../services/authService';
import { getApiErrorMessage, resolveMediaUrl } from '../../utils/formatters';

export default function ImageUploadField({
  label,
  value,
  onChange,
  allowUpload = true,
  placeholder = 'https://example.com/image.jpg',
  hint,
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const url = await authService.uploadImage(file);
      onChange(url);
    } catch (err) {
      setUploadError(getApiErrorMessage(err, 'Image upload failed'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="form-group">
      {label && <label className="form-label">{label}</label>}
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          type="text"
          className="form-control"
          style={{ flex: 1, minWidth: 200 }}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
        {allowUpload && (
          <label className="btn btn-secondary btn-sm" style={{ cursor: uploading ? 'wait' : 'pointer' }}>
            <Upload size={15} />
            {uploading ? 'Uploading...' : 'Upload'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFileChange}
              style={{ display: 'none' }}
              disabled={uploading}
            />
          </label>
        )}
        {value && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onChange('')}
            title="Clear image"
          >
            <X size={15} />
          </button>
        )}
      </div>
      {hint && <div className="form-hint">{hint}</div>}
      {uploadError && <div className="form-error">{uploadError}</div>}
      {value && (
        <div style={{ marginTop: '0.5rem' }}>
          <img
            src={resolveMediaUrl(value)}
            alt="Preview"
            style={{
              maxHeight: 96,
              maxWidth: '100%',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border)',
              objectFit: 'cover',
            }}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
      )}
    </div>
  );
}
