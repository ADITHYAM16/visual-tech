import { useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import { userService } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';

/**
 * Wraps any avatar element with a camera-icon overlay.
 * On click → file picker → upload → refreshProfile().
 */
export default function ProfilePicUpload({ children, className = '' }) {
  const { user, refreshProfile } = useAuth();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;
    setUploading(true);
    try {
      await userService.uploadProfileImage(user.id, file);
      await refreshProfile();
    } catch (err) {
      console.error('Profile upload failed:', err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div className={`relative group cursor-pointer shrink-0 ${className}`} onClick={() => inputRef.current?.click()}>
      {children}
      <span className={`absolute inset-0 rounded-full flex items-center justify-center bg-black/40 transition-opacity ${uploading ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
        {uploading
          ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          : <Camera size={14} className="text-white" />}
      </span>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
}
