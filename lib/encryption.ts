import { Platform } from 'react-native';

export interface EncryptionResult {
  ciphertext: ArrayBuffer;
  iv: Uint8Array;
  key: string;
}

export interface DecryptionParams {
  ciphertext: ArrayBuffer;
  iv: Uint8Array;
  keyString: string;
}

export async function generateEncryptionKey(): Promise<CryptoKey> {
  if (Platform.OS === 'web') {
    return await crypto.subtle.generateKey(
      {
        name: 'AES-GCM',
        length: 256,
      },
      true,
      ['encrypt', 'decrypt']
    );
  }
  throw new Error('Encryption only supported on web platform');
}

export async function exportKey(key: CryptoKey): Promise<string> {
  const exported = await crypto.subtle.exportKey('jwk', key);
  return JSON.stringify(exported);
}

export async function importKey(keyString: string): Promise<CryptoKey> {
  const keyData = JSON.parse(keyString);
  return await crypto.subtle.importKey(
    'jwk',
    keyData,
    {
      name: 'AES-GCM',
      length: 256,
    },
    true,
    ['encrypt', 'decrypt']
  );
}

export async function encryptFile(
  fileData: ArrayBuffer,
  key: CryptoKey
): Promise<EncryptionResult> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  
  const ciphertext = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv,
    },
    key,
    fileData
  );

  const keyString = await exportKey(key);

  return {
    ciphertext,
    iv,
    key: keyString,
  };
}

export async function decryptFile(params: DecryptionParams): Promise<ArrayBuffer> {
  const key = await importKey(params.keyString);
  
  const iv = new Uint8Array(params.iv.buffer as ArrayBuffer);
  
  return await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: iv,
    },
    key,
    params.ciphertext
  );
}

export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export function uint8ArrayToBase64(arr: Uint8Array): string {
  return arrayBufferToBase64(arr.buffer as ArrayBuffer);
}

export function base64ToUint8Array(base64: string): Uint8Array {
  return new Uint8Array(base64ToArrayBuffer(base64));
}
