import CryptoJS from 'crypto-js';
import JSEncrypt from 'jsencrypt';

// 后端 api-decrypt 请求加密公钥 (对应 api-decrypt.privateKey 的公钥)
// 用于加密请求体，后端用 privateKey 解密
const REQUEST_PUBLIC_KEY =
  'MFwwDQYJKoZIhvcNAQEBBQADSwAwSAJBAKoR8mX0rGKLqzcWmOzbfj64K8ZIgOdHnzkXSOVOZbFu/TJhZ7rFAN+eaGkl3C4buccQd/EjEsj9ir7ijT7h96MCAwEAAQ==';

// 后端 api-decrypt 响应解密私钥 (对应 api-decrypt.publicKey 的私钥)
// 用于解密响应体
const RESPONSE_PRIVATE_KEY =
  'MIIBVAIBADANBgkqhkiG9w0BAQEFAASCAT4wggE6AgEAAkEAmc3CuPiGL/LcIIm7zryCEIbl1SPzBkr75E2VMtxegyZ1lYRD+7TZGAPkvIsBcaMs6Nsy0L78n2qh+lIZMpLH8wIDAQABAkEAk82Mhz0tlv6IVCyIcw/s3f0E+WLmtPFyR9/WtV3Y5aaejUkU60JpX4m5xNR2VaqOLTZAYjW8Wy0aXr3zYIhhQQIhAMfqR9oFdYw1J9SsNc+CrhugAvKTi0+BF6VoL6psWhvbAiEAxPPNTmrkmrXwdm/pQQu3UOQmc2vCZ5tiKpW10CgJi8kCIFGkL6utxw93Ncj4exE/gPLvKcT+1Emnoox+O9kRXss5AiAMtYLJDaLEzPrAWcZeeSgSIzbL+ecokmFKSDDcRske6QIgSMkHedwND1olF8vlKsJUGK3BcdtM8w4Xq7BpSBwsloE=';

/**
 * 生成指定长度的随机字符串
 */
function generateRandomKey(length: number): string {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  const randomValues = new Uint8Array(length);
  crypto.getRandomValues(randomValues);
  for (let i = 0; i < length; i++) {
    result += chars[randomValues[i] % chars.length];
  }
  return result;
}

/**
 * RSA 加密 (PKCS1)
 */
function rsaEncrypt(text: string, publicKey: string): string {
  const encrypt = new JSEncrypt();
  encrypt.setPublicKey(`-----BEGIN PUBLIC KEY-----\n${publicKey}\n-----END PUBLIC KEY-----`);
  const encrypted = encrypt.encrypt(text);
  if (!encrypted) {
    throw new Error('RSA 加密失败');
  }
  return encrypted;
}

/**
 * RSA 解密 (PKCS1)
 */
function rsaDecrypt(ciphertext: string, privateKey: string): string {
  const decrypt = new JSEncrypt();
  decrypt.setPrivateKey(`-----BEGIN RSA PRIVATE KEY-----\n${privateKey}\n-----END RSA PRIVATE KEY-----`);
  const decrypted = decrypt.decrypt(ciphertext);
  if (!decrypted) {
    throw new Error('RSA 解密失败');
  }
  return decrypted;
}

/**
 * AES 加密 (ECB 模式, PKCS7 填充)
 */
function aesEncrypt(text: string, key: string): string {
  const keyBytes = CryptoJS.enc.Utf8.parse(key);
  const encrypted = CryptoJS.AES.encrypt(text, keyBytes, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7,
  });
  return encrypted.toString(); // Base64 encoded
}

/**
 * AES 解密 (ECB 模式, PKCS7 填充)
 */
function aesDecrypt(ciphertext: string, key: string): string {
  const keyBytes = CryptoJS.enc.Utf8.parse(key);
  const decrypted = CryptoJS.AES.decrypt(ciphertext, keyBytes, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7,
  });
  return decrypted.toString(CryptoJS.enc.Utf8);
}

/**
 * 加密请求体
 * 1. 生成 32 字符随机 AES 密钥
 * 2. Base64 编码 AES 密钥
 * 3. RSA 加密 Base64 编码后的 AES 密钥 -> 放入 encrypt-key header
 * 4. AES 加密请求体 -> 作为请求体发送
 */
export function encryptRequest(data: string): {
  encryptedBody: string;
  encryptKey: string;
} {
  // 生成 32 字符随机 AES 密钥
  const aesKey = generateRandomKey(32);

  // Base64 编码 AES 密钥
  const base64AesKey = CryptoJS.enc.Utf8.parse(aesKey).toString(CryptoJS.enc.Base64);

  // RSA 加密 Base64 编码后的 AES 密钥 (使用请求加密公钥)
  const encryptedAesKey = rsaEncrypt(base64AesKey, REQUEST_PUBLIC_KEY);

  // AES 加密请求体
  const encryptedBody = aesEncrypt(data, aesKey);

  return {
    encryptedBody,
    encryptKey: encryptedAesKey,
  };
}

/**
 * 解密响应体
 * 1. 从响应头获取 RSA 加密的 AES 密钥
 * 2. RSA 解密获取 Base64 编码的 AES 密钥
 * 3. Base64 解码获取原始 AES 密钥
 * 4. AES 解密响应体
 */
export function decryptResponse(
  ciphertext: string,
  encryptedAesKey: string,
): string {
  try {
    // RSA 解密获取 Base64 编码的 AES 密钥 (使用响应解密私钥)
    const base64AesKey = rsaDecrypt(encryptedAesKey, RESPONSE_PRIVATE_KEY);

    // Base64 解码获取原始 AES 密钥
    const aesKeyBytes = CryptoJS.enc.Base64.parse(base64AesKey);
    const aesKey = aesKeyBytes.toString(CryptoJS.enc.Utf8);

    // AES 解密响应体
    return aesDecrypt(ciphertext, aesKey);
  } catch (error) {
    console.error('[decryptResponse] 解密响应失败:', error);
    return ciphertext;
  }
}
