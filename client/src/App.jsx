import { useEffect, useMemo, useState } from "react";
import { Activity, CarFront, CheckCircle2, Clock3, Plus, RefreshCw, Search, Trash2, Wrench } from "lucide-react";
import api from "./services/api";

const initialForm = {
  customerName: "", vehicleNumber: "", vehicleModel: "", serviceDate: "", serviceType: ""
};

function App() {
  const [form, setForm] = useState(initialForm);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState({ type: "", text: "" });
  const [search, setSearch] = useState("");

  const showNotice = (type, text) => {
    setNotice({ type, text });
    window.setTimeout(() => setNotice({ type: "", text: "" }), 3500);
  };

  const loadRecords = async () => {
    setLoading(true);
    try {
      const response = await api.get("/services");
      setRecords(response.data.data || []);
    } catch (error) {
      showNotice("error", error.response?.data?.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadRecords(); }, []);

  const counts = useMemo(() => ({
    total: records.length,
    pending: records.filter(r => r.serviceStatus === "Pending").length,
    progress: records.filter(r => r.serviceStatus === "In Progress").length,
    completed: records.filter(r => r.serviceStatus === "Completed").length
  }), [records]);

  const filteredRecords = records.filter(record =>
    [record.customerName, record.vehicleNumber, record.vehicleModel, record.serviceType]
      .join(" ").toLowerCase().includes(search.toLowerCase())
  );

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const missing = Object.values(form).some(value => !String(value).trim());
    if (missing) return showNotice("error", "Please fill all required fields.");
    setSaving(true);
    try {
      const response = await api.post("/services", form);
      showNotice("success", response.data.message || "Service record added successfully.");
      setForm(initialForm);
      await loadRecords();
    } catch (error) {
      showNotice("error", error.response?.data?.message || "Could not save the service record.");
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id, serviceStatus) => {
    try {
      const response = await api.put(`/services/${id}`, { serviceStatus });
      showNotice("success", response.data.message || "Service status updated.");
      await loadRecords();
    } catch (error) {
      showNotice("error", error.response?.data?.message || "Could not update status.");
    }
  };

  const deleteRecord = async (record) => {
    if (!window.confirm(`Delete the service record for ${record.customerName}?`)) return;
    try {
      const response = await api.delete(`/services/${record._id}`);
      showNotice("success", response.data.message || "Service record deleted.");
      await loadRecords();
    } catch (error) {
      showNotice("error", error.response?.data?.message || "Could not delete record.");
    }
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark"><CarFront size={23}/></span><span>AutoCare<span className="brand-dot">.</span><small>Service management</small></span></a>
        <div className="topbar-right"><span className="live-dot"></span> Service centre dashboard</div>
      </header>

      <section className="hero">
        <div>
          <div className="eyebrow"><Wrench size={14}/> WORKSHOP OVERVIEW</div>
          <h1>Vehicle Service <span>Records</span></h1>
          <p>Keep every customer, vehicle and service update in one place.</p>
        </div>
        <div className="hero-icon"><CarFront size={54}/></div>
      </section>

      {notice.text && <div className={`notice ${notice.type}`} role="status">{notice.text}</div>}

      <section className="stats-grid">
        <Stat icon={<CarFront/>} label="Total records" value={counts.total} tone="violet"/>
        <Stat icon={<Clock3/>} label="Pending" value={counts.pending} tone="amber"/>
        <Stat icon={<Activity/>} label="In progress" value={counts.progress} tone="blue"/>
        <Stat icon={<CheckCircle2/>} label="Completed" value={counts.completed} tone="green"/>
      </section>

      <section className="content-grid">
        <section className="panel form-panel">
          <div className="panel-heading">
            <div><span className="section-kicker">NEW ENTRY</span><h2>Add service record</h2><p>Enter the customer and vehicle details below.</p></div>
            <span className="heading-icon"><Plus size={20}/></span>
          </div>
          <form onSubmit={handleSubmit}>
            <Field label="Customer name" name="customerName" value={form.customerName} onChange={handleChange} placeholder="e.g. Rahul Patel"/>
            <Field label="Vehicle number" name="vehicleNumber" value={form.vehicleNumber} onChange={handleChange} placeholder="e.g. GJ01AB1234"/>
            <Field label="Vehicle model" name="vehicleModel" value={form.vehicleModel} onChange={handleChange} placeholder="e.g. Hyundai i20"/>
            <Field label="Service date" name="serviceDate" type="date" value={form.serviceDate} onChange={handleChange}/>
            <Field label="Service type" name="serviceType" value={form.serviceType} onChange={handleChange} placeholder="e.g. General service"/>
            <button className="primary-btn" type="submit" disabled={saving}>{saving ? "Saving..." : <><Plus size={17}/> Save service record</>}</button>
          </form>
          <p className="form-footnote">All fields are required. New records start with Pending status.</p>
        </section>

        <section className="panel records-panel">
          <div className="panel-heading records-heading">
            <div><span className="section-kicker">SERVICE DATABASE</span><h2>All service records</h2><p>View and manage saved vehicle services.</p></div>
            <button className="icon-btn" onClick={loadRecords} title="Refresh records"><RefreshCw size={17}/></button>
          </div>
          <div className="table-tools">
            <div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search customer, vehicle..."/></div>
            <span className="record-count">{filteredRecords.length} records</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Customer / Vehicle</th><th>Service details</th><th>Date</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {loading ? <tr><td colSpan="5" className="empty-state">Loading service records...</td></tr> :
                  filteredRecords.length === 0 ? <tr><td colSpan="5" className="empty-state">No service records found. Add your first record.</td></tr> :
                  filteredRecords.map(record => (
                    <tr key={record._id}>
                      <td><strong>{record.customerName}</strong><small className="sub-cell">{record.vehicleNumber}</small><small className="sub-cell">{record.vehicleModel}</small></td>
                      <td><span className="service-type">{record.serviceType}</span></td>
                      <td>{new Date(record.serviceDate).toLocaleDateString()}</td>
                      <td><select className={`status-select ${record.serviceStatus.toLowerCase().replace(" ", "-")}`} value={record.serviceStatus} onChange={e => updateStatus(record._id, e.target.value)} aria-label={`Status for ${record.customerName}`}><option>Pending</option><option>In Progress</option><option>Completed</option></select></td>
                      <td><button className="delete-btn" onClick={() => deleteRecord(record)} title="Delete record"><Trash2 size={16}/></button></td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </div>
          <div className="table-footer"><span><span className="live-dot"></span> Connected to service database</span><span>AutoCare • Records manager</span></div>
        </section>
      </section>
      <footer className="footer">Built for efficient workshop management <span>•</span> Vehicle Service Record Manager</footer>
    </main>
  );
}

function Field({ label, name, value, onChange, placeholder, type = "text" }) {
  return <label className="field"><span>{label}<b>*</b></span><input name={name} type={type} value={value} onChange={onChange} placeholder={placeholder} required /></label>;
}

function Stat({ icon, label, value, tone }) {
  return <article className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong></div></article>;
}

export default App;
