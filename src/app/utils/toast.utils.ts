import { ToastController } from '@ionic/angular/standalone'
import { ToastColor } from '../types/common.types'

export interface ToastOptions {
  message: string
  color?: ToastColor
  duration?: number
  position?: 'top' | 'bottom' | 'middle'
  showCloseButton?: boolean
}

export const presentToast = async (
  toastController: ToastController,
  options: ToastOptions
): Promise<void> => {
  const {
    message,
    color = 'success',
    duration = 3000,
    position = 'top',
    showCloseButton = true,
  } = options

  const toast = await toastController.create({
    message,
    duration,
    position,
    color,
    buttons: showCloseButton ? [{ text: 'OK', role: 'cancel' }] : [],
  })

  await toast.present()
}

export const showSuccessToast = async (
  toastController: ToastController,
  message: string
): Promise<void> => {
  await presentToast(toastController, { message, color: 'success' })
}

export const showErrorToast = async (
  toastController: ToastController,
  message: string
): Promise<void> => {
  await presentToast(toastController, { message, color: 'danger' })
}

export const showWarningToast = async (
  toastController: ToastController,
  message: string
): Promise<void> => {
  await presentToast(toastController, { message, color: 'warning' })
}

export const showInfoToast = async (
  toastController: ToastController,
  message: string,
  duration = 2000
): Promise<void> => {
  await presentToast(toastController, {
    message,
    color: 'success',
    duration,
    showCloseButton: false,
  })
}
