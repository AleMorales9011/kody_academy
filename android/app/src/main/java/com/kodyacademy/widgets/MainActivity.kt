package com.kodyacademy.widgets

import android.app.Activity
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView

/** Polished widget status centre. */
class MainActivity : Activity() {
 private lateinit var status: TextView
 private lateinit var syncSummary: TextView
 override fun onCreate(savedInstanceState: Bundle?) {
  super.onCreate(savedInstanceState)
  window.statusBarColor = Color.rgb(18, 38, 24)
  window.navigationBarColor = Color.rgb(18, 38, 24)

  val root = ScrollView(this).apply { setBackgroundColor(Color.rgb(241, 249, 236)) }
  val col = LinearLayout(this).apply {
   orientation = LinearLayout.VERTICAL
   setPadding(24.dp, 28.dp, 24.dp, 28.dp)
  }
  root.addView(col)

  fun card(background: Int, radiusDp: Int = 24, block: LinearLayout.() -> Unit) {
   val inner = LinearLayout(this).apply {
    orientation = LinearLayout.VERTICAL
    setPadding(20.dp, 20.dp, 20.dp, 20.dp)
    this.background = GradientDrawable().apply {
     shape = GradientDrawable.RECTANGLE
     cornerRadius = radiusDp.dp.toFloat()
     setColor(background)
    }
    block()
   }
   val lp = LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = 14.dp }
   col.addView(inner, lp)
  }
  fun LinearLayout.label(text: String, size: Float, color: Int, bold: Boolean = false, bottom: Int = 10): TextView {
   return TextView(this@MainActivity).apply {
    this.text = text
    textSize = size
    setTextColor(color)
    if (bold) typeface = Typeface.DEFAULT_BOLD
    setPadding(0, 0, 0, bottom.dp)
    addView(this)
   }
  }

  card(Color.rgb(17, 44, 26), 28) {
   label("KODY WIDGET CENTRE", 12f, Color.rgb(152, 242, 87), true, 8)
   label("Bring Kody to your home screen", 27f, Color.WHITE, true, 8)
   label("Sync your study snapshot from Kody Academy to refresh the calendar, streak, goal and motivation widgets.", 15f, Color.rgb(214, 236, 217), false, 14)
   status = label("Checking widget connection…", 16f, Color.rgb(244, 255, 245), true, 8)
   syncSummary = label("Waiting for your first sync from Kody Academy.", 14f, Color.rgb(177, 208, 183), false, 0)
  }

  card(Color.WHITE) {
   label("How to sync", 17f, Color.rgb(31, 61, 39), true, 10)
   label("1. Open Kody Academy\n2. Go to Profile\n3. Tap Sync my widgets\n4. Choose Kody Widgets in Android Share", 15f, Color.rgb(76, 98, 82), false, 14)
   val button = Button(this@MainActivity).apply {
    text = "Refresh home-screen widgets"
    isAllCaps = false
    setTextColor(Color.WHITE)
    textSize = 16f
    typeface = Typeface.DEFAULT_BOLD
    background = GradientDrawable(GradientDrawable.Orientation.LEFT_RIGHT, intArrayOf(Color.rgb(122, 240, 62), Color.rgb(74, 190, 22))).apply { cornerRadius = 18.dp.toFloat() }
    setPadding(18.dp, 14.dp, 18.dp, 14.dp)
    setOnClickListener { Widgets.refreshAll(this@MainActivity); showStatus() }
   }
   addView(button, LinearLayout.LayoutParams(-1, 54.dp))
  }

  card(Color.rgb(233, 245, 228)) {
   label("Privacy note", 16f, Color.rgb(31, 61, 39), true, 8)
   label("Widgets receive only a lightweight study summary. The companion app never edits, clears, or resets your Kody Academy progress.", 14f, Color.rgb(79, 98, 83), false, 0)
  }

  setContentView(root)
  showStatus()
 }

 private fun showStatus() {
  val s = SyncData.read(this)
  if (s == null) {
   status.text = "Not connected yet"
   syncSummary.text = "Complete one sync from Kody Academy to populate your widgets."
  } else {
   status.text = "Connected · ${s.streak}-day streak · ${s.xp} XP"
   syncSummary.text = "Today: ${s.today}/${s.goal} lessons · Last sync: ${s.syncedAt}"
  }
 }

 private val Int.dp: Int get() = (this * resources.displayMetrics.density).toInt()
}
