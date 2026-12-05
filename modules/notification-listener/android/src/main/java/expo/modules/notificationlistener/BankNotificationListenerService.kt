package expo.modules.notificationlistener

import android.app.Notification
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import android.util.Log
import org.json.JSONObject

class BankNotificationListenerService : NotificationListenerService() {

  override fun onNotificationPosted(sbn: StatusBarNotification) {
    try {
      if (sbn.packageName == packageName) return
      val notification = sbn.notification ?: return
      if (notification.flags and Notification.FLAG_GROUP_SUMMARY != 0) return

      val label = appLabel(sbn.packageName)
      if (!NotificationStore.isAllowed(applicationContext, sbn.packageName, label)) return

      val extras = notification.extras
      val title = extras.getCharSequence(Notification.EXTRA_TITLE)?.toString().orEmpty()
      val text = extras.getCharSequence(Notification.EXTRA_TEXT)?.toString().orEmpty()
      // Big text holds the full message when the short text is truncated.
      val bigText = extras.getCharSequence(Notification.EXTRA_BIG_TEXT)?.toString().orEmpty()
      val body = bigText.ifBlank { text }
      if (title.isBlank() && body.isBlank()) return

      val entry = JSONObject()
        .put("key", "${sbn.packageName}|${sbn.postTime}|${(title + body).hashCode()}")
        .put("packageName", sbn.packageName)
        .put("appName", label)
        .put("title", title)
        .put("text", body)
        .put("postedAt", sbn.postTime)

      NotificationStore.append(applicationContext, entry)
      NotificationListenerModule.notifyNewNotification()
    } catch (e: Exception) {
      Log.w(TAG, "Failed to capture notification", e)
    }
  }

  private fun appLabel(pkg: String): String = try {
    val info = packageManager.getApplicationInfo(pkg, 0)
    packageManager.getApplicationLabel(info).toString()
  } catch (e: Exception) {
    ""
  }

  private companion object {
    const val TAG = "DuitTrackerListener"
  }
}
