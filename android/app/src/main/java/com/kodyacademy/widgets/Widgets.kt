package com.kodyacademy.widgets

import android.app.PendingIntent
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
}
class WidgetProvider:BaseWidget()
class GoalProvider:BaseWidget()
class StreakProvider:BaseWidget()
class QuoteProvider:BaseWidget()
object Widgets {
 private val quotes=arrayOf(
  "Small steps, repeated daily, create remarkable progress.",
  "Consistency beats intensity. Show up again today.",
  "You do not need to be perfect. Just keep learning.",
  "Your future skills are built one session at a time.",
  "Every page you study brings your goal closer.",
  "Motivation begins the journey. Habits keep it moving.",
  "One focused lesson today is progress worth making.",
  "Be proud of your effort, then build on it tomorrow.",
  "You are closer than you were yesterday.",
  "Make time for the person you are becoming.",
  "A little progress is still progress.",
  "Study with purpose. Rest without guilt. Return tomorrow."
 )
 private fun openKody(ctx:Context):PendingIntent {
  val i=Intent(Intent.ACTION_VIEW,Uri.parse("https://alemorales9011.github.io/kody_academy/"))
  return PendingIntent.getActivity(ctx,1,i,PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
 }
 fun update(ctx:Context,m:AppWidgetManager,id:Int,cls:Class<*>){
  val s=SyncData.read(ctx)
  val layout=when(cls){WidgetProvider::class.java->R.layout.widget_calendar;GoalProvider::class.java->R.layout.widget_goal;StreakProvider::class.java->R.layout.widget_streak;else->R.layout.widget_quote}
  val v=RemoteViews(ctx.packageName,layout)
  when(cls){
   GoalProvider::class.java->{v.setTextViewText(R.id.value,if(s==null)"— / —" else "${s.today} / ${s.goal}");v.setTextViewText(R.id.caption,"Lessons today") ;v.setTextViewText(R.id.foot,if(s==null)"Sync in Kody Profile" else "Updated from Kody")}
   StreakProvider::class.java->{v.setTextViewText(R.id.value,if(s==null)"— days" else "${s.streak} days");v.setTextViewText(R.id.foot,if(s==null)"Sync from Kody Profile" else "Keep learning")}
   QuoteProvider::class.java->{val cal=Calendar.getInstance();v.setTextViewText(R.id.quote,quotes[cal.get(Calendar.DAY_OF_YEAR)%quotes.size])}
   WidgetProvider::class.java->{
    val cal=Calendar.getInstance();val month=SimpleDateFormat("MMMM yyyy",Locale.ENGLISH).format(cal.time)
    v.setTextViewText(R.id.month,month)
    val year=cal.get(Calendar.YEAR);val mth=cal.get(Calendar.MONTH)
    val monthStart=Calendar.getInstance().apply{set(year,mth,1,0,0,0)}
    val offset=monthStart.get(Calendar.DAY_OF_WEEK)-1
    val days=monthStart.getActualMaximum(Calendar.DAY_OF_MONTH)
    val active=s?.activeDays?:emptySet()
    v.setTextViewText(R.id.summary,"${active.count { it.startsWith(String.format(Locale.US,"%04d-%02d",year,mth+1)) }} study days")
    val prefix=String.format(Locale.US,"%04d-%02d",year,mth+1)
    for(i in 0..41){val n=i-offset+1;val cell=ctx.resources.getIdentifier("day_$i","id",ctx.packageName)
     if(n in 1..days){val date=String.format(Locale.US,"%s-%02d",prefix,n);val studied=active.contains(date); val today=n==cal.get(Calendar.DAY_OF_MONTH)
      v.setTextViewText(cell,n.toString());v.setInt(cell,"setBackgroundResource",if(studied)R.drawable.day_active else if(today)R.drawable.day_today else R.drawable.day_blank);v.setTextColor(cell,if(studied)Color.rgb(20,45,28) else Color.WHITE)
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
