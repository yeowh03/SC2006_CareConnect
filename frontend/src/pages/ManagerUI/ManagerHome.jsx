import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import TopNav from "../../Components/TopNav";
import httpClient from "../../httpClient";
import CommunityClubsMap from "../../Components/CommunityClubsMap";
import "../../styles/ManagerHome.css";

export default function ManagerHome() {
  const [email, setEmail] = useState("");
  const [query, setQuery] = useState("");
  const [clubs, setClubs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resp = await httpClient.get("/api/@me");
        setEmail(resp.data.email);
      } catch (error) {
        alert("Not authenticated");
        navigate("/login");
      }
    };
    fetchData();
  }, [navigate]);

  useEffect(() => {
    const fetchClubs = async () => {
      try {
        const res = await httpClient.get("/api/community-clubs", {
          withCredentials: true,
          params: query ? { q: query } : {},
        });
        setClubs(res.data?.markers || []);
      } catch (e) {
        console.error(e);
      }
    };
    const t = setTimeout(fetchClubs, 300);
    return () => clearTimeout(t);
  }, [query]);

  return (
    <>
      <TopNav role="Manager" />
      <div className="manager-home">
        <h2 className="manager-home-title">
          Home
        </h2>

        {/* === Search Bar === */}
        <div className="manager-filter-bar">
          <input
            type="text"
            placeholder="Search Community Club by name…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setQuery("")}
            className="manager-filter-input"
          />

          {query && (
            <button
              onClick={() => setQuery("")}
              className="manager-filter-btn"
              title="Clear search"
            >
              Clear
            </button>
          )}

          <span className="manager-result-count">
            {clubs.length} result{clubs.length === 1 ? "" : "s"}
          </span>
        </div>

        {/* === Interactive Map === */}
        <div className="manager-map-container">
          <CommunityClubsMap clubs={clubs} />
        </div>
      </div>
    </>
  );
}