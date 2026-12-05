package expo.modules.notificationlistener

import android.content.Context
import org.json.JSONObject
import java.io.File

/**
 * Durable queue of captured notifications. The listener service appends here even when
 * the React Native side is not running; the app drains it the next time it opens.
 */
object NotificationStore {
  private const val QUEUE_FILE = "bank_notifications.jsonl"
  private const val PREFS = "duit_tracker_listener"
  private const val KEY_KEYWORDS = "keywords"

  /** Matched (case-insensitive) against the package name and the app label. */
  private val DEFAULT_KEYWORDS = setOf("maybank", "mae", "aeon", "tngdigital", "tng ewallet", "touch 'n go")

  private fun queueFile(context: Context) = File(context.filesDir, QUEUE_FILE)

  @Synchronized
  fun append(context: Context, entry: JSONObject) {
    queueFile(context).appendText(entry.toString() + "\n")
  }

  /** Returns every queued entry as a JSON string and empties the queue. */
  @Synchronized
  fun drain(context: Context): List<String> {
    val file = queueFile(context)
    if (!file.exists()) return emptyList()
    val lines = file.readLines().filter { it.isNotBlank() }
    file.delete()
    return lines
  }

  fun keywords(context: Context): Set<String> =
    context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
      .getStringSet(KEY_KEYWORDS, null) ?: DEFAULT_KEYWORDS

  fun setKeywords(context: Context, keywords: List<String>) {
    context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
      .edit()
      .putStringSet(KEY_KEYWORDS, keywords.map { it.lowercase() }.toSet())
      .apply()
  }

  fun isAllowed(context: Context, packageName: String, appLabel: String): Boolean {
    val haystack = "${packageName.lowercase()} ${appLabel.lowercase()}"
    return keywords(context).any { haystack.contains(it) }
  }
}
