const BASE_URL = 'https://www.googleapis.com/youtube/v3';
const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;

export type ApiError = Error & {
  status?: number
  data?: any
  isNetworkError?: boolean
}
/**
 * APIを叩く共通関数(エラーはすべて呼び出し元へ throw する)
 */
export async function requestApi(
  method: string,
  endpoint: string,
  params: Record<string, any> | null = null
) {
  let url = `${BASE_URL}${endpoint}`;

  // ② body を後から入れられるように型を明示
  const options: RequestInit = {
    method: method.toUpperCase(),
    headers: {
      'Content-Type': 'application/json',
    },
  };

  // GET のクエリパラメータ設定(YouTube API の key は毎回自動付与)
  if (method.toUpperCase() === 'GET') {
    const queryString = new URLSearchParams({ ...params, key: API_KEY }).toString();
    url += `?${queryString}`;
  }

  // POST / PUT / PATCH の body 設定
  if (['POST', 'PUT', 'PATCH'].includes(method.toUpperCase()) && params) {
    options.body = JSON.stringify(params);
  }
  let response: Response;

  try {
    response = await fetch(url, options);
  } catch (e) {
    console.log(e, 'ネットワークエラー');
    // ネットワークレベルの失敗。HTTP エラーと形を揃えて throw する
    const error = new Error('Network Error: リクエストを送信できませんでした') as Error & {
      status?: number;
      data?: any;
      isNetworkError?: boolean;
    };
    error.status = 0;              // HTTP ステータスは存在しないので 0
    error.data = null;
    error.isNetworkError = true;   // 呼び出し元で判定しやすいようにフラグを付与
    throw error;
  }

  // ① エラー時に status と data を持てるように型を広げる
  if (!response.ok) {
    const bodyText = await response.text();
    let errorData;
    try {
      errorData = JSON.parse(bodyText);
    } catch (e) {
      errorData = { message: bodyText };
    }

    // ② エラーオブジェクトに status と data を追加して throw
    const error = new Error(`API Error: ${response.status}`) as Error & {
      status?: number;
      data?: any;
    };
    error.status = response.status;
    error.data = errorData;

    throw error;
  }

  if (response.status === 204) return null;

  return await response.json();
}