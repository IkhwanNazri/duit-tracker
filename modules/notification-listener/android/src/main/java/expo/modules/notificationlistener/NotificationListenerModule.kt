package expo.modules.notificationlistener

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.provider.Settings
import android.util.Log
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class NotificationListenerModule : Module() {
  private val context: Context?
    get() = appContext.reactContext

  override fun definition() = ModuleDefinition {
    Name("NotificationListener")

    Events(EVENT_NOTIFICATION)

    OnCreate { instance = this@NotificationListenerModule }

    OnDestroy {
      if (instance === this@NotificationListenerModule) instance = null
    }

    Function("isPermissionGranted") {
      val ctx = context ?: return@Function false
      val component = ComponentName(ctx, BankNotificationListenerService::class.java)
      val enabled = Settings.Secure.getString(ctx.contentResolver, "enabled_notification_listeners").orEmpty()
      enabled.split(":").any { ComponentName.unflattenFromString(it) == component }
    }

    Function("openPermissionSettings") {
      val intent = Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)
      val activity = appContext.currentActivity
      if (activity != null) {
        activity.startActivity(intent)
      } else {
        context?.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
      }
      Unit
    }

    Function("drainQueue") {
      val ctx = context ?: return@Function emptyList<String>()
      NotificationStore.drain(ctx)
    }

    Function("getKeywords") {
      val ctx = context ?: return@Function emptyList<String>()
      NotificationStore.keywords(ctx).toList()
    }

    Function("setKeywords") { keywords: List<String> ->
      context?.let { NotificationStore.setKeywords(it, keywords) }
      Unit
    }
  }

  companion object {
    private const val EVENT_NOTIFICATION = "onNotification"

    @Volatile
    private var instance: NotificationListenerModule? = null

    /** Called by the service; tells a running app to drain the queue. */
    fun notifyNewNotification() {
      try {
        instance?.sendEvent(EVENT_NOTIFICATION, Bundle())
      } catch (e: Exception) {
        Log.w("DuitTrackerListener", "Failed to emit event", e)
      }
    }
  }
}
