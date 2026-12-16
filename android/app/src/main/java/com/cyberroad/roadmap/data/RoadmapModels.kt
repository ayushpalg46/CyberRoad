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

data class CareerTier(val min: Int, val label: String, val note: String)
data class IrStage(val label: String, val title: String, val whenText: String, val ids: List<Int>, val roles: String, val focus: String)
data class TargetCompany(val name: String, val kind: String, val where: String, val route: String, val prepare: String, val caveat: String)
data class FutureTrend(val trend: String, val evidence: String, val maps: String)
data class SyllabusRow(val course: String, val src: String, val phases: String, val use: String)
data class SkillMapItem(val skill: String, val tag: String, val where: String)
data class ProofItem(val id: String, val label: String, val target: Int, val hint: String)
data class FunnelItem(val id: String, val label: String, val target: Int?, val hint: String)

data class RoadmapData(
    val phases: List<Phase>,
    val careerTiers: List<CareerTier>,
    val irLadder: List<IrStage>,
    val targets: List<TargetCompany>,
    val futureTrends: List<FutureTrend>,
    val proofItems: List<ProofItem>,
    val syllabusRows: List<SyllabusRow>,
    val seqOrder: List<Int>,
    val displayOrder: List<Int>,
    val optionalOrder: List<Int>,
    val gateText: Map<Int, String>,
    val funnelItems: List<FunnelItem>,
    val skillsMap: List<SkillMapItem>
) {
    fun phaseById(id: Int): Phase? = phases.find { it.id == id }

    fun stepLabel(phase: Phase): String = when {
        phase.optional -> "OPTIONAL · ${phase.code}"
        phase.id == 13 -> "TRACK · ${phase.code}"
        else -> "STEP ${seqOrder.indexOf(phase.id) + 1} · ${phase.code}"
    }

    fun currentTier(pct: Int): CareerTier {
        var tier = careerTiers.first()
        for (t in careerTiers) {
            if (pct >= t.min) tier = t
        }
        return tier
    }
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
    val proof: Map<String, Int> = emptyMap(),
    val gates: Map<Int, String> = emptyMap(),
    val funnel: Map<String, Int> = emptyMap(),
    val cgpa: String = "",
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

    val tiersArr = root.getJSONArray("CAREER_TIERS")
    val careerTiers = (0 until tiersArr.length()).map { i ->
        val o = tiersArr.getJSONObject(i)
        CareerTier(o.getInt("min"), o.getString("label"), o.getString("note"))
    }

    val ladderArr = root.getJSONArray("IR_LADDER")
    val irLadder = (0 until ladderArr.length()).map { i ->
        val o = ladderArr.getJSONObject(i)
        IrStage(
            label = o.getString("label"),
            title = o.getString("title"),
            whenText = o.getString("when"),
            ids = o.optJSONArray("ids")?.toIntList() ?: emptyList(),
            roles = o.getString("roles"),
            focus = o.getString("focus")
        )
    }

    val targetsArr = root.getJSONArray("TARGETS")
    val targets = (0 until targetsArr.length()).map { i ->
        val o = targetsArr.getJSONObject(i)
        TargetCompany(
            name = o.getString("name"),
            kind = o.getString("kind"),
            where = o.getString("where"),
            route = o.getString("route"),
            prepare = o.getString("prepare"),
            caveat = o.getString("caveat")
        )
    }

    val futureArr = root.getJSONArray("FUTURE")
    val futureTrends = (0 until futureArr.length()).map { i ->
        val o = futureArr.getJSONObject(i)
        FutureTrend(o.getString("trend"), o.getString("evidence"), o.getString("maps"))
    }

    val proofArr = root.getJSONArray("PROOF_ITEMS")
    val proofItems = (0 until proofArr.length()).map { i ->
        val o = proofArr.getJSONObject(i)
        ProofItem(o.getString("id"), o.getString("label"), o.getInt("target"), o.optString("hint", ""))
    }

    val syllabusArr = root.getJSONArray("SYLLABUS_ROWS")
    val syllabusRows = (0 until syllabusArr.length()).map { i ->
        val o = syllabusArr.getJSONObject(i)
        SyllabusRow(o.getString("course"), o.getString("src"), o.getString("phases"), o.getString("use"))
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

    val skillsArr = root.getJSONArray("SKILLS_MAP")
    val skillsMap = (0 until skillsArr.length()).map { i ->
        val o = skillsArr.getJSONObject(i)
        SkillMapItem(o.getString("skill"), o.getString("tag"), o.getString("where"))
    }

    return RoadmapData(
        phases = phases,
        careerTiers = careerTiers,
        irLadder = irLadder,
        targets = targets,
        futureTrends = futureTrends,
        proofItems = proofItems,
        syllabusRows = syllabusRows,
        seqOrder = root.getJSONArray("SEQ").toIntList(),
        displayOrder = root.getJSONArray("DISPLAY_ORDER").toIntList(),
        optionalOrder = root.getJSONArray("OPTIONAL_ORDER").toIntList(),
        gateText = gateText,
        funnelItems = funnelItems,
        skillsMap = skillsMap
    )
}

private fun JSONArray.toStringList(): List<String> = (0 until length()).map { getString(it) }
private fun JSONArray.toIntList(): List<Int> = (0 until length()).map { getInt(it) }
