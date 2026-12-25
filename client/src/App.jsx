import { useEffect, useMemo, useState } from "react";
import { Routes, Route, Link, NavLink, useNavigate, useParams } from "react-router-dom";
import { CalendarDays, MapPin, Clock3, ArrowUpRight, Ticket, Search, Menu, X, Sparkles, Users, ShieldCheck, Plus, Pencil, Trash2, LogOut, LayoutDashboard, ChevronRight } from "lucide-react";
import { api } from "./api";

const moneyFree = (n) => `${n} spots`;
function useAuth() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("eventease_user") || "null"));
  const login = (data) => { localStorage.setItem("eventease_token", data.token); localStorage.setItem("eventease_user", JSON.stringify(data.user)); setUser(data.user); };
  const logout = () => { localStorage.removeItem("eventease_token"); localStorage.removeItem("eventease_user"); setUser(null); };
  return { user, login, logout };
}
function Header({ user, logout }) {
  const [open, setOpen] = useState(false);
  return <header className="header"><div className="nav wrap">
    <Link to="/" className="brand"><span className="brand-mark"><Sparkles size={19}/></span>event<span>ease</span></Link>
    <button className="mobile-toggle" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X/> : <Menu/>}</button>
    <nav className={open ? "nav-links show" : "nav-links"}>
      <NavLink to="/" onClick={() => setOpen(false)}>Discover</NavLink>
      {user && <NavLink to="/my-registrations" onClick={() => setOpen(false)}>My registrations</NavLink>}
      {user?.role === "admin" && <NavLink to="/admin" onClick={() => setOpen(false)}>Admin</NavLink>}
      {user ? <button className="nav-user" onClick={logout}><span className="avatar">{user.name?.[0]?.toUpperCase()}</span><span>{user.name.split(" ")[0]}</span><LogOut size={15}/></button> : <Link className="btn btn-small btn-dark" to="/login" onClick={() => setOpen(false)}>Sign in <ArrowUpRight size={15}/></Link>}
    </nav>
  </div></header>;
}
function Footer() { return <footer className="footer"><div className="wrap footer-inner"><Link to="/" className="brand"><span className="brand-mark"><Sparkles size={17}/></span>event<span>ease</span></Link><span>Make every moment an experience.</span><span>© {new Date().getFullYear()} EventEase</span></div></footer>; }
function EventCard({ event }) {
  const date = new Date(event.date);
  return <article className="event-card">
    <Link to={`/events/${event._id}`} className="event-image" style={{backgroundImage:`url("${event.image || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900"}")`}}>
      <span className="category-pill">{event.category}</span><span className="image-arrow"><ArrowUpRight size={19}/></span>
    </Link>
    <div className="event-info"><div className="date-line"><CalendarDays size={14}/>{date.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}</div>
      <Link to={`/events/${event._id}`}><h3>{event.title}</h3></Link>
      <p>{event.description}</p>
      <div className="event-meta"><span><MapPin size={14}/>{event.venue}</span><span><Users size={14}/>{moneyFree(Math.max(0,event.capacity-(event.registeredCount||0)))}</span></div>
      <Link className="card-link" to={`/events/${event._id}`}>Explore event <ArrowUpRight size={16}/></Link>
    </div>
  </article>;
}
function Home() {
  const [events,setEvents] = useState([]), [query,setQuery] = useState(""), [category,setCategory] = useState("All"), [loading,setLoading] = useState(true), [error,setError] = useState("");
  useEffect(() => { api("/events").then(setEvents).catch(e=>setError(e.message)).finally(()=>setLoading(false)); }, []);
  const categories = ["All",...new Set(events.map(e=>e.category).filter(Boolean))];
  const filtered = useMemo(()=>events.filter(e=>(category==="All"||e.category===category)&&`${e.title} ${e.venue} ${e.description}`.toLowerCase().includes(query.toLowerCase())),[events,category,query]);
  return <><main>
    <section className="hero"><div className="hero-glow glow-one"/><div className="hero-glow glow-two"/><div className="wrap hero-content">
      <div className="eyebrow"><span className="pulse"/> YOUR NEXT GREAT EXPERIENCE STARTS HERE</div>
      <h1>Moments worth<br/><em>showing up for.</em></h1>
      <p className="hero-copy">Discover experiences, meet your people, and make memories. Your next favourite event is just around the corner.</p>
      <div className="hero-actions"><a href="#events" className="btn btn-primary">Explore events <ArrowUpRight size={17}/></a><span className="hero-note"><ShieldCheck size={16}/> Simple. Secure. Seamless.</span></div>
      <div className="hero-stats"><div><strong>{events.length.toString().padStart(2,"0")}+</strong><span>Curated events</span></div><div><strong>1 place</strong><span>For every experience</span></div><div><strong>Easy</strong><span>Online registration</span></div></div>
    </div><div className="hero-orbit orbit-a"/><div className="hero-orbit orbit-b"/><div className="hero-side-label">DISCOVER · CONNECT · EXPERIENCE</div></section>
    <section className="section wrap" id="events"><div className="section-top"><div><div className="eyebrow dark-eyebrow">THE LINEUP</div><h2>Find your <em>thing.</em></h2><p className="section-sub">A little inspiration for your calendar.</p></div><div className="event-count"><strong>{filtered.length.toString().padStart(2,"0")}</strong><span>events to explore</span></div></div>
      <div className="filters"><div className="searchbox"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search events or venues..."/></div><div className="category-filters">{categories.map(c=><button key={c} className={category===c?"filter active":"filter"} onClick={()=>setCategory(c)}>{c}</button>)}</div></div>
      {loading ? <div className="empty-state">Loading experiences...</div> : error ? <div className="empty-state"><strong>Could not load events.</strong><br/>{error}<br/>Check that the backend and MongoDB are running.</div> : filtered.length ? <div className="event-grid">{filtered.map(e=><EventCard key={e._id} event={e}/>)}</div> : <div className="empty-state">No events match your search. Try another keyword.</div>}
    </section>
    <section className="bottom-cta"><div className="wrap cta-inner"><div><div className="eyebrow">MADE FOR MOMENTS</div><h2>Your calendar called.<br/><em>It wants more stories.</em></h2></div><Link to="/register" className="btn btn-primary">Join EventEase <ArrowUpRight size={17}/></Link></div></section>
  </main></>;
}
function AuthPage({ mode, onAuth }) {
  const nav=useNavigate(), [form,setForm]=useState({name:"",email:"",password:""}), [error,setError]=useState(""), [busy,setBusy]=useState(false);
  const register=mode==="register";
  const submit=async e=>{e.preventDefault();setBusy(true);setError("");try{const data=await api(`/auth/${register?"register":"login"}`,{method:"POST",body:JSON.stringify(form)});onAuth(data);nav("/");}catch(err){setError(err.message);}finally{setBusy(false);}};
  return <main className="auth-page"><div className="auth-art"><div className="auth-art-inner"><span className="brand-mark"><Sparkles/></span><div className="eyebrow">YOUR PEOPLE. YOUR PLANS.</div><h1>Good things<br/>happen when<br/><em>we get together.</em></h1><p>Find experiences that bring your world to life.</p><div className="auth-decoration">E</div></div></div><div className="auth-panel"><form className="auth-form" onSubmit={submit}><div className="eyebrow dark-eyebrow">{register?"CREATE YOUR ACCOUNT":"WELCOME BACK"}</div><h2>{register?"Join the experience.":"Let's get you back."}</h2><p>{register?"Create an account and start finding your next favourite event.":"Sign in to manage your registrations and discover what's next."}</p>
    {register&&<label>Full name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your name"/></label>}
    <label>Email address<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></label>
    <label>Password<input required minLength="6" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 6 characters"/></label>
    {error&&<div className="form-error">{error}</div>}<button disabled={busy} className="btn btn-dark submit-btn">{busy?"Please wait...":register?"Create account":"Sign in"} <ArrowUpRight size={17}/></button>
    <div className="auth-switch">{register?"Already have an account?":"New to EventEase?"} <Link to={register?"/login":"/register"}>{register?"Sign in":"Create account"}</Link></div>
  </form></div></main>;
}
function EventDetails({ user }) {
  const {id}=useParams(), nav=useNavigate(), [event,setEvent]=useState(null), [error,setError]=useState(""), [message,setMessage]=useState(""), [busy,setBusy]=useState(false);
  useEffect(()=>{api(`/events/${id}`).then(setEvent).catch(e=>setError(e.message));},[id]);
  const register=async()=>{if(!user){nav("/login");return;}setBusy(true);setMessage("");try{const result=await api(`/registrations/${id}`,{method:"POST"});setMessage(result.message);setEvent({...event,registeredCount:(event.registeredCount||0)+1});}catch(e){setMessage(e.message);}finally{setBusy(false);}};
  if(error)return <main className="wrap page-pad"><div className="empty-state">{error}</div></main>;
  if(!event)return <main className="wrap page-pad">Loading event...</main>;
  const date=new Date(event.date);
  return <main className="wrap page-pad"><Link to="/" className="back-link">← Back to events</Link><div className="detail-layout"><div><div className="detail-image" style={{backgroundImage:`url("${event.image}")`}}/><div className="detail-copy"><span className="category-pill light-pill">{event.category}</span><h1>{event.title}</h1><p>{event.description}</p><div className="detail-facts"><span><CalendarDays/>{date.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"})}</span><span><Clock3/>{event.time}</span><span><MapPin/>{event.venue}</span></div></div></div><aside className="booking-card"><div className="eyebrow dark-eyebrow">SAVE YOUR SPOT</div><h3>Be part of it.</h3><p>Register online and keep your event details handy.</p><div className="booking-stat"><span>Available spaces</span><strong>{Math.max(0,event.capacity-(event.registeredCount||0))}</strong></div>{message&&<div className={message.includes("successfully")?"form-success":"form-error"}>{message}</div>}<button disabled={busy||event.registeredCount>=event.capacity} onClick={register} className="btn btn-primary full-btn">{busy?"Registering...":user?"Register for free":"Sign in to register"} <ArrowUpRight size={17}/></button><small><ShieldCheck size={14}/> No payment required</small></aside></div></main>;
}
function MyRegistrations({user}) {
  const [items,setItems]=useState([]),[error,setError]=useState("");
  useEffect(()=>{api("/registrations/mine").then(setItems).catch(e=>setError(e.message));},[]);
  return <main className="wrap page-pad"><div className="eyebrow dark-eyebrow">YOUR EVENT DIARY</div><h1 className="page-title">My <em>registrations.</em></h1><p className="section-sub">All the experiences you've signed up for, in one place.</p>{error?<div className="empty-state">{error}</div>:items.length?<div className="event-grid registration-grid">{items.filter(i=>i.event).map(i=><EventCard key={i._id} event={i.event}/>)}</div>:<div className="empty-state"><Ticket size={30}/><h3>No registrations yet</h3><p>Find an event you love and save your spot.</p><Link className="btn btn-dark" to="/">Explore events <ArrowUpRight size={16}/></Link></div>}</main>;
}
const blank={title:"",category:"Technology",description:"",date:"",time:"10:00 AM",venue:"",image:"",capacity:100};
function Admin({user}) {
  const [events,setEvents]=useState([]),[form,setForm]=useState(blank),[editing,setEditing]=useState(null),[error,setError]=useState(""),[notice,setNotice]=useState(""),[attendees,setAttendees]=useState(null);
  const load=()=>api("/events").then(setEvents).catch(e=>setError(e.message));
  useEffect(()=>{load();},[]);
  const save=async e=>{e.preventDefault();setError("");setNotice("");try{await api(editing?`/events/${editing}`:"/events",{method:editing?"PUT":"POST",body:JSON.stringify(form)});setNotice(editing?"Event updated.":"Event created.");setForm(blank);setEditing(null);load();}catch(e){setError(e.message);}};
  const edit=ev=>{setEditing(ev._id);setForm({...ev,date:new Date(ev.date).toISOString().slice(0,10)});window.scrollTo({top:0,behavior:"smooth"});};
  const remove=async id=>{if(!window.confirm("Delete this event and its registrations?"))return;try{await api(`/events/${id}`,{method:"DELETE"});load();}catch(e){setError(e.message);}};
  const showAttendees=async ev=>{try{const data=await api(`/registrations/event/${ev._id}`);setAttendees({event:ev,items:data});}catch(e){setError(e.message);}};
  return <main className="wrap page-pad"><div className="admin-heading"><div><div className="eyebrow dark-eyebrow">CONTROL ROOM</div><h1 className="page-title">Admin <em>dashboard.</em></h1><p className="section-sub">Welcome, {user.name}. Manage the EventEase experience.</p></div><div className="admin-badge"><LayoutDashboard/> Administrator</div></div>
    <div className="admin-layout"><form className="admin-form" onSubmit={save}><h3>{editing?"Edit event":"Create an event"}</h3><p>Add the details and publish it to the event catalogue.</p>
      <label>Event title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Annual Tech Fest"/></label>
      <div className="form-row"><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{["Technology","Workshop","Music","Sports","Arts","Community"].map(x=><option key={x}>{x}</option>)}</select></label><label>Capacity<input type="number" min="1" value={form.capacity} onChange={e=>setForm({...form,capacity:Number(e.target.value)})}/></label></div>
      <label>Description<textarea required rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Tell people what makes this event special."/></label>
      <div className="form-row"><label>Date<input required type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label><label>Time<input value={form.time} onChange={e=>setForm({...form,time:e.target.value})}/></label></div>
      <label>Venue<input required value={form.venue} onChange={e=>setForm({...form,venue:e.target.value})} placeholder="Event location"/></label>
      <label>Image URL<input value={form.image} onChange={e=>setForm({...form,image:e.target.value})} placeholder="https://..."/></label>
      {error&&<div className="form-error">{error}</div>}{notice&&<div className="form-success">{notice}</div>}
      <div className="form-actions"><button className="btn btn-primary">{editing?"Save changes":"Publish event"} <ArrowUpRight size={16}/></button>{editing&&<button type="button" className="btn btn-outline" onClick={()=>{setEditing(null);setForm(blank);}}>Cancel</button>}</div>
    </form><section className="admin-events"><h3>Published events <span>{events.length}</span></h3>{events.map(ev=><div className="admin-event" key={ev._id}><div className="admin-event-thumb" style={{backgroundImage:`url("${ev.image}")`}}/><div className="admin-event-text"><strong>{ev.title}</strong><small>{new Date(ev.date).toLocaleDateString()} · {ev.registeredCount||0} registered</small></div><button title="View attendees" onClick={()=>showAttendees(ev)}><Users size={16}/></button><button title="Edit" onClick={()=>edit(ev)}><Pencil size={16}/></button><button title="Delete" onClick={()=>remove(ev._id)}><Trash2 size={16}/></button></div>)}{!events.length&&<p className="muted">No events published yet.</p>}</section></div>
    {attendees&&<div className="modal-backdrop" onClick={()=>setAttendees(null)}><div className="attendee-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setAttendees(null)}><X/></button><h3>{attendees.event.title}</h3><p>{attendees.items.length} registered participant(s)</p>{attendees.items.length?attendees.items.map(i=><div className="attendee-row" key={i._id}><span className="avatar">{i.user?.name?.[0]?.toUpperCase()||"?"}</span><div><strong>{i.user?.name}</strong><small>{i.user?.email}</small></div></div>):<p className="muted">No registrations yet.</p>}</div></div>}
  </main>;
}
function NotFound(){return <main className="wrap page-pad empty-state"><h2>Page not found</h2><Link className="btn btn-dark" to="/">Back home</Link></main>}
export default function App(){
  const auth=useAuth();
  return <><Header user={auth.user} logout={auth.logout}/><Routes><Route path="/" element={<Home/>}/><Route path="/login" element={<AuthPage mode="login" onAuth={auth.login}/>}/><Route path="/register" element={<AuthPage mode="register" onAuth={auth.login}/>}/><Route path="/events/:id" element={<EventDetails user={auth.user}/>}/><Route path="/my-registrations" element={auth.user?<MyRegistrations user={auth.user}/>:<AuthPage mode="login" onAuth={auth.login}/>}/><Route path="/admin" element={auth.user?.role==="admin"?<Admin user={auth.user}/>:<AuthPage mode="login" onAuth={auth.login}/>}/><Route path="*" element={<NotFound/>}/></Routes><Footer/></>;
}