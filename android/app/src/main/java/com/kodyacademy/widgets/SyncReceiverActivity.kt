package com.kodyacademy.widgets

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.widget.Toast

/** Receives a Kody snapshot without navigating users into the companion UI. */
class SyncReceiverActivity : Activity() {
 override fun onCreate(savedInstanceState: Bundle?) {
  super.onCreate(savedInstanceState)
  receive(intent)
  finish()
 }
 override fun onNewIntent(intent: Intent) {
  super.onNewIntent(intent)
  receive(intent)
  finish()
 }
 private fun receive(input: Intent?) {
  if (input?.action != Intent.ACTION_SEND || input.type != "text/plain") return
  try {
   val raw = input.getStringExtra(Intent.EXTRA_TEXT) ?: throw IllegalArgumentException("Missing Kody data")
   val snapshot = SyncData.parseShared(raw)
   SyncData.persist(this, snapshot)
   Widgets.refreshAll(this)
  } catch (e: Exception) {
   Toast.makeText(this, "Kody widget sync failed. Try again from Profile.", Toast.LENGTH_LONG).show()
  }
 }
}
