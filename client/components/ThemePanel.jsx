import { useState, useEffect } from "react";

const themes = ["blue","cyan","green","orange","red","black"];

const ThemePanel = () => {

  const [activeTheme,setActiveTheme] = useState("green");

  useEffect(()=>{
    const saved = localStorage.getItem("theme") || "green";
    setActiveTheme(saved);
  },[]);

  const changeTheme = (theme)=>{
    document.body.className = theme;
    setActiveTheme(theme);
    localStorage.setItem("theme",theme);
  };

  return (

    <div className="theme-panel">

      {themes.map((t)=>(
        <div
          key={t}
          className={`theme-circle ${t} ${activeTheme===t ? "active":""}`}
          onClick={()=>changeTheme(t)}
        >
          {activeTheme===t && <span className="check">✔</span>}
        </div>
      ))}

    </div>

  );
};

export default ThemePanel;
