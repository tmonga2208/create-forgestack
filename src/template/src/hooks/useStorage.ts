import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
  type FirebaseStorage as Storage,
} from "firebase/storage";

import { storage } from "../lib/firebase";

interface StorageResult<T = void> {
  success: boolean;
  data?: T | null;
  error?: unknown;
}

/** Uploads a file and returns its download URL. `onProgress` gets 0 to 100 as it goes. */
const uploadFile = async (
  storage: Storage,
  path: string,
  file: File,
  onProgress?: (percent: number) => void,
): Promise<StorageResult<string>> => {
  try {
    const storageRef = ref(storage, path);
    const task = uploadBytesResumable(storageRef, file, { contentType: file.type || undefined });
    task.on("state_changed", (s) => onProgress?.(s.totalBytes ? (s.bytesTransferred / s.totalBytes) * 100 : 0));
    await task;
    const url = await getDownloadURL(storageRef);
    return { success: true, data: url };
  } catch (error) {
    return { success: false, error };
  }
};

const getFileURL = async (storage: Storage, path: string): Promise<StorageResult<string>> => {
  try {
    const url = await getDownloadURL(ref(storage, path));
    return { success: true, data: url };
  } catch (error) {
    return { success: false, error };
  }
};

const deleteFile = async (storage: Storage, path: string): Promise<StorageResult> => {
  try {
    await deleteObject(ref(storage, path));
    return { success: true };
  } catch (error) {
    return { success: false, error };
  }
};

export { storage, uploadFile, getFileURL, deleteFile };
export type { StorageResult };
