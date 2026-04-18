import { Injectable, signal, computed } from '@angular/core';
import { Subject } from 'rxjs';

export type ModalType = 'confirm' | 'alert' | 'warning' | 'danger' | 'success' | 'input' | 'prompt';
export type ModalSize = 'small' | 'medium' | 'large';

export interface ModalButton {
  text: string;
  type?: 'primary' | 'secondary' | 'danger' | 'success' | 'warning';
  icon?: string;
}

export interface ConfirmModalConfig {
  type?: ModalType;
  title: string;
  message: string;
  icon?: string;
  confirmButton?: ModalButton;
  cancelButton?: ModalButton;
  showCancel?: boolean;
  size?: ModalSize;
  // Para inputs/prompts
  inputLabel?: string;
  inputPlaceholder?: string;
  inputType?: 'text' | 'number' | 'email' | 'password';
  inputValue?: string;
  inputRequired?: boolean;
  // Para confirmación adicional (escribir nombre)
  confirmText?: string;
  confirmTextLabel?: string;
  // Lista de items para mostrar en el mensaje
  warningItems?: string[];
}

export interface ModalResult {
  confirmed: boolean;
  inputValue?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ConfirmationModalService {
  private _isOpen = signal(false);
  private _config = signal<ConfirmModalConfig | null>(null);
  private _inputValue = signal('');
  private _confirmInputValue = signal('');
  private _resultSubject = new Subject<ModalResult>();

  isOpen = computed(() => this._isOpen());
  config = computed(() => this._config());
  inputValue = computed(() => this._inputValue());
  confirmInputValue = computed(() => this._confirmInputValue());

  /**
   * Abre un modal de confirmación genérico
   */
  confirm(config: ConfirmModalConfig): Promise<ModalResult> {
    return new Promise((resolve) => {
      this._config.set({
        type: 'confirm',
        showCancel: true,
        confirmButton: { text: 'Confirmar', type: 'primary', icon: 'fas fa-check' },
        cancelButton: { text: 'Cancelar', type: 'secondary', icon: 'fas fa-times' },
        size: 'medium',
        ...config,
      });
      this._inputValue.set(config.inputValue || '');
      this._confirmInputValue.set('');
      this._isOpen.set(true);

      const subscription = this._resultSubject.subscribe((result) => {
        subscription.unsubscribe();
        resolve(result);
      });
    });
  }

  /**
   * Abre un modal de alerta (solo OK)
   */
  alert(title: string, message: string, type: 'success' | 'warning' | 'danger' | 'alert' = 'alert'): Promise<void> {
    return new Promise((resolve) => {
      const icons: Record<string, string> = {
        success: 'fas fa-check-circle',
        warning: 'fas fa-exclamation-triangle',
        danger: 'fas fa-times-circle',
        alert: 'fas fa-info-circle',
      };

      const buttonTypes: Record<string, 'primary' | 'success' | 'danger' | 'warning'> = {
        success: 'success',
        warning: 'warning',
        danger: 'danger',
        alert: 'primary',
      };

      this._config.set({
        type,
        title,
        message,
        icon: icons[type],
        showCancel: false,
        confirmButton: { text: 'Entendido', type: buttonTypes[type], icon: 'fas fa-check' },
        size: 'small',
      });
      this._isOpen.set(true);

      const subscription = this._resultSubject.subscribe(() => {
        subscription.unsubscribe();
        resolve();
      });
    });
  }

  /**
   * Abre un modal con input de texto
   */
  prompt(config: Omit<ConfirmModalConfig, 'type'>): Promise<ModalResult> {
    return this.confirm({
      ...config,
      type: 'prompt',
      inputType: config.inputType || 'text',
      inputRequired: config.inputRequired !== false,
    });
  }

  /**
   * Confirmación de eliminación con texto de confirmación
   */
  confirmDeletion(config: {
    title: string;
    message: string;
    confirmText: string;
    warningItems?: string[];
  }): Promise<ModalResult> {
    return this.confirm({
      type: 'danger',
      title: config.title,
      message: config.message,
      icon: 'fas fa-exclamation-triangle',
      confirmButton: { text: 'Eliminar', type: 'danger', icon: 'fas fa-trash' },
      cancelButton: { text: 'Cancelar', type: 'secondary', icon: 'fas fa-times' },
      showCancel: true,
      confirmText: config.confirmText,
      confirmTextLabel: `Escriba "${config.confirmText}" para confirmar:`,
      warningItems: config.warningItems,
      size: 'medium',
    });
  }

  /**
   * Actualiza el valor del input
   */
  setInputValue(value: string): void {
    this._inputValue.set(value);
  }

  /**
   * Actualiza el valor del input de confirmación
   */
  setConfirmInputValue(value: string): void {
    this._confirmInputValue.set(value);
  }

  /**
   * Confirma y cierra el modal
   */
  doConfirm(): void {
    const result: ModalResult = {
      confirmed: true,
      inputValue: this._inputValue(),
    };
    this._isOpen.set(false);
    this._resultSubject.next(result);
  }

  /**
   * Cancela y cierra el modal
   */
  doCancel(): void {
    this._isOpen.set(false);
    this._resultSubject.next({ confirmed: false });
  }

  /**
   * Verifica si la confirmación por texto es válida
   */
  isConfirmTextValid(): boolean {
    const config = this._config();
    if (!config?.confirmText) return true;
    return this._confirmInputValue() === config.confirmText;
  }

  /**
   * Verifica si el input requerido está lleno
   */
  isInputValid(): boolean {
    const config = this._config();
    if (!config?.inputRequired) return true;
    return this._inputValue().trim().length > 0;
  }
}
