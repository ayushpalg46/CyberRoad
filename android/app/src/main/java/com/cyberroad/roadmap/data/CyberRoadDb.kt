package com.cyberroad.roadmap.data

import org.json.JSONArray
import org.json.JSONObject

/**
 * Kotlin JNI wrapper around the Rust embedded NoSQL database (`libcyberroad_core.so` / redb).
 */
class CyberRoadDb private constructor(private var handle: Long) : AutoCloseable {

    companion object {
        init {
            System.loadLibrary("cyberroad_core")
        }

        fun open(dbPath: String): CyberRoadDb {
            val h = nativeOpen(dbPath)
            require(h != 0L) { "Failed to open Rust NoSQL database at $dbPath" }
            return CyberRoadDb(h)
        }

        @JvmStatic
        private external fun nativeOpen(dbPath: String): Long

        @JvmStatic
        private external fun nativeClose(handle: Long)

        @JvmStatic
        private external fun nativePutDoc(handle: Long, collection: String, id: String, json: String): Boolean

        @JvmStatic
        private external fun nativeGetDoc(handle: Long, collection: String, id: String): String?

        @JvmStatic
        private external fun nativeDeleteDoc(handle: Long, collection: String, id: String): Boolean

        @JvmStatic
        private external fun nativeListDocs(handle: Long, collection: String): String?

        @JvmStatic
        private external fun nativeQueryDocs(handle: Long, collection: String, field: String, valueJson: String): String?

        @JvmStatic
        private external fun nativeExportAll(handle: Long): String?

        @JvmStatic
        private external fun nativeImportAll(handle: Long, json: String): Boolean
    }

    fun putDoc(collection: String, id: String, doc: JSONObject): Boolean {
        check(handle != 0L) { "Database is closed" }
        return nativePutDoc(handle, collection, id, doc.toString())
    }

    fun getDoc(collection: String, id: String): JSONObject? {
        check(handle != 0L) { "Database is closed" }
        val raw = nativeGetDoc(handle, collection, id) ?: return null
        return JSONObject(raw)
    }

    fun deleteDoc(collection: String, id: String): Boolean {
        check(handle != 0L) { "Database is closed" }
        return nativeDeleteDoc(handle, collection, id)
    }

    fun listDocs(collection: String): List<Pair<String, JSONObject>> {
        check(handle != 0L) { "Database is closed" }
        val raw = nativeListDocs(handle, collection) ?: return emptyList()
        return parseDocArray(raw)
    }

    fun queryDocs(collection: String, field: String, valueJson: String): List<Pair<String, JSONObject>> {
        check(handle != 0L) { "Database is closed" }
        val raw = nativeQueryDocs(handle, collection, field, valueJson) ?: return emptyList()
        return parseDocArray(raw)
    }

    fun exportAll(): String {
        check(handle != 0L) { "Database is closed" }
        return nativeExportAll(handle) ?: "{}"
    }

    fun importAll(json: String): Boolean {
        check(handle != 0L) { "Database is closed" }
        return nativeImportAll(handle, json)
    }

    private fun parseDocArray(raw: String): List<Pair<String, JSONObject>> {
        val arr = JSONArray(raw)
        val out = ArrayList<Pair<String, JSONObject>>(arr.length())
        for (i in 0 until arr.length()) {
            val item = arr.getJSONObject(i)
            out.add(item.getString("id") to item.getJSONObject("doc"))
        }
        return out
    }

    override fun close() {
        if (handle != 0L) {
            nativeClose(handle)
            handle = 0L
        }
    }
}
