package com.cyberroad.roadmap.data

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

data class ResourceLink(val label: String, val url: String)

data class Book(val title: String, val author: String, val note: String)

data class Video(val title: String, val url: String)

data class Topic(
    val title: String,
    val resourceLabel: String,
    val url: String,
    val difficulty: Int,
    val freeStatus: String?,
    val applyReady: Boolean,
    val depth: String?,
    val subGroup: String?,
    val hidden: Boolean,
    val more: List<ResourceLink>,
    val originalIndex: Int
)

data class Phase(
    val id: Int,
    val code: String,
    val title: String,
    val tagline: String,
    val optional: Boolean,
    val subs: List<String>,
    val video: Video?,
    val books: List<Book>,
    val topics: List<Topic>
)

data class ProofItem(val id: String, val label: String, val target: Int, val hint: String)

data class FunnelItem(val id: String, val label: String, val target: Int?, val hint: String)

data class RoadmapData(
    val phases: List<Phase>,
    val proofItems: List<ProofItem>,
    val seqOrder: List<Int>,
    val displayOrder: List<Int>,
    val optionalOrder: List<Int>,
    val gateText: Map<Int, String>,
    val funnelItems: List<FunnelItem>
) {
    fun phaseById(id: Int): Phase? = phases.find { it.id == id }

    fun stepLabel(phase: Phase): String = when {
        phase.optional -> "OPTIONAL · ${phase.code}"
        phase.id == 13 -> "TRACK · ${phase.code}"
        else -> "STEP ${seqOrder.indexOf(phase.id) + 1} · ${phase.code}"
    }
}

data class LogEntry(
    val id: Long,
    val date: String,
    val text: String
)

data class CustomRecord(
    val id: String,
    val category: String,
    val title: String,
    val payload: String,
    val createdAt: String
)

data class RoadmapState(
    val checked: Map<String, Boolean> = emptyMap(),
    val notes: Map<String, String> = emptyMap(),
    val logEntries: List<LogEntry> = emptyList(),
    val activityDates: Set<String> = emptySet(),
    val proof: Map<String, Int> = emptyMap(),
    val gates: Map<Int, String> = emptyMap(),
    val funnel: Map<String, Int> = emptyMap(),
    val cgpa: String = "",
    val uiMode: String = "original",
    val customRecords: List<CustomRecord> = emptyList()
)

fun loadRoadmapData(context: Context): RoadmapData {
    val raw = context.assets.open("roadmap_data.json").bufferedReader().use { it.readText() }
    val root = JSONObject(raw)

    val phasesArr = root.getJSONArray("PHASES")
    val phases = (0 until phasesArr.length()).map { i ->
        val p = phasesArr.getJSONObject(i)
        val subs = p.optJSONArray("subs")?.toStringList() ?: emptyList()
        val videoObj = p.optJSONObject("video")
        val video = videoObj?.let { Video(it.getString("title"), it.getString("url")) }
        val booksArr = p.optJSONArray("books")
        val books = if (booksArr != null) {
            (0 until booksArr.length()).map { b ->
                val bo = booksArr.getJSONObject(b)
                Book(bo.getString("title"), bo.getString("author"), bo.optString("note", ""))
            }
        } else emptyList()

        val topicsArr = p.getJSONArray("topics")
        val topics = (0 until topicsArr.length()).map { t ->
            val to = topicsArr.getJSONObject(t)
            val moreArr = to.optJSONArray("more")
            val more = if (moreArr != null) {
                (0 until moreArr.length()).map { m ->
                    val mo = moreArr.getJSONObject(m)
                    ResourceLink(mo.getString("r"), mo.getString("u"))
                }
            } else emptyList()

            Topic(
                title = to.getString("t"),
                resourceLabel = to.getString("r"),
                url = to.getString("u"),
                difficulty = to.optInt("d", 1),
                freeStatus = to.optString("free", "").takeIf { it.isNotEmpty() },
                applyReady = to.optBoolean("ar", false),
                depth = to.optString("dep", "").takeIf { it.isNotEmpty() },
                subGroup = to.optString("sub", "").takeIf { it.isNotEmpty() },
                hidden = to.optBoolean("hide", false),
                more = more,
                originalIndex = t
            )
        }

        Phase(
            id = p.getInt("id"),
            code = p.getString("code"),
            title = p.getString("title"),
            tagline = p.getString("tagline"),
            optional = p.optBoolean("optional", false),
            subs = subs,
            video = video,
            books = books,
            topics = topics
        )
    }

    val proofArr = root.getJSONArray("PROOF_ITEMS")
    val proofItems = (0 until proofArr.length()).map { i ->
        val o = proofArr.getJSONObject(i)
        ProofItem(o.getString("id"), o.getString("label"), o.getInt("target"), o.optString("hint", ""))
    }

    val gateObj = root.getJSONObject("GATE_TEXT")
    val gateText = mutableMapOf<Int, String>()
    for (k in gateObj.keys()) {
        gateText[k.toInt()] = gateObj.getString(k)
    }

    val funnelArr = root.getJSONArray("FUNNEL_ITEMS")
    val funnelItems = (0 until funnelArr.length()).map { i ->
        val o = funnelArr.getJSONObject(i)
        FunnelItem(
            id = o.getString("id"),
            label = o.getString("label"),
            target = if (o.isNull("target")) null else o.getInt("target"),
            hint = o.optString("hint", "")
        )
    }

    return RoadmapData(
        phases = phases,
        proofItems = proofItems,
        seqOrder = root.getJSONArray("SEQ").toIntList(),
        displayOrder = root.getJSONArray("DISPLAY_ORDER").toIntList(),
        optionalOrder = root.getJSONArray("OPTIONAL_ORDER").toIntList(),
        gateText = gateText,
        funnelItems = funnelItems
    )
}

private fun JSONArray.toStringList(): List<String> = (0 until length()).map { getString(it) }
private fun JSONArray.toIntList(): List<Int> = (0 until length()).map { getInt(it) }
