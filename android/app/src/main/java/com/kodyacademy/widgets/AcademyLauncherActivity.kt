package com.kodyacademy.widgets

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle

/** Single-install launcher: opens the hosted Kody PWA in the user's browser profile.
 * The same APK supplies the Android home-screen widgets and the silent Share receiver.
 * Uses the existing web origin to avoid creating another isolated progress database.
 */
class AcademyLauncherActivity : Activity() {
 override fun onCreate(savedInstanceState:Bundle?){
  super.onCreate(savedInstanceState)
  try{
   startActivity(Intent(Intent.ACTION_VIEW,Uri.parse("https://alemorales9011.github.io/kody_academy/")))
  }catch(e:Exception){
   startActivity(Intent(this,MainActivity::class.java))
  }
  finish()
 }
}
