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

/** Optional widget status centre; not shown during normal Share-to-sync. */
class MainActivity : Activity() {
 private lateinit var status: TextView
 override fun onCreate(savedInstanceState: Bundle?) {
  super.onCreate(savedInstanceState)
  window.statusBarColor = Color.rgb(20, 45, 27)
  window.navigationBarColor = Color.rgb(20, 45, 27)
  val container = ScrollView(this).apply { setBackgroundColor(Color.rgb(244, 255, 238)) }
  val col = LinearLayout(this).apply {
   orientation = LinearLayout.VERTICAL
   setPadding(28.dp, 56.dp, 28.dp, 28.dp)
  }
  container.addView(col)
  fun text(value: String, size: Float, bold: Boolean = false, foreground: Int = Color.rgb(29, 63, 36)): TextView {
   return TextView(this).apply {
    this.text = value; textSize = size; setTextColor(foreground)
    if (bold) typeface = Typeface.DEFAULT_BOLD
    setPadding(0, 0, 0, 17.dp)
    col.addView(this)
   }
  }
  text("KODY ACADEMY", 13f, true, Color.rgb(52, 145, 30))
  text("Your Widget Centre", 32f, true)
  text("Your study journey, right on your home screen.", 16f)
  status = text("Checking widget connection…", 18f, true)
  text("To update your widgets, open Kody Academy → Profile → Sync my widgets, then choose Kody Widgets in Android Share.", 15f)
  val button = Button(this).apply {
   this.text = "Refresh home-screen widgets"
   isAllCaps = false
   setTextColor(Color.rgb(26, 60, 24))
   background = GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, intArrayOf(Color.rgb(165, 248, 70), Color.rgb(91, 219, 18))).apply { cornerRadius = 18.dp.toFloat() }
   setOnClickListener { Widgets.refreshAll(this@MainActivity); showStatus() }
  }
  col.addView(button, LinearLayout.LayoutParams(-1, 55.dp))
  text("Widgets receive only a study summary. The companion never edits or resets your Kody Academy progress.", 13f, false, Color.rgb(93, 117, 98))
  setContentView(container)
  showStatus()
 }
 private fun showStatus() {
  val s = SyncData.read(this)
  status.text = if (s == null) "Not connected yet" else "Connected · ${s.xp} XP · ${s.streak}-day streak\nLast sync: ${s.syncedAt}"
 }
 private val Int.dp: Int get() = (this * resources.displayMetrics.density).toInt()
}
