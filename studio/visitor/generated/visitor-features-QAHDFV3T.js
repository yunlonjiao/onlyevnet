// @ts-nocheck
function r(e){if(e.eventStatusMode==="manual")return["upcoming","live","ended"].includes(e.eventStatus)?e.eventStatus:"upcoming";let t=Date.now(),i=Date.parse(e.eventStartDateTime||""),n=Date.parse(e.eventEndDateTime||"");return Number.isFinite(n)&&t>n?"ended":Number.isFinite(i)&&t>=i&&(!Number.isFinite(n)||t<=n)?"live":"upcoming"}export{r as a};
