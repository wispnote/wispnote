import { Modal as AntModal } from 'antd';

import { MODAL_STYLES, MODAL_WIDTH } from './Modal.constants';
import { TModalProps } from './Modal.types';

function Modal({ open, onClose, width = MODAL_WIDTH, children }: TModalProps) {
  return (
    <AntModal
      open={open}
      onCancel={onClose}
      width={width}
      footer={null}
      closable={false}
      centered
      destroyOnHidden
      styles={MODAL_STYLES}>
      {children}
    </AntModal>
  );
}

export default Modal;
