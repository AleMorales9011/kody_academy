package com.kodyacademy.widgets

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.graphics.Color
import android.graphics.Typeface
import org.json.JSONObject

class MainActivity : Activity() {
 private lateinit var status: TextView
 override fun onCreate(savedInstanceState: Bundle?) {
  super.onCreate(savedInstanceState)
  val screen=ScrollView(this)
  val col=LinearLayout(this).apply{orientation=LinearLayout.VERTICAL;setPadding(36,42,36,36);setBackgroundColor(Color.rgb(246,255,241))}
  screen.addView(col)
  fun line(text:String,size:Float=16f,bold:Boolean=false):TextView { val t=TextView(this).apply { this.text=text; textSize=size; setTextColor(Color.rgb(27,57,38)); if(bold) typeface=Typeface.DEFAULT_BOLD;setPadding(0,0,0,26) };col.addView(t);return t }
  fun button(label:String,fn:()->Unit){ val b=Button(this).apply{text=label;setOnClickListener{fn()}};col.addView(b) }
  line("Kody Academy Widgets",27f,true)
  line("Native Android calendar, goal, streak and QA insight widgets. Progress comes from the PWA via Share, not from Chrome storage.")
  status=line("No sync yet.",17f,true)
  button("OPEN KODY ACADEMY"){startActivity(Intent(Intent.ACTION_VIEW,Uri.parse("https://alemorales9011.github.io/kody_academy/")))}
  button("IMPORT KODY BACKUP JSON"){ startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT).apply {addCategory(Intent.CATEGORY_OPENABLE);type="application/json";putExtra(Intent.EXTRA_MIME_TYPES,arrayOf("application/json","text/plain"))},55) }
  button("REFRESH MY WIDGETS"){Widgets.refreshAll(this); refreshText()}
  line("One-tap sync: open Kody → Profile → Sync Android widgets → select Kody Widgets from the Android Share menu.",15f)
  line("Widgets update on each sync and periodically; changes made in Chrome are not automatic until shared.",14f)
  setContentView(screen)
  handleIntent(intent)
  refreshText()
 }
 override fun onNewIntent(intent:Intent) {super.onNewIntent(intent);setIntent(intent);handleIntent(intent)}
 @Deprecated("Uses compatibility document picker API")
 override fun onActivityResult(requestCode:Int,resultCode:Int,data:Intent?) {
  super.onActivityResult(requestCode,resultCode,data)
  if(requestCode==55 && resultCode==RESULT_OK) try{
   val text=contentResolver.openInputStream(data?.data?:return)?.bufferedReader()?.use { it.readText() } ?:return
   val state=SyncData.fromBackup(JSONObject(text))
   SyncData.persist(this,state);Widgets.refreshAll(this);refreshText()
  }catch(e:Exception){status.text="Import failed: ${e.message}"}
 }
 private fun handleIntent(i:Intent?) {
  if(i?.action!=Intent.ACTION_SEND)return
  try{
   val received=i.getStringExtra(Intent.EXTRA_TEXT) ?: return
   val state=SyncData.parseShared(received)
   SyncData.persist(this,state);Widgets.refreshAll(this)
   status.text="Widgets synchronized successfully."
  }catch(e:Exception){status.text="Sync not accepted: ${e.message}"}
 }
 private fun refreshText(){val state=SyncData.read(this);status.text=if(state==null)"No Kody snapshot yet. Use Sync Android widgets from Profile." else "Synced: ${state.syncedAt} • ${state.xp} XP • ${state.streak} day streak • ${state.today}/${state.goal} lessons today"}
}
