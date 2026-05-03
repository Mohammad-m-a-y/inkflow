import "./confirmationmodal.css"



export default function ConfirmationModal({onConfirm, onCancel, mainText, confirmText, cancelText}){



    return(
        <div className="submit-modal-container">

            <div className="submit-modal-box">
              <div>{ mainText}</div>
              <div className="submit-modal-btn-box">
                <button className="submit-modal-publish-btn" onClick={onConfirm} >{confirmText}</button>
                <button className="submit-modal-cancel-btn" onClick={onCancel} >{cancelText}</button>
              </div>
            </div>

        </div>
    )


}