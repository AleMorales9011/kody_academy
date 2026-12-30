package com.kodyacademy.widgets

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.widget.RemoteViews
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

open class BaseWidget:AppWidgetProvider(){
 override fun onUpdate(context:Context, manager:AppWidgetManager, appWidgetIds:IntArray){for(id in appWidgetIds)Widgets.update(context,manager,id,javaClass)}
 override fun onReceive(context:Context,intent:Intent){
  super.onReceive(context,intent)
  if(intent.action=="com.kodyacademy.widgets.CHANGE_MONTH" && this is WidgetProvider){
   val id=intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,-1)
   if(id<0)return
   val step=intent.getIntExtra("monthStep",0).coerceIn(-1,1)
   val prefs=context.getSharedPreferences("kody_widget_calendar",Context.MODE_PRIVATE)
   val current=prefs.getInt("month_$id",0).coerceIn(-24,24)
   prefs.edit().putInt("month_$id",(current+step).coerceIn(-24,24)).apply()
   Widgets.update(context,AppWidgetManager.getInstance(context),id,WidgetProvider::class.java)
  }
 }
}
class WidgetProvider:BaseWidget()
class GoalProvider:BaseWidget()
class StreakProvider:BaseWidget()
class QuoteProvider:BaseWidget()
object Widgets {
 private val quotes=arrayOf(
  "Discipline is the bridge between the life you have and the life you are building.",
  "One focused hour can change the direction of a year.",
  "You are not behind. You are building skill with every session.",
  "Your future self is relying on the work you do today.",
  "Focus on your next small step. Momentum follows action.",
  "The difficult chapter is where your confidence begins to grow.",
  "Consistency is a superpower you can practise daily.",
  "Your progress is the sum of all the times you showed up.",
  "Study with purpose. Rest without guilt. Return tomorrow.",
  "Quiet effort today becomes visible capability tomorrow.",
  "Learning is an investment in the freedom to choose.",
  "Big goals are reached one session at a time."
 )
 private fun openKody(ctx:Context):PendingIntent {
  val i=Intent(Intent.ACTION_VIEW,Uri.parse("https://alemorales9011.github.io/kody_academy/"))
  return PendingIntent.getActivity(ctx,1,i,PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
 }
 private fun monthNav(ctx:Context,id:Int,step:Int):PendingIntent{
  val action=Intent(ctx,WidgetProvider::class.java).apply{this.action="com.kodyacademy.widgets.CHANGE_MONTH";putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,id);putExtra("monthStep",step)}
  return PendingIntent.getBroadcast(ctx,id*2+(if(step>0)1 else 0),action,PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
 }
 fun update(ctx:Context,m:AppWidgetManager,id:Int,cls:Class<*>){
  val s=SyncData.read(ctx)
  val layout=when(cls){WidgetProvider::class.java->R.layout.widget_calendar;GoalProvider::class.java->R.layout.widget_goal;StreakProvider::class.java->R.layout.widget_streak;else->R.layout.widget_quote}
  val v=RemoteViews(ctx.packageName,layout)
  when(cls){
   GoalProvider::class.java->{v.setTextViewText(R.id.value,if(s==null)"— / —" else "${s.focusToday} / ${s.focusGoal}");v.setTextViewText(R.id.caption,"Focus minutes") ;v.setTextViewText(R.id.foot,if(s==null)"Sync in Kody Profile" else "Coding minutes")}
   StreakProvider::class.java->{v.setTextViewText(R.id.value,if(s==null)"— days" else "${s.streak} days");v.setTextViewText(R.id.foot,if(s==null)"Sync from Kody Profile" else "Keep learning")}
   QuoteProvider::class.java->{val cal=Calendar.getInstance();v.setTextViewText(R.id.quote,quotes[cal.get(Calendar.DAY_OF_YEAR)%quotes.size])}
   WidgetProvider::class.java->{
    val now=Calendar.getInstance();val cal=Calendar.getInstance().apply{add(Calendar.MONTH,ctx.getSharedPreferences("kody_widget_calendar",Context.MODE_PRIVATE).getInt("month_$id",0).coerceIn(-24,24))};val month=SimpleDateFormat("MMMM",Locale.ENGLISH).format(cal.time)
    v.setTextViewText(R.id.month,month)
    v.setOnClickPendingIntent(R.id.month_prev,monthNav(ctx,id,-1))
    v.setOnClickPendingIntent(R.id.month_next,monthNav(ctx,id,1))
    val year=cal.get(Calendar.YEAR);val mth=cal.get(Calendar.MONTH)
    val monthStart=Calendar.getInstance().apply{set(year,mth,1,0,0,0)}
    val offset=monthStart.get(Calendar.DAY_OF_WEEK)-1
    val days=monthStart.getActualMaximum(Calendar.DAY_OF_MONTH)
    val active=s?.activeDays?:emptySet()
    v.setTextViewText(R.id.summary,"${active.count { it.startsWith(String.format(Locale.US,"%04d-%02d",year,mth+1)) }} study days")
    val prefix=String.format(Locale.US,"%04d-%02d",year,mth+1)
    for(i in 0..41){val n=i-offset+1;val cell=ctx.resources.getIdentifier("day_$i","id",ctx.packageName)
     if(n in 1..days){val date=String.format(Locale.US,"%s-%02d",prefix,n);val studied=active.contains(date); val today=n==now.get(Calendar.DAY_OF_MONTH)&&year==now.get(Calendar.YEAR)&&mth==now.get(Calendar.MONTH)
      v.setTextViewText(cell,n.toString());v.setInt(cell,"setBackgroundResource",if(studied)R.drawable.day_active else if(today)R.drawable.day_today else R.drawable.day_blank);v.setTextColor(cell,Color.WHITE)
     }else{v.setTextViewText(cell,"");v.setInt(cell,"setBackgroundResource",android.R.color.transparent)}
    }
   }
  }
  v.setOnClickPendingIntent(if(cls==WidgetProvider::class.java)R.id.month else R.id.brand,openKody(ctx))
  m.updateAppWidget(id,v)
 }
 fun refreshAll(ctx:Context){val m=AppWidgetManager.getInstance(ctx)
  for(c in arrayOf(WidgetProvider::class.java,GoalProvider::class.java,StreakProvider::class.java,QuoteProvider::class.java)){
   val ids=m.getAppWidgetIds(ComponentName(ctx,c)); for(id in ids)update(ctx,m,id,c)
  }
 }
}
