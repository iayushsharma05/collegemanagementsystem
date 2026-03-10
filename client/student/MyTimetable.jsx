import React, { useEffect, useState } from "react";
import axios from "axios";
import API from "../src/api.js";

const days = [
  "Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"
];

const MyTimetable = () => {

  const [schedule,setSchedule] = useState([]);
  const [attendance,setAttendance] = useState([]);
  const [course,setCourse] = useState("");
  const [semester,setSemester] = useState("");
  const [loading,setLoading] = useState(true);
  const [currentTime,setCurrentTime] = useState(new Date());
  const [selectedDate,setSelectedDate] = useState(new Date());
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

  useEffect(()=>{ fetchData(); },[]);

  useEffect(()=>{

    const interval = setInterval(()=>{
      setCurrentTime(new Date());
    },60000);

    return ()=>clearInterval(interval);

  },[]);

  const fetchData = async()=>{

    try{

      setLoading(true);

      const timetableRes = await axios.get(
        `${API}/student/my-timetable`,
        {withCredentials:true}
      );

      const attendanceRes = await axios.get(
        `${API}/student/my-attendance`,
        {withCredentials:true}
      );

      setSchedule(timetableRes.data.schedule || []);
      setLeaves(timetableRes.data.leaves || []);
      setCourse(timetableRes.data.course);
      setSemester(timetableRes.data.semester);
      setAttendance(attendanceRes.data || []);

    }
    catch(error){
      console.error(error);
    }
    finally{
      setLoading(false);
    }

  };

  // ================= LEAVE CHECK =================

  const facultyOnLeave = (faculty,dateObj)=>{

    return leaves.some(l=>{

      if(l.userId?.uname !== faculty) return false;

      const from = new Date(l.fromDate);
      const to = new Date(l.toDate);

      from.setHours(0,0,0,0);
      to.setHours(23,59,59,999);

      return dateObj>=from && dateObj<=to;

    });

  };

  const studentOnLeave = (dateObj)=>{

    return leaves.some(l=>{

      if(l.role !== "student") return false;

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
      dayName===today.toLocaleDateString("en-US",{weekday:"long"})
    );

  };

  // ================= ATTENDANCE =================

  const getAttendanceStatus = (subject,time,dateObj)=>{

    const record = attendance.find(a=>{

      const attendanceDate = new Date(a.date);

      return (
        a.subject===subject &&
        a.time===time &&
        attendanceDate.toDateString()===dateObj.toDateString()
      );

    });

    return record ? record.status : null;

  };

  // ================= SLOTS =================

  const getAllTimeSlots = ()=>{

    const times = new Set();

    schedule.forEach(d=>{
      d.periods.forEach(p=>times.add(p.time));
    });

    return Array.from(times);

  };

  const getPeriod = (day,time)=>{

    const dayData = schedule.find(d=>d.day===day);

    return dayData?.periods.find(p=>p.time===time) || null;

  };

  const timeSlots = getAllTimeSlots();

  // ================= UI =================

  return(

    <div className="container mt-3">

      <div className="text-center mb-4">

        <h4 className="fw-bold">📅 My Timetable</h4>

        <p className="badge bg-success">
          {course} • Semester {semester}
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

      {loading && <p className="text-center">Loading...</p>}

      {/* MOBILE VIEW */}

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
                  const status = getAttendanceStatus(period.subject,period.time,dateObj);

                  return(

                    <div key={time} className={`border rounded p-2 mb-2 ${ongoing?"bg-warning":""}`}>

                      {studentOnLeave(dateObj) ? (

                        <span className="badge bg-danger">On Leave</span>

                      ) : facultyOnLeave(period.faculty,dateObj) ? (

                        <span className="badge bg-danger">No Class</span>

                      ) : (

                        <>
                          <div className="fw-bold">{period.subject}</div>
                          <div className="small text-danger">{period.faculty}</div>
                          <div>{period.roomNo}</div>
                          <div className="small text-muted">{period.time}</div>

                          {status ? (
                            <span className={`badge ${status==="Present"?"bg-success":"bg-danger"}`}>
                              {status==="Present"?"P":"A"}
                            </span>
                          ) : (
                            <div className="small">Not Marked</div>
                          )}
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

      {/* DESKTOP VIEW */}

      <div className="table-responsive d-none d-md-block">

        <table className="table table-bordered text-center align-middle">

          <thead>

            <tr>

              <th className="table-dark">Time</th>

              {weekDates.map((dateObj,index)=>{

                const dayName = days[dateObj.getDay()];
                const isToday = dateObj.toDateString()===today.toDateString();

                return(

                  <th key={index} className={isToday?"bg-primary text-white":"table-success"}>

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
                  const status = period && getAttendanceStatus(period.subject,period.time,dateObj);

                  return(

                    <td key={index} className={ongoing?"table-danger fw-bold":""}>

                      {period ? (

                        studentOnLeave(dateObj) ? (

                          <span className="badge bg-danger">On Leave</span>

                        ) : facultyOnLeave(period.faculty,dateObj) ? (

                          <span className="badge bg-danger">No Class</span>

                        ) : (

                          <>
                            <div>{period.subject}</div>
                            <div className="small text-danger">{period.faculty}</div>
                            <div>{period.roomNo}</div>

                            {status ? (
                              <div className={`badge ${status==="Present"?"bg-success":"bg-danger"}`}>
                                {status==="Present"?"P":"A"}
                              </div>
                            ) : (
                              <div className="small">Not Marked</div>
                            )}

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

export default MyTimetable;