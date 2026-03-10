import React, { useEffect, useState } from "react";
import axios from "axios";
import API from "../../src/api.js";

const days = [
  "Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"
];

const StaffTimetable = () => {

  const [schedule,setSchedule] = useState([]);
  const [course,setCourse] = useState("");
  const [loading,setLoading] = useState(true);
  const [selectedDate,setSelectedDate] = useState(new Date());
  const [currentTime,setCurrentTime] = useState(new Date());
  const [leaves,setLeaves] = useState([]);

  const today = new Date();

  // ================= DATE FORMAT =================

  const formatDate = (dateObj,full=false)=>{

    const options = full
      ? {weekday:"long",day:"2-digit",month:"short",year:"numeric"}
      : {day:"2-digit",month:"short"};

    return dateObj.toLocaleDateString("en-GB",options);

  };

  // ================= FETCH =================

  useEffect(()=>{
    fetchData();
  },[]);

  useEffect(()=>{
    const interval = setInterval(()=>{
      setCurrentTime(new Date());
    },60000);

    return ()=>clearInterval(interval);
  },[]);

  const fetchData = async()=>{

    try{

      setLoading(true);

      const res = await axios.get(
        `${API}/staff/my-timetable`,
        {withCredentials:true}
      );

      setSchedule(res.data.data || []);
      setCourse(res.data.course);
      setLeaves(res.data.leaves || []);

    }catch(error){
      console.log(error);
    }finally{
      setLoading(false);
    }

  };

  // ================= STAFF LEAVE CHECK =================

  const staffOnLeave = (dateObj)=>{

    return leaves.some(l=>{

      const from = new Date(l.fromDate);
      const to = new Date(l.toDate);

      from.setHours(0,0,0,0);
      to.setHours(23,59,59,999);

      return dateObj>=from && dateObj<=to;

    });

  };

  // ================= WEEK =================

  const getStartOfWeek = (date)=>{

    const newDate = new Date(date);
    const day = newDate.getDay();
    const diff = newDate.getDate() - day;

    return new Date(newDate.setDate(diff));

  };

  const startOfWeek = getStartOfWeek(selectedDate);

  const getWeekDates = ()=>{

    return Array.from({length:7}).map((_,i)=>{
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate()+i);
      return d;
    });

  };

  const weekDates = getWeekDates();

  const goToPreviousWeek = ()=>{
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate()-7);
    setSelectedDate(prev);
  };

  const goToNextWeek = ()=>{
    const next = new Date(selectedDate);
    next.setDate(next.getDate()+7);
    setSelectedDate(next);
  };

  const goToToday = ()=>{
    setSelectedDate(new Date());
  };

  // ================= TIME =================

  const toMinutes = (time)=>{
    const [h,m] = time.split(":").map(Number);
    return h*60 + m;
  };

  const isOngoing = (timeRange,dayName,dateObj)=>{

    const isToday = dateObj.toDateString()===today.toDateString();
    if(!isToday) return false;

    const [start,end] = timeRange.split(" - ");

    const now = currentTime.getHours()*60 + currentTime.getMinutes();

    return (
      now>=toMinutes(start) &&
      now<toMinutes(end) &&
      dayName === today.toLocaleDateString("en-US",{weekday:"long"})
    );

  };

  // ================= SLOTS =================

  const getAllTimeSlots = ()=>{

    const times = new Set();

    schedule.forEach((sem)=>{
      sem.schedule.forEach((d)=>{
        d.periods.forEach((p)=>times.add(p.time));
      });
    });

    return Array.from(times);

  };

  const getPeriod = (day,time)=>{

    for(let sem of schedule){

      const dayData = sem.schedule.find(d=>d.day===day);

      if(dayData){

        const period = dayData.periods.find(p=>p.time===time);

        if(period) return period;

      }

    }

    return null;

  };

  const timeSlots = getAllTimeSlots();

  // ================= UI =================

  return(

    <div className="container mt-3">

      <div className="text-center mb-4">

        <h4 className="fw-bold">📅 My Teaching Timetable</h4>

        <p className="badge bg-success">
          {course}
        </p>

        <div className="d-flex justify-content-center gap-2 mt-3">

          <button className="btn btn-outline-primary btn-sm" onClick={goToPreviousWeek}>◀</button>

          <button className="btn btn-primary btn-sm" onClick={goToToday}>Today</button>

          <button className="btn btn-outline-primary btn-sm" onClick={goToNextWeek}>▶</button>

        </div>

        <div className="mt-2 fw-bold">
          Week of {formatDate(startOfWeek,true)}
        </div>

      </div>

      {loading && <p className="text-center">Loading timetable...</p>}

      {/* MOBILE */}

      <div className="d-md-none">

        {!loading && weekDates.map((dateObj,index)=>{

          const dayName = days[dateObj.getDay()];

          return(

            <div key={index} className="card mb-3 shadow-sm">

              <div className="card-header bg-primary text-white">

                {formatDate(dateObj,true)}

              </div>

              <div className="card-body">

                {timeSlots.map(time=>{

                  const period = getPeriod(dayName,time);
                  if(!period) return null;

                  const ongoing = isOngoing(period.time,dayName,dateObj);

                  return(

                    <div key={time} className={`border rounded p-2 mb-2 ${ongoing?"bg-warning":""}`}>

                      {staffOnLeave(dateObj) ? (

                        <span className="badge bg-danger">On Leave</span>

                      ) : (

                        <>
                          <div className="fw-bold">{period.subject}</div>
                          <div>{period.roomNo}</div>
                          <div className="small text-muted">{period.time}</div>
                        </>

                      )}

                    </div>

                  );

                })}

              </div>

            </div>

          );

        })}

      </div>

      {/* DESKTOP */}

      <div className="table-responsive d-none d-md-block">

        <table className="table table-bordered text-center align-middle">

          <thead>

            <tr>

              <th className="table-dark">Time</th>

              {weekDates.map((dateObj,index)=>{

                const dayName = days[dateObj.getDay()];
                const isToday = dateObj.toDateString()===today.toDateString();

                return(

                  <th key={index} className={isToday?"bg-success text-white":"table-primary"}>

                    {dayName}

                    <div className="small fw-semibold">
                      {formatDate(dateObj)}
                    </div>

                  </th>

                );

              })}

            </tr>

          </thead>

          <tbody>

            {timeSlots.map(time=>(

              <tr key={time}>

                <th>{time}</th>

                {weekDates.map((dateObj,index)=>{

                  const dayName = days[dateObj.getDay()];
                  const period = getPeriod(dayName,time);
                  const ongoing = period && isOngoing(period.time,dayName,dateObj);

                  return(

                    <td key={index} className={ongoing?"table-danger fw-bold":""}>

                      {period ? (

                        staffOnLeave(dateObj) ? (

                          <span className="badge bg-danger">On Leave</span>

                        ) : (

                          <>
                            <div>{period.subject}</div>
                            <div>{period.roomNo}</div>
                          </>

                        )

                      ) : "—"}

                    </td>

                  );

                })}

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>

  );

};

export default StaffTimetable;