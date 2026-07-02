import Modal from './Modal'
import Button from './Button'
import { MdReportGmailerrorred } from 'react-icons/md'

export interface ConfirmationDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  confirmText?: string
  cancelText?: string
  isDangerous?: boolean
  isLoading?: boolean
}

export default function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDangerous = false,
  isLoading = false,
}: ConfirmationDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="flex flex-col items-center text-center">
        {/* Warning Icon Banner */}
        <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${isDangerous ? 'bg-red-50 dark:bg-red-950/40 text-red-650' : 'bg-amber-50 dark:bg-amber-950/40 text-amber-650'}`}>
          <MdReportGmailerrorred className="w-7 h-7 animate-bounce" />
        </div>
        
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
          {description}
        </p>

        {/* Dialog Action Buttons */}
        <div className="flex gap-3 w-full justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 sm:flex-initial"
          >
            {cancelText}
          </Button>
          <Button
            variant={isDangerous ? 'danger' : 'primary'}
            size="sm"
            onClick={onConfirm}
            isLoading={isLoading}
            className="flex-1 sm:flex-initial"
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
