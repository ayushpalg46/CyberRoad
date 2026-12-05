package com.cyberroad.roadmap.data

import org.json.JSONArray
import org.json.JSONObject
import java.time.LocalDate

/**
 * Unified NoSQL repository storing all roadmap progress, notes, logs, and custom records
 * in separate collections inside `cyberroad.redb` via Rust JNI.
 */
class RoadmapRepository(private val db: CyberRoadDb) {

    companion object {
        private const val COL_STATE = "state"
        private const val COL_NOTES = "notes"
        private const val COL_LOGS = "logs"
        private const val COL_CUSTOM = "custom"
        private const val STATE_DOC_ID = "roadmap_progress"
    }

    fun loadState(): RoadmapState {
        val stateDoc = db.getDoc(COL_STATE, STATE_DOC_ID)

        val checked = mutableMapOf<String, Boolean>()
        stateDoc?.optJSONObject("checked")?.let { obj ->
            for (k in obj.keys()) checked[k] = obj.optBoolean(k, false)
        }

        val activityDates = mutableSetOf<String>()
        stateDoc?.optJSONArray("activityDates")?.let { arr ->
            for (i in 0 until arr.length()) activityDates.add(arr.getString(i))
        }

        val proof = mutableMapOf<String, Int>()
        stateDoc?.optJSONObject("proof")?.let { obj ->
            for (k in obj.keys()) proof[k] = obj.optInt(k, 0)
        }

        val gates = mutableMapOf<Int, String>()
        stateDoc?.optJSONObject("gates")?.let { obj ->
            for (k in obj.keys()) gates[k.toInt()] = obj.optString(k, "")
        }

        val funnel = mutableMapOf<String, Int>()
        stateDoc?.optJSONObject("funnel")?.let { obj ->
            for (k in obj.keys()) funnel[k] = obj.optInt(k, 0)
        }

        val cgpa = stateDoc?.optString("cgpa", "") ?: ""
        val uiMode = stateDoc?.optString("uiMode", "original") ?: "original"

        val notes = mutableMapOf<String, String>()
        for ((id, doc) in db.listDocs(COL_NOTES)) {
            val text = doc.optString("text", "")
            if (text.isNotEmpty()) notes[id] = text
        }

        val logs = db.listDocs(COL_LOGS).map { (id, doc) ->
            LogEntry(
                id = doc.optLong("id", id.toLongOrNull() ?: 0L),
                date = doc.optString("date", ""),
                text = doc.optString("text", "")
            )
        }.sortedByDescending { it.id }

        val custom = db.listDocs(COL_CUSTOM).map { (id, doc) ->
            CustomRecord(
                id = id,
                category = doc.optString("category", "general"),
                title = doc.optString("title", ""),
                payload = doc.optString("payload", ""),
                createdAt = doc.optString("createdAt", "")
            )
        }.sortedByDescending { it.id }

        return RoadmapState(
            checked = checked,
            notes = notes,
            logEntries = logs,
            activityDates = activityDates,
            proof = proof,
            gates = gates,
            funnel = funnel,
            cgpa = cgpa,
            uiMode = uiMode,
            customRecords = custom
        )
    }

    fun saveCoreState(state: RoadmapState) {
        val doc = JSONObject().apply {
            put("checked", JSONObject().apply {
                state.checked.forEach { (k, v) -> if (v) put(k, true) }
            })
            put("activityDates", JSONArray().apply {
                state.activityDates.sorted().forEach { put(it) }
            })
            put("proof", JSONObject().apply {
                state.proof.forEach { (k, v) -> put(k, v) }
            })
            put("gates", JSONObject().apply {
                state.gates.forEach { (k, v) -> put(k.toString(), v) }
            })
            put("funnel", JSONObject().apply {
                state.funnel.forEach { (k, v) -> put(k, v) }
            })
            put("cgpa", state.cgpa)
            put("uiMode", state.uiMode)
            put("updatedAt", LocalDate.now().toString())
        }
        db.putDoc(COL_STATE, STATE_DOC_ID, doc)
    }

    fun saveNote(topicKey: String, phaseId: Int, text: String) {
        if (text.isBlank()) {
            db.deleteDoc(COL_NOTES, topicKey)
        } else {
            db.putDoc(COL_NOTES, topicKey, JSONObject().apply {
                put("phaseId", phaseId)
                put("text", text)
                put("updatedAt", LocalDate.now().toString())
            })
        }
    }

    fun addLog(entry: LogEntry) {
        db.putDoc(COL_LOGS, entry.id.toString(), JSONObject().apply {
            put("id", entry.id)
            put("date", entry.date)
            put("text", entry.text)
        })
    }

    fun deleteLog(id: Long) {
        db.deleteDoc(COL_LOGS, id.toString())
    }

    fun putCustomRecord(record: CustomRecord) {
        db.putDoc(COL_CUSTOM, record.id, JSONObject().apply {
            put("category", record.category)
            put("title", record.title)
            put("payload", record.payload)
            put("createdAt", record.createdAt)
        })
    }

    fun deleteCustomRecord(id: String) {
        db.deleteDoc(COL_CUSTOM, id)
    }

    fun queryCustomByCategory(category: String): List<CustomRecord> {
        val quoted = JSONObject.quote(category)
        return db.queryDocs(COL_CUSTOM, "category", quoted).map { (id, doc) ->
            CustomRecord(
                id = id,
                category = doc.optString("category", "general"),
                title = doc.optString("title", ""),
                payload = doc.optString("payload", ""),
                createdAt = doc.optString("createdAt", "")
            )
        }
    }

    fun exportFullNoSqlSnapshot(): String = db.exportAll()

    fun importFullNoSqlSnapshot(json: String): Boolean = db.importAll(json)
}
