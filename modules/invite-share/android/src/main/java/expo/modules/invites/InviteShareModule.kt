package expo.modules.invites

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.Handler
import android.os.Looper
import androidx.core.content.ContextCompat
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.UUID

// React Native's Android Share API resolves on launch, even on dismissal.
// The chooser sends this one-shot callback only after a destination is picked.
class InviteShareModule : Module() {
  private val main = Handler(Looper.getMainLooper())
  private var cancel: (() -> Unit)? = null

  override fun definition() = ModuleDefinition {
    Name("InviteShare")
    AsyncFunction("send") { message: String, promise: Promise ->
      main.post {
        val activity = appContext.currentActivity
        if (activity == null || cancel != null) {
          promise.resolve(false)
          return@post
        }
        val context = activity.applicationContext
        val action = context.packageName + ".share." + UUID.randomUUID()
        val callback = PendingIntent.getBroadcast(context, 0,
          Intent(action).setPackage(context.packageName),
          PendingIntent.FLAG_ONE_SHOT or PendingIntent.FLAG_IMMUTABLE)
        var done = false
        lateinit var receiver: BroadcastReceiver
        fun finish(chosen: Boolean) {
          if (done) return
          done = true
          cancel = null
          callback.cancel()
          runCatching { context.unregisterReceiver(receiver) }
          promise.resolve(chosen)
        }
        receiver = object : BroadcastReceiver() {
          override fun onReceive(ctx: Context, intent: Intent) {
            if (intent.action == action) finish(true)
          }
        }
        try {
          ContextCompat.registerReceiver(context, receiver, IntentFilter(action), ContextCompat.RECEIVER_NOT_EXPORTED)
          cancel = { finish(false) }
          val send = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, message)
          activity.startActivity(Intent.createChooser(send, null, callback.intentSender))
        } catch (_: Exception) {
          finish(false)
        }
      }
    }
    OnActivityEntersForeground {
      val pending = cancel
      if (pending != null) main.postDelayed({ pending() }, 750)
    }
    OnDestroy { cancel?.invoke() }
  }
}
