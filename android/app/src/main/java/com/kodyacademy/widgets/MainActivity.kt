package com.kodyacademy.widgets

import android.app.Activity
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.view.Gravity
import android.widget.Button
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView

/** Branded fallback dashboard; share-to-sync is silent and never opens this screen. */
class MainActivity : Activity() {
 private lateinit var status: TextView
 private lateinit var statistics: TextView
 private val ink=Color.rgb(31,63,38)
 private val muted=Color.rgb(91,117,93)
 private val green=Color.rgb(74,206,20)
 private fun dp(n:Int)=(n*resources.displayMetrics.density).toInt()
 private fun panel(color:Int,stroke:Int=Color.rgb(218,239,210),radius:Int=24):GradientDrawable = GradientDrawable().apply{
  setColor(color);cornerRadius=dp(radius).toFloat();setStroke(dp(1),stroke)
 }
 private fun label(value:String,size:Float,bold:Boolean=false,color:Int=ink):TextView=TextView(this).apply{
  text=value;textSize=size;setTextColor(color);if(bold)typeface=Typeface.DEFAULT_BOLD
 }
 override fun onCreate(savedInstanceState:Bundle?){super.onCreate(savedInstanceState)
  window.statusBarColor=Color.rgb(246,255,242);window.navigationBarColor=Color.rgb(246,255,242)
  window.decorView.systemUiVisibility=android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR or android.view.View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
  val scroller=ScrollView(this).apply{setBackgroundColor(Color.rgb(246,255,242));setFillViewport(true)}
  val col=LinearLayout(this).apply{orientation=LinearLayout.VERTICAL;setPadding(dp(22),dp(32),dp(22),dp(28))}
  scroller.addView(col)
  val header=LinearLayout(this).apply{orientation=LinearLayout.HORIZONTAL;gravity=Gravity.CENTER_VERTICAL}
  header.addView(ImageView(this).apply{setImageResource(R.mipmap.ic_launcher);scaleType=ImageView.ScaleType.FIT_CENTER},LinearLayout.LayoutParams(dp(84),dp(84)))
  val title=LinearLayout(this).apply{orientation=LinearLayout.VERTICAL;setPadding(dp(12),0,0,0)}
  title.addView(label("KODY ACADEMY",12f,true,Color.rgb(44,151,26)))
  title.addView(label("Widget Centre",25f,true))
  header.addView(title)
  col.addView(header)
  col.addView(label("Your progress, on your home screen.",16f,false,muted).apply{setPadding(0,dp(14),0,dp(22))})
  val card=LinearLayout(this).apply{orientation=LinearLayout.VERTICAL;setPadding(dp(21),dp(22),dp(21),dp(21));background=panel(Color.WHITE)}
  status=label("Checking connection…",20f,true)
  statistics=label("",15f,false,muted).apply{setPadding(0,dp(12),0,0)}
  card.addView(label("LIVE WIDGET STATUS",11f,true,Color.rgb(53,150,30)))
  card.addView(status);card.addView(statistics)
  col.addView(card)
  val button=Button(this).apply{
   text="Refresh home-screen widgets";isAllCaps=false;setTextColor(ink);textSize=16f;typeface=Typeface.DEFAULT_BOLD
   background=GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM,intArrayOf(Color.rgb(166,255,100),green)).apply{cornerRadius=dp(18).toFloat()}
   setOnClickListener{Widgets.refreshAll(this@MainActivity);refresh();android.widget.Toast.makeText(this@MainActivity,"Widget refresh requested",android.widget.Toast.LENGTH_SHORT).show()}
  }
  col.addView(button,LinearLayout.LayoutParams(-1,dp(58)).apply{topMargin=dp(24)})
  val help=LinearLayout(this).apply{orientation=LinearLayout.VERTICAL;setPadding(dp(20),dp(20),dp(20),dp(20));background=panel(Color.rgb(233,255,223),Color.rgb(202,238,187))}
  help.addView(label("HOW TO UPDATE",12f,true,Color.rgb(47,135,28)))
  help.addView(label("1. Finish a Kody lesson or open Profile.\n2. Tap Update widgets.\n3. Choose Kody Widgets in Android Share.",15f,false,ink).apply{setLineSpacing(dp(5).toFloat(),1.0f);setPadding(0,dp(13),0,0)})
  col.addView(help,LinearLayout.LayoutParams(-1,-2).apply{topMargin=dp(20)})
  col.addView(label("Your study data stays on your device. Kody Widgets only receives a progress summary when you explicitly share it.",12f,false,muted).apply{setLineSpacing(dp(3).toFloat(),1.0f);setPadding(0,dp(18),0,0)})
  setContentView(scroller);refresh()
 }
 override fun onResume(){super.onResume();if(::status.isInitialized)refresh()}
 private fun refresh(){val s=SyncData.read(this)
  status.text=if(s==null)"Not connected yet" else "Connected to Kody"
  status.setTextColor(if(s==null)Color.rgb(133,111,48) else Color.rgb(39,145,31))
  statistics.text=if(s==null)"Open Kody Academy and share progress to set up your widgets." else "${s.focusToday} / ${s.focusGoal} focus minutes today\n${s.today} lessons · ${s.streak}-day lesson streak\n${s.xp} XP earned\nLast sync: ${s.syncedAt}"
 }
}
