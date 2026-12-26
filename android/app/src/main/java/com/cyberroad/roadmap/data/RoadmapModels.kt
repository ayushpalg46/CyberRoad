package com.cyberroad.roadmap.data

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

data class ResourceLink(val label: String, val url: String, val note: String? = null)
data class LearnEntry(val label: String, val text: String)

data class Topic(
    val title: String,
    val subGroup: String?,
    val difficulty: Int,
    val why: String?,
    val learn: List<LearnEntry>,
    val depth: String?,
    val resourceLabel: String,
    val url: String,
    val more: List<ResourceLink>,
    val video: List<ResourceLink>,
    val originalIndex: Int
)

data class Phase(
    val id: Int,
    val code: String,
    val title: String,
    val tagline: String,
    val level: String,
    val why: String,
    val canDo: String,
    val stop: List<String>,
    val gate: String,
    val subs: List<String>,
    val topics: List<Topic>
)

data class LevelDef(val name: String, val text: String)

data class RoadmapData(
    val phases: List<Phase>,
    val order: List<Int>,
    val levels: List<LevelDef>
) {
    fun phaseById(id: Int): Phase? = phases.find { it.id == id }
    fun stepLabel(phase: Phase): String = "STEP ${order.indexOf(phase.id) + 1} · ${phase.code}"
}

data class LogEntry(val id: Long, val date: String, val text: String)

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
    val gates: Map<Int, String> = emptyMap(),
    val uiTheme: String = "m3",
    val customRecords: List<CustomRecord> = emptyList()
)

fun loadRoadmapData(context: Context): RoadmapData {
    val raw = context.assets.open("roadmap_data.json").bufferedReader().use { it.readText() }
    val root = JSONObject(raw)

    val phasesArr = root.getJSONArray("PHASES")
    val phases = (0 until phasesArr.length()).map { i ->
        val p = phasesArr.getJSONObject(i)
        val subs = p.optJSONArray("subs")?.toStringList() ?: emptyList()
        val stop = p.optJSONArray("stop")?.toStringList() ?: emptyList()

        val topicsArr = p.getJSONArray("topics")
        val topics = (0 until topicsArr.length()).map { t ->
            val to = topicsArr.getJSONObject(t)

            val learnArr = to.optJSONArray("learn")
            val learn = if (learnArr != null) {
                (0 until learnArr.length()).mapNotNull { l ->
                    val pair = learnArr.optJSONArray(l)
                    if (pair != null && pair.length() >= 2) {
                        LearnEntry(pair.getString(0), pair.getString(1))
                    } else null
                }
            } else emptyList()

            val moreArr = to.optJSONArray("more")
            val more = if (moreArr != null) {
                (0 until moreArr.length()).map { m ->
                    val mo = moreArr.getJSONObject(m)
                    ResourceLink(mo.getString("l"), mo.getString("u"))
                }
            } else emptyList()

            val videoArr = to.optJSONArray("video")
            val video = if (videoArr != null) {
                (0 until videoArr.length()).map { v ->
                    val vo = videoArr.getJSONObject(v)
                    ResourceLink(vo.getString("l"), vo.getString("u"), vo.optString("n", "").takeIf { it.isNotEmpty() })
                }
            } else emptyList()

            Topic(
                title = to.getString("t"),
                subGroup = to.optString("sub", "").takeIf { it.isNotEmpty() },
                difficulty = to.optInt("d", 1),
                why = to.optString("why", "").takeIf { it.isNotEmpty() },
                learn = learn,
                depth = to.optString("dep", "").takeIf { it.isNotEmpty() },
                resourceLabel = to.getString("r"),
                url = to.getString("u"),
                more = more,
                video = video,
                originalIndex = t
            )
        }

        Phase(
            id = p.getInt("id"),
            code = p.getString("code"),
            title = p.getString("title"),
            tagline = p.getString("tagline"),
            level = p.optString("level", ""),
            why = p.optString("why", ""),
            canDo = p.optString("canDo", ""),
            stop = stop,
            gate = p.optString("gate", ""),
            subs = subs,
            topics = topics
        )
    }

    val levelsArr = root.getJSONArray("LEVELS")
    val levels = (0 until levelsArr.length()).map { i ->
        val o = levelsArr.getJSONObject(i)
        LevelDef(o.getString("name"), o.getString("text"))
    }

    return RoadmapData(
        phases = phases,
        order = root.getJSONArray("ORDER").toIntList(),
        levels = levels
    )
}

private fun JSONArray.toStringList(): List<String> = (0 until length()).map { getString(it) }
private fun JSONArray.toIntList(): List<Int> = (0 until length()).map { getInt(it) }
