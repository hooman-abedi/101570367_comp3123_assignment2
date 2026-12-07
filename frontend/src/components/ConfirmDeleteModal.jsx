import { Modal, Button, Spinner } from 'react-bootstrap';

export default function ConfirmDeleteModal({ show, name, deleting, onCancel, onConfirm }) {
  return (
    <Modal show={show} onHide={deleting ? undefined : onCancel} centered aria-labelledby="confirm-delete-title">
      <Modal.Header closeButton={!deleting}>
        <Modal.Title id="confirm-delete-title">Delete employee?</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        Are you sure you want to delete <strong>{name}</strong>? This also removes their profile picture and cannot be
        undone.
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onCancel} disabled={deleting}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={deleting}>
          {deleting ? (
            <>
              <Spinner size="sm" animation="border" className="me-2" aria-hidden="true" />
              Deleting…
            </>
          ) : (
            'Delete'
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
