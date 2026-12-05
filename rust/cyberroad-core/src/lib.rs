pub mod db;

use db::NoSqlDb;
use jni::objects::{JClass, JString};
use jni::sys::{jboolean, jlong, jstring, JNI_FALSE, JNI_TRUE};
use jni::JNIEnv;
use serde_json::Value;
use std::ptr;

fn get_str(env: &mut JNIEnv, s: JString) -> Option<String> {
    env.get_string(&s).ok().map(|js| js.into())
}

unsafe fn from_handle<'a>(handle: jlong) -> Option<&'a NoSqlDb> {
    if handle == 0 {
        None
    } else {
        Some(&*(handle as *const NoSqlDb))
    }
}

#[no_mangle]
pub extern "system" fn Java_com_cyberroad_roadmap_data_CyberRoadDb_nativeOpen(
    mut env: JNIEnv,
    _class: JClass,
    db_path: JString,
) -> jlong {
    let Some(path) = get_str(&mut env, db_path) else {
        return 0;
    };
    match NoSqlDb::open(path) {
        Ok(db) => Box::into_raw(Box::new(db)) as jlong,
        Err(_) => 0,
    }
}

#[no_mangle]
pub extern "system" fn Java_com_cyberroad_roadmap_data_CyberRoadDb_nativeClose(
    _env: JNIEnv,
    _class: JClass,
    handle: jlong,
) {
    if handle != 0 {
        unsafe {
            drop(Box::from_raw(handle as *mut NoSqlDb));
        }
    }
}

#[no_mangle]
pub extern "system" fn Java_com_cyberroad_roadmap_data_CyberRoadDb_nativePutDoc(
    mut env: JNIEnv,
    _class: JClass,
    handle: jlong,
    collection: JString,
    id: JString,
    json: JString,
) -> jboolean {
    let Some(db) = (unsafe { from_handle(handle) }) else {
        return JNI_FALSE;
    };
    let (Some(col), Some(doc_id), Some(raw_json)) = (
        get_str(&mut env, collection),
        get_str(&mut env, id),
        get_str(&mut env, json),
    ) else {
        return JNI_FALSE;
    };
    let Ok(val) = serde_json::from_str::<Value>(&raw_json) else {
        return JNI_FALSE;
    };
    if db.put_doc(&col, &doc_id, &val).is_ok() {
        JNI_TRUE
    } else {
        JNI_FALSE
    }
}

#[no_mangle]
pub extern "system" fn Java_com_cyberroad_roadmap_data_CyberRoadDb_nativeGetDoc(
    mut env: JNIEnv,
    _class: JClass,
    handle: jlong,
    collection: JString,
    id: JString,
) -> jstring {
    let Some(db) = (unsafe { from_handle(handle) }) else {
        return ptr::null_mut();
    };
    let (Some(col), Some(doc_id)) = (get_str(&mut env, collection), get_str(&mut env, id)) else {
        return ptr::null_mut();
    };
    match db.get_doc(&col, &doc_id) {
        Ok(Some(val)) => env
            .new_string(val.to_string())
            .map(|s| s.into_raw())
            .unwrap_or(ptr::null_mut()),
        _ => ptr::null_mut(),
    }
}

#[no_mangle]
pub extern "system" fn Java_com_cyberroad_roadmap_data_CyberRoadDb_nativeDeleteDoc(
    mut env: JNIEnv,
    _class: JClass,
    handle: jlong,
    collection: JString,
    id: JString,
) -> jboolean {
    let Some(db) = (unsafe { from_handle(handle) }) else {
        return JNI_FALSE;
    };
    let (Some(col), Some(doc_id)) = (get_str(&mut env, collection), get_str(&mut env, id)) else {
        return JNI_FALSE;
    };
    if db.delete_doc(&col, &doc_id).unwrap_or(false) {
        JNI_TRUE
    } else {
        JNI_FALSE
    }
}

#[no_mangle]
pub extern "system" fn Java_com_cyberroad_roadmap_data_CyberRoadDb_nativeListDocs(
    mut env: JNIEnv,
    _class: JClass,
    handle: jlong,
    collection: JString,
) -> jstring {
    let Some(db) = (unsafe { from_handle(handle) }) else {
        return ptr::null_mut();
    };
    let Some(col) = get_str(&mut env, collection) else {
        return ptr::null_mut();
    };
    match db.list_docs(&col) {
        Ok(docs) => {
            let json = serde_json::to_string(&docs).unwrap_or_else(|_| "[]".to_string());
            env.new_string(json)
                .map(|s| s.into_raw())
                .unwrap_or(ptr::null_mut())
        }
        Err(_) => ptr::null_mut(),
    }
}

#[no_mangle]
pub extern "system" fn Java_com_cyberroad_roadmap_data_CyberRoadDb_nativeQueryDocs(
    mut env: JNIEnv,
    _class: JClass,
    handle: jlong,
    collection: JString,
    field: JString,
    value_json: JString,
) -> jstring {
    let Some(db) = (unsafe { from_handle(handle) }) else {
        return ptr::null_mut();
    };
    let (Some(col), Some(fld), Some(raw_val)) = (
        get_str(&mut env, collection),
        get_str(&mut env, field),
        get_str(&mut env, value_json),
    ) else {
        return ptr::null_mut();
    };
    let Ok(expected) = serde_json::from_str::<Value>(&raw_val) else {
        return ptr::null_mut();
    };
    match db.query_docs(&col, &fld, &expected) {
        Ok(docs) => {
            let json = serde_json::to_string(&docs).unwrap_or_else(|_| "[]".to_string());
            env.new_string(json)
                .map(|s| s.into_raw())
                .unwrap_or(ptr::null_mut())
        }
        Err(_) => ptr::null_mut(),
    }
}

#[no_mangle]
pub extern "system" fn Java_com_cyberroad_roadmap_data_CyberRoadDb_nativeExportAll(
    env: JNIEnv,
    _class: JClass,
    handle: jlong,
) -> jstring {
    let Some(db) = (unsafe { from_handle(handle) }) else {
        return ptr::null_mut();
    };
    match db.export_all() {
        Ok(val) => env
            .new_string(val.to_string())
            .map(|s| s.into_raw())
            .unwrap_or(ptr::null_mut()),
        Err(_) => ptr::null_mut(),
    }
}

#[no_mangle]
pub extern "system" fn Java_com_cyberroad_roadmap_data_CyberRoadDb_nativeImportAll(
    mut env: JNIEnv,
    _class: JClass,
    handle: jlong,
    json: JString,
) -> jboolean {
    let Some(db) = (unsafe { from_handle(handle) }) else {
        return JNI_FALSE;
    };
    let Some(raw) = get_str(&mut env, json) else {
        return JNI_FALSE;
    };
    let Ok(val) = serde_json::from_str::<Value>(&raw) else {
        return JNI_FALSE;
    };
    if db.import_all(&val).is_ok() {
        JNI_TRUE
    } else {
        JNI_FALSE
    }
}
