import { useState } from 'react';
import './confirmationmodal.css'



const PasswordConfirmationModal = ({  onClose, onConfirm, title}) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');


  const handleConfirm = (e) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Password cannot be empty.');
      return;
    }


    onConfirm(password);
    setPassword('');
    setError('');
  };



  const handleKeyPress = (event) => {
    if (event.key === 'Enter') {
      handleConfirm();
    }
  };




  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="modal-close-btn" onClick={() => { onClose(); setPassword(''); setError(''); }}>&times;</button>
        </div>
        <div className="modal-body">
          <label htmlFor="password-input">Please enter your password to confirm:</label>
          <input
            type="password"
            id="password-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyPress={handleKeyPress}
            className="modal-input"
            placeholder="Enter password"
          />
          {error && <p className="modal-error">{error }</p>}

        </div>
        <div className="modal-footer">
          <button className="btn btn-cancel" onClick={() => { onClose(); setPassword(''); setError(''); }}>Cancel</button>
          <button className="btn btn-confirm" onClick={handleConfirm}>Confirm</button>
        </div>
      </div>
    </div>
  );
};

export default PasswordConfirmationModal;