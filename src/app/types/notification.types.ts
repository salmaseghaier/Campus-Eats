export type PushInitState =
  | { status: 'idle' }
  | { status: 'unsupported'; reason: 'web' }
  | { status: 'permission_denied' }
  | { status: 'registered'; token?: string }
  | { status: 'error'; error: unknown }

export type PushEvent =
  | { type: 'token'; token: string }
  | { type: 'registrationError'; error: unknown }
  | { type: 'received'; notification: unknown }
  | { type: 'actionPerformed'; action: unknown }
