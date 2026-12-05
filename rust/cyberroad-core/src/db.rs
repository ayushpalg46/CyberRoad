use redb::{Database, ReadableTable, TableDefinition};
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};
use std::path::Path;
use std::sync::Mutex;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DocRecord {
    pub id: String,
    pub doc: Value,
}

/// Lightweight, ACID-compliant embedded NoSQL document database backed by `redb`.
/// Stores arbitrary JSON documents in named collections inside a single `.redb` file.
pub struct NoSqlDb {
    db: Mutex<Database>,
}

impl NoSqlDb {
    pub fn open<P: AsRef<Path>>(path: P) -> Result<Self, String> {
        let db = Database::create(path).map_err(|e| format!("Failed to open redb: {e}"))?;
        Ok(Self { db: Mutex::new(db) })
    }

    pub fn put_doc(&self, collection: &str, id: &str, doc: &Value) -> Result<(), String> {
        let json_str = serde_json::to_string(doc).map_err(|e| e.to_string())?;
        let db = self.db.lock().map_err(|e| e.to_string())?;
        let write_txn = db.begin_write().map_err(|e| e.to_string())?;
        {
            let table_def: TableDefinition<&str, &str> = TableDefinition::new(collection);
            let mut table = write_txn.open_table(table_def).map_err(|e| e.to_string())?;
            table.insert(id, json_str.as_str()).map_err(|e| e.to_string())?;
        }
        write_txn.commit().map_err(|e| e.to_string())?;
        Ok(())
    }

    pub fn get_doc(&self, collection: &str, id: &str) -> Result<Option<Value>, String> {
        let db = self.db.lock().map_err(|e| e.to_string())?;
        let read_txn = db.begin_read().map_err(|e| e.to_string())?;
        let table_def: TableDefinition<&str, &str> = TableDefinition::new(collection);
        let table = match read_txn.open_table(table_def) {
            Ok(t) => t,
            Err(redb::TableError::TableDoesNotExist(_)) => return Ok(None),
            Err(e) => return Err(e.to_string()),
        };
        match table.get(id).map_err(|e| e.to_string())? {
            Some(guard) => {
                let val: Value = serde_json::from_str(guard.value()).map_err(|e| e.to_string())?;
                Ok(Some(val))
            }
            None => Ok(None),
        }
    }

    pub fn delete_doc(&self, collection: &str, id: &str) -> Result<bool, String> {
        let db = self.db.lock().map_err(|e| e.to_string())?;
        let write_txn = db.begin_write().map_err(|e| e.to_string())?;
        let existed = {
            let table_def: TableDefinition<&str, &str> = TableDefinition::new(collection);
            let mut table = write_txn.open_table(table_def).map_err(|e| e.to_string())?;
            let removed = table.remove(id).map_err(|e| e.to_string())?;
            removed.is_some()
        };
        write_txn.commit().map_err(|e| e.to_string())?;
        Ok(existed)
    }

    pub fn list_docs(&self, collection: &str) -> Result<Vec<DocRecord>, String> {
        let db = self.db.lock().map_err(|e| e.to_string())?;
        let read_txn = db.begin_read().map_err(|e| e.to_string())?;
        let table_def: TableDefinition<&str, &str> = TableDefinition::new(collection);
        let table = match read_txn.open_table(table_def) {
            Ok(t) => t,
            Err(redb::TableError::TableDoesNotExist(_)) => return Ok(Vec::new()),
            Err(e) => return Err(e.to_string()),
        };
        let mut out = Vec::new();
        for entry in table.iter().map_err(|e| e.to_string())? {
            let (k, v) = entry.map_err(|e| e.to_string())?;
            let doc: Value = serde_json::from_str(v.value()).map_err(|e| e.to_string())?;
            out.push(DocRecord {
                id: k.value().to_string(),
                doc,
            });
        }
        Ok(out)
    }

    pub fn query_docs(&self, collection: &str, field: &str, expected: &Value) -> Result<Vec<DocRecord>, String> {
        let all = self.list_docs(collection)?;
        Ok(all
            .into_iter()
            .filter(|rec| rec.doc.get(field) == Some(expected))
            .collect())
    }

    pub fn list_collections(&self) -> Result<Vec<String>, String> {
        let db = self.db.lock().map_err(|e| e.to_string())?;
        let read_txn = db.begin_read().map_err(|e| e.to_string())?;
        let mut names = Vec::new();
        for handle in read_txn.list_tables().map_err(|e| e.to_string())? {
            names.push(redb::TableHandle::name(&handle).to_string());
        }
        Ok(names)
    }

    pub fn export_all(&self) -> Result<Value, String> {
        let collections = self.list_collections()?;
        let mut root = Map::new();
        for col in collections {
            let docs = self.list_docs(&col)?;
            let mut col_map = Map::new();
            for rec in docs {
                col_map.insert(rec.id, rec.doc);
            }
            root.insert(col, Value::Object(col_map));
        }
        Ok(Value::Object(root))
    }

    pub fn import_all(&self, snapshot: &Value) -> Result<(), String> {
        let obj = snapshot
            .as_object()
            .ok_or_else(|| "Snapshot must be a JSON object".to_string())?;
        for (col, docs_val) in obj {
            let docs_obj = docs_val
                .as_object()
                .ok_or_else(|| format!("Collection '{col}' must be a JSON object"))?;
            for (id, doc) in docs_obj {
                self.put_doc(col, id, doc)?;
            }
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    use tempfile::NamedTempFile;

    #[test]
    fn crud_query_and_persistence() {
        let tmp = NamedTempFile::new().unwrap();
        let path = tmp.path().to_path_buf();

        {
            let db = NoSqlDb::open(&path).unwrap();
            db.put_doc("state", "roadmap", &json!({ "cgpa": "8.4", "checked": { "1-0": true } }))
                .unwrap();
            db.put_doc("notes", "1-0", &json!({ "phaseId": 1, "text": "Permissions clicked!" }))
                .unwrap();
            db.put_doc("notes", "2-1", &json!({ "phaseId": 2, "text": "Bandit level 15" }))
                .unwrap();
            db.put_doc("custom", "ctf-1", &json!({ "platform": "TryHackMe", "points": 100 }))
                .unwrap();

            let p1_notes = db.query_docs("notes", "phaseId", &json!(1)).unwrap();
            assert_eq!(p1_notes.len(), 1);
            assert_eq!(p1_notes[0].id, "1-0");
        }

        // Reopen database from disk to verify ACID persistence
        let db2 = NoSqlDb::open(&path).unwrap();
        let state = db2.get_doc("state", "roadmap").unwrap().unwrap();
        assert_eq!(state["cgpa"], "8.4");
        assert_eq!(state["checked"]["1-0"], true);

        let exported = db2.export_all().unwrap();
        assert!(exported["custom"]["ctf-1"]["platform"] == "TryHackMe");

        assert!(db2.delete_doc("custom", "ctf-1").unwrap());
        assert!(db2.get_doc("custom", "ctf-1").unwrap().is_none());

        // Restore from snapshot
        db2.import_all(&exported).unwrap();
        assert_eq!(
            db2.get_doc("custom", "ctf-1").unwrap().unwrap()["points"],
            100
        );
    }
}
