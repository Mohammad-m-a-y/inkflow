// src/pages/AuditLogs/AuditLogs.jsx
import { useEffect, useState } from "react";
import Nav from "../../components/Nav/Nav";
import Footer from "../../components/Footer/Footer";
import api from "../../api/axios";
import Pagination from "../../components/Pagination/Pagination";
import "./AuditLogs.css";
import { format } from 'date-fns';
import { useNavigate } from "react-router-dom";
import DateRangePicker from '../../components/DateRangePicker/DateRangePicker';




function AuditLogs() {
  const [logs, setLogs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);


  // for date filtering
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);


  const navigate = useNavigate();

  useEffect(() => {
    const fetchLogs = async (page = 1) => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get("/admin/audit-logs", {
          params: {
            page,
            page_size: 15,
            start_date: startDate,
            end_date: endDate
          },
        });


        setLogs(res?.data);
      } catch (err) {
        console.error(err);
        setError("Failed to load logs. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchLogs(currentPage);
  }, [currentPage, startDate, endDate]);



  const showProfile = async (userId = null)=>{

    if(userId == null){
      return
    }

    try{

      api.get(`/users/${userId}`)

      navigate(`/authors/${userId}/profile`)

    } catch(err){

      if(err.response.status == 404){
        alert("user dosen't exist anymore.")
      } else(
        console.error(err)
      )

    }

  }



    // Handle date change events

    const handleStartDateChange = (date) => {
        setStartDate(date);
        setCurrentPage(1);
    };


    const handleEndDateChange = (date) => {
        setEndDate(date);
        setCurrentPage(1);
    };




  if (loading) return <div>Loading logs...</div>;
  if (error) return <div>Error loading logs: {error}</div>;

  const logItems = logs?.items || [];
  const totalPages = logs?.total_pages || 1;

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };


  return (
    <div>
      <Nav />

      {/* Hero Section */}
      <section className="audit-hero">
        <div className="audit-hero-content">
          <h1 className="audit-hero-title">Audit Logs</h1>
          <p className="audit-hero-subtitle">
            Monitor website activities and user actions across the InkFlow
            platform.
          </p>
        </div>
      </section>

      {/* Logs Table */}
      <section className="audit-table-section">

          {/* date filter bar */}
                    
          <div className='filter-date-container'>
            <DateRangePicker
              startDate={startDate}
              endDate={endDate}
              onStartDateChange={handleStartDateChange}
              onEndDateChange={handleEndDateChange}
            />
          </div>

        
        {logItems.length > 0 ? (
          <table className="audit-table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>IP Address</th>
                <th>Action</th>
                <th>Target</th>
                <th>Date</th>

              </tr>
            </thead>
            <tbody className="audit-table-body">
              {logItems.map((log) => (
                <tr key={log.id}>
                  <td data-label="User ID" onClick={()=> showProfile(log.actor_id)} style={{cursor:"pointer"}}>{log.actor_id || "Unknown"}</td>
                  <td data-label="IP Address" >{log?.ip_address}</td>
                  <td data-label="Action" >{log.action}</td>
                  <td data-label="Target" >{log.target || "-"}</td>
                  <td data-label="Date" >{format(new Date(log.created_at), 'yyyy-MM-dd')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ textAlign: "center" }}>No logs found.</div>
        )}

        <Pagination
        currentPage= {currentPage}
        totalPages= {totalPages}
        onPageChange= {handlePageChange}
         />
      </section>

      <Footer />
    </div>
  );
}

export default AuditLogs;
