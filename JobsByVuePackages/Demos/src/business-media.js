const mediaDatabase = 'jobs-vue-demo-media';
let connection;
function openMediaDatabase() {
    connection ??= new Promise((resolve, reject) => {
        const request = indexedDB.open(mediaDatabase, 1);
        request.onupgradeneeded = () => request.result.createObjectStore('media');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => {
            connection = undefined;
            reject(request.error);
        };
    });
    return connection;
}
async function mediaRequest(mode, operation) {
    const database = await openMediaDatabase();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction('media', mode);
        const request = operation(transaction.objectStore('media'));
        transaction.oncomplete = () => resolve(request.result);
        transaction.onabort = () => reject(transaction.error ?? request.error);
        transaction.onerror = () => reject(transaction.error ?? request.error);
    });
}
export async function savePickedMedia(path, kind) {
    const response = await fetch(path);
    if (!response.ok)
        throw new Error('无法读取所选文件');
    const blob = await response.blob();
    const key = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    await mediaRequest('readwrite', store => store.put(blob, key));
    return { key, kind, src: URL.createObjectURL(blob) };
}
export async function restoreMedia(media) {
    const blob = await mediaRequest('readonly', store => store.get(media.key));
    return blob ? { ...media, src: URL.createObjectURL(blob) } : undefined;
}
export function closeMediaPreview(media) {
    if (media?.src.startsWith('blob:'))
        URL.revokeObjectURL(media.src);
}
export async function removeSavedMedia(media) {
    closeMediaPreview(media);
    await mediaRequest('readwrite', store => store.delete(media.key));
}
