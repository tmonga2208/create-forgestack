import { Database, ref, set, get, remove, update, onValue, type Unsubscribe } from "firebase/database";

interface FirebaseResult<T = void> {
  success: boolean;
  data?: T | null;
  error?: unknown;
}

const addData = async <T>(database: Database, path: string, data: T): Promise<FirebaseResult> => {
  try {
    await set(ref(database, path), data);
    return { success: true };
  } catch (error) {
    return { success: false, error };
  }
};

const getData = async <T>(database: Database, path: string): Promise<FirebaseResult<T>> => {
  try {
    const snapshot = await get(ref(database, path));
    if (snapshot.exists()) {
      return { success: true, data: snapshot.val() };
    } else {
      return { success: false, data: null };
    }
  } catch (error) {
    return { success: false, error };
  }
};

const deleteData = async (database: Database, path: string): Promise<FirebaseResult> => {
  try {
    await remove(ref(database, path));
    return { success: true };
  } catch (error) {
    return { success: false, error };
  }
};

const updateData = async <T>(database: Database, path: string, data: Partial<T>): Promise<FirebaseResult> => {
  try {
    await update(ref(database, path), data);
    return { success: true };
  } catch (error) {
    return { success: false, error };
  }
};

/**
 * Listens to a path and calls `callback` on every change.
 * Returns the unsubscribe function: call it when the component unmounts.
 */
const subscribeToData = <T>(
  database: Database,
  path: string,
  callback: (data: T | null) => void,
  onError?: (error: Error) => void,
): Unsubscribe => {
  return onValue(
    ref(database, path),
    (snapshot) => callback(snapshot.exists() ? (snapshot.val() as T) : null),
    (error) => (onError ? onError(error) : console.error(`Realtime Database listener on "${path}" failed:`, error)),
  );
};

export { addData, getData, deleteData, updateData, subscribeToData };
export type { FirebaseResult };
