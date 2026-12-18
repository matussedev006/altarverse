import { firebaseAuth } from '../config/firebase'
import { getApiUrl } from '../config/api'

interface ApiRequestOptions {
  authenticated?: boolean
}

export class ApiError extends Error {
  readonly status: number | null

  constructor(
    message: string,
    status: number | null = null,
    options?: ErrorOptions,
  ) {
    super(message, options)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiGet(
  path: string,
  { authenticated = false }: ApiRequestOptions = {},
): Promise<unknown> {
  const headers = new Headers({ Accept: 'application/json' })

  if (authenticated) {
    const user = firebaseAuth.currentUser
    if (!user) {
      throw new ApiError('Inicie sessão para ler esta obra.', 401)
    }

    try {
      headers.set('Authorization', `Bearer ${await user.getIdToken()}`)
    } catch (error) {
      throw new ApiError('Não foi possível validar a sessão Firebase.', null, { cause: error })
    }
  }

  let response: Response
  try {
    response = await fetch(getApiUrl(path), { headers })
  } catch (error) {
    throw new ApiError('Não foi possível contactar a API.', null, { cause: error })
  }

  if (!response.ok) {
    throw new ApiError(`A API respondeu com o estado HTTP ${response.status}.`, response.status)
  }

  try {
    return await response.json() as unknown
  } catch (error) {
    throw new ApiError('A API respondeu com conteúdo que não é JSON válido.', response.status, {
      cause: error,
    })
  }
}
