import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { User, Image, ArrowLeft } from 'lucide-react';

const EditProfile = () => {
  const { user, updateProfile } = useContext(AuthContext);
  
  const [name, setName] = useState(user?.name || '');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [removeImage, setRemoveImage] = useState(false);
  
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setRemoveImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    setLoading(true);

    try {
      await updateProfile(name, file, removeImage);
      setSuccess('Profile updated successfully!');
      setFile(null);
      setRemoveImage(false);
    } catch (err) {
      setError(err || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4 mb-4" style={{ maxWidth: '500px' }}>
      <div className="glass-panel">
        <h1 className="mb-2 gradient-text" style={{ fontSize: '2rem' }}>Edit Profile</h1>
        <p className="text-muted mb-3">Update your display name and profile picture.</p>

        {success && <div className="alert alert-success">{success}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Preview current profile image */}
          <div className="flex flex-col align-center mb-3">
            <div style={{
              width: '100px',
              height: '100px',
              borderRadius: '50%',
              overflow: 'hidden',
              backgroundColor: 'hsl(var(--bg-tertiary))',
              border: '2px solid var(--glass-border)',
              marginBottom: '1rem'
            }}>
              {removeImage ? (
                <div className="flex align-center justify-center" style={{ height: '100%' }}>
                  <User size={40} className="text-muted" />
                </div>
              ) : preview ? (
                <img src={preview} alt="Avatar Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : user?.profileImage && user.profileImage !== 'default.png' ? (
                <img src={`/public/uploads/users/${user.profileImage}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div className="flex align-center justify-center" style={{ height: '100%' }}>
                  <User size={40} className="text-muted" />
                </div>
              )}
            </div>

            {(preview || (user?.profileImage && user.profileImage !== 'default.png' && !removeImage)) && (
              <button 
                type="button" 
                onClick={() => {
                  setFile(null);
                  setPreview('');
                  setRemoveImage(true);
                }} 
                className="btn btn-outline-danger btn-sm mb-3" 
                style={{ borderRadius: '30px', fontSize: '0.8rem', padding: '4px 12px' }}
              >
                Remove Photo
              </button>
            )}
            
            <div className="form-group" style={{ width: '100%' }}>
              <label className="flex align-center gap-1"><Image size={14} /> Upload Avatar</label>
              <input type="file" onChange={handleFileChange} className="form-control" accept="image/*" />
            </div>
          </div>

          <div className="form-group">
            <label>Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              className="form-control" 
              required 
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input 
              type="email" 
              value={user?.email || ''} 
              className="form-control" 
              disabled 
              style={{ opacity: 0.6, cursor: 'not-allowed' }}
            />
            <span style={{ fontSize: '0.75rem' }} className="text-muted">Contact support to modify registered email.</span>
          </div>

          <button type="submit" className="btn btn-primary mt-2" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Saving Changes...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditProfile;
