package com.kodyacademy.widgets

import android.content.Context
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.TimeZone

data class Snapshot(val xp:Int,val streak:Int,val today:Int,val goal:Int,val activeDays:Set<String>,val dayCounts:Map<String,Int>,val syncedAt:String,val focusToday:Int=0,val focusGoal:Int=30){
 fun json():JSONObject=JSONObject().apply{
  put("format","kody-widgets-v1");put("focusToday",focusToday);put("focusGoal",focusGoal);put("xp",xp);put("streak",streak);put("today",today);put("goal",goal);put("syncedAt",syncedAt)
  val days=JSONObject();dayCounts.forEach{(k,v)->days.put(k,v)};put("dayCounts",days)
  val active=org.json.JSONArray();activeDays.forEach{active.put(it)};put("activeDays",active)
 }
}
object SyncData {
 private fun day(ts:Long):String=SimpleDateFormat("yyyy-MM-dd",Locale.US).format(Date(ts))
 private fun now():String=SimpleDateFormat("yyyy-MM-dd HH:mm",Locale.US).format(Date())
 fun parseShared(text:String):Snapshot {
  require(text.length<120_000){"Snapshot too large"}
  val obj=JSONObject(text.trim().removePrefix("KODY_WIDGETS_SYNC:"))
  require(obj.optString("format")=="kody-widgets-v1"){"Not a Kody widget snapshot"}
  return fromSnapshot(obj)
 }
 private fun fromSnapshot(j:JSONObject):Snapshot {
  val counts=mutableMapOf<String,Int>();val days=j.optJSONObject("dayCounts")?:JSONObject()
  for(k in days.keys()){if(k.matches(Regex("\\d{4}-\\d{2}-\\d{2}")))counts[k]=days.optInt(k,0).coerceIn(0,1000)}
  val a=j.optJSONArray("activeDays");val active=mutableSetOf<String>()
  if(a!=null)for(i in 0 until a.length()){val d=a.optString(i);if(d.matches(Regex("\\d{4}-\\d{2}-\\d{2}")))active.add(d)}
  return Snapshot(j.optInt("xp").coerceIn(0,100000000),j.optInt("streak").coerceIn(0,10000),j.optInt("today").coerceIn(0,100),j.optInt("goal",1).let {if(it==3||it==5)it else 1},active,counts,j.optString("syncedAt",now()),j.optInt("focusToday",0).coerceIn(0,10000),j.optInt("focusGoal",30).let{if(it==60)60 else 30})
 }
 fun fromBackup(j:JSONObject):Snapshot {
  val p=if(j.has("progress"))j.getJSONObject("progress") else j
  val counts=mutableMapOf<String,Int>()
  fun append(obj:JSONObject?){if(obj==null)return;for(k in obj.keys()){val stamp=obj.optLong(k);if(stamp>1000000000000L){val d=day(stamp);counts[d]=(counts[d]?:0)+1}}}
  append(p.optJSONObject("completed")); append(p.optJSONObject("sdet")?.optJSONObject("completed"))
  val track=p.optJSONObject("track")
  val rawMap=p.optJSONObject("dayMap")
  val active=mutableSetOf<String>();if(rawMap!=null)for(k in rawMap.keys())if(rawMap.optInt(k)>0)active.add(k)
  active.addAll(counts.keys)
  val target=track?.optInt("goalMode",1)?:1
  val today=counts[day(System.currentTimeMillis())]?:0
  val hist=track?.optJSONObject("goalHistory")
  var streak=0;val cal=Calendar.getInstance();val todayKey=day(cal.timeInMillis)
  if((counts[todayKey]?:0)<(hist?.optInt(todayKey,1)?:1))cal.add(Calendar.DAY_OF_YEAR,-1)
  while(streak<3650){val d=day(cal.timeInMillis);val goal=hist?.optInt(d,1)?:1;if((counts[d]?:0)<goal)break;streak++;cal.add(Calendar.DAY_OF_YEAR,-1)}
  return Snapshot(p.optInt("xp"),streak,today,target,active,counts,now())
 }
 fun persist(ctx:Context,s:Snapshot){ctx.getSharedPreferences("kody_widgets",Context.MODE_PRIVATE).edit().putString("snapshot",s.json().toString()).apply()}
 fun read(ctx:Context):Snapshot? { return try { val raw=ctx.getSharedPreferences("kody_widgets",Context.MODE_PRIVATE).getString("snapshot",null) ?: return null; fromSnapshot(JSONObject(raw)) } catch(e:Exception){null} }
}
