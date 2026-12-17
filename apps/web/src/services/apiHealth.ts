import { apiHealthUrl } from '../config/api'

export interface ApiHealthResponse {
  status: 'ok'
  service: string
  timestamp: string
}

function isApiHealthResponse(value: unknown): value is ApiHealthResponse {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  if (!('status' in value) || !('service' in value) || !('timestamp' in value)) {
    return false
  }

  return (
    value.status === 'ok' &&
    typeof value.service === 'string' &&
    value.service.length > 0 &&
    typeof value.timestamp === 'string' &&
    Number.isFinite(Date.parse(value.timestamp))
  )
}

export async function checkApiHealth(): Promise<ApiHealthResponse> {
  let response: Response

  try {
    response = await fetch(apiHealthUrl, {
      headers: { Accept: 'application/json' },
    })
  } catch (error) {
    throw new Error(
      'Não foi possível contactar a API. Verifique a URL, o proxy de desenvolvimento e a configuração CORS.',
      { cause: error },
    )
  }

  if (!response.ok) {
    throw new Error(`A API respondeu com o estado HTTP ${response.status}.`)
  }

  let payload: unknown

  try {
    payload = await response.json()
  } catch (error) {
    throw new Error('A API respondeu com conteúdo que não é JSON válido.', { cause: error })
  }

  if (!isApiHealthResponse(payload)) {
    throw new Error('A API respondeu com um formato de health check inesperado.')
  }

  return payload
}
