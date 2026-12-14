const databaseName = 'jobs.vue.indexeddb';
const peopleStore = 'people';
const metadataStore = 'metadata';
const nameIndex = 'name';
const legacyMarker = 'legacy-local-storage-v1';
const legacyRoutes = ['JobsCoreDataDemoVC', 'FMDBDemoVC', 'JobsRealmDemoVC', 'WCDBDemoVC', 'ObjectBoxDemoVC'];

const normalizeName = (name) => name.trim().normalize('NFKC').toLowerCase();

export function openPeopleDatabase(onBlocked) {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(databaseName, 1);
        request.onupgradeneeded = () => {
            const database = request.result;
            const people = database.createObjectStore(peopleStore, { keyPath: 'id', autoIncrement: true });
            people.createIndex(nameIndex, 'nameKey');
            database.createObjectStore(metadataStore);
        };
        request.onblocked = onBlocked;
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
    });
}

function transact(database, stores, mode, work) {
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(stores, mode);
        transaction.oncomplete = () => resolve(result);
        transaction.onabort = () => reject(transaction.error ?? new DOMException('Transaction aborted', 'AbortError'));
        let result;
        try {
            result = work(transaction);
        } catch (error) {
            transaction.abort();
            reject(error);
        }
    });
}

export function importVueLegacyPeople(database) {
    return transact(database, [peopleStore, metadataStore], 'readwrite', (transaction) => {
        const metadata = transaction.objectStore(metadataStore);
        const marker = metadata.get(legacyMarker);
        marker.onsuccess = () => {
            if (marker.result) return;
            let snapshots;
            try {
                snapshots = legacyRoutes.map((route) => [route, localStorage.getItem('jobs.vue.db.' + route)]);
            } catch {
                // Retry the import on the next visit if the browser denied access to the old storage.
                return;
            }
            const people = transaction.objectStore(peopleStore);
            for (const [route, snapshot] of snapshots) {
                let records;
                try {
                    records = JSON.parse(snapshot);
                } catch {
                    continue;
                }
                if (!Array.isArray(records)) continue;
                for (const record of records) {
                    if (typeof record?.id !== 'string' || typeof record.name !== 'string'
                        || !record.name.trim() || !Number.isInteger(record.age) || record.age < 0 || record.age > 150) continue;
                    people.put({ id: route + ':' + record.id, name: record.name, nameKey: normalizeName(record.name), age: record.age });
                }
            }
            metadata.add(true, legacyMarker);
        };
    });
}

export function findPeople(database, search) {
    const prefix = normalizeName(search);
    return transact(database, peopleStore, 'readonly', (transaction) => {
        const people = [];
        const range = prefix ? IDBKeyRange.lowerBound(prefix) : null;
        const request = transaction.objectStore(peopleStore).index(nameIndex).openCursor(range);
        request.onsuccess = () => {
            const cursor = request.result;
            if (!cursor || !cursor.key.startsWith(prefix)) return;
            people.push(cursor.value);
            cursor.continue();
        };
        return people;
    });
}

export async function savePerson(database, fields, expected) {
    const person = { name: fields.name.trim(), nameKey: normalizeName(fields.name), age: fields.age };
    if (!expected) {
        await transact(database, peopleStore, 'readwrite', (transaction) => {
            transaction.objectStore(peopleStore).add(person);
        });
        return 'saved';
    }
    return changeExistingPerson(database, expected, (store) => store.put({ ...person, id: expected.id }));
}

export function deletePerson(database, expected) {
    return changeExistingPerson(database, expected, (store) => store.delete(expected.id));
}

async function changeExistingPerson(database, expected, change) {
    const result = await transact(database, peopleStore, 'readwrite', (transaction) => {
        const store = transaction.objectStore(peopleStore);
        const lookup = store.get(expected.id);
        const result = { status: 'missing' };
        lookup.onsuccess = () => {
            const current = lookup.result;
            if (!current) return;
            if (current.name !== expected.name || current.age !== expected.age) {
                result.status = 'changed';
                return;
            }
            change(store);
            result.status = 'saved';
        };
        return result;
    });
    return result.status;
}
