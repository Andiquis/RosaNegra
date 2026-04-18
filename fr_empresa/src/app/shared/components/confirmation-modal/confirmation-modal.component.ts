import { Component, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConfirmationModalService } from '../../services/confirmation-modal.service';

@Component({
  selector: 'app-confirmation-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './confirmation-modal.component.html',
  styleUrls: ['./confirmation-modal.component.scss'],
})
export class ConfirmationModalComponent {
  modalService = inject(ConfirmationModalService);

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.modalService.isOpen() && this.modalService.config()?.showCancel !== false) {
      this.modalService.doCancel();
    }
  }

  @HostListener('document:keydown.enter', ['$event'])
  onEnterKey(event: Event): void {
    if (this.modalService.isOpen() && this.canConfirm()) {
      event.preventDefault();
      this.modalService.doConfirm();
    }
  }

  getModalTypeClass(): string {
    const type = this.modalService.config()?.type || 'confirm';
    return `modal-${type}`;
  }

  getIconClass(): string {
    const config = this.modalService.config();
    if (config?.icon) return config.icon;

    const icons: Record<string, string> = {
      confirm: 'fas fa-question-circle',
      alert: 'fas fa-info-circle',
      warning: 'fas fa-exclamation-triangle',
      danger: 'fas fa-exclamation-triangle',
      success: 'fas fa-check-circle',
      input: 'fas fa-edit',
      prompt: 'fas fa-keyboard',
    };

    return icons[config?.type || 'confirm'];
  }

  canConfirm(): boolean {
    return this.modalService.isConfirmTextValid() && this.modalService.isInputValid();
  }

  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      if (this.modalService.config()?.showCancel !== false) {
        this.modalService.doCancel();
      }
    }
  }
}
