import { GoogleAuthProvider, signInWithPopup, type UserCredential } from 'firebase/auth'
import { firebaseAuth } from '../../../config/firebase'

export async function signInWithGoogle(): Promise<UserCredential> {
  return signInWithPopup(firebaseAuth, new GoogleAuthProvider())
}

function getFirebaseErrorCode(error: unknown): string | undefined {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof error.code === 'string'
  ) {
    return error.code
  }
  return undefined
}

export function getGoogleAuthErrorMessage(error: unknown): string {
  switch (getFirebaseErrorCode(error)) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'A autenticação com Google foi cancelada. Pode tentar novamente.'
    case 'auth/network-request-failed':
      return 'Não foi possível ligar ao serviço. Verifique a sua ligação e tente novamente.'
    case 'auth/popup-blocked':
      return 'O navegador bloqueou a janela de autenticação. Permita pop-ups para continuar.'
    case 'auth/account-exists-with-different-credential':
    case 'auth/credential-already-in-use':
      return 'O início de sessão com Google entrou em conflito com outro método de autenticação. Tente utilizar o método de acesso que já configurou. As contas não foram associadas.'
    case 'auth/operation-not-allowed':
      return 'A autenticação com Google não está disponível de momento.'
    case 'auth/unauthorized-domain':
      return 'A autenticação com Google não está configurada para este endereço.'
    default:
      return 'Não foi possível autenticar com Google. Tente novamente mais tarde.'
  }
}
